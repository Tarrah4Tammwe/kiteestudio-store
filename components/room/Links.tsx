'use client';
import { useEffect, useMemo, useState } from 'react';
import { LINKS, SOLVED, linksFor } from '@/lib/links';
import { pluck } from './sound';

// The missing link: one word finishes the first and starts the second.
const KEEP = 'kitee-missing-link';
const load = (day: string): number[] => { try { const k = JSON.parse(localStorage.getItem(KEEP) || 'null'); return k?.day === day && Array.isArray(k.solved) ? k.solved : []; } catch { return []; } };

/** The answer's letters plus two that don't belong, in an order that stays put. */
function tilesFor(n: number): string[] {
  const word = LINKS[n][1], extra: string[] = [], pool = 'aeiournstldcpmhgb';
  for (let i = n; extra.length < 2; i += 5) { const c = pool[i % pool.length]; if (!word.includes(c) && !extra.includes(c)) extra.push(c); }
  let seed = n * 7919 + 17;
  const mixed = [...word, ...extra].map(c => { seed = (seed * 1103515245 + 12345) % 2147483648; return { c, k: seed }; }).sort((a, b) => a.k - b.k).map(x => x.c);
  return mixed.slice(0, word.length).join('') === word ? mixed.reverse() : mixed;
}

export default function Links({ day, sound }: { day: string; sound: boolean }) {
  const today = useMemo(() => linksFor(day), [day]);
  const [solved, setSolved] = useState<number[]>([]);
  const [n, setN] = useState(today[0]);
  const [picked, setPicked] = useState<number[]>([]);
  const [said, setSaid] = useState('');
  const [first, word, last] = LINKS[n], tiles = useMemo(() => tilesFor(n), [n]);
  const right = solved.includes(n), typed = picked.map(i => tiles[i]).join('');

  useEffect(() => {
    const done = load(day); setSolved(done);
    setN(today.find(i => !done.includes(i)) ?? today[0]);
  }, [day, today]);

  const go = (i: number) => { setN(i); setPicked([]); setSaid(''); };
  const put = (next: number[]) => {
    setPicked(next); setSaid('');
    if (sound && next.length > picked.length) pluck(next.length, 0.08);
    if (next.length < word.length) return;
    if (next.map(i => tiles[i]).join('') !== word) { setSaid('Not that one. Tap a letter to take it back.'); return; }
    const all = [...solved, n];
    setSolved(all);
    try { localStorage.setItem(KEEP, JSON.stringify({ day, solved: all.filter(i => today.includes(i)) })); } catch { /* it just won't be remembered */ }
    setSaid(SOLVED[Math.floor(Math.random() * SOLVED.length)]);
    if (sound) [2, 4, 7].forEach((s, i) => setTimeout(() => pluck(s), i * 120));
  };
  const add = (letter: string) => {
    const i = tiles.findIndex((c, k) => c === letter && !picked.includes(k));
    if (i >= 0 && picked.length < word.length && !right) put([...picked, i]);
  };
  // Keep the letters that are already right, and add the next one.
  const help = () => {
    let k = 0; while (k < picked.length && tiles[picked[k]] === word[k]) k++;
    const kept = picked.slice(0, k), i = tiles.findIndex((c, t) => c === word[k] && !kept.includes(t));
    put([...kept, i]);
  };
  const more = () => { const left = LINKS.map((_, i) => i).filter(i => !today.includes(i) && !solved.includes(i)); go((left.length ? left : today)[Math.floor(Math.random() * (left.length || today.length))]); };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace' && !right) { e.preventDefault(); setPicked(p => p.slice(0, -1)); setSaid(''); }
      else if (/^[a-z]$/i.test(e.key)) add(e.key.toLowerCase());
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const next = today.find(i => !solved.includes(i));
  return (
    <div className="rm-links">
      <p className="rm-how">Find the word that finishes the first and starts the second, like rain<b>bow</b>tie. Everyone on the CommitTee has the same three today.</p>
      <div className="rm-row" role="group" aria-label="Today’s three">
        {today.map((i, k) => <button key={i} type="button" className="rm-btn" aria-pressed={n === i} onClick={() => go(i)}>{['First', 'Second', 'Third'][k]}{solved.includes(i) ? ' ✓' : ''}</button>)}
      </div>
      <div className="rm-chain">
        <span className="rm-word">{first}</span>
        <span className={`rm-slots${right ? ' is-right' : ''}`} role="group" aria-label={right ? word : `${word.length} letters. So far: ${typed || 'none'}`}>
          {Array.from(word, (c, i) => <button key={i} type="button" disabled={right || i >= picked.length} aria-label={right ? c : i < picked.length ? `Take back ${tiles[picked[i]]}` : 'Empty'} onClick={() => { setPicked(picked.filter((_, k) => k !== i)); setSaid(''); }}>{right ? c : picked[i] !== undefined ? tiles[picked[i]] : ''}</button>)}
        </span>
        <span className="rm-word">{last}</span>
      </div>
      {!right && <div className="rm-tiles" role="group" aria-label="Letters">{tiles.map((c, i) => <button key={i} type="button" disabled={picked.includes(i) || picked.length === word.length} onClick={() => put([...picked, i])}>{c}</button>)}</div>}
      <p className="rm-say" role="status">{right ? `${first}${word}, ${word}${last}. ${said}` : said}</p>
      <div className="rm-row is-mid">
        {!right && <button type="button" className="rm-btn" onClick={help}>Give me a letter</button>}
        {right && next !== undefined && <button type="button" className="rm-btn is-main" onClick={() => go(next)}>The next one</button>}
        {next === undefined && <button type="button" className="rm-btn is-main" onClick={more}>Another, just for me</button>}
      </div>
    </div>
  );
}
