import { listOrders, type CustomOrder } from './customOrders';

// Client reviews and the portfolio. The rule: the client chooses first. Nothing
// about their project or their words shows until they have said yes on their
// private page, and Admin can only switch on as much as they allowed.
// Stored on the project itself (CustomOrder.showcase).

export type Picture = { url: string; anonSafe: boolean }; // anonSafe: nothing in it says who they are
export type Details = { title: string; summary: string; url: string; anonTitle: string; anonSummary: string };
export type Answer = {
  project: 'named' | 'anon' | 'no';
  review: 'name' | 'role' | 'no';
  words: string; name: string; business: string; role: string;
  at: string;
  // Exactly what they were shown when they chose. Only this is ever published.
  seen: Details & { images: Picture[] };
};
export type Showcase = Details & {
  images: Picture[];
  askedAt?: string;
  answer?: Answer;
  onPortfolio: boolean;
  onReview: boolean;
};

export const emptyShowcase = (): Showcase => ({ title: '', summary: '', url: '', anonTitle: '', anonSummary: '', images: [], onPortfolio: false, onReview: false });

export const canPortfolio = (s?: Showcase) => !!s?.answer && s.answer.project !== 'no';
export const canReview = (s?: Showcase) => !!s?.answer && s.answer.review !== 'no' && !!s.answer.words;

export const safeUrl = (u: string) => {
  const t = u.trim();
  if (!t) return '';
  try { const x = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : ''; } catch { return ''; }
};

export type PublicReview = { words: string; who: string };
export type PublicWork = {
  slug: string; title: string; summary: string; url: string; images: string[];
  review: PublicReview | null;
};

function who(a: Answer) {
  // An unnamed project can never carry a named review, or the name gives it away.
  if (a.review === 'name' && a.project !== 'anon') return [a.name, a.business].filter(Boolean).join(', ') || 'A client';
  return a.role || 'A client';
}

const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

// What is public right now, across every project. Pure, so it is easy to test.
export function publicShowcase(orders: CustomOrder[]) {
  const work: PublicWork[] = [];
  const reviews: (PublicReview & { slug: string | null })[] = [];
  const used = new Set<string>();
  for (const o of [...orders].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    const s = o.showcase;
    const a = s?.answer;
    if (!s || !a) continue;
    const review = s.onReview && canReview(s) ? { words: a.words, who: who(a) } : null;
    let slug: string | null = null;
    if (s.onPortfolio && canPortfolio(s)) {
      const anon = a.project === 'anon';
      const title = anon ? a.seen.anonTitle : a.seen.title;
      if (title) {
        slug = slugify(title) || 'project';
        if (used.has(slug)) slug = `${slug}-${o.id.slice(-4)}`;
        used.add(slug);
        work.push({
          slug, title,
          summary: anon ? a.seen.anonSummary : a.seen.summary,
          url: anon ? '' : safeUrl(a.seen.url),
          images: a.seen.images.filter(i => !anon || i.anonSafe).map(i => i.url),
          // A quote with the name left off would be identified by sitting
          // beside a named project, so it shows on its own instead.
          review: a.project === 'named' && a.review === 'role' ? null : review,
        });
      }
    }
    if (review) {
      const beside = slug && !(a.project === 'named' && a.review === 'role');
      reviews.push({ ...review, slug: beside ? slug : null });
    }
  }
  return { work: work.reverse(), reviews: reviews.reverse() };
}

export async function getPublicShowcase() {
  try { return publicShowcase(await listOrders()); } catch { return { work: [] as PublicWork[], reviews: [] as (PublicReview & { slug: string | null })[] }; }
}
