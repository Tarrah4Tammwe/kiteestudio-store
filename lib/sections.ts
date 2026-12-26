// ─── Where every product sits in the shop ───────────────────────────────────
// The rule: a product goes where someone would look for it, by what it does.
// Whether it's an app, a PDF or a spreadsheet doesn't decide it.
// The first section listed is its home (breadcrumbs, search engines, counts).
// Any others also show it, because people look in different places.
//
// New product: add one line here, then run `npm run check:sections`.
// Website templates, press kits and invitations place themselves.
import type { Product } from './products';

export type CategoryDef = { id: string; label: string; description: string };

export const APP_SECTIONS = [
  { id: 'burnout-recovery', label: 'Burnout & Low Energy', description: 'For the days with nothing left: rest, recover and do the easy version.' },
  { id: 'focus', label: 'Focus & Getting Started', description: 'Timers, company and gentle pushes for when starting is the hard part.' },
  { id: 'calm-sensory', label: 'Calm & Sensory', description: 'Grounding, soundscapes, fidgets and help with heat, for an overloaded body.' },
  { id: 'adhd-neurodivergent', label: 'AuDHD & Neurodivergent', description: 'Tools designed for neurodivergent brains — built by one.' },
  { id: 'money', label: 'Money & Budgeting', description: 'See what comes in, what goes out and what’s left, and clear what you owe.' },
  { id: 'productivity-daily-life', label: 'Home & Daily Life', description: 'Cleaning, repairs, decisions and the day-to-day jobs that keep a home going.' },
  { id: 'fitness-wellness', label: 'Fitness, Food & Health', description: 'Track your training, your meals, your symptoms and your recovery.' },
  { id: 'business-starter-kits', label: 'Business Starter Kits', description: 'Everything to get going in one file, whether you’re freelancing, offering a service, launching a book or testing an idea.' },
  { id: 'business-tools', label: 'Business Tools', description: 'Clients, quotes, pricing and bookkeeping for a business that’s already running.' },
  { id: 'streaming-creators', label: 'Streaming & Content Creators', description: 'Stream overlays for OBS and Streamlabs, plus content calendars and post planners.' },
] as const satisfies readonly CategoryDef[];

export const PLANNER_SECTIONS = [
  { id: 'life-planners', label: 'Full Life Planners', description: 'The big ones: your whole life in one planner, from calm and organised to full-on quest.' },
  { id: 'wedding-planners', label: 'Wedding Planners', description: 'The week, the budget, the bridal party, the hen do and the thank-yous.' },
  { id: 'pregnancy-baby', label: 'Pregnancy & Baby', description: 'Week-by-week pregnancy planning, and everything to sort before baby arrives.' },
  { id: 'holiday-planners', label: 'Christmas & Holidays', description: 'Gifts, budgets and invitations for the festive season.' },
  { id: 'journals', label: 'Journals & Reading Logs', description: 'Notebooks, book trackers and vision boards for keeping what matters to you.' },
  { id: 'work-school', label: 'Work & School Planners', description: 'For teachers, students, founders and freelancers with a year to organise.' },
  { id: 'ipad-planners', label: 'iPad, Tablet & GoodNotes Planners', description: 'Hyperlinked PDF planners for iPad and Android tablets, in GoodNotes, Notability or any PDF app.' },
  { id: 'eink-planners', label: 'E-ink Planners', description: 'Undated, tappable planners made for reMarkable, Boox and Kindle Scribe.' },
  { id: 'spreadsheets', label: 'Spreadsheets', description: 'Excel and Google Sheets systems that do the maths for you.' },
  { id: 'invitations', label: 'Party Invitations', description: 'Invites you edit in your browser, then send or print. No Canva needed.' },
] as const satisfies readonly CategoryDef[];

export type SectionPath =
  | `apps/${(typeof APP_SECTIONS)[number]['id']}`
  | `planners/${(typeof PLANNER_SECTIONS)[number]['id']}`;

