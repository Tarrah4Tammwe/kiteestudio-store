// The "What will my website cost?" estimator. Pure maths, safe in the browser
// and on the server: the page shows the range live, and /api/custom/estimate
// works it out again from the answers so nobody can send in their own numbers.
// Starting prices come from Admin › Custom orders › Your page, so the estimator
// always agrees with /custom.

export type ProjectType = 'site' | 'site-plus' | 'shop' | 'app' | 'mini';
export type Size = 'small' | 'medium' | 'large';
export type Content = 'ready' | 'polish' | 'write';
export type ExtraId = 'booking' | 'blog' | 'signup' | 'payments' | 'logins' | 'move' | 'ai-assist' | 'ai-workflow';

export const TYPES: { id: ProjectType; label: string; hint: string }[] = [
  { id: 'site', label: 'A website for my business', hint: 'Show what you do and bring enquiries in' },
  { id: 'site-plus', label: 'A website that does more', hint: 'Bookings, a blog or email sign-ups built in' },
  { id: 'shop', label: 'An online shop', hint: 'Sell products or downloads, take payments' },
  { id: 'app', label: 'An app for my business', hint: 'Client logins, trackers, bookings, dashboards' },
  { id: 'mini', label: 'A small tool or planner', hint: 'One job done well, for you or your clients' },
];

// What "small, medium, large" means for each kind of project.
export const SIZES: Record<ProjectType, { id: Size; label: string; hint: string }[]> = {
  site: [
    { id: 'small', label: 'Up to 5 pages', hint: 'Home, about, services, contact…' },
    { id: 'medium', label: '6 to 12 pages', hint: 'A page for each service, case studies' },
    { id: 'large', label: '13 pages or more', hint: 'Lots of services, locations or resources' },
  ],
  'site-plus': [
    { id: 'small', label: 'Up to 8 pages', hint: 'The core pages plus the working parts' },
    { id: 'medium', label: '9 to 15 pages', hint: 'More services, more to explain' },
    { id: 'large', label: '16 pages or more', hint: 'A big site with lots going on' },
  ],
  shop: [
    { id: 'small', label: 'A focused range', hint: 'Digital downloads or a small set of products' },
    { id: 'medium', label: 'A full catalogue', hint: 'Categories, sizes and colours, bundles' },
    { id: 'large', label: 'A big, busy shop', hint: 'Lots of products, stock, shipping rules' },
  ],
  app: [
    { id: 'small', label: 'A few screens, one kind of user', hint: 'e.g. clients log in and see their progress' },
    { id: 'medium', label: 'Several parts', hint: 'e.g. clients, bookings and payments' },
    { id: 'large', label: 'A full system', hint: 'Different users, reports, lots of moving parts' },
  ],
  mini: [
    { id: 'small', label: 'One simple job', hint: 'A tracker, checklist or calculator' },
    { id: 'medium', label: 'A few connected parts', hint: 'e.g. a planner with a tracker and journal' },
    { id: 'large', label: 'A full toolkit', hint: 'Many sections, themes, exports' },
  ],
};
const SIZE_FACTOR: Record<Size, number> = { small: 0, medium: 0.4, large: 1 };

export const EXTRAS: { id: ExtraId; label: string; price: number; includedIn: ProjectType[] }[] = [
  { id: 'booking', label: 'Online booking', price: 250, includedIn: ['site-plus'] },
  { id: 'blog', label: 'A blog', price: 200, includedIn: ['site-plus'] },
  { id: 'signup', label: 'Email sign-ups', price: 100, includedIn: ['site-plus', 'shop'] },
  { id: 'payments', label: 'Take payments', price: 350, includedIn: ['shop'] },
  { id: 'logins', label: 'Client logins', price: 600, includedIn: ['app'] },
  { id: 'move', label: 'Move content from my old site', price: 150, includedIn: [] },
  // AI (approved by Tarrah 15 Dec): runs on the client's own Claude or
  // OpenAI account, so they pay the (usually small) usage costs directly.
  { id: 'ai-assist', label: 'AI assistant that knows my business', price: 750, includedIn: [] },
  { id: 'ai-workflow', label: 'AI built into how it works', price: 2500, includedIn: [] },
];

// What the AI extras mean, in the result list.
const AI_LINES: Partial<Record<ExtraId, string>> = {
  'ai-assist': 'An AI assistant trained on your services and content, on your own AI account',
  'ai-workflow': 'AI built into the work: drafting replies, summaries and smart tools, on your own AI account',
};

export const CONTENT: { id: Content; label: string; hint: string; price: number }[] = [
  { id: 'ready', label: 'I have my words and photos', hint: 'Ready to go in', price: 0 },
  { id: 'polish', label: 'I have some, it needs polish', hint: 'I tidy and shape it', price: 150 },
  { id: 'write', label: 'Please help me write it', hint: 'Plain, warm copy written for you', price: 350 },
];

