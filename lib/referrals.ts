import { sbAdmin } from './adminData';
import { listOrders, type CustomOrder } from './customOrders';
import { kickstartPack } from './kickstart';

// Referral programme for the big projects: custom work, add-on services and
// Business Kickstart. Not the ready-made tools and templates in the shop
// (Tarrah, 25 Dec 2026). Kept in the site_settings key/value
// table like custom orders (no database migration):
//   referrer:<CODE>   one referral partner as JSON
// A referred project carries `referral` on its CustomOrder.
//
// The rules (approved by Tarrah, 15 Dec 2026):
// - The referred client gets 5% off their first project.
// - The partner earns 10% of what the client paid, once the client has paid
//   in full AND the refund window has passed. Cash, or 1.5x that as credit
//   towards their own work or care plan.
// - After 3 completed referrals a partner becomes a "KiTee Partner" and
//   earns 15% on every referral after that.
// - One offer per project: a client who claims a January offer gets that
//   instead of the 5% (pct 0), and the partner still earns their reward.
// - A £195 Kickstart Plan doesn't use up "first project": the referral carries
//   on to the build that follows, and both count as one referral.
// - No referring yourself. Links are remembered for 60 days.
export const CLIENT_PCT = 5;
export const REWARD_PCT = 10;
export const PARTNER_PCT = 15;
export const PARTNER_AFTER = 3;
export const CREDIT_MULTIPLIER = 1.5;
export const REFUND_DAYS = 30;
export const LINK_DAYS = 60;

export type ReferrerStatus = 'pending' | 'active' | 'paused';
export type Referrer = {
  code: string; name: string; email: string;
  status: ReferrerStatus;
  createdAt: string;
  source: 'admin' | 'client' | 'application';
  // From the "become a partner" form.
  about?: string; // who they know / how they'd share
  note?: string;  // Tarrah's private note
  fromOrder?: string; // when made for an existing client
};
export type Reward = { pct: number; amount: number; how: 'cash' | 'credit'; paidAt: string };
export type Referral = { code: string; by: string; pct: number; at: string; reward?: Reward };

const KEY = (code: string) => `referrer:${code}`;
export const normCode = (c: unknown) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
export const validCode = (c: string) => /^[A-Z0-9]{4,20}$/.test(c);
export const normEmail = (e: string) => e.trim().toLowerCase();

