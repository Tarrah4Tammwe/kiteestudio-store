// Bundles: products that genuinely work together, cheaper when bought
// together. Applied automatically in the cart and at checkout; nobody needs a
// code.
//
// ONE OFFER PER ORDER (Tarrah, 17 Dec: "no offer stacking permitted ever").
// A bundle never combines with a sale price, a welcome code, a guide reader
// code or any other code. When more than one could apply, the customer gets
// the single offer that saves them the most, and the cart says so plainly.
// bestOffer() below is the one place that decides, used by both the cart
// (to show it) and checkout (to charge it), so they always agree.
//
// Prices stay solid: the saving is real (against the prices the products
// always sell for on their own), never a made-up "was" price.

import { SERIES } from './series';
import { SALE } from './sale';

export const BUNDLE_PERCENT = 25;


export type Bundle = {
  id: string;
  name: string;
  slugs: string[];      // every product needed for the bundle price
  percent: number;
  why: string;          // one warm line on why these belong together
};

export const BUNDLES: Bundle[] = [
  {
    id: 'burnout-recovery-pair',
    name: 'Burnout recovery pair',
    slugs: ['burnout-recovery-blueprint', 'post-diagnosis-rebuild-kit'],
    percent: BUNDLE_PERCENT,
    why: 'Get through burnout first, then rebuild your days around how your brain really works, so you don’t end up back there.',
  },
  {
    id: 'unmasking-pair',
    name: 'Diagnosis and unmasking pair',
    slugs: ['post-diagnosis-rebuild-kit', 'unmasking-roadmap'],
    percent: BUNDLE_PERCENT,
    why: 'Make sense of your diagnosis, then take the mask off at your own pace.',
  },
  {
    id: 'focus-and-calm-pair',
    name: 'Focus and calm pair',
    slugs: ['body-double-focus-guardian', 'aura-grounding-mixer'],
    percent: BUNDLE_PERCENT,
    why: 'A body double to get you started, and calming sound to keep you steady while you work.',
  },
  {
    id: 'money-reset-pair',
    name: 'Money reset pair',
    slugs: ['the-whole-picture', 'debt-payoff-guide-tracker'],
    percent: BUNDLE_PERCENT,
    why: 'See all your money in one place, then clear what you owe with a plan you can actually follow.',
  },
  {
    id: 'client-ready-pair',
    name: 'Client-ready pair',
    slugs: ['client-onboarding-kit', 'clientflow-tracker'],
    percent: BUNDLE_PERCENT,
    why: 'Welcome every new client properly, then keep every project on track.',
  },
  {
    id: 'business-money-pair',
    name: 'Business money pair',
    slugs: ['pricing-calculator', 'simple-bookkeeping'],
    percent: BUNDLE_PERCENT,
    why: 'Charge what your work is worth, then keep the numbers tidy without dread.',
  },
  {
    id: 'business-start-pair',
    name: 'Start a business pair',
    slugs: ['business-idea-validator', 'business-launch-checklist'],
    percent: BUNDLE_PERCENT,
    why: 'Check the idea holds up, then launch it step by step.',
  },
  {
    id: 'wedding-pair',
    name: 'Wedding planning pair',
    slugs: ['wedding-budget-vendor-tracker', 'wedding-week-planner'],
    percent: BUNDLE_PERCENT,
    why: 'Keep the budget and suppliers in hand, then sail through the week itself.',
  },
  {
    id: 'midnight-author-pair',
    name: 'Midnight author pair',
    slugs: ['author-launch-kit-midnight-romantasy', 'author-press-kit-midnight-plum-template'],
    percent: BUNDLE_PERCENT,
    why: 'Plan the launch, then send out a press kit in the same plum and gold look.',
  },
  {
    id: 'cosy-author-pair',
    name: 'Cosy author pair',
    slugs: ['author-launch-kit-cosy-paper', 'author-press-kit-warm-paper-template'],
    percent: BUNDLE_PERCENT,
    why: 'Plan the launch in your cosy notebook, then send out a press kit with the same warm paper feel.',
  },
  {
    id: 'booktok-author-pair',
    name: 'BookTok author pair',
    slugs: ['author-launch-kit-bold-booktok', 'author-press-kit-zine-collage-template'],
    percent: BUNDLE_PERCENT,
    why: 'Plan a loud, bright launch, then send out a press kit with the same bold collage energy.',
  },
];

export function getBundle(id: string): Bundle | undefined {
  return BUNDLES.find(b => b.id === id);
}

export function bundlesFor(slug: string): Bundle[] {
  return BUNDLES.filter(b => b.slugs.includes(slug));
}

// ─── Series: buy several of the same range, save more ───────────────────────
// (Tarrah, 24 Dec: "smart discount bundles" when someone clearly picks several
// products from the same series.) Any mix from one series counts.
export { SERIES, seriesFor, type Series } from './series';

export const SERIES_TIERS = [
  { min: 3, percent: 25 },
  { min: 2, percent: 15 },
];
export const SERIES_LINE = 'Any 2 save 15% · any 3 or more save 25%';
export const seriesPercent = (count: number) => SERIES_TIERS.find(t => count >= t.min)?.percent ?? 0;

// ─── Pricing: the single best offer for an order ────────────────────────────

export type PricedItem = {
  slug: string;
  name: string;
  fullPrice: number;           // the normal price (GBP)
  salePrice?: number | null;   // set while the product is on sale
  seasonal?: boolean;          // the sale price comes from the shop-wide sale (lib/sale.ts)
};

