'use client';
import { useRef, useState, type PointerEvent } from 'react';
import { QUILT, SHAPES, WOOLS, type Patch } from '@/lib/room';
import QuiltArt, { Square } from './QuiltArt';
import { pluck } from './sound';

export const WOOL_NAMES = ['cream', 'gold', 'orange', 'raspberry', 'plum', 'teal', 'sage', 'navy'];
const blank = (): Patch[] => Array.from({ length: QUILT * QUILT }, (_, i) => [0, 0, (i + Math.floor(i / QUILT)) % 2 ? 0 : 1, 0]);

// The same square seen in a mirror: which way each shape faces afterwards.
const across = (t: number) => [1, 0, 3, 2][t];
const down = (t: number) => [3, 2, 1, 0][t];
const upright = (s: number) => s === 5 || s === 7;

/** The square, plus its three reflections when mirroring is on. */
function spread(i: number, p: Patch, mirror: boolean): [number, Patch][] {
  if (!mirror) return [[i, p]];
  const x = i % QUILT, y = Math.floor(i / QUILT), [s, t, a, b] = p, last = QUILT - 1;
  const at = (cx: number, cy: number, turn: number): [number, Patch] => [cy * QUILT + cx, [s, upright(s) || s === 4 ? t : turn, a, b]];
  return [at(x, y, t), at(last - x, y, across(t)), at(x, last - y, down(t)), at(last - x, last - y, across(down(t)))];
}

function surprise(): Patch[] {
  const some = WOOLS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 4), pick = (n: number) => Math.floor(Math.random() * n);
  const out = blank();
  for (let y = 0; y < QUILT / 2; y++) for (let x = 0; x < QUILT / 2; x++) {
    const a = some[pick(3)], p: Patch = [pick(SHAPES.length), pick(4), a, some.filter(c => c !== a)[pick(3)]];
    if (upright(p[0])) p[1] = 0;
    spread(y * QUILT + x, p, true).forEach(([i, q]) => { out[i] = q; });
  }
  return out;
}

export default function Blanket({ quilt, who, sound, onGive }: { quilt: Patch[] | null; who: string; sound: boolean; onGive: (q: Patch[] | null) => void }) {
  const [cells, setCells] = useState<Patch[]>(quilt ?? blank);
  const [past, setPast] = useState<Patch[][]>([]);
  const [shape, setShape] = useState(2);
  const [turn, setTurn] = useState(0);
  const [a, setA] = useState(4);
  const [b, setB] = useState(1);
  const [mirror, setMirror] = useState(true);
  const board = useRef<SVGSVGElement>(null);
  const last = useRef(-1);
  const [cursor, setCursor] = useState(0);

  const brush: Patch = [shape, turn, a, b];
  const change = (next: Patch[]) => { setPast(p => [...p.slice(-39), cells]); setCells(next); };
  const lay = (i: number, base: Patch[]) => {
    const next = [...base];
    spread(i, brush, mirror).forEach(([k, p]) => { next[k] = p; });
    return next;
  };
  const cellAt = (e: PointerEvent) => {
    const r = board.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * QUILT), y = Math.floor(((e.clientY - r.top) / r.height) * QUILT);
    return x < 0 || y < 0 || x >= QUILT || y >= QUILT ? -1 : y * QUILT + x;
  };
  const stitch = (i: number) => { if (sound) pluck((i % QUILT) + Math.floor(i / QUILT), 0.09); };

  return (
    <div className="rm-quilt">
      <svg ref={board} className="rm-cloth" viewBox="0 0 80 80" tabIndex={0} role="application" aria-label={`Your blanket, ${QUILT} by ${QUILT} squares. Arrow keys move, space lays the square you picked. You are on row ${Math.floor(cursor / QUILT) + 1}, square ${(cursor % QUILT) + 1}.`}
        onPointerDown={e => { const i = cellAt(e); if (i < 0) return; board.current?.setPointerCapture(e.pointerId); last.current = i; setCursor(i); change(lay(i, cells)); stitch(i); }}
        onPointerMove={e => { if (last.current < 0) return; const i = cellAt(e); if (i < 0 || i === last.current) return; last.current = i; setCells(c => lay(i, c)); stitch(i); }}
        onPointerUp={() => { last.current = -1; }} onPointerCancel={() => { last.current = -1; }}
        onKeyDown={e => {
          const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -QUILT, ArrowDown: QUILT }[e.key];
          if (d) { e.preventDefault(); const n = cursor + d; if (n >= 0 && n < QUILT * QUILT && !(Math.abs(d) === 1 && Math.floor(n / QUILT) !== Math.floor(cursor / QUILT))) setCursor(n); }
          if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); change(lay(cursor, cells)); stitch(cursor); }
        }}>
        <QuiltArt quilt={cells} id="rm-board" />
        <rect className="rm-cursor" x={(cursor % QUILT) * 10 + 0.4} y={Math.floor(cursor / QUILT) * 10 + 0.4} width="9.2" height="9.2" fill="none" stroke="#fff" strokeWidth=".8" />
      </svg>
      <div className="rm-tools">
        <p className="rm-how">Pick a shape and two colours, then paint them on.</p>
        <div className="rm-swatches" role="group" aria-label="Shape">
          {SHAPES.map((s, i) => <button key={s} type="button" aria-label={s} title={s} aria-pressed={shape === i} onClick={() => setShape(i)}><svg viewBox="0 0 10 10"><Square p={[i, turn, a, b]} /></svg></button>)}
        </div>
        {([['Main colour', a, setA], ['Second colour', b, setB]] as const).map(([label, value, set]) => (
          <div key={label}>
            <p className="rm-lab">{label}</p>
            <div className="rm-swatches is-dots" role="group" aria-label={label}>
              {WOOLS.map((w, i) => <button key={w} type="button" aria-label={WOOL_NAMES[i]} title={WOOL_NAMES[i]} aria-pressed={value === i} onClick={() => set(i)} style={{ background: w }} />)}
            </div>
          </div>
        ))}
        <div className="rm-row">
          <button type="button" className="rm-btn" onClick={() => setTurn(t => (t + 1) % 4)}>Turn it</button>
          <button type="button" className="rm-btn" aria-pressed={mirror} onClick={() => setMirror(m => !m)}>Mirror</button>
          <button type="button" className="rm-btn" onClick={() => change(surprise())}>Surprise me</button>
          <button type="button" className="rm-btn" disabled={!past.length} onClick={() => { setCells(past[past.length - 1]); setPast(p => p.slice(0, -1)); }}>Undo</button>
        </div>
        <div className="rm-row">
          <button type="button" className="rm-btn is-main" onClick={() => onGive(cells)}>Give it to {who}</button>
          {quilt && <button type="button" className="rm-btn" onClick={() => onGive(null)}>Take it back</button>}
        </div>
      </div>
    </div>
  );
}
