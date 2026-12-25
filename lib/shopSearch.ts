// Shop search. Finds products by name, section, what they do and what's inside
// them, best match first. Forgives apostrophes, plurals and small typos.
import type { Product } from './products';
import { sectionLabels } from './catalog';
import { plain } from './hear';
import { insideOf } from './inside';

const FILLER = new Set('a an and the for my me i im in on of or to with that is it some something need want looking app apps digital'.split(' '));
const tidy = (s: string) => plain(s).trim().split(' ').filter(Boolean);
// Half the shop is a planner or a tracker, so these words count for less.
const COMMON = /^(plan|planner|track|tracker|template|kit|tool)$/;
// "planners" and "planner" are the same word to a shopper.
const stem = (w: string) => (w.length > 3 ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w);

/** One slip apart: a letter added, missing, changed, or two swapped. */
function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)) return true;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

type Field = { weight: number; words: string[] };
const fieldsOf = (p: Product): Field[] => [
  { weight: 12, words: tidy(p.name) },
  { weight: 7, words: tidy(`${sectionLabels(p)[0]} ${p.categoryLabel}`) },
  { weight: 5, words: tidy(`${p.tagline} ${p.seoTitle ?? ''}`) },
  { weight: 4, words: tidy([...sectionLabels(p).slice(1), ...insideOf(p.slug).filter(x => x.size !== 'small').map(x => x.what)].join(' ')) },
  { weight: 2, words: tidy([p.description, p.seoDescription ?? '', ...p.features, ...insideOf(p.slug).map(x => x.what)].join(' ')) },
].map(f => ({ ...f, words: f.words.map(stem) }));

function wordScore(word: string, fields: Field[], typos: boolean): number {
  let best = 0;
  for (const { weight, words } of fields) {
    if (weight <= best) break;
    if (words.includes(word)) best = weight;
    else if (word.length >= 3 && words.some(w => w.startsWith(word))) best = Math.max(best, weight * 0.4);
    else if (typos && weight >= 7 && word.length >= 5 && words.some(w => nearly(word, w))) best = Math.max(best, weight * 0.5);
  }
  return best;
}

/** `close` is true when nothing matched every word, so these are the nearest things. */
export function searchProducts(query: string, products: Product[]): { found: Product[]; close: boolean } {
  // "Book tracker" means tracking what you read, not book sales or bookkeeping.
  const typed = tidy(plain(query).replace(/ books? (tracker|log|journal)s? /, ' reading $1 '));
  const useful = typed.filter(w => !FILLER.has(w));
  const words = (useful.length ? useful : typed).map(stem);
  if (!words.length) return { found: [], close: false };
  const phrase = plain(query);
  const asked = words.join(' ');

  const scored = products.map(p => ({ p, fields: fieldsOf(p), name: plain(p.name), section: fieldsOf(p)[1].words.join(' ') }));
  const rank = (typos: boolean, need: number) => scored
    .map(({ p, fields, name, section }) => {
      const scores = words.map(w => wordScore(w, fields, typos) * (COMMON.test(w) ? 0.4 : 1));
      const hits = scores.filter(Boolean).length;
      return { p, hits, score: scores.reduce((a, b) => a + b, 0) + (name === phrase ? 40 : name.includes(phrase.trimEnd()) ? 15 : 0) + (section.includes(asked) ? 10 : 0) };
    })
    .filter(x => x.hits >= need)
    .sort((a, b) => b.hits - a.hits || b.score - a.score)
    .map(x => x.p);

  const exact = rank(false, words.length);
  if (exact.length) return { found: exact, close: false };
  const typo = rank(true, words.length);
  if (typo.length) return { found: typo, close: false };
  // More than half the words, never one stray word out of two.
  return { found: words.length > 2 ? rank(true, Math.floor(words.length / 2) + 1).slice(0, 12) : [], close: true };
}
