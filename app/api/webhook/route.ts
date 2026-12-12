import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import crypto from 'crypto';
import { getAdSettings } from '@/lib/adSettings';
import { buildDeliveryEmail } from '@/lib/deliveryEmail';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY!);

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

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const expanded = await stripe.checkout.sessions.retrieve(session.id, {
      expand: ['line_items.data.price.product'],
    });

    let createdOrders = 0;
    for (const item of expanded.line_items?.data || []) {
      const price = item.price as Stripe.Price;
      const stripeProduct = price.product as Stripe.Product;

      // Look up our product by stripe_price_id to get file_url. Sale-priced
      // items are charged with an inline price instead, and carry the
      // product slug in metadata — fall back to that.
      let { data: ourProduct } = await supabase
        .from('products')
        .select('id, name, file_url')
        .eq('stripe_price_id', price.id)
        .maybeSingle();
      const slug = stripeProduct?.metadata?.slug;
      if (!ourProduct && slug) {
        ({ data: ourProduct } = await supabase
          .from('products')
          .select('id, name, file_url')
          .eq('slug', slug)
          .maybeSingle());
      }

      // Stripe retries webhooks; don't create a second order / email for the same line item.
      const { data: existing } = await supabase
        .from('orders').select('id').eq('stripe_session_id', session.id).eq('price_id', price.id).maybeSingle();
      if (existing) continue;

      // Insert order with correct column names
      const { data: order } = await supabase.from('orders').insert({
        stripe_session_id: session.id,
        customer_email: session.customer_details?.email,
        customer_name: session.customer_details?.name,
        product_id: ourProduct?.id || null,
        product_name: ourProduct?.name || stripeProduct.name,
        price_id: price.id,
        amount: item.amount_total,          // in pence
        amount_paid: item.amount_total,     // keep both for compatibility
        currency: price.currency,
        status: 'complete',
        download_count: 0,
      }).select().single();
      if (order) createdOrders++;

      // Send delivery email immediately. Uses a signed /api/download link, and
      // still emails the customer (with an "on its way" note) if no file is
      // attached to the product yet.
      if (order && session.customer_details?.email) {
        const hasFile = !!ourProduct?.file_url;
        if (!hasFile) console.error(`ORDER ${order.id}: product "${ourProduct?.name || stripeProduct.name}" has no file_url — customer told file is being prepared`);
        const mail = buildDeliveryEmail({
          orderId: order.id,
          productName: ourProduct?.name || stripeProduct.name,
          customerName: session.customer_details.name,
          hasFile,
        });
        await resend.emails.send({ from: 'KiTee Studio <hello@kiteestudio.com>', to: session.customer_details.email, ...mail });
      }
    }

    // Count a use of the Admin discount code, once per session.
    const discountId = expanded.metadata?.discount_code_id;
    if (discountId) {
      // Stripe retries webhooks: only count when this delivery created the orders.
      if (createdOrders > 0) {
        const { data: dc } = await supabase.from('discount_codes').select('uses_count').eq('id', discountId).maybeSingle();
        if (dc) await supabase.from('discount_codes').update({ uses_count: (dc.uses_count || 0) + 1 }).eq('id', discountId);
      }
    }

    // Server-side Purchase conversion (Meta CAPI) — fires once per session
    // using the same event_id as the client-side dataLayer push on the
    // success page, so the two signals de-duplicate into one conversion.
    await sendMetaPurchaseEvent({
      eventId: expanded.id,
      email: expanded.customer_details?.email,
      value: (expanded.amount_total || 0) / 100,
      currency: expanded.currency || 'gbp',
    });
  }

  return NextResponse.json({ received: true });
}
