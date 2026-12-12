import crypto from 'crypto';
import { sbAdmin } from './adminData';

// "Forgot password": a single-use link, valid for 30 minutes, emailed to the
// shop owner's address. The token is HMAC-signed and its random nonce is
// stored (hashed) in site_settings, so a link works once and a newer link
// cancels older ones.
const NONCE_KEY = 'admin_reset_nonce';
const TTL_MS = 30 * 60 * 1000;

function secret() {
  const s = process.env.ADMIN_RESET_SECRET || process.env.DOWNLOAD_TOKEN_SECRET || process.env.STRIPE_WEBHOOK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s) throw new Error('No secret configured for password reset links');
  return s;
}
const sign = (payload: string) => crypto.createHmac('sha256', secret()).update(`admin-reset:${payload}`).digest('base64url');
const hash = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

export function ownerEmail() {
  return process.env.ADMIN_EMAIL || 'hello@kiteestudio.com';
}

export async function createResetToken(): Promise<string> {
  const nonce = crypto.randomBytes(24).toString('base64url');
  const payload = `${Date.now() + TTL_MS}.${nonce}`;
  await sbAdmin.from('site_settings').upsert(
    { key: NONCE_KEY, value: hash(nonce), updated_at: new Date().toISOString() },
    { onConflict: 'key' },
  );
  return `${Buffer.from(payload).toString('base64url')}.${sign(payload)}`;
}

// Checks the token and, if valid, uses it up. Returns true only once.
export async function consumeResetToken(token: string): Promise<boolean> {
  const [b64, sig] = String(token || '').split('.');
  if (!b64 || !sig) return false;
  const payload = Buffer.from(b64, 'base64url').toString();
  const expected = sign(payload);
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  const [exp, nonce] = payload.split('.');
  if (!exp || !nonce || Date.now() > Number(exp)) return false;

  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', NONCE_KEY).maybeSingle();
  if (!data?.value || data.value !== hash(nonce)) return false;
  await sbAdmin.from('site_settings').delete().eq('key', NONCE_KEY);
  return true;
}
