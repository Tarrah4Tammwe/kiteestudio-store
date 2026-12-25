import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

// How one thing looks standing on a shelf: its cover, a little screen, or a
// book with its name down the front. Used on The Shelf and in members' drawers.
export const COLOURS = ['#6B1A4A', '#1E3A6E', '#8A4B12', '#2F5D50', '#A3472F', '#4D1035'];
export type OnShelf = { id: string; name: string; type: string; line: string; href?: string; cover?: string; face?: [string, string, string]; by?: string; external?: boolean; file?: boolean };

export default function ShelfThing({ item: i, n, children }: { item: OnShelf; n: number; children?: ReactNode }) {
  const art = i.cover
    ? <Image className="sh-cover" src={i.cover} alt="" width={162} height={216} />
    : i.face
      ? <span className="sh-tab"><span><strong>{i.name}</strong><em>{i.face[0]}</em><em>{i.face[1]}</em><u>{i.face[2]}</u></span></span>
      : <span className="sh-book" style={{ background: `linear-gradient(90deg,rgba(0,0,0,.35) 0 5px,rgba(255,255,255,.14) 7px 11px,transparent 14px),${COLOURS[n % COLOURS.length]}`, height: 196 + (n % 3) * 10 }}>{i.name}<i>{i.by || 'KiTee Studio'}</i></span>;
  const to = (inside: ReactNode, stage: boolean) => {
    const p = stage ? { className: 'sh-stage', 'aria-hidden': true, tabIndex: -1 } as const : {};
    if (!i.href) return stage ? <span {...p}>{inside}</span> : inside;
    if (i.external || i.file) return <a {...p} href={i.href} target="_blank" rel="noopener noreferrer">{inside}</a>;
    return <Link {...p} href={i.href}>{inside}</Link>;
  };
  return (
    <div className="sh-item">
      {to(art, true)}
      <div className="sh-ledge" />
      <div className="sh-cap">
        <span className="sh-type">{i.type}</span>
        <h3>{to(i.name, false)}</h3>
        <p>{i.line}</p>
        {children}
      </div>
    </div>
  );
}
