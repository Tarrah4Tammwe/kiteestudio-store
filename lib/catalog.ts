// ─── Store structure: departments, categories and collections ───────────────
// The shop is browsed by department (Apps, Planners & Printables, Website
// Templates, Press Kits),
// then by category inside each department. Collections are hand-picked groups
// that cut across departments ("Shop by how today feels").
// Which section each product sits in is decided in lib/sections.ts.
import type { Product } from './products';
import { APP_SECTIONS, PLANNER_SECTIONS, isPressKit, sectionsOf, type CategoryDef } from './sections';

export type DepartmentId = 'apps' | 'planners' | 'templates' | 'press-kits';

export type Department = {
  id: DepartmentId;
  label: string;
  short: string;
  description: string;
  image: string;
  categories: CategoryDef[];
  /** Is this the product's home department? */
  has: (p: Product) => boolean;
};

const homeOf = (p: Product) => {
  const [dept, category] = sectionsOf(p)[0].split('/');
  return { dept, category };
};

const TEMPLATE_SECTIONS: CategoryDef[] = [
  { id: 'coaches', label: 'Coaches', description: 'Book discovery calls with a site that sounds like you.' },
  { id: 'authors', label: 'Authors', description: 'A home for your books, your newsletter and your readers.' },
  { id: 'fitness', label: 'Fitness', description: 'Show your programmes, prices and results in one place.' },
  { id: 'podcasters', label: 'Podcasters', description: 'Episodes, guests and sponsors, all on your own site.' },
  { id: 'freelancers', label: 'Freelancers', description: 'A portfolio that wins work while you are busy doing it.' },
  { id: 'shops', label: 'Shops', description: 'A simple storefront for makers and small product brands.' },
  { id: 'speakers', label: 'Speakers', description: 'Look booked and ready before the first email.' },
  { id: 'virtual-assistants', label: 'Virtual Assistants', description: 'Services, packages and testimonials, done.' },
];

export const DEPARTMENTS: Department[] = [
  {
    id: 'apps',
    label: 'Apps',
    short: 'Apps',
    description: 'Offline apps you download once and keep. No accounts, no subscriptions, nothing to log in to.',
    image: '/images/products/the-whole-picture/the-whole-picture-main.jpg',
    categories: [...APP_SECTIONS],
    has: p => homeOf(p).dept === 'apps',
  },
  {
    id: 'planners',
    label: 'Planners & Printables',
    short: 'Planners',
    description: 'Full life planners, wedding and baby planners, journals, tablet and e-ink planners (iPad, Android and reMarkable), spreadsheets and party invitations. Download once, use forever.',
    image: '/images/products/vision-board-journal/vision-board-journal-main.jpg',
    categories: [...PLANNER_SECTIONS],
    has: p => homeOf(p).dept === 'planners',
  },
  {
    id: 'templates',
    label: 'Website Templates',
    short: 'Templates',
    description: 'SiteFill™ websites you fill in and publish. No code, no monthly builder fees.',
    image: '/images/products/shop-website-template/shop-website-template-main.jpg',
    categories: TEMPLATE_SECTIONS,
    has: p => homeOf(p).dept === 'templates',
  },
  {
    id: 'press-kits',
    label: 'Press Kits',
    short: 'Press Kits',
    description: 'Media kits and one-sheets for authors and speakers, in styles that match your brand.',
    image: '/images/products/speaker-press-kit-split-portrait-template/speaker-press-kit-split-portrait-template-main.jpg',
    categories: [
      { id: 'authors', label: 'Author press kits', description: 'Media kits that get your book in front of hosts, shops and press.' },
      { id: 'speakers', label: 'Speaker press kits', description: 'One-sheets and media kits that get you booked.' },
    ],
    has: isPressKit,
  },
];

export function getDepartment(id: string) {
  return DEPARTMENTS.find(d => d.id === id);
}

export function departmentOf(p: Product): Department {
  return DEPARTMENTS.find(d => d.has(p)) ?? DEPARTMENTS[0];
}

/** The page a product's category lives on, e.g. /shop/apps/business-tools */
export function categoryHref(p: Product) {
  return `/shop/${sectionsOf(p)[0]}`;
}

/** The name of a product's home section, e.g. "Full Life Planners" */
export const sectionLabel = (p: Product) => sectionLabels(p)[0];

