'use client';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { VIEWS, type Sky, type View } from '@/lib/room';
import { loadPhoto, photo } from './gl';
import { pluck } from './sound';

// Jigsaws made from the photographs outside the window. Pieces click in when
// they're close, and never come loose again.
type Piece = { cx: number; cy: number; x: number; y: number; art: HTMLCanvasElement; home: boolean };
const W = 900, H = 600, SIZES = [{ label: '12 pieces', c: 4, r: 3 }, { label: '24', c: 6, r: 4 }, { label: '54', c: 9, r: 6 }];
const SKIES: Sky[] = ['day', 'dusk', 'night'];
const DONE = ['The whole picture. Lovely.', 'Every last piece. None under the sofa.', 'All there. Have a minute with it.', 'Finished, edges and all.', 'You could frame that.'];

/** One side of a piece, from 0,0 along to len,0, with a tab standing out by `bump`. */
function edge(p: Path2D, at: (x: number, y: number) => [number, number], len: number, bump: number) {
  const c = (a: number[]) => { const [x1, y1] = at(a[0] * len, a[1] * bump), [x2, y2] = at(a[2] * len, a[3] * bump), [x, y] = at(a[4] * len, a[5] * bump); p.bezierCurveTo(x1, y1, x2, y2, x, y); };
  if (bump) [[0.2, 0, 0.45, 0.12, 0.4, -0.12], [0.36, -0.34, 0.3, -0.62, 0.36, -0.82], [0.42, -1.04, 0.58, -1.04, 0.64, -0.82], [0.7, -0.62, 0.64, -0.34, 0.6, -0.12], [0.55, 0.12, 0.8, 0, 1, 0]].forEach(c);
  else p.lineTo(...at(len, 0));
}

