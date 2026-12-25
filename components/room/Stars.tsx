'use client';
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { pluck } from './sound';

// Real constellations, from the real positions of their stars (hours, degrees, brightness).
type Sky = { name: string; line: string; stars: [number, number, number][]; joins: [number, number][] };
const chain = (...n: number[]): [number, number][] => n.slice(1).map((b, i) => [n[i], b]);
const SKIES: Sky[] = [
  { name: 'Orion', line: 'The hunter. The three in a row are his belt.', stars: [[5.92, 7.4, 3], [5.42, 6.35, 2], [5.68, -1.94, 2], [5.6, -1.2, 2], [5.53, -0.3, 2], [5.8, -9.67, 2], [5.24, -8.2, 3], [5.585, 9.93, 1]], joins: [[0, 7], [7, 1], [0, 2], [2, 3], [3, 4], [4, 1], [2, 5], [4, 6], [5, 6]] },
  { name: 'The Plough', line: 'Or the Big Dipper, depending on who raised you.', stars: [[11.06, 61.75, 3], [11.03, 56.38, 2], [11.9, 53.69, 2], [12.26, 57.03, 1], [12.9, 55.96, 3], [13.4, 54.93, 2], [13.79, 49.31, 3]], joins: [...chain(0, 1, 2, 3, 4, 5, 6), [3, 0]] },
  { name: 'Cassiopeia', line: 'A queen on her chair. Your Chair has noticed.', stars: [[0.153, 59.15, 2], [0.675, 56.54, 3], [0.945, 60.72, 3], [1.43, 60.24, 2], [1.906, 63.67, 1]], joins: chain(0, 1, 2, 3, 4) },
  { name: 'Cygnus', line: 'The swan, flying straight down the Milky Way.', stars: [[20.69, 45.28, 3], [20.37, 40.26, 2], [20.77, 33.97, 2], [19.75, 45.13, 2], [19.51, 27.96, 2], [19.94, 35.08, 1]], joins: [[0, 1], [1, 5], [5, 4], [1, 2], [1, 3]] },
  { name: 'Leo', line: 'The lion. A large cat, so naturally in charge.', stars: [[10.14, 11.97, 3], [10.12, 16.76, 1], [10.33, 19.84, 2], [10.28, 23.42, 1], [9.88, 26, 1], [9.76, 23.77, 2], [11.235, 20.52, 2], [11.82, 14.57, 2], [11.237, 15.43, 1]], joins: [...chain(0, 1, 2, 3, 4, 5), ...chain(2, 6, 7, 8, 0), [6, 8]] },
  { name: 'Scorpius', line: 'The scorpion. The bright one near the top, Antares, is its heart.', stars: [[16.09, -19.8, 2], [16.005, -22.62, 2], [15.98, -26.11, 2], [16.49, -26.43, 3], [16.598, -28.2, 1], [16.836, -34.29, 2], [16.864, -38.05, 1], [16.91, -42.36, 1], [17.2, -43.24, 1], [17.62, -43, 2], [17.79, -40.13, 1], [17.71, -39.03, 1], [17.56, -37.1, 3]], joins: [[0, 1], [1, 2], ...chain(1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)] },
  { name: 'The Southern Cross', line: 'For anyone looking up from the other half of the world.', stars: [[12.44, -63.1, 3], [12.52, -57.11, 3], [12.795, -59.69, 3], [12.25, -58.75, 2]], joins: [[0, 1], [2, 3]] },
  { name: 'Lyra', line: 'A small harp, with one very bright star called Vega.', stars: [[18.616, 38.78, 4], [18.746, 37.6, 1], [18.908, 36.9, 1], [18.982, 32.69, 2], [18.835, 33.36, 2]], joins: [...chain(0, 1, 2, 3, 4), [4, 1]] },
];
const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const spot = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export default function Stars({ sound }: { sound: boolean }) {
  const [n, setN] = useState(() => Math.floor(Math.random() * SKIES.length));
  const [mode, setMode] = useState<'real' | 'own'>('real');
  const [from, setFrom] = useState<number | null>(null);
  const [drawn, setDrawn] = useState<string[]>([]);
  const [name, setName] = useState('');
  const seed = useRef(Math.floor(Math.random() * 900));
  const [[W, H], setSize] = useState([1000, 600]);
  useEffect(() => { if (window.innerWidth < 700 && window.innerHeight > window.innerWidth) setSize([600, 760]); }, []);
  const sky = SKIES[n];
  const stars = useMemo(() => {
    if (mode === 'own') { const out: { x: number; y: number; m: number }[] = []; for (let i = 0; out.length < (W < 700 ? 24 : 34) && i < 900; i++) { const s = { x: 50 + spot(i + seed.current) * (W - 100), y: 45 + spot(i + seed.current + 0.5) * (H - 90), m: 1 + Math.floor(spot(i * 3.3) * 3) }; if (out.every(o => Math.hypot(o.x - s.x, o.y - s.y) > 74)) out.push(s); } return out; }
    const dec = sky.stars.reduce((a, s) => a + s[1], 0) / sky.stars.length, raw = sky.stars.map(([ra, d, m]) => ({ x: -ra * 15 * Math.cos((dec * Math.PI) / 180), y: -d, m }));
    const xs = raw.map(s => s.x), ys = raw.map(s => s.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min((W - 160 - W * 0.1) / (x1 - x0), (H - 170) / (y1 - y0));
    return raw.map(s => ({ x: W / 2 + (s.x - (x0 + x1) / 2) * k, y: H / 2 + (s.y - (y0 + y1) / 2) * k, m: s.m }));
  }, [mode, sky, W, H]);
  const wanted = mode === 'real' ? sky.joins.map(([a, b]) => key(a, b)) : [], done = mode === 'real' && wanted.every(k => drawn.includes(k));

  const tap = (i: number) => {
    if (done) return;
    if (sound) pluck(i % 8, 0.09);
    if (from === null || from === i) { setFrom(from === i ? null : i); return; }
    const k = key(from, i);
    if (mode === 'own') { setDrawn(d => (d.includes(k) ? d.filter(x => x !== k) : [...d, k])); setFrom(i); return; }
    if (!wanted.includes(k)) { setFrom(i); return; }
    const next = drawn.includes(k) ? drawn : [...drawn, k], all = wanted.every(w => next.includes(w));
    setDrawn(next); setFrom(all ? null : i);
    if (all && sound) [0, 2, 4, 7].forEach((s, t) => setTimeout(() => pluck(s, 0.14), 200 + t * 200));
  };
  // Stars can sit close together, so a tap goes to the nearest one, and to one that
  // finishes a line first.
  const near = (e: MouseEvent<SVGSVGElement>) => {
    const m = e.currentTarget.getScreenCTM(); if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), by = (i: number) => Math.hypot(stars[i].x - p.x, stars[i].y - p.y);
    const close = stars.map((_, i) => i).filter(i => by(i) < 52).sort((a, b) => by(a) - by(b)), next = from === null || !close.length || close[0] === from ? undefined : close.find(i => wanted.includes(key(from, i)) && !drawn.includes(key(from, i)));
    const hit = next ?? close[0]; if (hit !== undefined) tap(hit);
  };
  const reset = (m = mode, k = n) => { setMode(m); setN(k); setFrom(null); setDrawn([]); setName(''); seed.current += 37; };
  const line = (k: string) => { const [a, b] = k.split('-').map(Number); return { x1: stars[a]?.x, y1: stars[a]?.y, x2: stars[b]?.x, y2: stars[b]?.y }; };

  return (
    <div>
      <p className="rm-how">{mode === 'real' ? 'A real constellation. Tap one star, then the next, and follow the faint line.' : 'Your own patch of sky. Join any stars you like, then give it a name.'}</p>
      <svg className="rm-play rm-stars" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="The night sky" onClick={near}>
        <defs><radialGradient id="rm-ns" cx=".6" cy=".25" r="1"><stop stopColor="#2B2F75" /><stop offset=".5" stopColor="#131944" /><stop offset="1" stopColor="#070A22" /></radialGradient><radialGradient id="rm-milk"><stop stopColor="#B9A7E8" stopOpacity=".26" /><stop offset="1" stopColor="#B9A7E8" stopOpacity="0" /></radialGradient><radialGradient id="rm-st"><stop stopColor="#fff" /><stop offset=".2" stopColor="#FFF6DC" stopOpacity=".95" /><stop offset=".34" stopColor="#BFD0FF" stopOpacity=".3" /><stop offset="1" stopColor="#BFD0FF" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#rm-ns)" /><g transform="rotate(-24 500 300)"><ellipse cx="500" cy="320" rx="760" ry="150" fill="url(#rm-milk)" /><ellipse cx="380" cy="310" rx="420" ry="90" fill="url(#rm-milk)" /></g>
        {Array.from({ length: 260 }, (_, i) => <circle key={i} cx={spot(i) * W} cy={spot(i + 700) * H} r={0.5 + spot(i + 40) * 1.1} fill="#fff" fillOpacity={0.2 + spot(i + 90) * 0.5} />)}
        {wanted.filter(k => !drawn.includes(k)).map(k => <line key={k} {...line(k)} stroke="#C9D4FF" strokeOpacity=".3" strokeWidth="2" strokeDasharray="2 11" strokeLinecap="round" />)}
        {drawn.map(k => <g key={k} strokeLinecap="round"><line {...line(k)} stroke="#FFE4A0" strokeOpacity=".25" strokeWidth="9" /><line {...line(k)} stroke="#FFE9B5" strokeWidth="2.500" /></g>)}
        {stars.map((s, i) => <g key={i} className="rm-starpt" role="button" tabIndex={0} aria-label={`Star ${i + 1}`} aria-pressed={from === i} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } }}><circle cx={s.x} cy={s.y} r="36" fill="#fff" fillOpacity="0" /><circle cx={s.x} cy={s.y} r={15 + s.m * 6} fill="url(#rm-st)" /><circle className="rm-ringed" cx={s.x} cy={s.y} r="20" fill="none" stroke="#FFE08A" strokeWidth="2.500" strokeOpacity={from === i ? 1 : 0} /></g>)}
        {(done || (mode === 'own' && name)) && <text x={W / 2} y={H - 26} textAnchor="middle" fill="#FFE9B5" fontSize="40" fontWeight="700" fontFamily="var(--font-display, Georgia, serif)">{done ? sky.name : name}</text>}
      </svg>
      <p className="rm-say" role="status">{done ? sky.line : ''}</p>
      <div className="rm-row">
        {mode === 'real' ? <button type="button" className={`rm-btn${done ? ' is-main' : ''}`} onClick={() => reset('real', (n + 1) % SKIES.length)}>Another constellation</button> : <><input className="rm-name" maxLength={30} value={name} onChange={e => setName(e.target.value)} aria-label="Name your constellation" placeholder="Name your constellation" /><button type="button" className="rm-btn" onClick={() => reset('own')}>New sky</button></>}
        <div className="rm-group" role="group" aria-label="Which sky"><button type="button" className="rm-btn" aria-pressed={mode === 'real'} onClick={() => reset('real')}>Real ones</button><button type="button" className="rm-btn" aria-pressed={mode === 'own'} onClick={() => reset('own')}>Make your own</button></div>
      </div>
    </div>
  );
}
