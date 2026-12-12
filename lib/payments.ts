import Stripe from 'stripe';
import { sbAdmin } from './adminData';
import { SITE_URL } from './mail';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

// Paid shop checkouts from the last 30 days that have no order saved (so the
// customer never got their download email).
export async function missedSessions() {
  const since = Math.floor(Date.now() / 1000) - 30 * 86400;
  const sessions = await stripe.checkout.sessions.list({ created: { gte: since }, status: 'complete', limit: 100 });
  const ours = sessions.data.filter(s => s.metadata?.source === 'kiteestudio-store' && ['paid', 'no_payment_required'].includes(s.payment_status));
  if (!ours.length) return [];
  const { data: rows } = await sbAdmin.from('orders').select('stripe_session_id').in('stripe_session_id', ours.map(s => s.id));
  const have = new Set((rows || []).map((r: any) => r.stripe_session_id));
  return ours.filter(s => !have.has(s.id)).map(s => ({
    id: s.id, email: s.customer_details?.email || null, name: s.customer_details?.name || null,
    amount: s.amount_total || 0, created: new Date(s.created * 1000).toISOString(),
  }));
}

// The webhook signing secret: the Vercel env var, and/or the one saved when
// Admin's "Connect payments" button created the Stripe endpoint.
const SECRET_KEY = 'stripe_webhook_secret';
export async function webhookSecrets(): Promise<string[]> {
  const out: string[] = [];
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', SECRET_KEY).maybeSingle();
  if (data?.value) out.push(String(data.value));
  if (process.env.STRIPE_WEBHOOK_SECRET && !out.includes(process.env.STRIPE_WEBHOOK_SECRET)) out.push(process.env.STRIPE_WEBHOOK_SECRET);
  return out;
}

const sameUrl = (a: string, b: string) => {
  const n = (u: string) => u.replace('://www.', '://').replace(/\/$/, '');
  return n(a) === n(b);
};

// "Connect payments": creates (or repairs) the Stripe webhook for this shop
// and keeps its signing secret server-side, so nothing has to be copied by hand.
export async function connectWebhook() {
  const target = `${SITE_URL.replace(/\/$/, '')}/api/webhook`;
  const list = await stripe.webhookEndpoints.list({ limit: 100 });
  const old = list.data.filter(w => sameUrl(w.url, target));
  const ep = await stripe.webhookEndpoints.create({
    url: target,
    enabled_events: ['checkout.session.completed'],
    description: 'KiTee Studio shop: saves orders and sends download emails',
  });
  if (!ep.secret) throw new Error('Stripe did not return a signing secret.');
  const { error } = await sbAdmin.from('site_settings').upsert({ key: SECRET_KEY, value: ep.secret, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) { await stripe.webhookEndpoints.del(ep.id).catch(() => {}); throw new Error(`Couldn’t save the connection: ${error.message}`); }
  // Old endpoints for the same address have a secret we can't read; remove
  // them so Stripe doesn't send every payment twice.
  for (const w of old) await stripe.webhookEndpoints.del(w.id).catch(() => {});
  return webhookCheck();
}

// Is Stripe set up to tell the shop about payments?
export async function webhookCheck() {
  try {
    const target = `${SITE_URL.replace(/\/$/, '')}/api/webhook`;
    const list = await stripe.webhookEndpoints.list({ limit: 100 });
    const match = list.data.find(w => sameUrl(w.url, target));
    const listens = !!match && (match.enabled_events.includes('*') || match.enabled_events.includes('checkout.session.completed'));
    return {
      ok: !!match && match.status === 'enabled' && listens,
      target,
      found: list.data.map(w => ({ url: w.url, status: w.status, events: w.enabled_events.length })),
      problem: !match ? `Stripe has no webhook pointing at ${target}.`
        : match.status !== 'enabled' ? 'The Stripe webhook is switched off.'
        : !listens ? 'The Stripe webhook isn’t listening for “checkout.session.completed”.' : null,
      livemode: (process.env.STRIPE_SECRET_KEY || '').startsWith('sk_live'),
    };
  } catch (e: any) {
    return { ok: false, target: '', found: [], problem: `Couldn’t check Stripe: ${e?.message}`, livemode: false };
  }
}