/** Every section a product shows in, home first, by name. */
export const sectionLabels = (p: Product): string[] => sectionsOf(p).map(path => {
  const [dept, category] = path.split('/');
  return getDepartment(dept)?.categories.find(c => c.id === category)?.label ?? p.categoryLabel;
});

/** Does this product show in this section, as its home or as an extra? */
export const inSection = (p: Product, dept: string, category: string) => sectionsOf(p).includes(`${dept}/${category}`);

/** A section's products: the ones that live there first, then the ones that also belong. */
export function sectionProducts(products: Product[], dept: string, category: string): Product[] {
  const path = `${dept}/${category}`;
  const here = products.filter(p => inSection(p, dept, category));
  return [...here.filter(p => sectionsOf(p)[0] === path), ...here.filter(p => sectionsOf(p)[0] !== path)];
}

/** A department's sections that have something in them, with their pages and how many can be bought. */
export const sectionsIn = (d: Department, products: Product[]) => d.categories
  .map(c => ({ ...c, href: `/shop/${d.id}/${c.id}`, products: sectionProducts(products, d.id, c.id) }))
  .filter(c => c.products.length > 0)
  .map(c => ({ ...c, n: countLive(c.products) }));

// ─── Collections ────────────────────────────────────────────────────────────
export type Collection = {
  id: string;
  label: string;
  line: string;
  feel: string;   // the feeling, in the shopper's words, shown big on the home mood picker
  image: string;
  slugs: string[];                 // hand-picked, shown first and in this order
  fits: (p: Product) => boolean;   // everything else that belongs here, so a new product joins (and is counted) by itself
};

// What a product says about itself. Planners and apps only: a website template
// or an invitation never answers "how are you today?".
const about = (p: Product) => [p.name, p.tagline, p.seoTitle, p.seoDescription].join(' ').toLowerCase();
const isTool = (p: Product) => p.productType !== 'template' && p.category !== 'invitations' && p.category !== 'streaming-creators';
const says = (re: RegExp) => (p: Product) => isTool(p) && re.test(about(p));

export const COLLECTIONS: Collection[] = [
  {
    id: 'low-spoon-days',
    label: 'Low Spoon Days',
    line: 'Gentle tools for when everything feels like a lot.',
    feel: "I’m running on empty",
    image: '/images/products/grounding-board/grounding-board-main.jpg',
    slugs: [
      // Built around spoons first, then the other gentle tools.
      'life-on-pause', 'reduced-service', 'do-not-disturb', 'gentle-home-reset', 'dopamine-daily-low-spoon-day-planner', 'social-battery-calculator', 'burnout-recovery-blueprint',
      'grounding-board', 'aura-grounding-mixer',
      'heat-wave-survival-trilogy', 'heat-fog-survival-kit', 'heat-shutdown-shield', 'heat-sleep-reset',
      'post-diagnosis-rebuild-kit', 'unmasking-roadmap',
      'dopamine-daily-burnout-recovery-planner', 'mists-focus-companion',
    ],
    fits: says(/burnout|burnt out|low[- ](spoon|energy)|grounding|overwhelm|shutdown|symptom|\brest\b/),
  },
  {
    id: 'get-it-out-of-my-head',
    label: 'Get It Out of My Head',
    line: 'Planners and trackers that hold the thoughts so you don’t have to.',
    feel: "My head is too full",
    image: '/images/products/audhd-week-reset-system/audhd-week-reset-system-main.jpg',
    slugs: [
      'the-executer', 'audhd-week-reset-system', 'the-whole-picture', 'budget-compass', 'penny-post-budget-planner', 'decision-spinner', 'timetrue',
      'body-double-focus-guardian', 'writers-block-focus-timer', 'home-maintenance-tracker',
      'the-empress-full-life-planner', 'bramble-and-ink-wildwood-almanac',
      'audhd-daily-weekly-planner', 'audhd-all-in-one-spreadsheet', 'dopamine-daily-regulated-planner', 'inkbound',
    ],
    fits: p => isTool(p) && p.category !== 'business-tools' && !p.slug.startsWith('author-launch') && says(/full life|whole life|life planner|everything planner|dream planner|life os|braindump|brain dump|notebook|sketch|reading (log|tracker)|teacher planner|dark mode brain|hyperfocus|pregnancy|baby|holiday|wedding|bridal/)(p),
  },
  {
    id: 'gamify-your-life',
    label: 'Gamify Your Life',
    line: 'Streaks, quests and progress bars for the boring bits.',
    feel: "I need a push to start",
    image: '/images/products/gym-tracker/gym-tracker-main.jpg',
    slugs: [
      'dopamine-menu', 'fidget-tin', 'plate-quest', 'gym-tracker', 'fuel-log', 'exam-revision-sprint-timer', 'debt-payoff-guide-tracker',
      'mindful-money-manager', 'coin-op-budget-game',
      'life-quest-game-master-planner', 'quest-log-planner', 'sidequest-planner', 'kindling-life-quest-ledger',
    ],
    fits: p => isTool(p) && p.category !== 'business-tools' && !p.slug.startsWith('clientflow') && says(/quest|gamif|\bgames?\b|dopamine (menu|rush)|fidget|task paralysis|body[- ]doubling|vision board|twelve[- ]week|12[- ]week/)(p),
  },
  {
    id: 'run-the-business',
    label: 'Run the Business',
    line: 'Quotes, clients, cash flow and content, sorted.',
    feel: "I need to sort my business",
    image: '/images/products/simple-bookkeeping/simple-bookkeeping-main.jpg',
    slugs: [
      'cleaning-starter-kit', 'clientflow-tracker', 'clientflow-tandem', 'pricing-calculator', 'simple-bookkeeping',
      'feast-and-famine-income-tracker', 'cleared-for-landing-job-tracker', 'over-the-hump-income-tracker', 'business-idea-validator', 'business-launch-checklist',
      'client-onboarding-kit', 'freelance-business-starter', 'content-calendar-generator', 'postplanned',
      'multi-income-profit-tracker', 'small-business-sop-tracker', 'business-life-planner-2026-2027', 'content-creator-planner',
    ],
    fits: p => (isTool(p) && p.category === 'business-tools') || says(/business|freelanc|client|author launch|royalt|content creator|social media/)(p),
  },
];

