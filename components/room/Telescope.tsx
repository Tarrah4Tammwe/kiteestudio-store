'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { OWN, type OwnSky } from '@/lib/room';
import { CLOSER, GROUPS, SKIES, type Closer, type Constellation } from './skies';
import { CLOSEST, RAD, View, WIDEST, clamp, dir, dot, loadStars, openSky, plainSky, unpack, whereIs, type Aim, type Catalogue, type Painted, type Vec } from './sky';
import { pluck } from './sound';

type Join = [number, number];
type Shape = Constellation & { vec: Vec[]; aim: Aim };
const frame = (vec: Vec[]): Aim => {
  const sum = vec.reduce<Vec>((a, v) => [a[0] + v[0], a[1] + v[1], a[2] + v[2]], [0, 0, 0]), n = Math.hypot(...sum) || 1, mid = sum.map(c => c / n) as Vec, [ra, dec] = whereIs(mid);
  return { ra, dec, fov: clamp((Math.acos(clamp(Math.min(...vec.map(v => dot(v, mid))), -1, 1)) / RAD) * 3.1, 13, 74) };
};
const SHAPES: Shape[] = SKIES.map(s => { const vec = s.stars.map(([ra, dec]) => dir(ra, dec)); return { ...s, vec, aim: frame(vec) }; });
const same = (a: Join, b: Join) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
const has = (list: Join[], j: Join) => list.some(k => same(k, j));
const closer = (id?: string) => CLOSER.find(c => c.id === id);
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ownVec = (o: OwnSky) => o.stars.map(s => dir(...unpack(...s)));

/** A constellation's shape, small, for choosing it by. */
function Outline({ vec, joins }: { vec: Vec[]; joins: Join[] }) {
  const pts = useMemo(() => {
    const view = new View().set(frame(vec), 100, 74), at = vec.map(v => view.put(v) ?? [50, 37]);
    const xs = at.map(p => p[0]), ys = at.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(80 / (x1 - x0 || 1), 54 / (y1 - y0 || 1));
    return at.map(([x, y]) => [50 + (x - (x0 + x1) / 2) * k, 37 + (y - (y0 + y1) / 2) * k]);
  }, [vec]);
  return <svg viewBox="0 0 100 74" aria-hidden="true">{joins.map(([a, b], i) => <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} />)}{pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.300" />)}</svg>;
}