const BURNOUT = 'apps/burnout-recovery', FOCUS = 'apps/focus', CALM = 'apps/calm-sensory', AUDHD = 'apps/adhd-neurodivergent',
  MONEY = 'apps/money', HOME = 'apps/productivity-daily-life', HEALTH = 'apps/fitness-wellness',
  STARTER = 'apps/business-starter-kits', BUSINESS = 'apps/business-tools', CREATORS = 'apps/streaming-creators',
  LIFE = 'planners/life-planners', WEDDING = 'planners/wedding-planners', BABY = 'planners/pregnancy-baby',
  HOLIDAY = 'planners/holiday-planners', JOURNALS = 'planners/journals', WORK = 'planners/work-school',
  IPAD = 'planners/ipad-planners', EINK = 'planners/eink-planners', SHEETS = 'planners/spreadsheets', INVITES = 'planners/invitations';

export const SECTIONS_OF: Record<string, [SectionPath, ...SectionPath[]]> = {
  // Burnout and low energy
  'burnout-recovery-blueprint': [BURNOUT, AUDHD],
  'life-on-pause': [BURNOUT, AUDHD],
  'reduced-service': [BURNOUT, AUDHD],
  'do-not-disturb': [BURNOUT, CALM, AUDHD],
  'social-battery-calculator': [BURNOUT, AUDHD],

  // Focus and getting started
  'the-executer': [FOCUS, AUDHD],
  'body-double-focus-guardian': [FOCUS, AUDHD],
  'dopamine-menu': [FOCUS, AUDHD],
  'rabbit-hole': [FOCUS, AUDHD],
  'timetrue': [FOCUS, AUDHD],
  'mists-focus-companion': [FOCUS, AUDHD],
  'writers-block-focus-timer': [FOCUS],
  'exam-revision-sprint-timer': [FOCUS, WORK, AUDHD],

  // Calm and sensory
  'grounding-board': [CALM, AUDHD],
  'aura-grounding-mixer': [CALM, AUDHD],
  'fidget-tin': [CALM, AUDHD],
  'heat-wave-survival-trilogy': [CALM, AUDHD],
  'heat-fog-survival-kit': [CALM, AUDHD],
  'heat-shutdown-shield': [CALM, AUDHD],
  'heat-sleep-reset': [CALM, AUDHD],

  // Living with a neurodivergent brain
  'post-diagnosis-rebuild-kit': [AUDHD],
  'unmasking-roadmap': [AUDHD],
  'audhd-relationships-playbook': [AUDHD],
  'audhd-week-reset-system': [AUDHD, HOME],

  // Money
  'the-whole-picture': [MONEY],
  'budget-compass': [MONEY, AUDHD],
  'feast-and-famine-income-tracker': [MONEY, BUSINESS],
  'penny-post-budget-planner': [MONEY, AUDHD],
  'coin-op-budget-game': [MONEY, AUDHD],
  'over-the-hump-income-tracker': [MONEY, BUSINESS],
  'cleared-for-landing-job-tracker': [BUSINESS, MONEY],
  'mindful-money-manager': [MONEY],
  'debt-payoff-guide-tracker': [MONEY],

  // Home and daily life
  'gentle-home-reset': [HOME, BURNOUT, AUDHD],
  'home-maintenance-tracker': [HOME],
  'decision-spinner': [HOME, FOCUS],

  // Fitness, food and health
  'gym-tracker': [HEALTH],
  'plate-quest': [HEALTH],
  'fuel-log': [HEALTH],
  'haven-journal': [HEALTH, JOURNALS],

  // Business starter kits
  'cleaning-starter-kit': [STARTER],
  'freelance-business-starter': [STARTER],
  'author-launch-kit': [STARTER],
  'author-launch-kit-midnight-romantasy': [STARTER],
  'author-launch-kit-cosy-paper': [STARTER],
  'author-launch-kit-bold-booktok': [STARTER],
  'business-idea-validator': [STARTER],
  'business-launch-checklist': [STARTER],

  // Running a business
  'clientflow-tracker': [BUSINESS],
  'clientflow-tandem': [BUSINESS],
  'client-onboarding-kit': [BUSINESS],
  'pricing-calculator': [BUSINESS],
  'simple-bookkeeping': [BUSINESS, MONEY],

  // Streaming and content
  'content-calendar-generator': [CREATORS, BUSINESS],
  'postplanned': [CREATORS, BUSINESS],
  'cyberpunk-stream-overlay-pack': [CREATORS],
  'gothic-horror-stream-overlay-pack': [CREATORS],
  'cosy-pastel-stream-overlay-pack': [CREATORS],
  'groovy-60s-stream-overlay-pack': [CREATORS],
  'stargazer-stream-overlay-pack': [CREATORS],

  // Full life planners
  'type-a-ultimate-dream-planner': [LIFE],
  'overthinkers-everything-planner': [LIFE, AUDHD],
  'the-empress-full-life-planner': [LIFE],
  'bramble-and-ink-wildwood-almanac': [LIFE],
  'audhd-life-os': [LIFE, AUDHD],
  'life-quest-game-master-planner': [LIFE],
  'sidequest-planner': [LIFE],
  'kindling-life-quest-ledger': [LIFE],
  'quest-log-planner': [LIFE],

  // Weddings
  'wedding-week-planner': [WEDDING],
  'wedding-budget-vendor-tracker': [WEDDING],
  'bridal-party-coordinator': [WEDDING],
  'hen-shower-planner': [WEDDING],
  'honeymoon-thank-you-wrap-up': [WEDDING],

  // Pregnancy and baby
  'bump-to-birth-planner': [BABY],
  'baby-prep-budget-planner': [BABY],

  // Christmas and holidays
  'holiday-planner-bundle': [HOLIDAY],
  'holiday-budget-gift-planner': [HOLIDAY],
  'holiday-planner-pdf': [HOLIDAY, IPAD],

  // Journals, notebooks and reading logs
  'inkbound': [JOURNALS],
  'luminafolio': [JOURNALS],
  'dog-eared-reading-log': [JOURNALS],
  'ex-libris-reading-tracker': [JOURNALS],
  'vision-board-builder': [JOURNALS],

  // Work and school
  'teacher-planner': [WORK],

  // PDF planners
  'audhd-daily-weekly-planner': [IPAD, LIFE, AUDHD],
  'twelve-week-revival-planner': [IPAD, LIFE],
  'business-life-planner-2026-2027': [IPAD, LIFE, WORK],
  'content-creator-planner': [IPAD, CREATORS],
  'vision-board-journal': [IPAD, JOURNALS],
  'dopamine-daily-dark-mode-brain-planner': [EINK],
  'dopamine-daily-burnout-recovery-planner': [EINK, BURNOUT],
  'dopamine-daily-regulated-planner': [EINK],
  'dopamine-daily-hyperfocus-mode-planner': [EINK],
  'dopamine-daily-low-spoon-day-planner': [EINK, BURNOUT],
  'dopamine-daily-dopamine-rush-planner': [EINK],

  // Spreadsheets
  'audhd-all-in-one-spreadsheet': [SHEETS, LIFE, AUDHD],
  'neurodivergent-budget-tracker': [SHEETS, MONEY],
  'multi-income-profit-tracker': [SHEETS, MONEY, BUSINESS],
  'small-business-sop-tracker': [SHEETS, BUSINESS],

  // Christmas invitations also belong with the Christmas planners
  'silent-night-party-invitation': [INVITES, HOLIDAY],
  'cozy-cabin-party-invitation': [INVITES, HOLIDAY],
  'merry-modern-party-invitation': [INVITES, HOLIDAY],
};

const IDS = new Set<string>([...APP_SECTIONS.map(s => `apps/${s.id}`), ...PLANNER_SECTIONS.map(s => `planners/${s.id}`)]);

export const isPressKit = (p: Pick<Product, 'productType' | 'slug'>) =>
  p.productType === 'template' && /press-kit|full-kit-bundle|media-kit/.test(p.slug);

/** Every section a product shows in, as "department/section". Its home comes first. */
export function sectionsOf(p: Pick<Product, 'slug' | 'productType' | 'category'>): string[] {
  if (isPressKit(p)) return [`press-kits/${p.category === 'speakers' ? 'speakers' : 'authors'}`];
  if (p.productType === 'template') return [`templates/${p.category}`];
  const placed = SECTIONS_OF[p.slug];
  if (placed) return placed;
  // Not placed yet: its own category, so a new product is never lost.
  const own = `${p.productType === 'planner' ? 'planners' : 'apps'}/${p.category}`;
  return [IDS.has(own) ? own : p.category === 'life-planning' ? LIFE : HOME];
}
