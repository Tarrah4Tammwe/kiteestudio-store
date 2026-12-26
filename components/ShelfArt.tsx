'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Site } from '@/lib/shelf';

// How one thing on a shelf looks from the front: its cover, a little screen, or a
// book with its name on it. Used on The Shelf and in members' drawers.
export const COLOURS = ['#6B1A4A', '#1E3A6E', '#8A4B12', '#2F5D50', '#A3472F', '#4D1035', '#7A5A10', '#3F2A6E'];
export type OnShelf = {
  id: string; name: string; type: string; line: string;
  /** The word at the foot of its spine. */
  kind: string;
  href?: string; cover?: string; face?: [string, string, string]; by?: string; external?: boolean; file?: boolean;
  /** A book’s real cover, straight from where it lives. */
  picture?: string;
  /** A link’s own colours and logo. */
  site?: Site;
  /** An earning link, always labelled. */
  ad?: boolean;
};

/** A cover or spine in a website’s own colours. */
export const binding = (s: Site, turn = 180) => `linear-gradient(90deg,rgba(0,0,0,.3) 0 5px,rgba(255,255,255,.2) 7px 11px,transparent 14px),linear-gradient(${turn}deg,${s.from},${s.to})`;

/** Whether an outside picture turned up. Places move their pictures, and then we draw a book instead. */
export function useReal(src?: string) {
  const [lost, setLost] = useState(false), ref = useRef<HTMLImageElement>(null);
  useEffect(() => { const el = ref.current; setLost(!!el?.complete && !el.naturalWidth); }, [src]);
  return { ref, src: lost ? undefined : src, onError: () => setLost(true) };
}

export default function Cover({ item: i, colour }: { item: OnShelf; colour: string }) {
  const real = useReal(i.picture);
  // eslint-disable-next-line @next/next/no-img-element
  if (real.src) return <img ref={real.ref} className="sh-real" src={real.src} alt="" referrerPolicy="no-referrer" onError={real.onError} />;
  // eslint-disable-next-line @next/next/no-img-element
  if (i.site) return <span className={`sh-book is-site${i.site.dark ? ' is-dark' : ''}`} style={{ background: binding(i.site, 160) }}><img src={i.site.logo} alt="" width={84} height={84} />{i.name}<i>{i.by}</i></span>;
  if (i.cover) return <Image className="sh-cover" src={i.cover} alt="" width={162} height={216} />;
  if (i.face) return <span className="sh-tab"><span><strong>{i.name}</strong><em>{i.face[0]}</em><em>{i.face[1]}</em><u>{i.face[2]}</u></span></span>;
  return <span className="sh-book" style={{ background: `linear-gradient(90deg,rgba(0,0,0,.35) 0 5px,rgba(255,255,255,.14) 7px 11px,transparent 14px),${colour}` }}>{i.name}<i>{i.by || 'KiTee Studio'}</i></span>;
}
