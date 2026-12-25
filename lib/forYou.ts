import { FREEBIES, LISTED_FREEBIES, getFreebie, type Freebie } from './freebies';
import { publishedGuides, type Guide } from './guides';
import { INTEREST_OPTIONS, type ReasonId } from './interestOptions';
import type { Product } from './products';
import { TOOLS, type DrawerItem } from './shelf';
import { recommend, type Pick } from './suggest';

// Everything that follows from "What brings you here?": the order of the
// drawer, the products it suggests, the welcome email and the monthly email.
// It all comes from the live lists, so a new tool, printable or guide joins by itself.

type Member = { interests?: string[]; freebies: string[] };

/** Why they're here: what they picked, or, if they never said, what they came for. */
export function reasonsOf(s: Member): ReasonId[] {
  const came = s.freebies.map(getFreebie).filter(f => !!f);
  return INTEREST_OPTIONS.map(o => o.id).filter(id => s.interests?.length ? s.interests.includes(id) : came.some(f => f.for[0] === id));
}

const IN_A_SENTENCE: Record<ReasonId, string> = { nd: 'neurodivergent life', everyday: 'everyday planning', moments: 'a big life moment', business: 'your business or creative work' };
export const reasonsInWords = (r: ReasonId[]) => r.map(id => IN_A_SENTENCE[id]).join(', ').replace(/, ([^,]*)$/, ' and $1');

export type Free = { id: string; type: string; kind: string; name: string; line: string; href: string; for: ReasonId[]; cover?: string; face?: [string, string, string]; file?: boolean; external?: boolean };

const printable = (f: Freebie): Free => ({ id: f.id, type: 'Printable', kind: 'Print', name: f.title, line: f.short, href: f.file, for: f.for, cover: f.cover, file: true });
const guide = (g: Guide): Free => ({ id: `guide-${g.slug}`, type: 'Guide', kind: 'Guide', name: g.title, line: g.description, href: `/guides/${g.slug}`, for: [g.group] });

/** Tools, printables and guides that suit them first, then all the rest. */
export function freeFor(s: Member, drawer: DrawerItem[]): { yours: Free[]; rest: Free[] } {
  const reasons = reasonsOf(s);
  const onlyHere: Free[] = drawer.filter(i => i.live).map(i => ({
    id: i.id, kind: 'Yours', type: i.month ? `Only in here · ${i.month}` : 'Only in here', name: i.title, line: i.line, for: i.for ?? [],
    ...(i.file ? { href: `/api/shelf/drawer/${i.id}`, file: true } : { href: i.url!, external: true }),
  }));
  // Plans they were emailed after a check: theirs alone, so never in anyone else's list.
  const plans = FREEBIES.filter(f => f.hidden && s.freebies.includes(f.id)).map(f => ({ ...printable(f), type: 'Your plan', kind: 'Yours' }));
  const all: Free[] = [
    ...TOOLS.map(t => ({ id: t.id, type: 'Free tool', kind: 'Tool', name: t.name, line: t.line, href: t.href, for: t.for, cover: t.cover, face: t.face })),
    ...LISTED_FREEBIES.map(printable),
    ...publishedGuides().map(guide),
  ];
  const open = (f: Free) => !f.for.length || f.for.some(r => reasons.includes(r));
  if (!reasons.length) return { yours: [...onlyHere, ...plans, ...all], rest: [] };
  // Things made for fewer kinds of people are the closer match.
  const close = (a: Free, b: Free) => a.for.length - b.for.length;
  const [tools, guides] = [all.filter(f => f.type !== 'Guide' && open(f)).sort(close), all.filter(f => f.type === 'Guide' && open(f))];
  const yours = [...onlyHere.filter(open), ...plans, ...tools, ...guides.slice(0, GUIDES_FIRST)];
  return { yours, rest: [...onlyHere, ...all].filter(f => !yours.includes(f)) };
}
const GUIDES_FIRST = 3;

// The situations (lib/productFinder.ts) behind each reason. The order moves on
// each month, so the suggestions change without anyone having to change them.
const NEEDS: Record<ReasonId, string[]> = {
  nd: ['overwhelm', 'start', 'burnout', 'stay', 'restless', 'time'],
  everyday: ['daily', 'overview', 'whole', 'home', 'food', 'reset'],
  moments: ['newyear', 'baby', 'wedding', 'goals', 'diagnosis', 'journal'],
  business: ['launch', 'clients', 'money', 'content', 'idea', 'systems'],
};
export function productsFor(reasons: ReasonId[], products: Product[], { owned = [] as string[], n = 4, now = new Date() } = {}): Pick[] {
  const month = now.getFullYear() * 12 + now.getMonth();
  const turned = (reasons.length ? reasons : INTEREST_OPTIONS.map(o => o.id)).map(r => NEEDS[r].map((_, i, all) => all[(i + month) % all.length]));
  const needs = NEEDS.nd.flatMap((_, i) => turned.map(t => t[i])).slice(0, n);
  return recommend({ needs, not: owned }, products, n, now);
}

/** The guide for this month's email: the newest they haven't had, on something they came for. */
export function guideFor(reasons: ReasonId[], had: string[] = []): { guide: Guide; picked: boolean } | null {
  const left = publishedGuides().filter(g => !had.includes(g.slug));
  const mine = left.find(g => reasons.includes(g.group));
  return mine ? { guide: mine, picked: true } : left[0] ? { guide: left[0], picked: false } : null;
}
