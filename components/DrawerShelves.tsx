'use client';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import BookShelf from './BookShelf';
import type { OnShelf } from './ShelfArt';
import { keep, unkeep } from './keep';

/** A member's own bookcase: what's free and suits them, and what they've picked for themselves. */
export default function DrawerShelves({ yours, rest, kept: first, line, pet }: { yours: OnShelf[]; rest: OnShelf[]; kept: OnShelf[]; line: string; pet: ReactNode }) {
  const [kept, setKept] = useState(first);
  const [all, setAll] = useState(false);
  const [msg, setMsg] = useState('');
  const change = async (i: OnShelf, on: boolean) => {
    const was = kept; setKept(on ? [i, ...was] : was.filter(k => k.id !== i.id)); setMsg('');
    if (!(await (on ? keep([i.id]) : unkeep(i.id)))) { setKept(was); setMsg('That didn’t save. Please try again in a minute.'); }
  };
  const has = (i: OnShelf) => kept.some(k => k.id === i.id);
  return (
    <>
      <div className="dw-shelfhead"><div><h2>Free for you</h2><p className="sh-lead">{line}</p></div>
        {rest.length > 0 && <button type="button" className="sh-save" aria-expanded={all} onClick={() => setAll(a => !a)}>{all ? 'Just the ones for me' : 'See all the free things'}</button>}</div>
      <BookShelf name="Free for you" items={all ? [...yours, ...rest] : yours} end={pet} />
      <section className="dw-band">
        <div className="dw-shelfhead"><div><h2>Picked by you</h2><p className="sh-lead">{kept.length ? 'Yours on every device, for as long as you like.' : 'An empty shelf, all yours. Find something on The Shelf, tap Keep it, and it’ll be here.'}</p></div>
          <Link href="/shelf" className="sh-save">{kept.length ? 'Find something else' : 'Have a look round The Shelf'}</Link></div>
        <BookShelf name="Picked by you" items={kept} empty={<Link href="/shelf" className="bk-none">Your first pick goes here</Link>} action={i => has(i) && <button type="button" className="sh-text" onClick={() => change(i, false)}>Put it back</button>} />
        <p className="sh-small" role="status">{msg}</p>
      </section>
    </>
  );
}
