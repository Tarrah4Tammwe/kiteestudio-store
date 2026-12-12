import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';

// A rate limiter that is shared by every server instance. The old limits
// lived in each instance's memory, so an attacker whose requests landed on
// different instances (or who waited for a redeploy) got a fresh allowance.
// Counts live in site_settings under "ratelimit:<bucket>:<hashed key>".
// IP addresses are hashed, never stored as-is.
// Not perfectly atomic under heavy concurrency, which is fine: it only needs
// to turn "millions of guesses" into "a handful per window".

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
export const RATE_LIMIT_PREFIX = 'ratelimit:';

type Entry = { count: number; resetAt: number };

export function clientIp(req: NextRequest): string {
  return req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
}

function rowKey(bucket: string, key: string) {
  const h = crypto.createHash('sha256').update(`${bucket}:${key}`).digest('hex').slice(0, 32);
  return `${RATE_LIMIT_PREFIX}${bucket}:${h}`;
}

async function read(k: string): Promise<Entry | null> {
  const { data } = await sb.from('site_settings').select('value').eq('key', k).maybeSingle();
  if (!data?.value) return null;
  try {
    const e = JSON.parse(data.value) as Entry;
    return e.resetAt > Date.now() ? e : null;
  } catch { return null; }
}

/** Is this key already over its limit? (Does not count a new attempt.) */
export async function isLimited(bucket: string, key: string, max: number): Promise<{ limited: boolean; retryAfterSec: number }> {
  try {
    const e = await read(rowKey(bucket, key));
    if (e && e.count >= max) return { limited: true, retryAfterSec: Math.ceil((e.resetAt - Date.now()) / 1000) };
  } catch (err) {
    console.error('rate limit read failed', err);
  }
  return { limited: false, retryAfterSec: 0 };
}

/** Count one attempt against this key. */
export async function hit(bucket: string, key: string, windowMs: number): Promise<void> {
  const k = rowKey(bucket, key);
  try {
    const e = await read(k);
    const next: Entry = e ? { count: e.count + 1, resetAt: e.resetAt } : { count: 1, resetAt: Date.now() + windowMs };
    await sb.from('site_settings').upsert({ key: k, value: JSON.stringify(next), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  } catch (err) {
    console.error('rate limit write failed', err);
  }
}

export async function clear(bucket: string, key: string): Promise<void> {
  try { await sb.from('site_settings').delete().eq('key', rowKey(bucket, key)); } catch { /* ignore */ }
}

/** Count an attempt and say whether it went over the limit, in one call. */
export async function consume(bucket: string, key: string, max: number, windowMs: number) {
  const state = await isLimited(bucket, key, max);
  if (state.limited) return state;
  await hit(bucket, key, windowMs);
  return { limited: false, retryAfterSec: 0 };
}
