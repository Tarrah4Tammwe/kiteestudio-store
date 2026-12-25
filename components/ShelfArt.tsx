import Image from 'next/image';

// How one thing on a shelf looks from the front: its cover, a little screen, or a
// book with its name on it. Used on The Shelf and in members' drawers.
export const COLOURS = ['#6B1A4A', '#1E3A6E', '#8A4B12', '#2F5D50', '#A3472F', '#4D1035', '#7A5A10', '#3F2A6E'];
export type OnShelf = {
  id: string; name: string; type: string; line: string;
  /** The word at the foot of its spine. */
  kind: string;
  href?: string; cover?: string; face?: [string, string, string]; by?: string; external?: boolean; file?: boolean;
};

export default function Cover({ item: i, colour }: { item: OnShelf; colour: string }) {
  if (i.cover) return <Image className="sh-cover" src={i.cover} alt="" width={162} height={216} />;
  if (i.face) return <span className="sh-tab"><span><strong>{i.name}</strong><em>{i.face[0]}</em><em>{i.face[1]}</em><u>{i.face[2]}</u></span></span>;
  return <span className="sh-book" style={{ background: `linear-gradient(90deg,rgba(0,0,0,.35) 0 5px,rgba(255,255,255,.14) 7px 11px,transparent 14px),${colour}` }}>{i.name}<i>{i.by || 'KiTee Studio'}</i></span>;
}
