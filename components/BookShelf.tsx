'use client';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import Cover, { COLOURS, type OnShelf } from './ShelfArt';

const LINE = 19;      // letters of a name that fit down one line of a spine
const seed = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** The part of a name that goes down the spine: "Low Spoon Days: a printable kit" is "Low Spoon Days". */
const short = (name: string) => { const cut = name.split(/(?<=\?)\s|:\s/)[0]; return cut.length > 8 ? cut : name; };

/** A row of books, spines out. Tap one and it comes off the shelf, face on, with what it is and the way in. */
export default function BookShelf({ name, items, action, end, empty }: { name: string; items: OnShelf[]; action?: (i: OnShelf) => ReactNode; end?: ReactNode; empty?: ReactNode }) {
  const [open, setOpen] = useState(items[0]?.id);
  const out = items.some(i => i.id === open) ? open : items[0]?.id;
  return (
    <ul className="bk" aria-label={name}>
      {items.map((i, n) => {
        const h = seed(i.id), title = short(i.name), lines = Math.min(3, Math.ceil(title.length / LINE)), colour = COLOURS[(h + n) % COLOURS.length], on = i.id === out;
        const go = { className: 'bk-go', children: i.file ? 'Get it' : i.external ? 'Open it ↗' : i.kind === 'Guide' ? 'Read it' : 'Open it' };
        return (
          <li key={i.id} className={on ? 'is-out' : ''}>
            {!on && <button type="button" className={`bk-spine is-${h % 4}`} aria-expanded="false" aria-label={`${i.name}. ${i.type}`} onClick={() => setOpen(i.id)} style={{ width: 28 + lines * 21, height: 200 + (h % 5) * 9, backgroundColor: colour }}><span>{title}</span><small>{i.kind}</small></button>}
            {/* Always in the page, so search engines and people without JavaScript can read every one. */}
            <div className="bk-out" hidden={!on}>
              <span className="bk-face" aria-hidden="true"><Cover item={i} colour={colour} /></span>
              <div>
                <span className="sh-type">{i.type}</span>
                <h3>{i.name}</h3>
                <p>{i.line}</p>
                <div className="bk-do">
                  {i.href && (i.external || i.file ? <a {...go} href={i.href} target="_blank" rel="noopener noreferrer" aria-label={`${go.children}: ${i.name}`} /> : <Link {...go} href={i.href} aria-label={`${go.children}: ${i.name}`} />)}
                  {action?.(i)}
                </div>
              </div>
            </div>
          </li>
        );
      })}
      {!items.length && empty && <li>{empty}</li>}
      {end && <li className="bk-end" aria-hidden="true">{end}</li>}
    </ul>
  );
}
