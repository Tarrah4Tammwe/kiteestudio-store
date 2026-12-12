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

// Is Stripe set up to tell the shop about payments?
export async function webhookCheck() {
  try {
    const target = `${SITE_URL.replace(/\/$/, '')}/api/webhook`;
    const list = await stripe.webhookEndpoints.list({ limit: 100 });
    const match = list.data.find(w => w.url.replace(/\/$/, '') === target || w.url.replace('://www.', '://').replace(/\/$/, '') === target.replace('://www.', '://'));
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

