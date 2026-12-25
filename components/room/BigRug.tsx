'use client';
import { useState } from 'react';
import { RUG, SHAPES, WOOLS, type Patch, type Rug } from '@/lib/room';
import { Square } from './QuiltArt';
import { WOOL_NAMES } from './Blanket';
import { pluck } from './sound';

/** The rug that belongs to everyone: one square each, a day. */
export default function BigRug({ rug, sound, onAdd }: { rug: Rug; sound: boolean; onAdd: (cell: number, p: Patch) => Promise<boolean> }) {
  const [shape, setShape] = useState(5);
  const [turn, setTurn] = useState(0);
  const [a, setA] = useState(3);
  const [b, setB] = useState(1);
  const [cell, setCell] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const patch: Patch = [shape, turn, a, b], left = rug.squares.filter(s => !s).length;

  const add = async () => {
    if (cell === null || busy) return;
    setBusy(true);
    const ok = await onAdd(cell, patch);
    setBusy(false); setCell(null);
    setSaid(ok ? 'Stitched in. That one is yours for good.' : 'That didn’t go in, somebody may have got there first. Pick another gap.');
    if (ok && sound) [1, 3, 5].forEach((s, i) => setTimeout(() => pluck(s), i * 130));
  };
  return (
    <div className="rm-quilt">
      <div className="rm-bigrug" role="group" aria-label={`Rug number ${rug.number}. ${100 - left} squares in, ${left} gaps.`}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <rect width="100" height="100" fill="#3E0F33" />
          {rug.squares.map((p, i) => <g key={i} transform={`translate(${(i % RUG) * 10} ${Math.floor(i / RUG) * 10})`}>{p ? <Square p={p} /> : i === cell ? <Square p={patch} /> : <rect x=".9" y=".9" width="8.200" height="8.200" rx="1.200" fill="none" stroke="#C8A464" strokeOpacity=".55" strokeWidth=".35" strokeDasharray="1.200 1" />}</g>)}
          {rug.mine.map(i => <rect key={i} x={(i % RUG) * 10 + 0.5} y={Math.floor(i / RUG) * 10 + 0.5} width="9" height="9" rx=".8" fill="none" stroke="#FFE08A" strokeWidth=".9" />)}
        </svg>
        {rug.canAdd && rug.squares.map((p, i) => !p && <button key={i} type="button" style={{ left: `${(i % RUG) * 10}%`, top: `${Math.floor(i / RUG) * 10}%` }} aria-label={`Gap in row ${Math.floor(i / RUG) + 1}, column ${(i % RUG) + 1}`} aria-pressed={cell === i} onClick={() => { setCell(i); setSaid(''); if (sound) pluck(i % 8, 0.08); }} />)}
      </div>
      <div className="rm-tools">
        <p className="rm-how">One rug, made by the whole CommitTee. Each of us can add a square a day, and it lies in everybody’s room. {rug.mine.length ? 'Yours have a gold edge.' : ''}</p>
        {rug.canAdd ? <>
          <div className="rm-swatches" role="group" aria-label="Shape">{SHAPES.map((s, i) => <button key={s} type="button" aria-label={s} title={s} aria-pressed={shape === i} onClick={() => setShape(i)}><svg viewBox="0 0 10 10"><Square p={[i, turn, a, b]} /></svg></button>)}</div>
          {([['Main colour', a, setA], ['Second colour', b, setB]] as const).map(([label, value, set]) => (
            <div key={label}><p className="rm-lab">{label}</p><div className="rm-swatches is-dots" role="group" aria-label={label}>{WOOLS.map((w, i) => <button key={w} type="button" aria-label={WOOL_NAMES[i]} title={WOOL_NAMES[i]} aria-pressed={value === i} onClick={() => set(i)} style={{ background: w }} />)}</div></div>
          ))}
          <div className="rm-row"><button type="button" className="rm-btn" onClick={() => setTurn(t => (t + 1) % 4)}>Turn it</button><button type="button" className="rm-btn is-main" disabled={cell === null || busy} onClick={add}>{busy ? 'Stitching' : cell === null ? 'Tap a gap to place it' : 'Stitch it in'}</button></div>
        </> : <p className="rm-how"><strong>{left ? 'Your square for today is in. The gaps will wait for you.' : 'It’s finished! A new rug starts tomorrow.'}</strong></p>}
        <p className="rm-say" role="status">{said}</p>
      </div>
    </div>
  );
}
