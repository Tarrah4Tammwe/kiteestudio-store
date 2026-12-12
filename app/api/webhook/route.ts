import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import crypto from 'crypto';
import { getAdSettings } from '@/lib/adSettings';
import { fulfilSession } from '@/lib/fulfil';
import { webhookSecrets } from '@/lib/payments';
import { notifyCustomPayment } from '@/lib/customPaid';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

function hashForMeta(value?: string | null) {
  if (!value) return undefined;
  return crypto.createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

// Server-side Purchase event for Meta's Conversions API.
// Pixel ID / token come from Admin → Settings → Ads & Tracking (falls back
// to env vars). Skips silently if neither is configured anywhere.
// event_id matches the client-side dataLayer event on the success page so
// Meta de-duplicates the two signals into a single conversion.
async function sendMetaPurchaseEvent(opts: {
  eventId: string;
  email?: string | null;
  value: number;
  currency: string;
}) {
  const { metaPixelId, metaCapiToken } = await getAdSettings();
  if (!metaPixelId || !metaCapiToken) return;

  const payload = {
    data: [
      {
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: opts.eventId,
        action_source: 'website',
        event_source_url: process.env.NEXT_PUBLIC_URL,
        user_data: {
          em: opts.email ? [hashForMeta(opts.email)] : undefined,
        },
        custom_data: {
          currency: opts.currency,
          value: opts.value,
        },
      },
    ],
  };

  try {
    await fetch(`https://graph.facebook.com/v19.0/${metaPixelId}/events?access_token=${metaCapiToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error('Meta Conversions API error:', err);
  }
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event: Stripe.Event | null = null;
  let lastErr = 'No webhook secret set';
  for (const secret of await webhookSecrets()) {
    try { event = stripe.webhooks.constructEvent(body, sig, secret); break; }
    catch (err: any) { lastErr = err.message; }
  }
  if (!event) {
    console.error('STRIPE WEBHOOK REJECTED (press "Connect payments" in Admin › Shop settings to repair):', lastErr);
    return NextResponse.json({ error: `Webhook error: ${lastErr}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    // Custom work deposits and final payments (Admin › Custom orders).
    if (session.metadata?.source === 'kiteestudio-custom') {
      await notifyCustomPayment(session);
      return NextResponse.json({ received: true });
    }
    // Orders + download emails (shared with the thank-you page safety net
    // and Admin's "Send missed orders"; only one of them ever fulfils).
    const result = await fulfilSession(session.id);
    const expanded = result.session!;

    // Server-side Purchase conversion (Meta CAPI) — fires once per session
    // using the same event_id as the client-side dataLayer push on the
    // success page, so the two signals de-duplicate into one conversion.
    if (result.status === 'done') await sendMetaPurchaseEvent({
      eventId: expanded.id,
      email: expanded.customer_details?.email,
      value: (expanded.amount_total || 0) / 100,
      currency: expanded.currency || 'gbp',
    });
  }

  return NextResponse.json({ received: true });
}
