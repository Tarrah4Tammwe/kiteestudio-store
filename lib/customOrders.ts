import crypto from 'crypto';
import { sbAdmin } from './adminData';
import { esc } from './support';
import type { Referral } from './referrals';
import type { Showcase } from './showcase';

// Custom work (client websites and apps), kept in the site_settings key/value
// table like the support inbox, so no database migration is needed:
//   custom:<id>        the whole project as JSON (enquiry, chat, quote, payments)
//   custom_open:<id>   present while the client is waiting on Tarrah
//   custom_work        the prices and wording settings shown on /custom
export type Stage = 'new' | 'quoted' | 'deposit' | 'progress' | 'delivered' | 'closed';
export const STAGES: { id: Stage; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'deposit', label: 'Deposit paid' },
  { id: 'progress', label: 'In progress' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'closed', label: 'Closed' },
];
export type CustomMessage = { from: 'client' | 'shop'; text: string; at: string };
export type CustomFile = { name: string; path: string; size: number };
// Clients can be anywhere, so each quote has its own currency (Stripe charges in it).
export const CURRENCIES = ['gbp', 'usd', 'cad', 'aud', 'nzd'] as const;
export type Currency = typeof CURRENCIES[number];
export const asCurrency = (c: unknown): Currency => (CURRENCIES as readonly string[]).includes(String(c)) ? c as Currency : 'gbp';
// total = what the client pays. With a referral, fullTotal is the price before
// the referral discount (discountPct).
export type Quote = { items: string; total: number; depositPct: number; readyBy: string; carePlan: string; sentAt: string; currency?: Currency; kickoff?: string; fullTotal?: number; discountPct?: number };
// The client's acceptance of the Client Agreement, saved when they tick the box
// and go to pay the deposit, so there is a record of exactly what they agreed to.
export type Acceptance = { name: string; email: string; buyer: 'business' | 'individual'; at: string; termsVersion: string; quote: string; ip: string };
export type Payment = { amount: number; sessionId: string | null; requestedAt: string; paidAt: string | null };
export type CustomOrder = {
  id: string; name: string; email: string;
  kind: string; budget: string; timeline: string; link: string; description: string;
  files: CustomFile[];
  stage: Stage; createdAt: string; updatedAt: string;
  messages: CustomMessage[];
  quote: Quote | null;
  deposit: Payment | null;
  balance: Payment | null;
  acceptance?: Acceptance | null;
  note: string; // Tarrah's private notes
  offer?: string; // the January offer they claimed, if any
  referral?: Referral; // who sent them, and the partner's reward once paid
  showcase?: Showcase; // their review and portfolio choices (lib/showcase.ts)
};

export const KINDS = ['Business Kickstart', 'Website', 'Website and back office platform', 'Online shop', 'Business app', 'Personal app', 'AI features', 'Add-on service', 'Something else'];
export const BUDGETS = ['Under £500', '£500–£1,000', '£1,000–£2,500', '£2,500–£5,000', '£5,000+', 'Not sure yet'];
export const TIMELINES = ['No rush', 'Within a month', 'Within 2–3 months', 'I have a fixed date'];

// What /custom shows. Tarrah edits these in Admin › Custom orders › Your page.
export type CustomSettings = {
  open: boolean; depositPct: number;
  tiers: { id: string; name: string; from: number; blurb: string }[];
  care: { id: string; name: string; price: number; blurb: string }[];
};
export const DEFAULT_SETTINGS: CustomSettings = {
  open: true,
  depositPct: 50,
  tiers: [
    { id: 'mini', name: 'Mini app or planner', from: 295, blurb: 'A single, offline tool made around one person or one job. Budget, routine, tracker, calculator.' },
    { id: 'site', name: 'Small business website', from: 850, blurb: 'Up to 5 pages that look like you and bring enquiries in. Easy for you to update.' },
    { id: 'site-plus', name: 'Website with booking, blog or shop', from: 1800, blurb: '5–12 pages plus the parts that do the work: bookings, a blog, a few products, sign-ups.' },
    { id: 'app', name: 'Custom app with logins', from: 1500, blurb: 'Client trackers, booking systems, dashboards. The spreadsheet you keep fighting, turned into a proper app.' },
    { id: 'shop', name: 'Full online shop', from: 4500, blurb: 'Payments, instant downloads, discount codes and your own back office, like the KiTee Studio shop.' },
    { id: 'ai', name: 'AI features', from: 750, blurb: 'An assistant that knows your business, or AI built into your site or app to draft, summarise and sort. Runs on your own AI account, so it stays yours.' },
  ],
  care: [
    { id: 'essentials', name: 'Essentials', price: 45, blurb: 'Hosting kept running, security updates, backups, uptime checks and 30 minutes of small changes a month.' },
    { id: 'growth', name: 'Growth', price: 95, blurb: 'Everything in Essentials, plus 2 hours of changes, a monthly check-up and replies within 1 working day.' },
    { id: 'shop-care', name: 'Shop & app care', price: 195, blurb: 'Everything in Growth, plus 4 hours of changes and checks that payments and checkout keep working.' },
  ],
};

