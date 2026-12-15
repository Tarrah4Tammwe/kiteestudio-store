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
];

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
    'Set up to be found on Google',
    'Fast and beautiful on phones',
    'Enquiries straight to your inbox',
  ],
  'site-plus': [
    'Designed around your brand, not a template',
    'Bookings, blog and sign-ups that run themselves',
    'Set up to be found on Google',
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

export type Speed = 'flexible' | 'standard' | 'faster' | 'urgent';
export type Answers = { type: ProjectType; size: Size; extras: ExtraId[]; content: Content; speed: Speed };

// Timing. Normal build time grows with the size of the job, but more slowly
// than the price (bigger jobs reuse more): 10 working days for a small
// business site, matching the New Year Launch promise, about 7 weeks for a
// focused shop and about 12 weeks for a big one. Never under 5 working days.
// A rush means pausing other bookings and working longer days, so it costs
// more. Studios commonly add 25–50% for rushed work; the percentage tapers on
// big projects (Tarrah, 15 Dec: 50% is too much on a massive build), so the
// extra pounds still grow with size but the share doesn't.
export const SPEEDS: { id: Speed; label: string; factor: number }[] = [
  { id: 'flexible', label: 'No rush', factor: 1.3 },
  { id: 'standard', label: 'Normal timing', factor: 1 },
  { id: 'faster', label: 'Faster', factor: 0.7 },
  { id: 'urgent', label: 'Urgent', factor: 0.5 },
];
export const normalDays = (subtotal: number) => Math.max(5, Math.round(10 * Math.pow(Math.max(subtotal, 1) / 850, 0.75)));
export function daysFor(speed: Speed, subtotal: number) {
  const f = SPEEDS.find(s => s.id === speed)!.factor;
  return Math.max(3, Math.round(normalDays(subtotal) * f));
}
// faster: 25% on jobs up to £3,000, easing to 15% at £10,000 and above.
// urgent: 50% up to £3,000, easing to 30% at £10,000 and above.
export function rushPercent(speed: Speed, subtotal: number) {
  if (speed !== 'faster' && speed !== 'urgent') return 0;
  const [hi, lo] = speed === 'faster' ? [25, 15] : [50, 30];
  const t = Math.min(1, Math.max(0, (subtotal - 3000) / 7000));
  return Math.round(hi - (hi - lo) * t);
}
// A rush is only offered when it really saves time: on a one-week job there
// is nothing to speed up, so nobody pays a rush fee for the same date.
export function speedOffered(speed: Speed, subtotal: number): boolean {
  if (speed === 'faster') return daysFor('faster', subtotal) < normalDays(subtotal);
  if (speed === 'urgent') return speedOffered('faster', subtotal) && daysFor('urgent', subtotal) < daysFor('faster', subtotal);
  return true;
}
const usableSpeed = (speed: Speed, subtotal: number): Speed =>
  speedOffered(speed, subtotal) ? speed : speedOffered('faster', subtotal) ? 'faster' : 'standard';
// Up to 3 weeks in working days, then in weeks.
export const timeLabel = (days: number) => (days <= 15 ? `${days} working days` : `about ${Math.round(days / 5)} weeks`);
export type Tier = { id: string; name: string; from: number };
export type Estimate = { low: number; high: number; deposit: number; base: number; lines: string[]; care: 'essentials' | 'growth' | 'shop-care'; days: number; rushPct: number; rush: number; subtotal: number; speed: Speed };

const round50 = (n: number) => Math.round(n / 50) * 50;

export function isAnswers(a: any): a is Answers {
  return !!a && TYPES.some(t => t.id === a.type) && ['small', 'medium', 'large'].includes(a.size)
    && Array.isArray(a.extras) && a.extras.every((x: any) => EXTRAS.some(e => e.id === x))
    && CONTENT.some(c => c.id === a.content) && SPEEDS.some(s => s.id === a.speed);
}

export function estimate(a: Answers, tiers: Tier[], depositPct: number): Estimate {
  const base = tiers.find(t => t.id === a.type)?.from ?? 0;
  const type = TYPES.find(t => t.id === a.type)!;
  const size = SIZES[a.type].find(s => s.id === a.size)!;
  const lines = [`${type.label}: ${size.label.toLowerCase()}`, ...INCLUDED[a.type]];
  let total = base + round50(base * SIZE_FACTOR[a.size]);
  for (const e of EXTRAS) {
    if (!a.extras.includes(e.id)) continue;
    if (e.includedIn.includes(a.type)) continue; // the chip already says "included"
    total += e.price;
    lines.push(e.label);
  }
  const c = CONTENT.find(x => x.id === a.content)!;
  total += c.price;
  if (c.id !== 'ready') lines.push(c.id === 'polish' ? 'Your words and photos, tidied and shaped' : 'Copy written for you');
  // Timing last, on the full job.
  const subtotal = round50(total);
  const speed = usableSpeed(a.speed, subtotal);
  const rushPct = rushPercent(speed, subtotal);
  const rush = round50(subtotal * rushPct / 100);
  const days = daysFor(speed, subtotal);
  total = subtotal + rush;
  lines.push(rush ? `${SPEEDS.find(s => s.id === speed)!.label}: ready in ${timeLabel(days)} (+${rushPct}% rush)` : `Ready in ${timeLabel(days)}`);
  lines.push('You own it all, with 2 rounds of changes and a plain-English guide');
  const low = round50(total);
  const high = round50(total * 1.3);
  const care = a.type === 'shop' || (a.type === 'app' && a.size !== 'small') ? 'shop-care' : a.type === 'site' && a.size === 'small' ? 'essentials' : 'growth';
  return { low, high, deposit: Math.round(low * depositPct / 100), base, lines, care, days, rushPct, rush, subtotal, speed };
}

// The New Year Launch package (January plan, approved 15 Dec 2026): a small
// business website live in 10 working days, with the first month of
// Essentials care included. Shown only while the offer runs.
export const LAUNCH_ENDS = '2027-01-31';
export const launchOn = (now = new Date()) => now.toISOString().slice(0, 10) <= LAUNCH_ENDS;
export const fitsLaunch = (a: Answers) => a.type === 'site' && a.size === 'small' && (a.speed === 'standard' || a.speed === 'flexible');

export const pounds = (n: number) => `£${n.toLocaleString('en-GB')}`;