export default function Jigsaw({ files, view, sky, sound }: { files: string; view: View; sky: Sky; sound: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(0);
  const [pick, setPick] = useState({ view, sky });
  const [ghost, setGhost] = useState(true);
  const [left, setLeft] = useState(-1);
  const [line, setLine] = useState('');
  const [tall, setTall] = useState(false);
  const game = useRef<{ pieces: Piece[]; held: Piece | null; dx: number; dy: number; img: ImageBitmap | null; pad: number }>({ pieces: [], held: null, dx: 0, dy: 0, img: null, pad: 0 });
  const board = tall ? { w: 960, h: 1420, x: 30, y: 30 } : { w: 1500, h: 760, x: 300, y: 80 };

  const draw = useCallback(() => {
    const el = canvas.current, g = game.current;
    if (!el || !g.img) return;
    const c = el.getContext('2d')!, k = el.width / board.w;
    c.setTransform(k, 0, 0, k, 0, 0);
    const wood = c.createLinearGradient(0, 0, 0, board.h); wood.addColorStop(0, '#6B3C1F'); wood.addColorStop(1, '#40210F');
    c.fillStyle = wood; c.fillRect(0, 0, board.w, board.h);
    c.fillStyle = 'rgba(20,6,2,.42)'; c.fillRect(board.x - 8, board.y - 8, W + 16, H + 16);
    c.fillStyle = '#2A1509'; c.fillRect(board.x, board.y, W, H);
    if (ghost) { c.globalAlpha = 0.2; c.drawImage(g.img, board.x, board.y, W, H); c.globalAlpha = 1; }
    for (const p of [...g.pieces.filter(p => p.home), ...g.pieces.filter(p => !p.home && p !== g.held), ...(g.held ? [g.held] : [])]) {
      c.save();
      if (!p.home) { c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = (p === g.held ? 22 : 9) * k; c.shadowOffsetY = (p === g.held ? 12 : 4) * k; }
      c.drawImage(p.art, p.x - g.pad, p.y - g.pad, p.art.width / 2, p.art.height / 2);
      c.restore();
    }
  }, [board.h, board.w, board.x, board.y, ghost]);

  useEffect(() => { setTall(window.innerWidth < 700 && window.innerHeight > window.innerWidth); }, []);
  useEffect(() => {
    let gone = false;
    setLine('');
    loadPhoto(photo(files, pick.view, pick.sky)).then(img => {
      if (gone) return;
      const { c: C, r: R } = SIZES[size], w = W / C, h = H / R, b = Math.min(w, h) * 0.24, pad = Math.ceil(b * 1.2);
      const across = Array.from({ length: R + 1 }, () => Array.from({ length: C }, () => (Math.random() < 0.5 ? -1 : 1)));
      const down = Array.from({ length: R }, () => Array.from({ length: C + 1 }, () => (Math.random() < 0.5 ? -1 : 1)));
      const pieces: Piece[] = [];
      for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
        const art = document.createElement('canvas'); art.width = (w + pad * 2) * 2; art.height = (h + pad * 2) * 2;
        const k = art.getContext('2d')!, p = new Path2D(); k.scale(2, 2); k.translate(pad, pad);
        p.moveTo(0, 0);
        edge(p, (a, o) => [a, o], w, y ? across[y][x] * b : 0);
        edge(p, (a, o) => [w - o, a], h, x < C - 1 ? down[y][x + 1] * b : 0);
        edge(p, (a, o) => [w - a, h + o], w, y < R - 1 ? across[y + 1][x] * b : 0);
        edge(p, (a, o) => [-o, h - a], h, x ? -down[y][x] * b * -1 : 0);
        p.closePath();
        k.save(); k.clip(p); k.drawImage(img, -x * w, -y * h, W, H); k.restore();
        k.save(); k.clip(p); k.lineWidth = 2.4; k.strokeStyle = 'rgba(255,255,255,.42)'; k.translate(0.9, 0.9); k.stroke(p); k.translate(-1.8, -1.8); k.strokeStyle = 'rgba(0,0,0,.45)'; k.stroke(p); k.restore();
        pieces.push({ cx: board.x + x * w, cy: board.y + y * h, x: 0, y: 0, art, home: false });
      }
      // Laid out in the space around the frame, shuffled
      const spots: [number, number][] = [];
      const zones = tall ? [[20, H + 60, board.w - 20, board.h - 10]] : [[14, 30, board.x - 14, board.h - 20], [board.x + W + 14, 30, board.w - 14, board.h - 20]];
      const each = Math.ceil(pieces.length / zones.length);
      zones.forEach(([x0, y0, x1, y1]) => { const zw = x1 - x0, zh = y1 - y0, cols = Math.max(1, Math.round(Math.sqrt((each * zw * h) / (zh * w)))), rows = Math.ceil(each / cols); for (let i = 0; i < each; i++) spots.push([x0 + (cols > 1 ? ((i % cols) / (cols - 1)) * (zw - w) : (zw - w) / 2), y0 + (rows > 1 ? (Math.floor(i / cols) / (rows - 1)) * (zh - h) : 0)]); });
      spots.sort(() => Math.random() - 0.5);
      pieces.forEach((p, i) => { p.x = spots[i][0] + (Math.random() - 0.5) * 12; p.y = spots[i][1] + (Math.random() - 0.5) * 12; });
      game.current = { pieces: pieces.sort(() => Math.random() - 0.5), held: null, dx: 0, dy: 0, img, pad };
      setLeft(pieces.length);
    }).catch(() => setLine('The picture didn’t load. Try another one.'));
    return () => { gone = true; };
    // A new picture, size or shape of board starts a new jigsaw.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, pick, size, tall]);
  useEffect(() => {
    const el = canvas.current!, fit = () => { const w = Math.round(el.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1)), h = Math.round((w * board.h) / board.w); if (w && (el.width !== w || el.height !== h)) { el.width = w; el.height = h; } draw(); };
    fit(); const o = new ResizeObserver(fit); o.observe(el); return () => o.disconnect();
  }, [draw, board.h, board.w, left]);

  const at = (e: PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(), k = board.w / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k] as const; };
  const settle = (p: Piece) => {
    p.x = p.cx; p.y = p.cy; p.home = true;
    const n = game.current.pieces.filter(q => !q.home).length;
    setLeft(n); draw();
    if (sound) pluck(n % 8, 0.12);
    if (!n) { setLine(DONE[Math.floor(Math.random() * DONE.length)]); if (sound) [2, 4, 5, 7].forEach((s, i) => setTimeout(() => pluck(s), 150 + i * 140)); }
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = game.current, [x, y] = at(e), { c: C, r: R } = SIZES[size], w = W / C, h = H / R;
    const p = [...g.pieces].reverse().find(q => !q.home && x > q.x - 8 && x < q.x + w + 8 && y > q.y - 8 && y < q.y + h + 8);
    if (!p) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    g.pieces = [...g.pieces.filter(q => q !== p), p]; g.held = p; g.dx = x - p.x; g.dy = y - p.y; draw();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = game.current, p = g.held; if (!p) return;
    const [x, y] = at(e), w = W / SIZES[size].c, h = H / SIZES[size].r;
    p.x = Math.max(-w / 3, Math.min(board.w - w * 0.66, x - g.dx)); p.y = Math.max(-h / 3, Math.min(board.h - h * 0.66, y - g.dy)); draw();
  };
  const up = () => { const g = game.current, p = g.held; g.held = null; if (!p) return; if (Math.hypot(p.x - p.cx, p.y - p.cy) < Math.min(W / SIZES[size].c, H / SIZES[size].r) * 0.3) settle(p); else draw(); };
  const help = () => { const p = game.current.pieces.find(q => !q.home); if (p) settle(p); };
  const another = () => { const all = VIEWS.filter(([v]) => v !== 'north').flatMap(([v]) => SKIES.map(s => ({ view: v, sky: s }))).filter(p => p.view !== pick.view || p.sky !== pick.sky); setPick(all[Math.floor(Math.random() * all.length)]); };

  return (
    <div>
      <p className="rm-how">The views from the window, in pieces. Each one clicks in when it’s close.</p>
      <canvas ref={canvas} className="rm-play" style={{ aspectRatio: `${board.w} / ${board.h}`, width: `min(100%, calc((100dvh - 300px) * ${(board.w / board.h).toFixed(3)}))`, minWidth: tall ? '100%' : undefined, margin: '0 auto' }} role="img" aria-label={`A jigsaw with ${Math.max(0, left)} pieces still to place`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <p className="rm-say" role="status">{line}</p>
      <div className="rm-row">
        {left ? <><button type="button" className="rm-btn" onClick={help}>Place one for me</button><button type="button" className="rm-btn" aria-pressed={ghost} onClick={() => setGhost(g => !g)}>Faint picture</button></> : null}
        <button type="button" className={`rm-btn${left ? '' : ' is-main'}`} onClick={another}>Another picture</button>
        <div className="rm-group" role="group" aria-label="Pieces">{SIZES.map((s, i) => <button key={s.label} type="button" className="rm-btn" aria-pressed={size === i} onClick={() => setSize(i)}>{s.label}</button>)}</div>
      </div>
    </div>
  );
}
