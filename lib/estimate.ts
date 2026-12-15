// The "What will my website cost?" estimator. Pure maths, safe in the browser
// and on the server: the page shows the range live, and /api/custom/estimate
// works it out again from the answers so nobody can send in their own numbers.
// Starting prices come from Admin › Custom orders › Your page, so the estimator
// always agrees with /custom.

export type ProjectType = 'site' | 'site-plus' | 'shop' | 'app' | 'mini';
export type Size = 'small' | 'medium' | 'large';
export type Content = 'ready' | 'polish' | 'write';
export type ExtraId = 'booking' | 'blog' | 'signup' | 'payments' | 'logins' | 'move';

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
    { id: 'small', label: 'Up to 25 products', hint: 'A focused range' },
    { id: 'medium', label: '26 to 100 products', hint: 'A full catalogue' },
    { id: 'large', label: 'More than 100 products', hint: 'Lots of products and categories' },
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
];

export const CONTENT: { id: Content; label: string; hint: string; price: number }[] = [
  { id: 'ready', label: 'I have my words and photos', hint: 'Ready to go in', price: 0 },
  { id: 'polish', label: 'I have some, it needs polish', hint: 'I tidy and shape it', price: 150 },
  { id: 'write', label: 'Please help me write it', hint: 'Plain, warm copy written for you', price: 350 },
];

export type Answers = { type: ProjectType; size: Size; extras: ExtraId[]; content: Content; timeline: string };
export type Tier = { id: string; name: string; from: number };
export type Estimate = { low: number; high: number; deposit: number; base: number; lines: string[]; care: 'essentials' | 'growth' | 'shop-care' };

const round50 = (n: number) => Math.round(n / 50) * 50;

export function isAnswers(a: any): a is Answers {
  return !!a && TYPES.some(t => t.id === a.type) && ['small', 'medium', 'large'].includes(a.size)
    && Array.isArray(a.extras) && a.extras.every((x: any) => EXTRAS.some(e => e.id === x))
    && CONTENT.some(c => c.id === a.content) && typeof a.timeline === 'string';
}

export function estimate(a: Answers, tiers: Tier[], depositPct: number): Estimate {
  const base = tiers.find(t => t.id === a.type)?.from ?? 0;
  const type = TYPES.find(t => t.id === a.type)!;
  const size = SIZES[a.type].find(s => s.id === a.size)!;
  const lines = [`${type.label}: ${size.label.toLowerCase()}`];
  let total = base + round50(base * SIZE_FACTOR[a.size]);
  for (const e of EXTRAS) {
    if (!a.extras.includes(e.id)) continue;
    if (e.includedIn.includes(a.type)) { lines.push(`${e.label} (included)`); continue; }
    total += e.price;
    lines.push(e.label);
  }
  const c = CONTENT.find(x => x.id === a.content)!;
  total += c.price;
  lines.push(c.id === 'ready' ? 'Your words and photos, laid out beautifully' : c.id === 'polish' ? 'Your words and photos, tidied and shaped' : 'Copy written for you');
  lines.push('2 rounds of changes, a plain-English guide, and you own it');
  const low = round50(total);
  const high = round50(total * 1.3);
  const care = a.type === 'shop' || (a.type === 'app' && a.size !== 'small') ? 'shop-care' : a.type === 'site' && a.size === 'small' ? 'essentials' : 'growth';
  return { low, high, deposit: Math.round(low * depositPct / 100), base, lines, care };
}

// The New Year Launch package (January plan, approved 15 Dec 2026): a small
// business website live in 10 working days, with the first month of
// Essentials care included. Shown only while the offer runs.
export const LAUNCH_ENDS = '2027-01-31';
export const launchOn = (now = new Date()) => now.toISOString().slice(0, 10) <= LAUNCH_ENDS;
export const fitsLaunch = (a: Answers) => a.type === 'site' && a.size === 'small';

export const pounds = (n: number) => `£${n.toLocaleString('en-GB')}`;
