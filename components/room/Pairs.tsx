'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FINDS, type Find } from '@/lib/room';
import { FindArt } from './Scene';
import { pluck } from './sound';

const SIZES = [{ label: 'Little', n: 6 }, { label: 'Middling', n: 10 }, { label: 'Big', n: 15 }];
const DONE = ['All paired off. Very civilised.', 'Everyone has found their someone.', 'Two by two, like it was planned.', 'A full set. The Chair will take it from here.', 'Matched, every last one.'];
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export default function Pairs({ sound }: { sound: boolean }) {
  const [size, setSize] = useState(0);
  const [cards, setCards] = useState<Find[]>([]);
  const [up, setUp] = useState<number[]>([]);
  const [out, setOut] = useState<string[]>([]);
  const [peek, setPeek] = useState(false);
  const [line, setLine] = useState('');
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);

  const deal = useCallback((k: number) => {
    clearTimeout(wait.current);
    const some = mix(FINDS).slice(0, SIZES[k].n);
    setSize(k); setCards(mix([...some, ...some])); setUp([]); setOut([]); setPeek(false); setLine('');
  }, []);
  useEffect(() => { deal(0); return () => clearTimeout(wait.current); }, [deal]);

  const turn = (i: number) => {
    if (peek || up.includes(i) || out.includes(cards[i].id)) return;
    // A third card turns the last two back over, so there's never a wait.
    clearTimeout(wait.current);
    const now = up.length === 2 ? [i] : [...up, i];
    setUp(now);
    if (sound) pluck(now.length * 2, 0.08);
    if (now.length < 2) return;
    const [a, b] = now.map(k => cards[k]);
    if (a.id === b.id) {
      const all = [...out, a.id];
      setOut(all); setUp([]);
      setLine(all.length === cards.length / 2 ? DONE[Math.floor(Math.random() * DONE.length)] : a.name);
      if (sound) { setTimeout(() => pluck(5), 90); setTimeout(() => pluck(7), 200); }
    } else wait.current = setTimeout(() => setUp([]), 1600);
  };
  const look = () => { clearTimeout(wait.current); setUp([]); setPeek(true); wait.current = setTimeout(() => setPeek(false), 3500); };
  const done = !!cards.length && out.length === cards.length / 2;

  return (
    <div>
      <p className="rm-how">Turn over two that match. Peek as often as you like.</p>
      <div className={`rm-cards is-${SIZES[size].label.toLowerCase()}`}>
        {cards.map((c, i) => {
          const found = out.includes(c.id), open = peek || found || up.includes(i);
          return (
            <button key={i} type="button" className={`rm-card${open ? ' is-open' : ''}${found ? ' is-found' : ''}`} aria-label={open ? c.name : `Card ${i + 1}, face down`} onClick={() => turn(i)}>
              <span><i /><b>{open && <svg viewBox="-6 -4 112 112" aria-hidden="true"><FindArt find={c} uid={`p${i}`} /></svg>}</b></span>
            </button>
          );
        })}
      </div>
      <p className="rm-say" role="status">{line}</p>
      <div className="rm-row">
        {done ? <button type="button" className="rm-btn is-main" onClick={() => deal(size)}>Deal again</button> : <button type="button" className="rm-btn" aria-pressed={peek} onClick={look}>Peek</button>}
        <div className="rm-group" role="group" aria-label="Size">{SIZES.map((s, i) => <button key={s.label} type="button" className="rm-btn" aria-pressed={size === i} onClick={() => deal(i)}>{s.label}</button>)}</div>
      </div>
    </div>
  );
}