// The high-value parts that come with every project of this kind. Shown
// first, so the range reads against what's really being built.
export const INCLUDED: Record<ProjectType, string[]> = {
  site: [
    'Designed around your brand, not a template',
    'The Google basics: page titles, descriptions and a sitemap',
    'Fast and beautiful on phones',
    'Enquiries straight to your inbox',
  ],
  'site-plus': [
    'Designed around your brand, not a template',
    'Bookings, blog and sign-ups that run themselves',
    'The Google basics: page titles, descriptions and a sitemap',
    'Easy for you to update',
  ],
  shop: [
    'Your own shop, not rented: no monthly platform fee or sales commission',
    'Secure card payments and instant delivery',
    'Your own back office: orders, products, customers, discount codes',
    'Order and download emails sent for you',
    'Set up for Google search and Google Shopping',
  ],
  app: [
    'Secure logins for your clients or team',
    'Your own database: your data, no per-seat fees',
    'A dashboard for you to run it',
    'Built around how you actually work',
  ],
  mini: [
    'Made around one person or one job',
    'Your brand and colours',
    'No subscriptions, no logins needed',
  ],
};

export type When = 'flexible' | 'month' | 'months' | 'date';
export type Answers = { type: ProjectType; size: Size; extras: ExtraId[]; content: Content; when: When; date?: string };

export const WHENS: { id: When; label: string }[] = [
  { id: 'flexible', label: 'No rush' },
  { id: 'month', label: 'Within a month' },
  { id: 'months', label: 'Within 2–3 months' },
  { id: 'date', label: 'I have a fixed date' },
];

// ── Timing ────────────────────────────────────────────────────────────────
// 1. How long the job normally takes, in working days. It grows with the
//    size of the job but more slowly than the price: 10 working days for a
//    small business site (the New Year Launch promise), about 7 weeks for a
//    focused shop, about 12 weeks for a big one. Never under 5.
// 2. How many working days the client is really giving: from the day work
//    could start (quote and deposit take about 3 working days) to their
//    date. "Within a month" means a month from today; "2–3 months" counts
//    as 2 months, the safe end.
// 3. The price follows the squeeze, smoothly, not in steps:
//    - plenty of time (1.5x the normal time or more): a little cheaper,
//      5% then 10% at 2x, because the work can be scheduled around others.
//      Never below the advertised starting price.
//    - normal time: normal price.
//    - less than normal: a rush fee that climbs as the time shrinks, from 0
//      to the Faster rate at 70% of normal time and the Urgent rate at 50%.
//      Studios commonly charge 25–50%; on big jobs the share tapers (Tarrah,
//      15 Dec: 50% is too much on a massive build): 25%/50% up to £3,000,
//      easing to 15%/30% at £10,000+.
//    - under 50% of normal time: not possible. The estimator says so and
//      shows the earliest date that would work.
export const QUOTE_DAYS = 3;
export const normalDays = (subtotal: number) => Math.max(5, Math.round(10 * Math.pow(Math.max(subtotal, 1) / 850, 0.75)));
export const minDays = (subtotal: number) => Math.max(3, Math.ceil(normalDays(subtotal) * 0.5));