export async function getReferrer(code: string): Promise<Referrer | null> {
  const c = normCode(code);
  if (!validCode(c)) return null;
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', KEY(c)).maybeSingle();
  try { return data?.value ? JSON.parse(data.value) : null; } catch { return null; }
}
export async function saveReferrer(r: Referrer) {
  const { error } = await sbAdmin.from('site_settings').upsert({ key: KEY(r.code), value: JSON.stringify(r), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
  return r;
}
export async function listReferrers(): Promise<Referrer[]> {
  const { data } = await sbAdmin.from('site_settings').select('value').like('key', 'referrer:%').order('updated_at', { ascending: false }).limit(1000);
  return (data || []).flatMap((x: any) => { try { return [JSON.parse(x.value) as Referrer]; } catch { return []; } });
}
export async function findReferrerByEmail(email: string) {
  const e = normEmail(email);
  return (await listReferrers()).find(r => normEmail(r.email) === e) || null;
}

// A short, readable code from a name: "Renewed Therapy" -> RENEWED + 2 digits.
export async function freshCode(name: string, wanted?: string) {
  const w = normCode(wanted);
  if (w) {
    if (!validCode(w)) throw new Error('Codes need 4 to 20 letters or numbers.');
    if (await getReferrer(w)) throw new Error(`The code ${w} is already taken.`);
    return w;
  }
  const base = (normCode(name.split(/\s+/)[0]) || 'FRIEND').slice(0, 12).padEnd(4, 'X');
  for (let i = 0; i < 30; i++) {
    const c = `${base}${Math.floor(10 + Math.random() * 90)}`;
    if (!(await getReferrer(c))) return c;
  }
  throw new Error('Couldn’t make a code. Please type one.');
}

// When was the project fully paid? (Final payment, or a 100% upfront deposit.)
export function fullyPaidAt(o: CustomOrder): string | null {
  if (o.balance?.paidAt) return o.balance.paidAt;
  if (o.quote && o.quote.depositPct >= 100 && o.deposit?.paidAt) return o.deposit.paidAt;
  return null;
}
const addDays = (iso: string, d: number) => new Date(new Date(iso).getTime() + d * 864e5).toISOString();

export type RewardLine = {
  orderId: string; client: string; kind: string; stage: CustomOrder['stage'];
  total: number | null; // what the client pays, in the quote's currency
  currency?: string;
  status: 'waiting' | 'window' | 'due' | 'paid' | 'closed';
  dueFrom: string | null; pct: number; cash: number; credit: number;
  reward?: Reward;
};

// Every referred project for one partner, with what is owed. Projects are
// counted in the order they were fully paid, so the 4th onwards earns 15%.
export function rewardsFor(code: string, orders: CustomOrder[], now = new Date()): RewardLine[] {
  const mine = orders.filter(o => o.referral?.code === code);
  const done = mine.filter(o => fullyPaidAt(o)).sort((a, b) => fullyPaidAt(a)!.localeCompare(fullyPaidAt(b)!));
  return mine.map(o => {
    const paidAt = fullyPaidAt(o);
    const me = normEmail(o.email);
    const before = paidAt ? done.slice(0, done.indexOf(o)) : done;
    const rank = new Set(before.map(x => normEmail(x.email)).filter(e => e !== me)).size;
    const pct = o.referral?.reward?.pct ?? (rank >= PARTNER_AFTER ? PARTNER_PCT : REWARD_PCT);
    const total = o.quote?.total ?? null;
    const cash = total ? Math.round(total * pct / 100) : 0;
    const dueFrom = paidAt ? addDays(paidAt, REFUND_DAYS) : null;
    const status: RewardLine['status'] = o.referral?.reward ? 'paid'
      : !paidAt ? (o.stage === 'closed' ? 'closed' : 'waiting')
      : new Date(dueFrom!) > now ? 'window' : 'due';
    return { orderId: o.id, currency: o.quote?.currency, client: o.name, kind: o.kind, stage: o.stage, total, status, dueFrom, pct, cash, credit: Math.round(cash * CREDIT_MULTIPLIER), reward: o.referral?.reward };
  }).sort((a, b) => ['due', 'window', 'waiting', 'paid', 'closed'].indexOf(a.status) - ['due', 'window', 'waiting', 'paid', 'closed'].indexOf(b.status));
}

export function summary(code: string, orders: CustomOrder[]) {
  const lines = rewardsFor(code, orders);
  const completed = new Set(orders.filter(o => o.referral?.code === code && fullyPaidAt(o)).map(o => normEmail(o.email))).size;
  return {
    lines, completed, partner: completed >= PARTNER_AFTER,
    owed: lines.filter(l => l.status === 'due' && (l.currency || 'gbp') === 'gbp').reduce((n, l) => n + l.cash, 0),
    soon: lines.filter(l => l.status === 'window' && (l.currency || 'gbp') === 'gbp').reduce((n, l) => n + l.cash, 0),
    paidCash: lines.filter(l => l.reward?.how === 'cash' && (l.currency || 'gbp') === 'gbp').reduce((n, l) => n + l.reward!.amount, 0),
    credit: lines.filter(l => l.reward?.how === 'credit' && (l.currency || 'gbp') === 'gbp').reduce((n, l) => n + l.reward!.amount, 0),
  };
}

// A paid Kickstart Plan on its own: the £195 planning step before a build.
// Other currencies get headroom, as builds start at several times the Plan.
export function isPlanOnly(o: CustomOrder) {
  if (o.kind !== 'Business Kickstart' || !o.quote) return false;
  const plan = kickstartPack('plan')!.price * 100;
  return (o.quote.fullTotal ?? o.quote.total) <= ((o.quote.currency || 'gbp') === 'gbp' ? plan : plan * 2.5);
}

// Attach a referral to a new project if the code is real and active, it isn't
// the partner referring themselves, and this is the client's first project.
// Returns why not, for Admin; the public forms just skip it quietly.
export async function referralFor(code: unknown, clientEmail: string, { offer = false }: { offer?: boolean } = {}): Promise<{ referral: Referral } | { reason: string }> {
  const e = normEmail(clientEmail);
  const paid = (await listOrders()).filter(o => normEmail(o.email) === e && o.deposit?.paidAt);
  // No code this time, but a partner sent them for their Plan? Carry it on.
  const r = await getReferrer(String(code || '') || paid.find(o => o.referral && isPlanOnly(o))?.referral?.code || '');
  if (!r) return { reason: 'That referral code doesn’t exist.' };
  if (r.status !== 'active') return { reason: `${r.name}’s code isn’t active yet.` };
  if (normEmail(r.email) === e) return { reason: 'Partners can’t use their own code.' };
  if (paid.some(o => !isPlanOnly(o))) return { reason: 'The 5% is for a first project, and this client has worked with you before.' };
  return { referral: { code: r.code, by: r.name, pct: offer ? 0 : CLIENT_PCT, at: new Date().toISOString() } };
}

export const shareLink = (site: string, code: string) => `${site}/r/${code}`;