export async function getSettings(): Promise<CustomSettings> {
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', 'custom_work').maybeSingle();
  try {
    const s = data?.value ? JSON.parse(data.value) : {};
    const byId = <T extends { id: string }>(defs: T[], saved: any[] | undefined) => defs.map(d => ({ ...d, ...((saved || []).find((x: any) => x?.id === d.id) || {}) }));
    // An older version stored a project count ("3–5 projects a month"). The page
    // no longer shows a number, so it is dropped here.
    const { capacity: _old, ...saved } = s;
    return {
      ...DEFAULT_SETTINGS, ...saved,
      tiers: byId(DEFAULT_SETTINGS.tiers, s.tiers),
      care: byId(DEFAULT_SETTINGS.care, s.care),
    };
  } catch { return DEFAULT_SETTINGS; }
}
export async function saveSettings(s: CustomSettings) {
  const clean: CustomSettings = {
    open: !!s.open,
    depositPct: Math.min(100, Math.max(0, Math.round(Number(s.depositPct) || 0))),
    tiers: DEFAULT_SETTINGS.tiers.map(d => { const x = s.tiers?.find(t => t.id === d.id); return { ...d, from: Math.max(0, Math.round(Number(x?.from ?? d.from))) }; }),
    care: DEFAULT_SETTINGS.care.map(d => { const x = s.care?.find(t => t.id === d.id); return { ...d, price: Math.max(0, Math.round(Number(x?.price ?? d.price))) }; }),
  };
  const { error } = await sbAdmin.from('site_settings').upsert({ key: 'custom_work', value: JSON.stringify(clean), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
  return clean;
}

const KEY = (id: string) => `custom:${id}`;
const OPEN = (id: string) => `custom_open:${id}`;

function secret() {
  return process.env.ADMIN_RESET_SECRET || process.env.DOWNLOAD_TOKEN_SECRET || process.env.STRIPE_WEBHOOK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}
// The client's private link to their project page.
export function projectToken(id: string) {
  return `${id}.${crypto.createHmac('sha256', secret()).update(`custom:${id}`).digest('base64url').slice(0, 32)}`;
}
export function idFromProjectToken(token: string): string | null {
  const [id] = String(token || '').split('.');
  if (!id || !/^[a-z0-9-]{8,40}$/.test(id)) return null;
  const a = Buffer.from(String(token)), b = Buffer.from(projectToken(id));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? id : null;
}
export function reviewToken(id: string) {
  return `${id}.${crypto.createHmac('sha256', secret()).update(`review:${id}`).digest('base64url').slice(0, 32)}`;
}
export function idFromReviewToken(token: string): string | null {
  const [id] = String(token || '').split('.');
  if (!id || !/^[a-z0-9-]{8,40}$/.test(id)) return null;
  const a = Buffer.from(String(token)), b = Buffer.from(reviewToken(id));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? id : null;
}
export const newId = () => `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;

export async function getOrder(id: string): Promise<CustomOrder | null> {
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', KEY(id)).maybeSingle();
  try { return data?.value ? JSON.parse(data.value) : null; } catch { return null; }
}

// waiting = the client is waiting on Tarrah (new enquiry or a new message).
export async function saveOrder(o: CustomOrder, waiting?: boolean) {
  const now = new Date().toISOString();
  o.updatedAt = now;
  const { error } = await sbAdmin.from('site_settings').upsert({ key: KEY(o.id), value: JSON.stringify(o), updated_at: now }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
  if (waiting === true) await sbAdmin.from('site_settings').upsert({ key: OPEN(o.id), value: now, updated_at: now }, { onConflict: 'key' });
  if (waiting === false) await sbAdmin.from('site_settings').delete().eq('key', OPEN(o.id));
  return o;
}

export async function listOrders(): Promise<(CustomOrder & { waiting: boolean })[]> {
  const [{ data }, { data: open }] = await Promise.all([
    sbAdmin.from('site_settings').select('value').like('key', 'custom:%').order('updated_at', { ascending: false }).limit(500),
    sbAdmin.from('site_settings').select('key').like('key', 'custom_open:%'),
  ]);
  const waiting = new Set((open || []).map((r: any) => String(r.key).slice('custom_open:'.length)));
  return (data || []).flatMap((r: any) => { try { const o = JSON.parse(r.value) as CustomOrder; return [{ ...o, waiting: waiting.has(o.id) }]; } catch { return []; } });
}

export async function countWaiting() {
  const { count } = await sbAdmin.from('site_settings').select('key', { count: 'exact', head: true }).like('key', 'custom_open:%');
  return count || 0;
}

// Payments: amounts are in the smallest unit (pence or cents).
export const depositAmount = (q: Quote) => Math.round(q.total * q.depositPct / 100);
export const balanceAmount = (q: Quote) => q.total - depositAmount(q);
// The non-refundable booking fee inside the deposit: 10% of the price, at least
// 150 in the quote's currency, never more than the deposit (Client Agreement s.4).
export const bookingFee = (q: Quote) => Math.min(depositAmount(q), Math.max(Math.round(q.total / 10), 15000));
const SYMBOL: Record<Currency, string> = { gbp: '£', usd: 'US$', cad: 'CA$', aud: 'A$', nzd: 'NZ$' };
export const money = (minor: number, currency?: Currency) =>
  `${SYMBOL[asCurrency(currency)]}${(minor / 100).toLocaleString('en-GB', { minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const gbp = (pence: number) => money(pence, 'gbp');

// Called by the Stripe webhook and by the project page when a client returns
// from paying. Safe to call twice: only the first call changes anything.
export async function markPaid(id: string, part: 'deposit' | 'balance', sessionId: string, amount: number) {
  const o = await getOrder(id);
  if (!o) return { changed: false, order: null };
  const p = o[part];
  if (!p || p.paidAt) return { changed: false, order: o };
  if (p.sessionId && p.sessionId !== sessionId) {
    // A newer link was made; still count this payment if the amount matches.
    if (amount !== p.amount) return { changed: false, order: o };
  }
  p.sessionId = sessionId;
  p.paidAt = new Date().toISOString();
  if (part === 'deposit' && ['new', 'quoted'].includes(o.stage)) o.stage = 'deposit';
  if (part === 'balance') o.stage = 'delivered';
  o.messages.push({ from: 'shop', text: part === 'deposit' ? `Deposit of ${money(amount, o.quote?.currency)} received. Thank you!` : `Final payment of ${money(amount, o.quote?.currency)} received. Thank you!`, at: p.paidAt });
  await saveOrder(o);
  return { changed: true, order: o };
}

export const emailWrap = (body: string) => `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:32px 20px;color:#2B1F2A">
  <div style="font-size:22px;color:#4A2545;margin-bottom:20px">KiTee Studio ✦</div>${body}
  <div style="border-top:1px solid #EADFD3;margin-top:32px;padding-top:16px;font-size:12px;color:#8A7A86;font-family:Arial,sans-serif">KiTee Studio · kiteestudio.com · Replies to this email aren’t read. Use the button above to reply.</div></div>`;
export const emailButton = (href: string, label: string) => `<p><a href="${href}" style="display:inline-block;margin-top:12px;background:#4A2545;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold">${esc(label)}</a></p>`;