const DAY = 86400000;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
export const parseDate = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T12:00:00Z`) : null);
// Monday to Friday, and the studio is closed 24 December to 1 January.
const closed = (d: Date) => (d.getUTCMonth() === 11 && d.getUTCDate() >= 24) || (d.getUTCMonth() === 0 && d.getUTCDate() === 1);
const isWorkday = (d: Date) => d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && !closed(d);
// Working days after `from`, up to and including `to`.
export function workingDaysBetween(from: Date, to: Date) {
  let n = 0;
  for (let t = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()) + DAY; t <= to.getTime(); t += DAY) if (isWorkday(new Date(t))) n++;
  return n;
}
export function addWorkingDays(from: Date, n: number) {
  let t = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate(), 12);
  while (n > 0) { t += DAY; if (isWorkday(new Date(t))) n--; }
  return new Date(t);
}
const addMonths = (d: Date, m: number) => { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + m); return x; };
export const niceDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });

// Working days the client is giving us for the build (after quote + deposit).
export function availableDays(a: Pick<Answers, 'when' | 'date'>, today: Date): number | null {
  if (a.when === 'flexible') return null;
  const end = a.when === 'month' ? addMonths(today, 1) : a.when === 'months' ? addMonths(today, 2) : parseDate(a.date);
  if (!end) return null;
  return workingDaysBetween(today, end) - QUOTE_DAYS;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));
// Positive = rush fee %, negative = flexible-timing saving %.
export function timingPercent(ratio: number | null, subtotal: number) {
  if (ratio === null) return -10;
  if (ratio >= 2) return -10;
  if (ratio >= 1.5) return -5;
  if (ratio >= 1) return 0;
  const taper = Math.min(1, Math.max(0, (subtotal - 3000) / 7000));
  const faster = lerp(25, 15, taper), urgent = lerp(50, 30, taper);
  return Math.round(ratio >= 0.7 ? lerp(faster, 0, (ratio - 0.7) / 0.3) : lerp(urgent, faster, (ratio - 0.5) / 0.2));
}

export type Timing = {
  ok: boolean;            // false: the date can't work, see earliest
  pct: number;            // + rush fee, − flexible saving
  days: number;           // working days we'd build in
  available: number | null;
  earliest: string;       // earliest realistic finish date (YYYY-MM-DD)
  normalBy: string;       // finish date at normal pace
};
export function timing(a: Pick<Answers, 'when' | 'date'>, subtotal: number, today: Date): Timing {
  const normal = normalDays(subtotal);
  const avail = availableDays(a, today);
  const earliest = ymd(addWorkingDays(today, QUOTE_DAYS + minDays(subtotal)));
  const normalBy = ymd(addWorkingDays(today, QUOTE_DAYS + normal));
  if (avail === null) return { ok: true, pct: timingPercent(null, subtotal), days: normal, available: null, earliest, normalBy };
  if (avail < minDays(subtotal)) return { ok: false, pct: timingPercent(0.5, subtotal), days: minDays(subtotal), available: avail, earliest, normalBy };
  return { ok: true, pct: timingPercent(avail / normal, subtotal), days: Math.min(avail, normal), available: avail, earliest, normalBy };
}
export const timeLabel = (days: number) => (days <= 15 ? `${days} working days` : `about ${Math.round(days / 5)} weeks`);

export type Tier = { id: string; name: string; from: number };
export type Estimate = { low: number; high: number; deposit: number; base: number; lines: string[]; care: 'essentials' | 'growth' | 'shop-care'; days: number; pct: number; adjust: number; subtotal: number; timing: Timing };

const round50 = (n: number) => Math.round(n / 50) * 50;

export function isAnswers(a: any): a is Answers {
  return !!a && TYPES.some(t => t.id === a.type) && ['small', 'medium', 'large'].includes(a.size)
    && Array.isArray(a.extras) && a.extras.every((x: any) => EXTRAS.some(e => e.id === x))
    && CONTENT.some(c => c.id === a.content) && WHENS.some(w => w.id === a.when) && (a.when !== 'date' || !!parseDate(a.date));
}

export function estimate(a: Answers, tiers: Tier[], depositPct: number, today = new Date()): Estimate {
  const base = tiers.find(t => t.id === a.type)?.from ?? 0;
  const type = TYPES.find(t => t.id === a.type)!;
  const size = SIZES[a.type].find(s => s.id === a.size)!;
  const lines = [`${type.label}: ${size.label.toLowerCase()}`, ...INCLUDED[a.type]];
  let total = base + round50(base * SIZE_FACTOR[a.size]);
  for (const e of EXTRAS) {
    if (!a.extras.includes(e.id)) continue;
    if (e.includedIn.includes(a.type)) continue; // the chip already says "included"
    total += e.price;
    lines.push(AI_LINES[e.id] || e.label);
  }
  const c = CONTENT.find(x => x.id === a.content)!;
  total += c.price;
  if (c.id !== 'ready') lines.push(c.id === 'polish' ? 'Your words and photos, tidied and shaped' : 'Copy written for you');
  // Timing last, on the full job.
  const subtotal = round50(total);
  const t = timing(a, subtotal, today);
  // A saving never takes the price under the advertised starting price.
  let adjust = round50(subtotal * t.pct / 100);
  if (adjust < 0) adjust = Math.max(adjust, Math.min(0, base - subtotal));
  total = subtotal + adjust;
  const when = a.when === 'date' && parseDate(a.date) ? `by ${niceDate(parseDate(a.date)!)}` : `in ${timeLabel(t.days)}`;
  lines.push(!t.ok ? `Earliest finish: ${niceDate(parseDate(t.earliest)!)} (+${t.pct}% rush)`
    : adjust > 0 ? `Rushed: ready ${when} (+${t.pct}% rush)`
    : adjust < 0 ? `Ready ${when}, with ${-t.pct}% off for flexible timing`
    : `Ready ${when}`);
  lines.push('You own it all, with 2 rounds of changes and a plain-English guide');
  const low = round50(total);
  const high = round50(total * 1.3);
  const care = a.type === 'shop' || (a.type === 'app' && a.size !== 'small') ? 'shop-care' : a.type === 'site' && a.size === 'small' ? 'essentials' : 'growth';
  return { low, high, deposit: Math.round(low * depositPct / 100), base, lines, care, days: t.days, pct: t.pct, adjust, subtotal, timing: t };
}

// The New Year Launch package (January plan, approved 15 Dec 2026): a small
// business website live in 10 working days, with the first month of
// Essentials care included. Shown only while the offer runs.
export const LAUNCH_ENDS = '2027-01-31';
// The Kickstart January offer (lib/kickstart.ts) ends on the same day.
export const launchOn = (now = new Date()) => now.toISOString().slice(0, 10) <= LAUNCH_ENDS;
// Small sites at normal pace or slower, ready in the promised 10 working days.
export const fitsLaunch = (a: Answers, e: Estimate) => a.type === 'site' && a.size === 'small' && e.timing.ok && e.adjust <= 0;

export const pounds = (n: number) => `£${n.toLocaleString('en-GB')}`;