export type CodeOffer = { code: string; type: 'percent' | 'fixed'; value: number };

export type OfferKind = 'none' | 'sale' | 'bundle' | 'code';

export type Offer = {
  kind: OfferKind;
  label: string;                       // e.g. "Burnout recovery pair: 25% off"
  saving: number;                      // GBP, rounded to the penny
  unit: Record<string, number>;        // slug -> what this item costs before any code
  bundles: AppliedBundle[];            // bundles used (kind 'bundle')
  code?: CodeOffer;                    // kind 'code': applied to the whole order
};

const pennies = (n: number) => Math.round(n * 100);
const pounds = (p: number) => p / 100;

function fullUnits(items: PricedItem[]) {
  return Object.fromEntries(items.map(i => [i.slug, i.fullPrice]));
}

// A saving on a group of products: a named pair, or several from one series.
export type AppliedBundle = Pick<Bundle, 'id' | 'name' | 'slugs' | 'percent'>;

// The group savings that save this cart the most, each product used once.
// Tries every combination of pairs, then gives each series whatever is left.
export function matchBundles(items: PricedItem[]): AppliedBundle[] {
  const price = new Map(items.map(i => [i.slug, pennies(i.fullPrice)]));
  const saving = (bs: AppliedBundle[]) => bs.reduce((t, b) => t + b.slugs.reduce((s, x) => s + Math.round(price.get(x)! * b.percent / 100), 0), 0);
  const pairs = BUNDLES.filter(b => b.slugs.every(s => price.has(s)));

  const seriesFrom = (used: Set<string>): AppliedBundle[] => SERIES.flatMap(x => {
    const slugs = x.slugs.filter(s => price.has(s) && !used.has(s));
    const percent = seriesPercent(slugs.length);
    return percent ? [{ id: x.id, name: x.name, slugs, percent }] : [];
  });

  let best: AppliedBundle[] = [];
  const pick = (from: number, chosen: AppliedBundle[], used: Set<string>) => {
    const all = [...chosen, ...seriesFrom(used)];
    if (saving(all) > saving(best)) best = all;
    for (let n = from; n < pairs.length; n++) {
      if (pairs[n].slugs.some(s => used.has(s))) continue;
      pick(n + 1, [...chosen, pairs[n]], new Set([...used, ...pairs[n].slugs]));
    }
  };
  pick(0, [], new Set());
  return best;
}

export function codeSaving(total: number, code: CodeOffer): number {
  const t = pennies(total);
  const off = code.type === 'percent' ? Math.round(t * Math.min(code.value, 100) / 100) : Math.min(pennies(code.value), t);
  return pounds(off);
}

// Every offer that could apply to this cart, on its own.
export function offersFor(items: PricedItem[], code?: CodeOffer | null): Offer[] {
  const full = items.reduce((s, i) => s + pennies(i.fullPrice), 0);
  const offers: Offer[] = [];

  const onSale = items.filter(i => i.salePrice != null && i.salePrice < i.fullPrice);
  if (onSale.length) {
    const unit = Object.fromEntries(items.map(i => [i.slug, onSale.includes(i) ? i.salePrice! : i.fullPrice]));
    const total = items.reduce((s, i) => s + pennies(unit[i.slug]), 0);
    offers.push({ kind: 'sale', label: onSale.some(i => i.seasonal) ? `${SALE.name}: ${SALE.percent}% off` : 'Sale prices', saving: pounds(full - total), unit, bundles: [] });
  }

  const bundles = matchBundles(items);
  if (bundles.length) {
    const unit = fullUnits(items);
    for (const b of bundles) {
      for (const s of b.slugs) unit[s] = pounds(Math.round(pennies(unit[s]) * (100 - b.percent) / 100));
    }
    const total = items.reduce((s, i) => s + pennies(unit[i.slug]), 0);
    const label = bundles.length === 1 ? `${bundles[0].name}: ${bundles[0].percent}% off` : `${bundles.length} bundle savings`;
    offers.push({ kind: 'bundle', label, saving: pounds(full - total), unit, bundles });
  }

  if (code && Number(code.value) > 0) {
    const label = code.type === 'percent' ? `${code.code}: ${code.value}% off` : `${code.code}: £${code.value} off`;
    offers.push({ kind: 'code', label, saving: codeSaving(pounds(full), code), unit: fullUnits(items), bundles: [], code });
  }
  return offers;
}

// The one offer this order gets: whichever saves the customer most. On a tie,
// the automatic one wins, so a single-use code isn't spent for nothing.
export function bestOffer(items: PricedItem[], code?: CodeOffer | null): { best: Offer; others: Offer[] } {
  const offers = offersFor(items, code);
  const none: Offer = { kind: 'none', label: '', saving: 0, unit: fullUnits(items), bundles: [] };
  const rank: Record<OfferKind, number> = { sale: 0, bundle: 1, code: 2, none: 3 };
  const sorted = [...offers].sort((a, b) => (pennies(b.saving) - pennies(a.saving)) || (rank[a.kind] - rank[b.kind]));
  const best = sorted.find(o => o.saving > 0) ?? none;
  return { best, others: offers.filter(o => o !== best && o.saving > 0) };
}

export function orderTotal(items: PricedItem[], offer: Offer): number {
  const sub = items.reduce((s, i) => s + pennies(offer.unit[i.slug] ?? i.fullPrice), 0);
  if (offer.kind === 'code' && offer.code) return pounds(sub - pennies(codeSaving(pounds(sub), offer.code)));
  return pounds(sub);
}