export default function Telescope({ files, sound, lit, own, onLit, onOwn }: { files: string; sound: boolean; lit: string[]; own: OwnSky[]; onLit: (id: string) => void; onOwn: (own: OwnSky[]) => void }) {
  const [now, setNow] = useState<Shape>(() => { const left = SHAPES.filter(s => !lit.includes(s.id)); return lit.length ? (left.length ? left : SHAPES)[Math.floor(Math.random() * (left.length || SHAPES.length))] : SHAPES[0]; });
  const [drawn, setDrawn] = useState<Join[]>([]);
  const [from, setFrom] = useState<number | null>(null);
  const [mine, setMine] = useState<{ stars: [number, number][]; joins: Join[] } | null>(null);
  const [name, setName] = useState('');
  const [look, setLook] = useState<Closer | null>(null);
  const [menu, setMenu] = useState(false);
  const [state, setState] = useState<'loading' | 'ready' | 'broken'>('loading');
  const [moved, setMoved] = useState(false);
  const stage = useRef<HTMLDivElement>(null), back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null), keys = useRef<HTMLDivElement>(null);
  const aim = useRef<Aim>({ ...now.aim, fov: Math.min(WIDEST, now.aim.fov * 2.2) }), view = useRef(new View()), sky = useRef<Catalogue | null>(null);
  const glide = useRef<{ a: Aim; b: Aim; t0: number; ms: number; then?: () => void } | null>(null), push = useRef<[number, number]>([0, 0]), touched = useRef(0);
  const hands = useRef(new Map<number, { x: number; y: number }>()), hold = useRef<{ x: number; y: number; star: number | null; moved: boolean; t: number } | null>(null), pointer = useRef<[number, number] | null>(null);
  const bloom = useRef(0);
  const done = !mine && (lit.includes(now.id) && !drawn.length || now.joins.every(j => has(drawn, j)));
  const live = useRef({ now, drawn, from, mine, own, lit, done, look });
  live.current = { now, drawn, from, mine, own, lit, done, look };

  /** A constellation's place, moved up a little so the words underneath don't cover it. */
  const above = useCallback((a: Aim): Aim => { const { w, h } = view.current, tall = h > w * 1.2, fov = Math.min(WIDEST, a.fov * (tall ? 1.05 : 1.34)); return { ...a, fov, dec: clamp(a.dec - fov * (tall ? 0.16 : 0.13), -86, 89) }; }, []);
  /** Swing the telescope round to somewhere. */
  const go = useCallback((b: Aim, then?: () => void) => {
    const a = { ...aim.current }, far = Math.acos(clamp(dot(dir(a.ra, a.dec), dir(b.ra, b.dec)), -1, 1)) / RAD;
    push.current = [0, 0];
    if (calm()) { aim.current = { ...b }; then?.(); return; }
    glide.current = { a, b: { ...b, ra: a.ra + ((b.ra - a.ra + 540) % 360) - 180 }, t0: performance.now(), ms: 1100 + far * 14, then };
  }, []);

  // The sky, and everything drawn over it.
  useEffect(() => {
    let raf = 0, over = false, paint: Painted | null = null, last = 0, drew = 0;
    const box = stage.current!, a = back.current!, b = front.current!, g = b.getContext('2d')!, still = calm();
    const css = getComputedStyle(box), body = css.fontFamily, display = css.getPropertyValue('--font-display') || 'Georgia, serif';
    let shoot = { t0: performance.now() + 6000, x: 0.3, y: 0.2, a: 0.5, l: 0.3 };
    const segment = (p: [number, number] | null, q: [number, number] | null, gap: number, k = 1): [number, number, number, number] | null => {
      if (!p || !q) return null; const dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy); if (n < 2) return null; gap = Math.min(gap, n * 0.28);
      return [p[0] + (dx / n) * gap, p[1] + (dy / n) * gap, p[0] + (dx / n) * (gap + (n - gap * 2) * k), p[1] + (dy / n) * (gap + (n - gap * 2) * k)];
    };
    const line = (s: [number, number, number, number] | null) => { if (s) { g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke(); } };
    const golden = (vec: Vec[], joins: Join[], strength: number, tint = '255, 214, 138', upTo = 1) => {
      const v = view.current, at = vec.map(p => v.put(p)); if (at.every(p => !p || p[0] < -200 || p[1] < -200 || p[0] > v.w + 200 || p[1] > v.h + 200)) return;
      g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
      const segs = joins.map(([i, j], n) => segment(at[i], at[j], 8, clamp(upTo * joins.length - n, 0, 1)));
      for (const [w, o] of [[14, 0.05], [7, 0.1], [3.2, 0.24], [1.5, 0.9]]) { g.lineWidth = w; g.strokeStyle = `rgba(${tint}, ${o * strength})`; segs.forEach(line); }
      g.globalCompositeOperation = 'source-over';
    };
    const middle = (vec: Vec[]): [number, number] | null => { const m = frame(vec); return view.current.put(dir(m.ra, m.dec)); };
    // Labels wait until the end, then go on in order of importance, and any that would land on another is left off.
    type Label = { text: string; x: number; y: number; font: string; size: number; colour: string; align: CanvasTextAlign; rank: number };
    let labels: Label[] = [];
    const words = (rank: number, text: string, x: number, y: number, size: number, style: string, colour: string, align: CanvasTextAlign = 'center') => { labels.push({ rank, text, x, y, size, font: style.replace('$', `${size}px`), colour, align }); };
    const write = () => {
      const taken: [number, number, number, number][] = []; g.shadowColor = 'rgba(4, 5, 24, .95)'; g.shadowBlur = 7;
      for (const l of labels.sort((p, q) => p.rank - q.rank)) {
        g.font = l.font; g.textAlign = l.align; const n = g.measureText(l.text).width, x = l.align === 'center' ? l.x - n / 2 : l.align === 'right' ? l.x - n : l.x, y = l.y - l.size * 0.8;
        if (taken.some(([a, b, c, d]) => x < c && x + n > a && y < d && y + l.size > b)) continue;
        taken.push([x - 4, y - 2, x + n + 4, y + l.size + 2]); g.fillStyle = l.colour; g.fillText(l.text, l.x, l.y);
      }
      g.shadowBlur = 0; labels = [];
    };

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const l = live.current, dt = Math.min(60, t - last), m = glide.current; last = t;
      if (m) {
        const k = clamp((t - m.t0) / m.ms, 0, 1), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
        const far = clamp(Math.abs(m.a.ra - m.b.ra) + Math.abs(m.a.dec - m.b.dec), 0, 90) / 90;
        aim.current = { ra: m.a.ra + (m.b.ra - m.a.ra) * e, dec: m.a.dec + (m.b.dec - m.a.dec) * e, fov: Math.min(WIDEST, Math.exp(Math.log(m.a.fov) * (1 - e) + Math.log(m.b.fov) * e) * (1 + Math.sin(Math.PI * k) * far * 0.8)) };
        if (k === 1) { glide.current = null; m.then?.(); }
        drew = 0;
      } else if (Math.abs(push.current[0]) + Math.abs(push.current[1]) > 0.002 && !hold.current) {
        turn(push.current[0] * dt, push.current[1] * dt); const slow = Math.exp(-dt / 320); push.current = [push.current[0] * slow, push.current[1] * slow]; drew = 0;
      }
      // Nothing moving but the twinkle: half the frames will do.
      if (!sky.current) return;
      if (t - drew < 30 && !hold.current && t - bloom.current > 3000 && t - touched.current > 400) return;
      drew = t;
      const w = box.clientWidth, h = box.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (!w) return;
      for (const c of [a, b]) if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const v = view.current.set(aim.current, w, h);
      if (l.look && document.hidden) return;
      paint?.(v, aim.current, t / 1000, dpr, still);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      if (!paint) plainSky(g, v, sky.current);

      // A shooting star, now and then.
      if (!still) {
        const k = (t - shoot.t0) / 1100;
        if (k > 1) shoot = { t0: t + 12000 + Math.random() * 22000, x: 0.15 + Math.random() * 0.7, y: 0.05 + Math.random() * 0.4, a: 0.3 + Math.random() * 2.4, l: 0.18 + Math.random() * 0.2 };
        else if (k > 0) {
          const n = Math.max(w, h) * shoot.l, x = shoot.x * w + Math.cos(shoot.a) * n * k, y = shoot.y * h + Math.sin(shoot.a) * n * k, z = n * 0.34 * Math.sin(Math.PI * k), tail = g.createLinearGradient(x, y, x - Math.cos(shoot.a) * z, y - Math.sin(shoot.a) * z);
          tail.addColorStop(0, `rgba(255, 255, 255, ${0.75 * Math.sin(Math.PI * k)})`); tail.addColorStop(1, 'rgba(180, 205, 255, 0)');
          g.strokeStyle = tail; g.lineWidth = 1.8; g.lineCap = 'round'; line([x, y, x - Math.cos(shoot.a) * z, y - Math.sin(shoot.a) * z]);
        }
      }

      const wide = aim.current.fov, near = (p: [number, number] | null) => (p ? 1 - clamp(Math.hypot((p[0] - w / 2) / (w * 0.62), (p[1] - h / 2) / (h * 0.62)), 0, 1) : 0);
      const small = `600 $ ${body}`, names = `italic 600 $ ${display}`, big = w < 700 ? 19 : 22;
      // Everything they've already joined up, and the names of the rest.
      for (const s of SHAPES) {
        if (!l.mine && s === l.now) continue;
        const on = l.lit.includes(s.id), mid = v.put(dir(s.aim.ra, s.aim.dec)), n = near(mid); if (!mid) continue;
        if (on) golden(s.vec, s.joins, l.mine ? 0.3 : 0.5); else if (n > 0.05 && !l.mine) { g.lineWidth = 1; g.strokeStyle = `rgba(178, 196, 255, ${0.17 * Math.min(1, n * 2)})`; s.joins.forEach(([i, j]) => line(segment(v.put(s.vec[i]), v.put(s.vec[j]), 7))); }
        if (n > 0.08 && wide > 16 && !l.mine) words(3, s.name, mid[0], mid[1], big, names, on ? `rgba(255, 226, 164, ${Math.min(0.95, n * 2)})` : `rgba(205, 216, 255, ${Math.min(0.72, n * 1.7)})`);
      }
      for (const o of l.own) { const vec = ownVec(o), mid = middle(vec); golden(vec, o.joins, 0.62, '255, 176, 200'); if (mid && near(mid) > 0.05) words(2, o.name, mid[0], mid[1] + 26, big, names, `rgba(255, 208, 222, ${Math.min(0.95, near(mid) * 2)})`); }
      if (wide < 62 && !l.mine) for (const c of CLOSER) { const p = v.put(dir(...c.at)); if (p && near(p) > 0.03 && !l.look) words(4, c.name, p[0], p[1] + Math.max(20, (c.wide / wide) * v.half * 0.8 + 14), 13, small, `rgba(232, 214, 255, ${Math.min(0.85, near(p) * 2)})`); }

      // The one they're joining.
      const act = l.mine ? { vec: l.mine.stars.map(s => dir(...unpack(...s))), joins: [] as Join[], drawn: l.mine.joins } : { vec: l.now.vec, joins: l.now.joins, drawn: l.done ? l.now.joins : l.drawn };
      const at = act.vec.map(p => v.put(p)), age = (t - bloom.current) / 1000;
      if (!l.done) { g.lineWidth = 2; g.lineCap = 'round'; g.setLineDash([1, 8]); g.strokeStyle = 'rgba(222, 230, 255, .78)'; act.joins.filter(j => !has(l.drawn, j)).forEach(([i, j]) => line(segment(at[i], at[j], 12))); g.setLineDash([]); }
      const swell = l.done && age < 2.6 && !still ? 1 + Math.sin(Math.min(1, age / 2.6) * Math.PI) * 1.1 : 1;
      golden(act.vec, act.drawn, (l.done ? 0.85 : 1) * swell);
      const next = l.from === null || l.mine ? [] : l.now.joins.filter(j => j.includes(l.from!) && !has(l.drawn, j)).map(([i, j]) => (i === l.from ? j : i));
      at.forEach((p, i) => {
        if (!p) return;
        if (l.done) { if (swell > 1) { const r = 9 + age * 26; g.strokeStyle = `rgba(255, 226, 160, ${clamp(0.6 - age / 3, 0, 1)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.stroke(); } return; }
        const pen = i === l.from, soon = next.includes(i), pulse = still ? 0.5 : 0.5 + 0.5 * Math.sin(t / 420);
        g.lineWidth = pen ? 2.4 : 1.4; g.strokeStyle = pen ? 'rgba(255, 224, 138, 1)' : soon ? `rgba(255, 224, 138, ${0.45 + pulse * 0.4})` : 'rgba(214, 224, 255, .42)';
        g.beginPath(); g.arc(p[0], p[1], pen ? 13 : soon ? 11 + pulse * 3 : 10, 0, 7); g.stroke();
      });
      if (l.from !== null && at[l.from] && pointer.current && !l.done) { g.lineWidth = 1.6; g.strokeStyle = 'rgba(255, 224, 138, .5)'; line(segment(at[l.from], pointer.current, 13)); }
      const here = v.put(dir(l.now.aim.ra, l.now.aim.dec)) ?? [0, 0];
      if (!l.mine) l.now.stars.forEach((s, i) => { const p = at[i]; if (!p || !s[3]) return; const left = p[0] < here[0]; words(1, s[3], p[0] + (left ? -17 : 17), p[1] + 5, 13, small, l.done ? 'rgba(255, 240, 208, .95)' : 'rgba(220, 228, 255, .8)', left ? 'right' : 'left'); });
      if (l.done) words(0, l.now.name, here[0], Math.max(...at.map(p => p?.[1] ?? 0)) + (w < 700 ? 44 : 58), w < 700 ? 34 : 48, `700 $ ${display}`, '#FFE9B5');
      write();
      // Buttons for the keyboard sit on the stars.
      keys.current?.childNodes.forEach((n, i) => { const p = at[i]; if (n instanceof HTMLElement) n.style.transform = p ? `translate(${p[0] - 22}px, ${p[1] - 22}px)` : 'translate(-99px, -99px)'; });
    };
    const lost = (e: Event) => { e.preventDefault(); paint = null; };
    a.addEventListener('webglcontextlost', lost);
    (async () => {
      try {
        sky.current = await loadStars(`${files}/sky/stars.bin`);
        const p = await openSky(a, files, sky.current).catch(() => null);
        if (over) return;
        paint = p; setState('ready'); go(above(live.current.now.aim));
      } catch { if (!over) setState('broken'); }
    })();
    raf = requestAnimationFrame(tick);
    return () => { over = true; cancelAnimationFrame(raf); a.removeEventListener('webglcontextlost', lost); };
    // Opened once. Everything that changes reaches it through `live`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Drag by a number of pixels. */
  const turn = (dx: number, dy: number) => {
    const a = aim.current, per = ((view.current.t * 2) / view.current.half) / RAD;
    a.dec = clamp(a.dec + dy * per, -89, 89); a.ra = (a.ra + (dx * per) / Math.max(0.16, Math.cos(a.dec * RAD)) + 360) % 360; touched.current = performance.now();
  };
  /** Closer or further, keeping whatever is under the finger where it is. */
  const zoom = useCallback((by: number, x?: number, y?: number) => {
    const a = aim.current, v = view.current, px = x ?? v.w / 2, py = y ?? v.h / 2, was = whereIs(v.find(px, py));
    glide.current = null; a.fov = clamp(a.fov * by, CLOSEST, WIDEST); v.set(a, v.w, v.h); touched.current = performance.now();
    if (x !== undefined && Math.abs(a.dec) < 75) { const is = whereIs(v.find(px, py)); a.ra = (a.ra + ((was[0] - is[0] + 540) % 360) - 180 + 360) % 360; a.dec = clamp(a.dec + was[1] - is[1], -89, 89); }
  }, []);
  useEffect(() => {
    const el = stage.current!, wheel = (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0022), e.clientX - r.left, e.clientY - r.top); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [zoom]);

  const choose = (s: Shape) => { setMine(null); setNow(s); setDrawn([]); setFrom(null); setMenu(false); setLook(null); bloom.current = 0; go(above(s.aim)); };
  const another = () => { const left = SHAPES.filter(s => s.id !== now.id && !lit.includes(s.id)), list = left.length ? left : SHAPES.filter(s => s.id !== now.id); choose(list[Math.floor(Math.random() * list.length)]); };
  const lookAt = (c: Closer) => { setMenu(false); setMine(null); go({ ra: c.at[0], dec: c.at[1], fov: Math.max(CLOSEST, c.wide * 1.5) }, () => setLook(c)); };
  const leave = () => { if (look) go(look.id === now.look ? above(now.aim) : { ra: look.at[0], dec: look.at[1], fov: 34 }); setLook(null); };

  // Set straight away as well as on the next render, so quick taps never use an old one.
  const pen = (i: number | null) => { live.current.from = i; setFrom(i); };
  /** Join two stars of the real constellation, if they belong together. */
  const joinUp = (a: number, b: number): boolean => {
    const j: Join = [a, b], l = live.current; if (!has(l.now.joins, j)) return false;
    const next = has(l.drawn, j) ? l.drawn : [...l.drawn, j], all = l.now.joins.every(k => has(next, k));
    live.current = { ...l, drawn: next, from: all ? null : b }; setDrawn(next); setFrom(all ? null : b);
    if (sound) pluck(next.length % 8, 0.1);
    if (all) { bloom.current = performance.now(); pointer.current = null; onLit(l.now.id); go(above(l.now.aim)); if (sound) [0, 2, 4, 5, 7].forEach((s, t) => setTimeout(() => pluck(s, 0.13), 180 + t * 170)); }
    return true;
  };
  const tapStar = (i: number) => {
    const l = live.current; if (l.done) return;
    if (l.from === null || l.from === i) { pen(l.from === i ? null : i); if (sound) pluck(i % 8, 0.07); return; }
    if (!joinUp(l.from, i)) { pen(i); if (sound) pluck(i % 8, 0.07); }
  };
  /** Stars sit close together, so a tap goes to the nearest, and to one that finishes a line first. */
  const starNear = (x: number, y: number, reach: number): number | null => {
    const l = live.current; if (l.mine || l.done) return null;
    const by = l.now.vec.map(v => { const p = view.current.put(v); return p ? Math.hypot(p[0] - x, p[1] - y) : 1e9; }), close = by.map((_, i) => i).filter(i => by[i] < reach).sort((a, b) => by[a] - by[b]);
    if (!close.length) return null;
    return (l.from === null || close[0] === l.from ? undefined : close.find(i => has(l.now.joins, [l.from!, i]) && !has(l.drawn, [l.from!, i]))) ?? close[0];
  };
  /** Any star in the sky, for making your own. */
  const anyStar = (x: number, y: number): [number, number] | null => {
    const s = sky.current; if (!s) return null; let best = 48, hit = -1; const v = view.current, far = v.find(x, y), faint = 6.1 + Math.log2(60 / aim.current.fov) * 0.9;
    for (let i = 0; i < s.count && s.mag[i] < faint; i++) {
      const at: Vec = [s.vec[i * 3], s.vec[i * 3 + 1], s.vec[i * 3 + 2]]; if (dot(at, far) < 0.9) continue;
      const p = v.put(at)!, d = Math.hypot(p[0] - x, p[1] - y) + Math.max(0, s.mag[i]) * 2; if (d < best) { best = d; hit = i; }
    }
    return hit < 0 ? null : [s.at[hit * 2], s.at[hit * 2 + 1]];
  };
  const tapOwn = (x: number, y: number) => {
    const hit = anyStar(x, y), m = live.current.mine; if (!hit || !m) return;
    let i = m.stars.findIndex(s => s[0] === hit[0] && s[1] === hit[1]); const stars = i < 0 ? [...m.stars, hit] : m.stars; if (i < 0) i = m.stars.length;
    if (stars.length > OWN.stars) return;
    const f = live.current.from; let joins = m.joins;
    if (f !== null && f !== i) joins = has(joins, [f, i]) ? joins.filter(j => !same(j, [f, i])) : joins.length < OWN.joins ? [...joins, [f, i]] : joins;
    if (sound) pluck(i % 8, 0.09);
    live.current.mine = { stars, joins }; setMine({ stars, joins }); pen(f === i ? null : i);
  };

  const spot = (e: PointerEvent): [number, number] => { const r = stage.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return; const [x, y] = spot(e); e.currentTarget.setPointerCapture(e.pointerId);
    hands.current.set(e.pointerId, { x, y }); glide.current = null; push.current = [0, 0]; setMenu(false);
    hold.current = hands.current.size > 1 ? { x, y, star: null, moved: true, t: e.timeStamp } : { x, y, star: starNear(x, y, e.pointerType === 'touch' ? 24 : 18), moved: false, t: e.timeStamp };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const [x, y] = spot(e), h = hold.current, was = hands.current.get(e.pointerId);
    if (!was || !h) { pointer.current = e.pointerType === 'mouse' ? [x, y] : null; return; }
    if (hands.current.size > 1) {
      const other = [...hands.current].find(([id]) => id !== e.pointerId)![1], d0 = Math.hypot(was.x - other.x, was.y - other.y), d1 = Math.hypot(x - other.x, y - other.y);
      hands.current.set(e.pointerId, { x, y }); if (d0 > 8 && d1 > 8) zoom(d0 / d1, (x + other.x) / 2, (y + other.y) / 2); turn((x - was.x) / 2, (y - was.y) / 2); setMoved(true); return;
    }
    if (!h.moved && Math.hypot(x - h.x, y - h.y) < 7) return;
    if (!h.moved && h.star !== null) pen(h.star);
    h.moved = true; hands.current.set(e.pointerId, { x, y });
    if (h.star !== null) {
      // Pressed on a star and drawing: catch each star the line reaches.
      pointer.current = [x, y]; touched.current = performance.now(); const i = starNear(x, y, 22), f = live.current.from;
      if (i !== null && f !== null && i !== f && !has(live.current.drawn, [f, i])) joinUp(f, i);
      return;
    }
    const dt = Math.max(8, e.timeStamp - h.t); h.t = e.timeStamp; turn(x - was.x, y - was.y); push.current = [(x - was.x) / dt, (y - was.y) / dt]; if (!moved) setMoved(true);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const h = hold.current, [x, y] = spot(e); hands.current.delete(e.pointerId); if (hands.current.size || !h) return; hold.current = null;
    if (e.timeStamp - h.t > 90 || calm()) push.current = [0, 0];
    if (e.pointerType !== 'mouse' || h.star !== null) pointer.current = null;
    if (h.moved || e.type === 'pointercancel') return;
    if (mine) return tapOwn(x, y);
    const i = starNear(x, y, e.pointerType === 'touch' ? 34 : 26); if (i !== null) return tapStar(i);
    const by = (v: Vec) => { const p = view.current.put(v); return p ? Math.hypot(p[0] - x, p[1] - y) : 1e9; };
    const c = CLOSER.find(c => by(dir(...c.at)) < Math.max(20, (c.wide / aim.current.fov) * view.current.half * 0.7)); if (c && aim.current.fov < 62) return lookAt(c);
    const s = SHAPES.find(s => s.id !== now.id && by(dir(s.aim.ra, s.aim.dec)) < 38); if (s) choose(s);
  };
  const press = (e: KeyboardEvent) => {
    const step = 60, ways: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (ways[e.key]) { e.preventDefault(); turn(...ways[e.key]); } else if (e.key === '+' || e.key === '=') zoom(0.8); else if (e.key === '-') zoom(1.25);
  };

  const keep = () => { if (!mine?.joins.length) return; const used = mine.stars.map((_, i) => i).filter(i => mine.joins.some(j => j.includes(i))); onOwn([...own, { name: name.trim() || 'Mine', stars: used.map(i => mine.stars[i]), joins: mine.joins.map(j => j.map(i => used.indexOf(i)) as Join) }].slice(-OWN.skies)); setMine(null); setName(''); setFrom(null); if (sound) [0, 2, 4, 7].forEach((s, t) => setTimeout(() => pluck(s, 0.13), t * 170)); };
  const next = closer(now.look);
  return (
    <div className={`rm-tele${state === 'ready' ? ' is-open' : ''}`}>
      <div ref={stage} className="rm-night" tabIndex={0} role="application" aria-label="The night sky. Arrow keys look around, plus and minus zoom." onKeyDown={press} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { if (!hold.current) pointer.current = null; }}>
        <canvas ref={back} aria-hidden="true" /><canvas ref={front} aria-hidden="true" />
        {!mine && !done && <div ref={keys} className="rm-keys">{now.stars.map((s, i) => <button key={`${now.id}${i}`} type="button" aria-label={s[3] ?? `Star ${i + 1}`} aria-pressed={from === i} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tapStar(i); } }} />)}</div>}
      </div>

      {look && <Closeup files={files} at={look} onBack={leave} />}

      {!look && <div className="rm-zoom" role="group" aria-label="Zoom"><button type="button" onClick={() => zoom(0.72)} aria-label="Closer">+</button><button type="button" onClick={() => zoom(1.38)} aria-label="Further away">−</button></div>}

      {!look && !menu && <div className="rm-plate">
        {state === 'broken' ? <p>The sky has clouded over and wouldn’t load. Close this and open it again.</p> : mine ? <>
          <p>Tap any stars you like to join them. Tap the last one again to lift the pen.</p>
          <div className="rm-row"><input className="rm-name" maxLength={OWN.name} value={name} onChange={e => setName(e.target.value)} aria-label="Name your constellation" placeholder="Give it a name" /><button type="button" className="rm-btn is-main" disabled={!mine.joins.length} onClick={keep}>Keep it</button><button type="button" className="rm-btn" onClick={() => { setMine(null); setFrom(null); setName(''); }}>Never mind</button></div>
        </> : <>
          <p role="status">{done ? now.line : <><b>{now.name}.</b> {lit.length ? 'Follow the dotted lines, from star to star.' : `Tap a star, then the next one along the dotted line. Or press and draw.${moved ? '' : ' Drag the sky to look around.'}`}</>}</p>
          <div className="rm-row">
            {done && next && <button type="button" className="rm-btn is-main" onClick={() => lookAt(next)}>Look closer: {next.name.replace('The ', 'the ')}</button>}
            <button type="button" className={`rm-btn${done && !next ? ' is-main' : ''}`} onClick={another}>{done ? 'Another one' : 'Surprise me'}</button>
            <button type="button" className="rm-btn" onClick={() => setMenu(true)}>Choose one</button>
            {own.length < OWN.skies && <button type="button" className="rm-btn" onClick={() => { setMine({ stars: [], joins: [] }); setFrom(null); pointer.current = null; }}>Make my own</button>}
          </div>
        </>}
      </div>}

      {menu && !look && <div className="rm-charts" role="group" aria-label="Point it somewhere">
        <div className="rm-chartop"><h3>Point it somewhere</h3><button type="button" className="rm-btn" onClick={() => setMenu(false)}>Close</button></div>
        {own.length > 0 && <><h4>Yours</h4><div className="rm-chart">{own.map((o, i) => <div key={i} className="is-yours"><button type="button" onClick={() => { setMenu(false); go(above(frame(ownVec(o)))); }}><Outline vec={ownVec(o)} joins={o.joins} />{o.name}</button><button type="button" className="rm-off" onClick={() => onOwn(own.filter((_, n) => n !== i))} aria-label={`Take ${o.name} down`}>Take down</button></div>)}</div></>}
        {GROUPS.map(g => <div key={g}><h4>{g}</h4><div className="rm-chart">{SHAPES.filter(s => s.group === g).map(s => <button key={s.id} type="button" className={lit.includes(s.id) ? 'is-lit' : ''} onClick={() => choose(s)}><Outline vec={s.vec} joins={s.joins} />{s.name}</button>)}</div></div>)}
        <h4>Closer looks</h4><div className="rm-chart">{CLOSER.map((c, i) => <button key={c.id} type="button" onClick={() => lookAt(c)}><i style={{ backgroundImage: `url(${files}/sky/small.webp)`, backgroundPosition: `${(i % 4) * 33.333}% ${Math.floor(i / 4) * 33.333}%` }} />{c.name.replace('The ', '')}</button>)}</div>
        <p className="rm-credit">Star positions: d3-celestial by Olaf Frohn.</p>
      </div>}
    </div>
  );
}

/** One photograph, filling the eyepiece. Drag to look around it. */
function Closeup({ files, at, onBack }: { files: string; at: Closer; onBack: () => void }) {
  const [here, setHere] = useState(false), [[x, y], setPan] = useState([50, 50]);
  const held = useRef<[number, number] | null>(null);
  return (
    <div className={`rm-closeup${here ? ' is-here' : ''}`}>
      <img src={`${files}/sky/${at.id}.webp`} alt={at.name} draggable={false} onLoad={() => setHere(true)} style={{ objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%` }}
        onPointerDown={e => { held.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}
        onPointerMove={e => { const h = held.current; if (!h) return; held.current = [e.clientX, e.clientY]; const r = e.currentTarget.getBoundingClientRect(); setPan(([a, b]) => [clamp(a - ((e.clientX - h[0]) / r.width) * 130, 0, 100), clamp(b - ((e.clientY - h[1]) / r.height) * 130, 0, 100)]); }} />
      <div className="rm-plate is-photo"><h3>{at.name}</h3><p>{at.line}</p><div className="rm-row"><button type="button" className="rm-btn is-main" autoFocus onClick={onBack}>Back to the stars</button><small>Photograph: {at.by}, on Unsplash</small></div></div>
    </div>
  );
}
