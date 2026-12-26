import type { OnShelf } from '@/components/ShelfArt';
import { getFreebie } from './freebies';
import type { Guide } from './guides';
import { personPath, type Person } from './people';
import { TOOLS, pickOnShelf, type Pick } from './shelf';

export const toolOnShelf = (t: (typeof TOOLS)[number]): OnShelf => ({ id: t.id, name: t.name, kind: 'Tool', type: 'Free tool', line: t.line, href: t.href, cover: t.cover, face: t.face });
export const freebieOnShelf = (f: NonNullable<ReturnType<typeof getFreebie>>): OnShelf => ({ id: f.id, name: f.title, kind: 'Print', type: 'Free printable, by email', line: f.short, href: `/free/${f.id}`, cover: f.cover });
export const guideOnShelf = (g: Guide): OnShelf => ({ id: `guide-${g.slug}`, name: g.title, kind: 'Guide', type: 'Guide', line: g.description, href: `/guides/${g.slug}` });

/** Everything free that suits one kind of person, their own tool first. */
export function shelfFor(p: Person, picks: Pick[], guides: Guide[]): OnShelf[] {
  const free = p.free.map(id => { const t = TOOLS.find(x => x.id === id), f = getFreebie(id); return t ? toolOnShelf(t) : f && freebieOnShelf(f); });
  return [
    ...TOOLS.filter(t => t.href === personPath(p.id)).map(toolOnShelf),
    ...picks.filter(k => k.people?.includes(p.id)).map(pickOnShelf),
    ...free.filter(x => !!x),
    ...p.guides.map(slug => guides.find(g => g.slug === slug)).filter(g => !!g).map(guideOnShelf),
  ];
}
