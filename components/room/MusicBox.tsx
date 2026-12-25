'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { pluck } from './sound';

// A music box you fill yourself. Every note suits every other, so it can't go wrong.
const ROWS = 8, KEEP = 'kitee-music-box';
const SPEEDS = [['Slow', 460], ['Slower', 720], ['Asleep', 1100]] as const;
const some = (cols: number) => { const out: string[] = []; let row = 2 + Math.floor(Math.random() * 4); for (let c = 0; c < cols; c++) { if (Math.random() < 0.72) { row = Math.max(0, Math.min(ROWS - 1, row + Math.floor(Math.random() * 5) - 2)); out.push(`${c}-${row}`); if (Math.random() < 0.25) out.push(`${c}-${(row + 3) % ROWS}`); } } return out; };

export default function MusicBox({ sound, onSound }: { sound: boolean; onSound: (on: boolean) => void }) {
  const [cols, setCols] = useState(16);
  const [pins, setPins] = useState<string[]>([]);
  const [col, setCol] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(0);
  const now = useRef({ pins, sound }); now.current = { pins, sound };

  useEffect(() => {
    const n = window.innerWidth < 700 ? 8 : 16; setCols(n);
    try { const k = JSON.parse(localStorage.getItem(KEEP) || 'null'); setPins(Array.isArray(k) && k.length ? k.filter((p: unknown): p is string => typeof p === 'string') : some(n)); } catch { setPins(some(n)); }
  }, []);
  const keep = (next: string[]) => { setPins(next); try { localStorage.setItem(KEEP, JSON.stringify(next)); } catch { /* it just won't be remembered */ } };
  useEffect(() => {
    if (!playing) return;
    let c = -1;
    const step = () => { c = (c + 1) % cols; setCol(c); if (now.current.sound) for (let r = 0; r < ROWS; r++) if (now.current.pins.includes(`${c}-${r}`)) pluck(ROWS - 1 - r, 0.15); };
    step(); const t = setInterval(step, SPEEDS[speed][1]);
    return () => { clearInterval(t); setCol(-1); };
  }, [playing, speed, cols]);
  const flip = (id: string, r: number) => { const has = pins.includes(id); keep(has ? pins.filter(p => p !== id) : [...pins, id]); if (!has && sound && !playing) pluck(ROWS - 1 - r, 0.13); };

  return (
    <div>
      <p className="rm-how">Tap the holes to put pins in, then wind it up. High notes are at the top, and nothing sounds wrong.</p>
      <div className="rm-tune" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} role="group" aria-label="The music box">
        {Array.from({ length: ROWS }, (_, r) => Array.from({ length: cols }, (_, c) => { const id = `${c}-${r}`; return <button key={id} type="button" className={c === col ? 'is-col' : undefined} style={{ '--h': 18 + r * 41 } as CSSProperties} aria-label={`Beat ${c + 1}, note ${ROWS - r}`} aria-pressed={pins.includes(id)} onClick={() => flip(id, r)} />; }))}
      </div>
      <div className="rm-row">
        <button type="button" className="rm-btn is-main" onClick={() => { if (!playing) onSound(true); setPlaying(p => !p); }}>{playing ? 'Let it wind down' : 'Wind it up'}</button>
        <button type="button" className="rm-btn" onClick={() => keep(some(cols))}>Surprise me</button>
        <button type="button" className="rm-btn" onClick={() => keep([])}>Take the pins out</button>
        <div className="rm-group" role="group" aria-label="Speed">{SPEEDS.map(([label], i) => <button key={label} type="button" className="rm-btn" aria-pressed={speed === i} onClick={() => setSpeed(i)}>{label}</button>)}</div>
      </div>
    </div>
  );
}
