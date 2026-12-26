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
  'gentle-home-reset': 1,
  'life-on-pause': 1,
  'reduced-service': 1,
  'do-not-disturb': 1,
  'dopamine-menu': 1,
  'rabbit-hole': 1,
  'burnout-recovery-blueprint': 1,
  'fidget-tin': 1,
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
  'budget-compass': 2,
  'feast-and-famine-income-tracker': 2,
  'penny-post-budget-planner': 2,
  'coin-op-budget-game': 1,
  'over-the-hump-income-tracker': 1,
  'cleared-for-landing-job-tracker': 2,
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
  // Batch 3 (Dec 2026)
  'mists-focus-companion': 1,
  'dopamine-daily-low-spoon-day-planner': 1,
  'dopamine-daily-burnout-recovery-planner': 1,
  'dopamine-daily-dark-mode-brain-planner': 1,
  'dopamine-daily-regulated-planner': 1,
  'dopamine-daily-hyperfocus-mode-planner': 1,
  'dopamine-daily-dopamine-rush-planner': 1,
  'silent-night-party-invitation': 1,
  'cozy-cabin-party-invitation': 1,
  'merry-modern-party-invitation': 1,
  'boo-crew-party-invitation': 1,
  'wicked-soiree-party-invitation': 1,
  'harvest-haunt-party-invitation': 1,
  'vision-board-journal': 2,
  'quest-log-planner': 2,
  'sidequest-planner': 2,
  'kindling-life-quest-ledger': 2,
  'life-quest-game-master-planner': 3,
  'audhd-all-in-one-spreadsheet': 3,
  'small-business-sop-tracker': 3,
  'cyberpunk-stream-overlay-pack': 2,
  'gothic-horror-stream-overlay-pack': 2,
  'cosy-pastel-stream-overlay-pack': 2,
  'groovy-60s-stream-overlay-pack': 2,
  'stargazer-stream-overlay-pack': 2,
};

// ─── Products built around spoons ───────────────────────────────────────────
// Tools whose own features work with energy the spoon way (a spoon or energy
// gauge, a low-spoon mode, energy check-ins). Shown first on /spoons and
// whenever someone filters by energy. One plain line each says how.
export const SPOON_METHOD: Record<string, string> = {
  'audhd-life-os': 'Daily spoon-theory check-in, and every task carries an energy cost',
  'the-whole-picture': 'Low-spoon mode: one number and one button on hard days',
  'dopamine-daily-low-spoon-day-planner': 'A whole planner made for low-spoon days',
  'audhd-daily-weekly-planner': 'Sorts your tasks for low-spoon and high-spoon days',
  'social-battery-calculator': 'Budgets your social energy before you say yes',
  'gentle-home-reset': 'Picks one cleaning job to fit the spoons you have today',
  'life-on-pause': 'Made for the days with no spoons at all',
  'reduced-service': 'Shrinks a whole day to its easiest version',
  'do-not-disturb': 'Rest that gives a restless brain something to do',
  'burnout-recovery-blueprint': 'Turn a dial to today’s energy, and the one thing it asks shrinks to fit',
  'haven-journal': 'Logs energy beside pain, mood and sleep, so patterns show',
};

export const usesSpoonMethod = (slug: string) => slug in SPOON_METHOD;

/** Spoon-method products first, keeping everything else in its order. */
export function spoonMethodFirst<T extends { slug: string }>(list: T[]): T[] {
  return [...list.filter(p => usesSpoonMethod(p.slug)), ...list.filter(p => !usesSpoonMethod(p.slug))];
}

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
