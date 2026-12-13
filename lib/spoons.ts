import type { Product } from './products';

// ─── Spoon ratings ──────────────────────────────────────────────────────────
// How much energy a product takes to set up and use, in "spoons" (from spoon
// theory, the way a lot of disabled and neurodivergent people talk about
// energy). Shown on every product card and page, and used by the
// "1 spoon only" filter.
//
// FIRST DRAFT: Tarrah to check each one. Anything not listed falls back to a
// rule by type (see spoonsFor).

export type Spoons = 1 | 2 | 3;

export const SPOON_LEVELS: Record<Spoons, { label: string; setup: string; line: string }> = {
  1: { label: 'Open and go', setup: 'Ready in under 5 minutes', line: 'Open it and start. Nothing to set up first.' },
  2: { label: 'A little setup', setup: 'About 15 to 30 minutes to set up', line: 'A short setup the first time, then it runs itself.' },
  3: { label: 'A proper sit-down', setup: 'An hour or two to set up, in as many sittings as you like', line: 'A full system. Worth a quiet afternoon, and it saves itself as you go.' },
};

const DRAFT: Record<string, Spoons> = {
  // AuDHD & neurodivergent
  'grounding-board': 1,
  'aura-grounding-mixer': 1,
  'social-battery-calculator': 1,
  'body-double-focus-guardian': 1,
  'exam-revision-sprint-timer': 1,
  'heat-fog-survival-kit': 1,
  'heat-shutdown-shield': 1,
  'heat-sleep-reset': 1,
  'heat-wave-survival-trilogy': 1,
  'the-executer': 2,
  'audhd-week-reset-system': 2,
  'burnout-recovery-blueprint': 2,
  'post-diagnosis-rebuild-kit': 2,
  'unmasking-roadmap': 2,
  'audhd-relationships-playbook': 2,
  'audhd-life-os': 3,
  'overthinkers-everything-planner': 3,

  // Everyday life
  'decision-spinner': 1,
  'timetrue': 1,
  'writers-block-focus-timer': 1,
  'dog-eared-reading-log': 1,
  'ex-libris-reading-tracker': 1,
  'holiday-planner-pdf': 1,
  'plate-quest': 1,
  'fuel-log': 2,
  'gym-tracker': 2,
  'haven-journal': 1,
  'home-maintenance-tracker': 2,
  'debt-payoff-guide-tracker': 2,
  'mindful-money-manager': 2,
  'the-whole-picture': 2,
  'holiday-budget-gift-planner': 2,
  'holiday-planner-bundle': 2,
  'wedding-week-planner': 2,
  'hen-shower-planner': 2,
  'bridal-party-coordinator': 2,
  'honeymoon-thank-you-wrap-up': 1,
  'wedding-budget-vendor-tracker': 2,
  'vision-board-builder': 1,
  'the-empress-full-life-planner': 3,
  'bramble-and-ink-wildwood-almanac': 3,
  'type-a-ultimate-dream-planner': 3,

  // Business
  'pricing-calculator': 1,
  'business-idea-validator': 1,
  'business-launch-checklist': 1,
  'content-calendar-generator': 1,
  'client-onboarding-kit': 2,
  'simple-bookkeeping': 2,
  'clientflow-tracker': 2,
  'clientflow-tandem': 2,
  'author-launch-kit': 2,
  'postplanned': 2,
  'cleaning-starter-kit': 3,
  'freelance-business-starter': 3,
};

/** Draft rating for a product: the list above, else a rule by type. */
export function spoonsFor(p: Pick<Product, 'slug' | 'productType' | 'name'>): Spoons {
  const set = DRAFT[p.slug];
  if (set) return set;
  // Press kits: fill in your details and photos.
  if (/press kit/i.test(p.name)) return 2;
  // Website templates: add your words, photos and links, then publish.
  if (p.productType === 'template') return 3;
  return 2;
}

export function parseSpoons(raw: string | string[] | undefined): Spoons | undefined {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === '1' || v === '2' || v === '3' ? (Number(v) as Spoons) : undefined;
}
