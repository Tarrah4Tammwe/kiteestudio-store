'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Cover, { COLOURS, useReal, type OnShelf } from './ShelfArt';

const LINE = 19;      // letters of a name that fit down one line of a spine
const seed = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** The part of a name that goes down the spine: "Low Spoon Days: a printable kit" is "Low Spoon Days". */
const short = (name: string) => { const cut = name.split(/(?<=\?)\s|:\s/)[0]; return cut.length > 8 ? cut : name; };

/** A book on the shelf: turned to show its real cover where there is one, else spine out. A link’s spine is in the website’s own colours, with its logo at the foot. */
function Spine({ i, colour, title, pick }: { i: OnShelf; colour: string; title: string; pick: () => void }) {
  const h = seed(i.id), lines = Math.min(3, Math.ceil(title.length / LINE)), real = useReal(i.picture);
  const button = { type: 'button' as const, 'aria-expanded': false, 'aria-label': `${i.name}. ${i.type}${i.ad ? '. Ad' : ''}`, onClick: pick };
  // eslint-disable-next-line @next/next/no-img-element
  if (real.src) return <button {...button} className="bk-real"><img ref={real.ref} className="sh-real" src={real.src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={real.onError} />{i.ad && <b className="bk-ad">Ad</b>}</button>;
  // eslint-disable-next-line @next/next/no-img-element
  if (i.site) return <button {...button} className={`bk-spine is-site${i.site.dark ? ' is-dark' : ''}`} style={{ width: Math.max(58, 28 + lines * 21), height: 212 + (h % 4) * 9, '--from': i.site.from, '--to': i.site.to } as CSSProperties}><span>{title}</span><img src={i.site.logo} alt="" width={40} height={40} /><small>{i.ad ? 'Ad' : i.kind}</small></button>;
  return <button {...button} className={`bk-spine is-${h % 4}`} style={{ width: 28 + lines * 21, height: 200 + (h % 5) * 9, backgroundColor: colour }}><span>{title}</span><small>{i.ad ? 'Ad' : i.kind}</small></button>;
}

/** A row of books, spines out. Tap one and it comes off the shelf, face on, with what it is and the way in. */
export default function BookShelf({ name, items, action, end, empty }: { name: string; items: OnShelf[]; action?: (i: OnShelf) => ReactNode; end?: ReactNode; empty?: ReactNode }) {
  const [open, setOpen] = useState(items[0]?.id);
  const out = items.some(i => i.id === open) ? open : items[0]?.id;
  // The bookend holds up books. If it has wrapped onto a shelf of its own, there are none, so it sits this one out.
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = row.current;
    if (!ul || !end) return;
    const look = () => {
      const last = ul.lastElementChild as HTMLElement, book = last.previousElementSibling as HTMLElement | null;
      last.style.display = ''; if (book && last.offsetTop > book.offsetTop) last.style.display = 'none';
    };
    look(); const w = new ResizeObserver(look); w.observe(ul); return () => w.disconnect();
  }, [end, items.length, out]);
  const first = seed(name) % COLOURS.length;   // steps of three from here, so neighbours never match
  return (
    <ul className="bk" aria-label={name} ref={row}>
      {items.map((i, n) => {
        const colour = COLOURS[(first + n * 3) % COLOURS.length], on = i.id === out;
        const go = { className: 'bk-go', children: i.file ? 'Get it' : i.external ? 'Open it ↗' : i.kind === 'Guide' ? 'Read it' : 'Open it' };
        return (
          <li key={i.id} className={on ? 'is-out' : ''}>
            {!on && <Spine i={i} colour={colour} title={short(i.name)} pick={() => setOpen(i.id)} />}
            {/* Always in the page, so search engines and people without JavaScript can read every one. */}
            <div className="bk-out" hidden={!on}>
              <span className="bk-face" aria-hidden="true"><Cover item={i} colour={colour} /></span>
              <div>
                <span className="sh-type">{i.ad && <b className="bk-ad">Ad</b>}{i.type}</span>
                <h3>{i.name}</h3>
                <p>{i.line}</p>
                {i.ad && <p className="bk-earn">We earn a little if you buy through this link. It costs you the same.</p>}
                <div className="bk-do">
                  {i.href && (i.external || i.file ? <a {...go} href={i.href} target="_blank" rel={i.ad ? 'sponsored noopener noreferrer' : 'noopener noreferrer'} aria-label={`${go.children}: ${i.name}`} /> : <Link {...go} href={i.href} aria-label={`${go.children}: ${i.name}`} />)}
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
