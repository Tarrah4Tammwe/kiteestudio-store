import { clean } from './support';
import crypto from 'crypto';
import { sbAdmin } from './adminData';
import { consentText } from './consent';
import { INTEREST_OPTIONS, type ReasonId } from './interestOptions';
import { FREEBIE_WELCOME_PERCENT, WELCOME_PERCENT } from './offers';

// Email subscribers (freebies + the monthly email), kept in the site_settings
// key/value table like Support and Custom orders (no migration needed):
//   sub:<hash of email>   JSON record below
// Double opt-in: a sign-up is "pending" until the person clicks the link in
// their confirmation email. Only "confirmed" people ever get the monthly email.

export type SubStatus = 'pending' | 'confirmed' | 'unsubscribed';
export type Subscriber = {
  id: string;            // hash of the email, also the key suffix
  email: string;
  /** What they'd like to be called, exactly as they typed it. */
  firstName?: string;
  source: string;        // which freebie or form they signed up from
  status: SubStatus;
  consent: string;       // the exact words they agreed to
  createdAt: string;
  confirmedAt?: string;
  unsubscribedAt?: string;
  code?: string;         // their one-off welcome discount code
  percent?: number;      // what that code takes off (15 from a freebie, 10 otherwise)
  freebies: string[];    // every freebie they've asked for
  extras?: boolean;      // agreed to short extra emails, not only the monthly one (sign-ups since 23 Dec 2026, or ticked in their drawer)
  interests?: string[];  // "What brings you here?" picks (INTERESTS ids)
};

// The customer groups people can pick at sign-up (approved 13 Dec). The
// monthly email can go to one group or to everyone.
export const INTERESTS = INTEREST_OPTIONS;
export const cleanInterests = (v: unknown): ReasonId[] =>
  Array.isArray(v) ? INTERESTS.map(i => i.id).filter(id => v.includes(id)) : [];

// Monthly subscriber code: 15% off, 7 days, one code per person so it can't
// be shared around. Made fresh for each person when the email is sent.
export const MONTHLY_PERCENT = 15;
export const MONTHLY_DAYS = 7;
export const MONTHLY_PREFIX = 'SEAT-';
export function newMonthlyCode() {
  const mon = new Date().toLocaleString('en-GB', { month: 'short' }).toUpperCase();
  return `${MONTHLY_PREFIX}${mon}-${crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6)}`;
}

export const SUB_PREFIX = 'sub:';
// Tarrah's rule (13 Dec): 15% off the first order for people who came in
// through a freebie (lead magnet), 10% for the site pop-up and footer.
export { WELCOME_PERCENT, FREEBIE_WELCOME_PERCENT };
export const welcomePercent = (s: { freebies: string[]; percent?: number }) =>
  s.percent ?? (s.freebies.length ? FREEBIE_WELCOME_PERCENT : WELCOME_PERCENT);
export const WELCOME_DAYS = 30;
export const WELCOME_PREFIX = 'WELCOME-';

const key = (id: string) => `${SUB_PREFIX}${id}`;
const GUIDES_SENT = 'guides:';
const guidesKey = (id: string) => `${GUIDES_SENT}${id}`;
export const subId = (email: string) =>
  crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 24);

function secret() {
  return process.env.ADMIN_RESET_SECRET || process.env.DOWNLOAD_TOKEN_SECRET || process.env.STRIPE_WEBHOOK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}
// One private token per subscriber, used in their confirm and unsubscribe links.
export function subToken(id: string) {
  return `${id}.${crypto.createHmac('sha256', secret()).update(`sub:${id}`).digest('base64url').slice(0, 32)}`;
}
export function idFromSubToken(token: string): string | null {
  const [id] = String(token || '').split('.');
  if (!id || !/^[a-f0-9]{24}$/.test(id)) return null;
  const a = Buffer.from(String(token)), b = Buffer.from(subToken(id));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? id : null;
}

export async function getSubscriber(id: string): Promise<Subscriber | null> {
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', key(id)).maybeSingle();
  try { return data?.value ? JSON.parse(data.value) : null; } catch { return null; }
}

