import crypto from 'crypto';

// Signed, expiring download tokens. The email contains
//   https://kiteestudio.com/api/download?t=<token>
// never the underlying file location, so a leaked link can be revoked by
// rotating DOWNLOAD_TOKEN_SECRET and the real file URL is never exposed.
// Token = base64url(orderId.productId.expiry) + "." + HMAC-SHA256 signature.

const DEFAULT_TTL_DAYS = 365;

function secret(): string {
  const s = process.env.DOWNLOAD_TOKEN_SECRET || process.env.STRIPE_WEBHOOK_SECRET;
  if (!s) throw new Error('DOWNLOAD_TOKEN_SECRET (or STRIPE_WEBHOOK_SECRET) must be set');
  return s;
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function createDownloadToken(orderId: string, ttlDays = DEFAULT_TTL_DAYS): string {
  const exp = Math.floor(Date.now() / 1000) + ttlDays * 86400;
  const payload = Buffer.from(`${orderId}.${exp}`).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifyDownloadToken(token: string): { orderId: string } | null {
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const [orderId, exp] = Buffer.from(payload, 'base64url').toString().split('.');
  if (!orderId || !exp || Number(exp) < Math.floor(Date.now() / 1000)) return null;
  return { orderId };
}

export function downloadUrl(orderId: string): string {
  const base = process.env.NEXT_PUBLIC_URL || 'https://kiteestudio.com';
  return `${base}/api/download?t=${createDownloadToken(orderId)}`;
}

// Opens an app in the browser instead of downloading it (lib/webApps.ts).
export function openUrl(orderId: string, slug: string): string {
  const base = process.env.NEXT_PUBLIC_URL || 'https://kiteestudio.com';
  return `${base}/open/${slug}?t=${createDownloadToken(orderId)}`;
}
