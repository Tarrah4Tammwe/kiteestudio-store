import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { fulfilSession } from '@/lib/fulfil';
import { getWelcome, type Welcome } from '@/lib/welcome';
import { sbAdmin } from '@/lib/adminData';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

// Used by the success page to pull real order value/currency/items for
// ad-platform conversion tracking (Meta Pixel, Google Ads, etc. via GTM).
export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('session_id');
  if (!sessionId) {
    return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items.data.price.product'],
    });

    // Safety net: if the Stripe webhook hasn't delivered this order (missing,
    // misconfigured or slow), deliver it now. Does nothing if already done.
    if (session.status === 'complete') {
      try { await fulfilSession(session.id); } catch (e) { console.error('Thank-you page fulfil failed:', e); }
    }

    const items = (session.line_items?.data || []).map((item) => {
      const price = item.price as Stripe.Price | null;
      const product = price?.product as Stripe.Product | undefined;
      return {
        item_name: product?.name || 'Product',
        price: (item.amount_total || 0) / 100,
        quantity: item.quantity || 1,
      };
    });

    // Per-product "start here" messages for the thank-you page (paid only).
    const welcomes: { name: string; welcome: Welcome }[] = [];
    if (session.status === 'complete') {
      for (const item of session.line_items?.data || []) {
        const product = (item.price as Stripe.Price | null)?.product as Stripe.Product | undefined;
        let slug = product?.metadata?.slug;
        if (!slug && item.price?.id) {
          const { data } = await sbAdmin.from('products').select('slug').eq('stripe_price_id', item.price.id).maybeSingle();
          slug = data?.slug;
        }
        if (!slug) continue;
        const { welcome } = await getWelcome(slug).catch(() => ({ welcome: null }));
        if (welcome) welcomes.push({ name: product?.name || 'Your product', welcome });
      }
    }

    return NextResponse.json({
      welcomes,
      session_id: session.id,
      value: (session.amount_total || 0) / 100,
      currency: session.currency,
      email: session.customer_details?.email || null,
      items,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