async function save(s: Subscriber) {
  const { error } = await sbAdmin.from('site_settings')
    .upsert({ key: key(s.id), value: JSON.stringify(s), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}

// A new sign-up, or someone already on the list asking for another freebie.
// Someone who unsubscribed and signs up again goes back to "pending" and must
// confirm again.
export async function upsertSignup(input: { email: string; firstName?: string; source: string; freebie?: string; interests?: string[] }) {
  const email = input.email.trim().toLowerCase();
  const id = subId(email);
  const now = new Date().toISOString();
  const existing = await getSubscriber(id);
  const consent = consentText(!!input.freebie);
  const s: Subscriber = existing || {
    id, email, source: input.source, status: 'pending', consent, createdAt: now, freebies: [],
  };
  if (input.firstName && !s.firstName) s.firstName = input.firstName;
  if (input.freebie && !s.freebies.includes(input.freebie)) s.freebies.push(input.freebie);
  if (input.interests?.length) s.interests = Array.from(new Set([...(s.interests || []), ...input.interests]));
  if (s.status === 'unsubscribed') { s.status = 'pending'; s.createdAt = now; }
  // Someone already confirmed keeps what they agreed to: this form doesn't prove it's them.
  if (s.status === 'pending') { s.consent = consent; s.extras = true; }
  await save(s);
  return s;
}

// The confirm link was clicked. Creates their welcome code the first time.
export async function confirm(id: string): Promise<Subscriber | null> {
  const s = await getSubscriber(id);
  if (!s) return null;
  if (s.status !== 'confirmed') {
    s.status = 'confirmed';
    s.confirmedAt = new Date().toISOString();
  }
  if (!s.code) { s.percent = welcomePercent(s); s.code = await createWelcomeCode(s.percent); }
  await save(s);
  return s;
}

// Picks made on the thank-you page (for people who skipped the question).
export async function setInterests(id: string, interests: string[]) {
  const s = await getSubscriber(id);
  if (!s) return null;
  s.interests = interests;
  await save(s);
  return s;
}

/** A name someone typed. It goes in emails, so anything that could turn into a link is taken out. */
export const cleanName = (v: unknown) =>
  clean(v, 60).replace(/https?:|www\.|[<>/\\:@]/gi, ' ').replace(/\.(?=[a-z]{2})/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 30).trim();

export async function setFirstName(id: string, firstName: string) {
  const s = await getSubscriber(id);
  if (s) await save({ ...s, firstName: firstName || undefined });
}

/** What they already own, so we never suggest it to them. */
export async function boughtBy(s: Subscriber): Promise<string[]> {
  const { data } = await sbAdmin.from('orders').select('product_id, status').ilike('customer_email', s.email.replace(/[\\%_]/g, '\\$&')).limit(500);
  const ids = ((data || []) as { product_id: string | null; status: string }[]).filter(o => o.product_id && o.status !== 'refunded').map(o => o.product_id!);
  if (!ids.length) return [];
  const { data: rows } = await sbAdmin.from('products').select('slug').in('id', Array.from(new Set(ids)));
  return ((rows || []) as { slug: string }[]).map(r => r.slug);
}

// The tick box in their drawer.
export async function setExtras(id: string, extras: boolean) {
  const s = await getSubscriber(id);
  if (s) await save({ ...s, extras });
}

export async function unsubscribe(id: string): Promise<Subscriber | null> {
  const s = await getSubscriber(id);
  if (!s) return null;
  if (s.status !== 'unsubscribed') {
    s.status = 'unsubscribed';
    s.unsubscribedAt = new Date().toISOString();
    await save(s);
  }
  return s;
}

export async function removeSubscriber(id: string) {
  await sbAdmin.from('site_settings').delete().in('key', [key(id), `room:${id}`, `rugday:${id}`, guidesKey(id)]);
  await sbAdmin.from('site_settings').delete().like('key', `vote:%:${id}`);
}

/** Which guides each member has already had in a monthly email. Kept apart from
 *  their own record, so sending never writes over someone who is leaving. */
export async function guidesSent(): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sbAdmin.from('site_settings').select('key,value').like('key', `${GUIDES_SENT}%`).order('key').range(from, from + 999);
    if (error) throw new Error(error.message);
    for (const r of (data || []) as { key: string; value: string }[]) { try { out.set(r.key.slice(GUIDES_SENT.length), JSON.parse(r.value)); } catch { /* skip */ } }
    if (!data || data.length < 1000) return out;
  }
}
export async function saveGuidesSent(rows: { id: string; slugs: string[] }[]) {
  if (!rows.length) return;
  const at = new Date().toISOString();
  await sbAdmin.from('site_settings').upsert(rows.map(r => ({ key: guidesKey(r.id), value: JSON.stringify(r.slugs), updated_at: at })), { onConflict: 'key' });
}

/** Their welcome code, if it still works. */
export async function welcomeCodeLeft(s: Subscriber): Promise<{ code: string; percent: number; ends: string } | null> {
  if (!s.code) return null;
  const { data } = await sbAdmin.from('discount_codes').select('code, uses_count, max_uses, expires_at, active').eq('code', s.code).maybeSingle();
  if (!data?.active || !data.expires_at || new Date(data.expires_at) < new Date() || (data.uses_count || 0) >= (data.max_uses || 1)) return null;
  return { code: s.code, percent: welcomePercent(s), ends: data.expires_at };
}

export async function listSubscribers(): Promise<Subscriber[]> {
  const out: Subscriber[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await sbAdmin.from('site_settings').select('value')
      .like('key', `${SUB_PREFIX}%`).order('updated_at', { ascending: false }).range(from, from + 999);
    for (const r of data || []) { try { out.push(JSON.parse((r as any).value)); } catch { /* skip */ } }
    if (!data || data.length < 1000) break;
  }
  return out;
}

// A one-off code: 10% or 15% off, one use, ends after 30 days. Uses the shop's
// normal discount codes, so checkout and Stripe handle it like any other.
async function createWelcomeCode(percent: number): Promise<string> {
  const expires = new Date(Date.now() + WELCOME_DAYS * 86400_000).toISOString();
  for (let i = 0; i < 5; i++) {
    const code = WELCOME_PREFIX + crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
    const { error } = await sbAdmin.from('discount_codes').insert({
      code, type: 'percent', value: percent, active: true, max_uses: 1, expires_at: expires,
    });
    if (!error) return code;
  }
  throw new Error('Could not create a welcome code');
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 200;
