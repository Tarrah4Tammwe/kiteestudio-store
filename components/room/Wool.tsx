'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { WOOLS } from '@/lib/room';
import { pluck } from './sound';

// Untangle the wool: move the buttons until no two threads cross. Every tangle
// starts from a drawing with no crossings, so there is always a way out.
type P = { x: number; y: number };
type Tangle = { home: P[]; edges: [number, number][] };
const M = 58;
type Board = { w: number; h: number };
const WIDE: Board = { w: 1000, h: 640 }, TALL: Board = { w: 640, h: 880 };
const SIZES = [{ label: 'Little', n: 6 }, { label: 'Middling', n: 9 }, { label: 'Big', n: 13 }];

const side = (a: P, b: P, c: P) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
function crosses(a: P, b: P, c: P, d: P) {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}
const shared = (e: [number, number], f: [number, number]) => e[0] === f[0] || e[0] === f[1] || e[1] === f[0] || e[1] === f[1];

function knots(at: P[], edges: [number, number][]) {
  const tight = new Set<number>();
  let count = 0;
  edges.forEach((e, i) => edges.slice(i + 1).forEach((f, k) => {
    if (!shared(e, f) && crosses(at[e[0]], at[e[1]], at[f[0]], at[f[1]])) { count++; tight.add(i); tight.add(i + 1 + k); }
  }));
  return { count, tight };
}

