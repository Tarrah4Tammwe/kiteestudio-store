'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { pluck } from './sound';

// Write something, let it go. The words are never saved or sent anywhere.
type Lantern = { x: number; y: number; size: number; sway: number; rise: number; text: string; hue: number };
/** The same scatter every time, with no pattern to notice. */
const spot = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const HUES = ['#FF9A4D', '#FFB85C', '#FF7F6A', '#FFC977', '#F48FB0'];
const GONE = ['Off it goes.', 'That one can float for a while.', 'You don’t have to carry it now.', 'Up, and over the hills.', 'The sky has plenty of room.', 'Look at it go.'];

function lines(c: CanvasRenderingContext2D, text: string, width: number) {
  const out: string[] = [];
  for (const w of text.split(/\s+/)) {
    const last = out[out.length - 1];
    if (last !== undefined && c.measureText(`${last} ${w}`).width < width) out[out.length - 1] = `${last} ${w}`; else out.push(w);
  }
  return out.slice(0, 5);
}

export default function Lanterns({ sound }: { sound: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sky = useRef<Lantern[]>([]);
  const [said, setSaid] = useState('');

  const launch = (text: string, x = 0.32 + Math.random() * 0.36) => {
    sky.current = [...sky.current.slice(-39), { x, y: 0.86, size: text ? 1.25 : 0.7 + Math.random() * 0.4, sway: Math.random() * 6, rise: 0.045 + Math.random() * 0.02, text, hue: Math.floor(Math.random() * HUES.length) }];
    if (sound) { const s = Math.floor(Math.random() * 6); pluck(s, 0.13); setTimeout(() => pluck(s + 2, 0.1), 240); }
  };

  useEffect(() => {
    const el = canvas.current!, c = el.getContext('2d')!;
    let w = 0, h = 0, raf = 0, last = performance.now();
    const back = document.createElement('canvas');
    sky.current = Array.from({ length: 9 }, (_, i) => ({ x: 0.06 + ((i + spot(i) * 0.7) / 9) * 0.88, y: 0.1 + spot(i + 40) * 0.5, size: 0.2 + (i % 4) * 0.09, sway: i, rise: 0.003 + (i % 3) * 0.002, text: '', hue: i % 5 }));

    const paint = () => {
      const r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      w = r.width; h = r.height;
      el.width = back.width = Math.round(w * d); el.height = back.height = Math.round(h * d);
      c.setTransform(d, 0, 0, d, 0, 0);
      const b = back.getContext('2d')!; b.setTransform(d, 0, 0, d, 0, 0);
      const g = b.createLinearGradient(0, 0, 0, h * 0.74);
      g.addColorStop(0, '#0C1038'); g.addColorStop(0.6, '#33307A'); g.addColorStop(1, '#A65A86');
      b.fillStyle = g; b.fillRect(0, 0, w, h * 0.74);
      for (let i = 0; i < 120; i++) { b.fillStyle = `rgba(255,244,214,${0.25 + (i % 5) * 0.14})`; b.beginPath(); b.arc(spot(i) * w, spot(i + 500) * h * 0.52, i % 7 ? 1 : 1.8, 0, 7); b.fill(); }
      const hill = (y: number, a: number, f: number, col: string) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, h * 0.745); for (let x = 0; x <= w; x += 6) b.lineTo(x, h * y - Math.sin((x / w) * f + a) * h * 0.05 - Math.sin((x / w) * f * 2.3 + a) * h * 0.018); b.lineTo(w, h * 0.745); b.fill(); };
      hill(0.66, 0.6, 7, '#3E2F6B'); hill(0.71, 2.4, 9, '#241C4C');
      const k = b.createLinearGradient(0, h * 0.74, 0, h); k.addColorStop(0, '#7C4A7E'); k.addColorStop(0.35, '#2E2A66'); k.addColorStop(1, '#0D1034');
      b.fillStyle = k; b.fillRect(0, h * 0.74, w, h * 0.26);
    };
    const glow = (x: number, y: number, r: number, hue: string, a: number) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, hue); g.addColorStop(1, 'rgba(255,150,70,0)'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!w) return;
      c.drawImage(back, 0, 0, w, h);
      const t = now / 1000, unit = Math.min(w, h * 1.1) * 0.13, shore = h * 0.74;
      sky.current = sky.current.filter(l => l.y > -0.3);
      for (const l of sky.current) {
        l.y -= l.rise * dt * (l.y > 0.5 ? 1 : 0.62); l.size *= 1 - dt * 0.018;
        const s = unit * l.size, x = l.x * w + Math.sin(t * 0.5 + l.sway) * s * 0.35, y = l.y * h, hue = HUES[l.hue];
        // Its light on the water
        const depth = shore + (shore - y) * 0.3 + s * 0.3;
        if (y < shore) for (let i = 0; i < 5; i++) { c.globalAlpha = 0.3 - i * 0.05; c.fillStyle = hue; c.fillRect(x - s * (0.4 - i * 0.05) + Math.sin(t * 2 + i + l.sway) * 3, Math.max(shore + 2, Math.min(h, depth + i * 7)), s * (0.8 - i * 0.1), 2.5); }
        c.globalAlpha = 1;
        glow(x, y, s * 2.3, hue, 0.5);
        c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.6 + l.sway) * 0.06);
        const g = c.createLinearGradient(0, -s * 0.8, 0, s * 0.7); g.addColorStop(0, hue); g.addColorStop(1, '#FFF0C2');
        c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.42, -s * 0.72); c.quadraticCurveTo(0, -s * 0.9, s * 0.42, -s * 0.72); c.quadraticCurveTo(s * 0.72, -s * 0.1, s * 0.44, s * 0.66); c.lineTo(-s * 0.44, s * 0.66); c.quadraticCurveTo(-s * 0.72, -s * 0.1, -s * 0.42, -s * 0.72); c.fill();
        c.strokeStyle = 'rgba(122,48,20,.55)'; c.lineWidth = Math.max(1, s * 0.03); c.beginPath(); c.moveTo(-s * 0.44, s * 0.66); c.lineTo(s * 0.44, s * 0.66); c.stroke();
        if (l.text) {
          c.fillStyle = '#5A2410'; c.textAlign = 'center'; c.textBaseline = 'middle';
          let px = s * 0.26, rows: string[]; do { c.font = `700 ${px}px "Cormorant Garamond", Georgia, serif`; rows = lines(c, l.text, s * 0.98); px *= 0.9; } while (px > 5 && (rows.length * px * 1.15 > s * 1.1 || rows.some(r => c.measureText(r).width > s * 1.02)));
          rows.forEach((r, i) => c.fillText(r, 0, -s * 0.02 + (i - (rows.length - 1) / 2) * px * 1.2));
        }
        c.restore();
      }
    };
    paint();
    const fit = new ResizeObserver(paint); fit.observe(el);
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); fit.disconnect(); };
  }, []);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const box = e.currentTarget.elements.namedItem('words') as HTMLInputElement;
    launch(box.value.trim()); box.value = '';
    setSaid(old => { const left = GONE.filter(g => g !== old); return left[Math.floor(Math.random() * left.length)]; });
  };
  return (
    <div>
      <p className="rm-how">Write a wish, a worry or a name, then let it go. Nobody sees it and it isn’t kept. Tap the sky for more lanterns.</p>
      <canvas ref={canvas} className="rm-night" role="img" aria-label="Paper lanterns floating over a lake at night" onPointerDown={e => { const r = e.currentTarget.getBoundingClientRect(); launch('', (e.clientX - r.left) / r.width); }} />
      <form className="rm-send" onSubmit={send}><input name="words" maxLength={60} autoComplete="off" aria-label="What goes on the lantern" placeholder="Anything, or nothing" /><button type="submit" className="rm-btn is-main">Let it go</button></form>
      <p className="rm-say" role="status">{said}</p>
    </div>
  );
}