/** Every product in a collection: the hand-picked ones first, then whatever else fits. */
export function inCollection(c: Collection, products: Product[]): Product[] {
  const picked = c.slugs.map(s => products.find(p => p.slug === s)).filter((p): p is Product => !!p);
  return [...picked, ...products.filter(p => !c.slugs.includes(p.slug) && c.fits(p))];
}

// Counts shown on the site only ever count what can be bought today.
export const countLive = (products: Product[]) => products.filter(p => p.status === 'live').length;
/** "1 tool", "15 tools" */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
export const numberWord = (n: number) => WORDS[n] ?? String(n);

export function getCollection(id: string) {
  return COLLECTIONS.find(c => c.id === id);
}

// ─── Sorting ────────────────────────────────────────────────────────────────
export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

export const SORTS: { id: SortKey; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'name', label: 'Name: A to Z' },
];

export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const out = [...list];
  if (sort === 'price-asc') out.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') out.sort((a, b) => b.price - a.price);
  if (sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

/** Live products first (sorted), coming-soon ones after. */
export function splitByStatus(list: Product[], sort: SortKey = 'featured') {
  return {
    live: sortProducts(list.filter(p => p.status === 'live'), sort),
    soon: list.filter(p => p.status !== 'live').sort((a, b) => a.name.localeCompare(b.name)),
  };
}

// ─── "Ready to download now" on the home and shop pages ─────────────────────
// Newer products first, then the rest of the shop. Every other card is a small
// tool (£15 or less, app or planner), so a first visit never meets only the
// big prices. Prices come from Admin, so a price change moves it by itself.
const READY_FIRST = [
  'the-whole-picture', 'fidget-tin', 'quest-log-planner', 'burnout-recovery-blueprint', 'life-on-pause',
  'dopamine-menu', 'social-battery-calculator', 'rabbit-hole', 'decision-spinner',
  'gentle-home-reset', 'author-launch-kit-cosy-paper',
];
const SMALL = 15;

export function readyNow(live: Product[], n = 12): Product[] {
  const rank = (p: Product) => (READY_FIRST.indexOf(p.slug) + 1) || Infinity;
  const sorted = [...live].sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));
  const isSmall = (p: Product) => p.productType !== 'template' && p.category !== 'invitations' && (p.fullPrice ?? p.price) <= SMALL;
  const small = sorted.filter(isSmall), big = sorted.filter(p => !isSmall(p));
  const out: Product[] = [];
  while (out.length < n && (small.length || big.length)) {
    const next = (out.length % 2 ? small.shift() ?? big.shift() : big.shift() ?? small.shift());
    if (next) out.push(next);
  }
  return out;
}
