import crypto from 'crypto';
import { sbAdmin } from './adminData';

// Customer support inbox, kept in the site_settings key/value table (no
// migration needed):
//   support:<id>       JSON thread (messages from the customer and the shop)
//   support_open:<id>  present while a customer is waiting for a reply
export type SupportMessage = { from: 'customer' | 'shop'; text: string; at: string };
export type SupportThread = {
  id: string; name: string; email: string; subject: string;
  status: 'open' | 'answered' | 'closed'; createdAt: string; updatedAt: string;
  messages: SupportMessage[];
};

const KEY = (id: string) => `support:${id}`;
const OPEN = (id: string) => `support_open:${id}`;

function secret() {
  return process.env.ADMIN_RESET_SECRET || process.env.DOWNLOAD_TOKEN_SECRET || process.env.STRIPE_WEBHOOK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}
// A customer's private link back to their conversation.
export function threadToken(id: string) {
  return `${id}.${crypto.createHmac('sha256', secret()).update(`support:${id}`).digest('base64url').slice(0, 32)}`;
}
export function idFromToken(token: string): string | null {
  const [id] = String(token || '').split('.');
  if (!id || !/^[a-z0-9-]{8,40}$/.test(id)) return null;
  const a = Buffer.from(token), b = Buffer.from(threadToken(id));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? id : null;
}

export async function getThread(id: string): Promise<SupportThread | null> {
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', KEY(id)).maybeSingle();
  try { return data?.value ? JSON.parse(data.value) : null; } catch { return null; }
}

async function save(t: SupportThread, waiting: boolean) {
  const now = new Date().toISOString();
  t.updatedAt = now;
  const { error } = await sbAdmin.from('site_settings').upsert({ key: KEY(t.id), value: JSON.stringify(t), updated_at: now }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
  if (waiting) await sbAdmin.from('site_settings').upsert({ key: OPEN(t.id), value: now, updated_at: now }, { onConflict: 'key' });
  else await sbAdmin.from('site_settings').delete().eq('key', OPEN(t.id));
}

export async function createThread(input: { name: string; email: string; subject: string; text: string }) {
  const now = new Date().toISOString();
  const t: SupportThread = {
    id: `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`,
    name: input.name, email: input.email, subject: input.subject, status: 'open',
    createdAt: now, updatedAt: now, messages: [{ from: 'customer', text: input.text, at: now }],
  };
  await save(t, true);
  return t;
}

export async function addMessage(id: string, from: 'customer' | 'shop', text: string) {
  const t = await getThread(id);
  if (!t) throw new Error('Conversation not found');
  t.messages.push({ from, text, at: new Date().toISOString() });
  t.status = from === 'customer' ? 'open' : 'answered';
  await save(t, from === 'customer');
  return t;
}

export async function setStatus(id: string, status: SupportThread['status']) {
  const t = await getThread(id);
  if (!t) throw new Error('Conversation not found');
  t.status = status;
  await save(t, status === 'open');
  return t;
}

export async function listThreads(): Promise<SupportThread[]> {
  const { data } = await sbAdmin.from('site_settings').select('value').like('key', 'support:%').order('updated_at', { ascending: false }).limit(300);
  return (data || []).flatMap((r: any) => { try { return [JSON.parse(r.value) as SupportThread]; } catch { return []; } });
}

export const clean = (s: unknown, max: number) => (typeof s === 'string' ? s.replace(/\u0000/g, '').trim().slice(0, max) : '');
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
export const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