function make(n: number, { w, h }: Board): Tangle {
  const home: P[] = [];
  for (let tries = 0, gap = 190; home.length < n; tries++) {
    if (tries % 60 === 59) gap *= 0.92;
    const p = { x: M + Math.random() * (w - 2 * M), y: M + Math.random() * (h - 2 * M) };
    if (home.every(q => Math.hypot(p.x - q.x, p.y - q.y) > gap)) home.push(p);
  }
  const pairs: { e: [number, number]; d: number }[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push({ e: [i, j], d: Math.hypot(home[i].x - home[j].x, home[i].y - home[j].y) });
  pairs.sort((a, b) => a.d - b.d);
  const edges: [number, number][] = [], ends = Array<number>(n).fill(0);
  for (const { e } of pairs) {
    if (edges.length >= Math.round(n * 1.55)) break;
    if (ends[e[0]] > 3 || ends[e[1]] > 3) continue;
    if (edges.some(f => !shared(e, f) && crosses(home[e[0]], home[e[1]], home[f[0]], home[f[1]]))) continue;
    edges.push(e); ends[e[0]]++; ends[e[1]]++;
  }
  return { home, edges };
}

/** Round a ring in a random order, until it's properly tangled. */
function jumble({ home, edges }: Tangle, { w, h }: Board): P[] {
  const n = home.length;
  let best: P[] = home, most = -1;
  for (let t = 0; t < 40; t++) {
    const order = home.map((_, i) => i).sort(() => Math.random() - 0.5);
    const at = order.map(k => ({ x: w / 2 + Math.cos((k / n) * 2 * Math.PI + 0.4) * (w / 2 - M - 12), y: h / 2 + Math.sin((k / n) * 2 * Math.PI + 0.4) * (h / 2 - M) }));
    const c = knots(at, edges).count;
    if (c > most) { most = c; best = at; }
    if (c >= n * 0.9) break;
  }
  return best;
}

const DONE = ['Untangled. The cat has seen nothing.', 'All smooth. That was lovely to watch.', 'Not a knot in sight.', 'Wound up beautifully, in the good way.', 'Every thread has somewhere to be.', 'Order has been restored to the wool.'];

export default function Wool({ sound }: { sound: boolean }) {
  const [size, setSize] = useState(0);
  const [board, setBoard] = useState(WIDE);
  const [tangle, setTangle] = useState<Tangle | null>(null);
  const [at, setAt] = useState<P[]>([]);
  const [held, setHeld] = useState<number | null>(null);
  const glide = useRef(0);
  const svg = useRef<SVGSVGElement>(null);
  const [line, setLine] = useState(0);

  const start = useCallback((k: number) => {
    cancelAnimationFrame(glide.current);
    const b = window.innerWidth < 640 && window.innerHeight > window.innerWidth ? TALL : WIDE, t = make(SIZES[k].n, b);
    setBoard(b);
    setSize(k); setTangle(t); setAt(jumble(t, b)); setLine(l => (l + 1 + Math.floor(Math.random() * (DONE.length - 1))) % DONE.length);
  }, []);
  useEffect(() => { start(0); return () => cancelAnimationFrame(glide.current); }, [start]);

  const { count, tight } = useMemo(() => tangle ? knots(at, tangle.edges) : { count: 0, tight: new Set<number>() }, [at, tangle]);
  const free = tangle ? tangle.edges.length - tight.size : 0;
  const before = useRef(free);
  useEffect(() => {
    if (sound && free > before.current) pluck(free);
    before.current = free;
  }, [free, sound]);

  if (!tangle) return <div className="rm-board" />;
  const done = count === 0;

  const place = (i: number, x: number, y: number) => setAt(a => a.map((p, k) => k === i ? { x: Math.max(30, Math.min(board.w - 30, x)), y: Math.max(30, Math.min(board.h - 30, y)) } : p));
  const move = (e: PointerEvent) => {
    if (held === null || !svg.current) return;
    const m = svg.current.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    place(held, p.x, p.y);
  };
  const nudge = (e: KeyboardEvent, i: number) => {
    const d = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key];
    if (!d) return;
    e.preventDefault();
    place(i, at[i].x + d[0], at[i].y + d[1]);
  };
  // Put the button that is furthest from its untangled spot back where it goes.
  const help = () => {
    const far = at.map((p, i) => Math.hypot(p.x - tangle.home[i].x, p.y - tangle.home[i].y));
    const i = far.indexOf(Math.max(...far));
    const from = at[i], to = tangle.home[i], began = performance.now();
    const quick = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 550;
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - began) / quick)), k = t * t * (3 - 2 * t);
      place(i, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k);
      if (t < 1) glide.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(glide.current);
    glide.current = requestAnimationFrame(step);
  };

  return (
    <div>
      <p className="rm-how">Drag the buttons until no threads cross. Loose threads turn gold.</p>
      <svg ref={svg} className={`rm-board${board === TALL ? ' is-tall' : ''}`} viewBox={`0 0 ${board.w} ${board.h}`} role="group" aria-label="The tangled wool"
        onPointerMove={move} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)}>
        {tangle.edges.map(([a, b], i) => {
          const loose = !tight.has(i), d = { x1: at[a].x, y1: at[a].y, x2: at[b].x, y2: at[b].y };
          return (
            <g key={i} strokeLinecap="round">
              <line {...d} stroke="#12050F" strokeOpacity=".35" strokeWidth="13" transform="translate(3 6)" />
              <line {...d} className="rm-yarn" stroke={loose ? '#E9B949' : '#8C6A86'} strokeWidth="12" />
              <line {...d} stroke={loose ? '#FFF0BF' : '#C7AFC3'} strokeOpacity=".7" strokeWidth="4" strokeDasharray="3 9" />
            </g>
          );
        })}
        {at.map((p, i) => (
          <g key={i} className="rm-pin" style={{ transform: `translate(${p.x}px, ${p.y}px)` }} tabIndex={0} role="button" aria-label={`Button ${i + 1}. Use the arrow keys to move it.`}
            onPointerDown={e => { cancelAnimationFrame(glide.current); svg.current?.setPointerCapture(e.pointerId); setHeld(i); }} onKeyDown={e => nudge(e, i)}>
            <circle r="52" fill="transparent" />
            <g className={held === i ? 'is-held' : ''}>
              <circle r="29" cy="5" fill="#12050F" fillOpacity=".4" />
              <circle r="29" fill={WOOLS[(i * 3 + 2) % WOOLS.length]} stroke="#fff" strokeOpacity=".5" strokeWidth="2.500" />
              <circle r="20" fill="none" stroke="#12050F" strokeOpacity=".28" strokeWidth="3" />
              <g fill="#12050F" fillOpacity=".6"><circle cx="-6" cy="-6" r="3.500" /><circle cx="6" cy="-6" r="3.500" /><circle cx="-6" cy="6" r="3.500" /><circle cx="6" cy="6" r="3.500" /></g>
            </g>
          </g>
        ))}
      </svg>
      <p className="rm-say" role="status">{done ? DONE[line] : count === 1 ? 'One crossing left' : `${count} crossings left`}</p>
      <div className="rm-row">
        {done && <button type="button" className="rm-btn is-main" onClick={() => start(size)}>Another tangle</button>}
        {!done && <button type="button" className="rm-btn" onClick={help}>Move one for me</button>}
        <span className="rm-group" role="group" aria-label="Size of tangle">
          {SIZES.map((s, k) => <button key={s.label} type="button" className="rm-btn" aria-pressed={size === k} onClick={() => start(k)}>{s.label}</button>)}
        </span>
      </div>
    </div>
  );
}
