'use client';
import { useEffect, useRef, type PointerEvent } from 'react';
import type { View as ViewId } from '@/lib/room';
import View, { type Sky } from './View';
import { pluck } from './sound';

// Draw on a steamed-up window. The steam comes back by itself, slowly.
type P = [number, number];
type Drop = { x: number; y: number; to: number; r: number };
const round = (n: number, f: (t: number) => P): P[] => Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI * 2));
// Each drawing is a few strokes in a box from -1 to 1.
const DOODLES: P[][][] = [
  [round(40, t => [0.9 * Math.sin(t) ** 3, -(0.78 * Math.cos(t) - 0.3 * Math.cos(2 * t) - 0.12 * Math.cos(3 * t))])],
  [round(30, t => [0.8 * Math.cos(t), 0.8 * Math.sin(t)]), [[-0.3, -0.3], [-0.3, -0.1]], [[0.3, -0.3], [0.3, -0.1]], round(20, t => [0.45 * Math.cos(t / 2), 0.12 + 0.4 * Math.sin(t / 2)])],
  [round(30, t => [0.62 * Math.cos(t), 0.2 + 0.55 * Math.sin(t)]), [[-0.55, -0.1], [-0.55, -0.8], [-0.15, -0.35]], [[0.55, -0.1], [0.55, -0.8], [0.15, -0.35]], [[-0.25, 0.05], [-0.25, 0.15]], [[0.25, 0.05], [0.25, 0.15]], [[-0.12, 0.42], [0, 0.32], [0.12, 0.42]], [[0.7, 0.25], [1, 0.18]], [[-0.7, 0.25], [-1, 0.18]]],
  [round(5, t => [0.85 * Math.sin(t * 2), -0.85 * Math.cos(t * 2)])],
  [[[-0.8, 0.8], [-0.8, -0.1], [0, -0.8], [0.8, -0.1], [0.8, 0.8], [-0.8, 0.8]], [[-0.2, 0.8], [-0.2, 0.25], [0.2, 0.25], [0.2, 0.8]]],
  [round(60, t => { const r = 0.55 + 0.3 * Math.cos(6 * t); return [r * Math.cos(t), r * Math.sin(t)]; }), round(14, t => [0.13 * Math.cos(t), 0.13 * Math.sin(t)])],
];

export default function Steam({ view, sky, rain, sound }: { view: ViewId; sky: Sky; rain: boolean; sound: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const from = useRef<P | null>(null);
  const drops = useRef<Drop[]>([]);
  const far = useRef(0);
  const turn = useRef(Math.floor(Math.random() * DOODLES.length));
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const pen = () => canvas.current!.getContext('2d')!;
  const mist = (much: number) => {
    const el = canvas.current!, c = pen();
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = `rgba(214,226,232,${much})`; c.fillRect(0, 0, el.width, el.height);
  };
  const wipe = (a: P, b: P) => {
    const el = canvas.current!, c = pen(), wide = Math.min(el.width, el.height) * 0.055;
    c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round';
    [[1.35, 0.35], [1, 0.95]].forEach(([k, o]) => { c.strokeStyle = `rgba(0,0,0,${o})`; c.lineWidth = wide * k; c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + 0.01, b[1]); c.stroke(); });
    far.current += Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (far.current > wide * 9) {
      far.current = 0;
      if (drops.current.length < 14) drops.current.push({ x: b[0], y: b[1] + wide * 0.5, to: b[1] + wide * (2 + Math.random() * 6), r: wide * (0.1 + Math.random() * 0.1) });
      if (sound) pluck(Math.floor((1 - b[1] / el.height) * 8), 0.06);
    }
  };

  useEffect(() => {
    const el = canvas.current!;
    let raf = 0, last = 0;
    const cover = () => {
      const r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (!r.width || Math.abs(el.width - r.width * d) < 2) return;
      el.width = Math.round(r.width * d); el.height = Math.round(r.height * d); mist(0.93);
    };
    cover();
    const fit = new ResizeObserver(cover); fit.observe(el);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const c = pen();
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.8)';
      drops.current = drops.current.filter(p => { p.y += el.height * 0.0016; c.beginPath(); c.arc(p.x + Math.sin(p.y / 21) * p.r * 0.5, p.y, p.r, 0, 7); c.fill(); return p.y < p.to; });
      if (now - last > 900) { last = now; if (from.current === null) mist(0.012); }
    };
    raf = requestAnimationFrame(tick);
    const held = timers.current;
    return () => { cancelAnimationFrame(raf); fit.disconnect(); held.forEach(clearTimeout); };
  }, []);

  const at = (e: PointerEvent<HTMLCanvasElement>): P => { const r = e.currentTarget.getBoundingClientRect(), k = e.currentTarget.width / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const breathe = () => { drops.current = []; for (let i = 0; i < 14; i++) timers.current.push(setTimeout(() => mist(0.2), i * 70)); };
  const doodle = () => {
    const el = canvas.current!, art = DOODLES[turn.current++ % DOODLES.length];
    const s = Math.min(el.width, el.height) * (0.2 + Math.random() * 0.1), x = s * 1.2 + Math.random() * (el.width - s * 2.4), y = s * 1.2 + Math.random() * (el.height - s * 2.4);
    let k = 0;
    art.forEach(line => line.slice(1).forEach((p, i) => { const a = line[i]; timers.current.push(setTimeout(() => wipe([x + a[0] * s, y + a[1] * s], [x + p[0] * s, y + p[1] * s]), k++ * 16)); }));
  };

  return (
    <div>
      <p className="rm-how">Draw with your finger. The window steams up again on its own.</p>
      <div className="rm-steam">
        <svg viewBox="-140 -110 280 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><View view={view} sky={sky} rain={rain} id="rm-st" /></svg>
        <canvas ref={canvas} role="img" aria-label="A steamed-up window you can draw on"
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); const p = at(e); from.current = p; wipe(p, p); }}
          onPointerMove={e => { if (!from.current) return; const p = at(e); wipe(from.current, p); from.current = p; }}
          onPointerUp={() => { from.current = null; }} onPointerCancel={() => { from.current = null; }} />
      </div>
      <div className="rm-row is-mid"><button type="button" className="rm-btn is-main" onClick={breathe}>Breathe on it</button><button type="button" className="rm-btn" onClick={doodle}>Draw something for me</button></div>
    </div>
  );
}
