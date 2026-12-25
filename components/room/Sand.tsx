'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { rustle } from './sound';

// A tray of sand to rake. It's a real height map, lit from one corner, so every
// groove has a bright side and a shaded side.
const GROOVE = 13;
type Tool = 'rake' | 'finger' | 'stone';
type Stone = { x: number; y: number; r: number; flat: number; turn: number; tone: number };
const TONES = [[92, 90, 96], [128, 120, 112], [66, 70, 80], [156, 148, 140]];

export default function Sand({ sound }: { sound: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>('rake');
  const [size, setSize] = useState<[number, number] | null>(null);
  const tray = useRef<{ h: Float32Array; grain: Float32Array; stones: Stone[]; from: [number, number] | null; raf: number }>({ h: new Float32Array(), grain: new Float32Array(), stones: [], from: null, raf: 0 });

  /** Relight part of the tray, then lay the stones back on top. */
  const light = (x0 = 0, y0 = 0, x1 = 1e4, y1 = 1e4) => {
    if (!size) return;
    const [w, h] = size, c = canvas.current!.getContext('2d')!, { h: z, grain } = tray.current;
    for (const s of tray.current.stones) { const m = s.r * 1.9; if (s.x + m > x0 && s.x - m < x1 && s.y + m > y0 && s.y - m < y1) { x0 = Math.min(x0, s.x - m); y0 = Math.min(y0, s.y - m); x1 = Math.max(x1, s.x + m); y1 = Math.max(y1, s.y + m); } }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w, Math.ceil(x1)); y1 = Math.min(h, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) return;
    const img = c.createImageData(x1 - x0, y1 - y0), d = img.data;
    for (let y = y0, o = 0; y < y1; y++) for (let x = x0; x < x1; x++, o += 4) {
      const i = y * w + x, dx = z[y * w + Math.min(w - 1, x + 1)] - z[y * w + Math.max(0, x - 1)], dy = z[Math.min(h - 1, y + 1) * w + x] - z[Math.max(0, y - 1) * w + x];
      const l = 0.9 - dx * 0.2 - dy * 0.24 + z[i] * 0.03 + grain[i];
      d[o] = 232 * l; d[o + 1] = 209 * l; d[o + 2] = 170 * l + (1 - l) * 22; d[o + 3] = 255;
    }
    c.putImageData(img, x0, y0);
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    for (const s of tray.current.stones) {
      if (s.x + s.r * 1.9 < x0 || s.x - s.r * 1.9 > x1 || s.y + s.r * 1.9 < y0 || s.y - s.r * 1.9 > y1) continue;
      const [r, g, b] = TONES[s.tone];
      c.save(); c.translate(s.x, s.y);
      const sh = c.createRadialGradient(s.r * 0.28, s.r * 0.34, s.r * 0.5, s.r * 0.28, s.r * 0.34, s.r * 1.45); sh.addColorStop(0, 'rgba(60,36,14,.62)'); sh.addColorStop(1, 'rgba(60,36,14,0)');
      c.fillStyle = sh; c.fillRect(-s.r * 2, -s.r * 2, s.r * 4, s.r * 4);
      const f = c.createRadialGradient(-s.r * 0.35, -s.r * 0.4, s.r * 0.1, 0, 0, s.r * 1.15); f.addColorStop(0, `rgb(${r + 74},${g + 74},${b + 72})`); f.addColorStop(0.45, `rgb(${r},${g},${b})`); f.addColorStop(1, `rgb(${r * 0.4},${g * 0.4},${b * 0.42})`);
      c.beginPath(); c.ellipse(0, 0, s.r, s.r * s.flat, s.turn, 0, 7); c.fillStyle = f; c.fill();
      c.restore();
    }
    c.restore();
  };
  /** Press a shape into the sand around one point. */
  const press = (x: number, y: number, reach: number, shape: (dx: number, dy: number, d: number) => [number, number]) => {
    const [w, h] = size!, z = tray.current.h;
    for (let j = Math.max(0, Math.floor(y - reach)); j < Math.min(h, y + reach); j++) for (let i = Math.max(0, Math.floor(x - reach)); i < Math.min(w, x + reach); i++) {
      const dx = i - x, dy = j - y, d = Math.hypot(dx, dy); if (d > reach) continue;
      const [to, how] = shape(dx, dy, d); z[j * w + i] += (to - z[j * w + i]) * how;
    }
  };

  useEffect(() => { setSize(window.innerWidth < 700 && window.innerHeight > window.innerWidth ? [480, 640] : [900, 500]); }, []);
  const rings = (s: Stone) => press(s.x, s.y, s.r + 46, (_, __, d) => { const out = d - s.r; return [out < 0 ? 0 : Math.cos((out / GROOVE) * Math.PI * 2) * 0.95, out < 0 ? 1 : Math.min(1, (46 - out) / 12)]; });
  const sweep = () => { const [w, h] = size!, z = tray.current.h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) z[y * w + x] = Math.cos(((y + Math.sin(x * 0.012) * 9) / GROOVE) * Math.PI * 2) * 0.9; };
  useEffect(() => {
    if (!size) return;
    const [w, h] = size, el = canvas.current!, t = tray.current;
    el.width = w; el.height = h; t.h = new Float32Array(w * h); t.grain = Float32Array.from({ length: w * h }, () => (Math.random() - 0.5) * 0.11 + (Math.random() < 0.02 ? -0.12 : 0));
    t.stones = [{ x: w * 0.7, y: h * 0.4, r: 44, flat: 0.8, turn: -0.3, tone: 0 }, { x: w * 0.7 + 74, y: h * 0.4 + 40, r: 23, flat: 0.86, turn: 0.4, tone: 3 }];
    sweep(); t.stones.forEach(rings); light();
    return () => { cancelAnimationFrame(t.raf); rustle(0); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  const at = (e: PointerEvent<HTMLCanvasElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(), k = size![0] / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const drag = (a: [number, number], b: [number, number]) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]); if (long < 1.5) return;
    const nx = -(b[1] - a[1]) / long, ny = (b[0] - a[0]) / long, reach = tool === 'rake' ? 40 : 15;
    for (let s = 0; s <= long; s += 3) { const x = a[0] + ((b[0] - a[0]) * s) / long, y = a[1] + ((b[1] - a[1]) * s) / long;
      if (tool === 'rake') press(x, y, reach, (dx, dy, d) => { const off = dx * nx + dy * ny; return [Math.cos((off / GROOVE) * Math.PI * 2) * 0.95, Math.min(1, (reach - d) / 8) * 0.55]; });
      else press(x, y, reach, (_, __, d) => [d < 7 ? -1.5 : 0.95, d < 7 ? 0.5 : Math.min(1, (reach - d) / 5) * 0.32]); }
    light(Math.min(a[0], b[0]) - reach - 2, Math.min(a[1], b[1]) - reach - 2, Math.max(a[0], b[0]) + reach + 2, Math.max(a[1], b[1]) + reach + 2);
    if (sound) rustle(Math.min(1, long / 26));
  };
  const drop = (x: number, y: number) => {
    const t = tray.current, on = t.stones.findIndex(s => Math.hypot(s.x - x, s.y - y) < s.r);
    if (on >= 0) t.stones.splice(on, 1);
    else { const s = { x, y, r: 17 + Math.random() * 26, flat: 0.74 + Math.random() * 0.2, turn: Math.random() * 3, tone: Math.floor(Math.random() * 4) }; t.stones.push(s); rings(s); }
    if (sound) { rustle(0.7); setTimeout(() => rustle(0), 160); }
    light();
  };
  const smooth = () => {
    const t = tray.current; let n = 0;
    const step = () => { for (let i = 0; i < t.h.length; i++) t.h[i] *= 0.86; light(); if (++n < 26) t.raf = requestAnimationFrame(step); };
    cancelAnimationFrame(t.raf); step();
  };
  const end = () => { tray.current.from = null; rustle(0); };
  return (
    <div>
      <p className="rm-how">Rake it any way you like. Put a stone down and the sand settles round it. Tap a stone to take it back.</p>
      <canvas ref={canvas} className="rm-play rm-sand" style={size ? { aspectRatio: `${size[0]} / ${size[1]}` } : undefined} role="img" aria-label="A tray of raked sand with stones in it"
        onPointerDown={e => { const p = at(e); if (tool === 'stone') { drop(...p); return; } e.currentTarget.setPointerCapture(e.pointerId); tray.current.from = p; drag(p, [p[0] + 2, p[1]]); }}
        onPointerMove={e => { const f = tray.current.from; if (!f) return; const p = at(e); if (Math.hypot(p[0] - f[0], p[1] - f[1]) < 1.5) return; drag(f, p); tray.current.from = p; }} onPointerUp={end} onPointerCancel={end} />
      <div className="rm-row is-mid">
        <div className="rm-group" role="group" aria-label="Tool">{([['rake', 'Rake'], ['finger', 'Finger'], ['stone', 'Stones']] as const).map(([id, label]) => <button key={id} type="button" className="rm-btn" aria-pressed={tool === id} onClick={() => setTool(id)}>{label}</button>)}</div>
        <button type="button" className="rm-btn" onClick={smooth}>Smooth it over</button>
        <button type="button" className="rm-btn" onClick={() => { sweep(); tray.current.stones.forEach(rings); light(); }}>Rake it for me</button>
      </div>
    </div>
  );
}
