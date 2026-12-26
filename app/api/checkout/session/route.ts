import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { fulfilSession } from '@/lib/fulfil';
import { getWelcome, type Welcome } from '@/lib/welcome';
import { sbAdmin } from '@/lib/adminData';
import { downloadUrl, openUrl } from '@/lib/downloadToken';
import { webApp } from '@/lib/webApps';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

// The thank-you page's address carries the session id, and addresses get
// shared, bookmarked and seen by analytics. So the buttons only work for a day
// after paying; the emailed link is the one that lasts.
const BUTTONS_FOR_SECONDS = 24 * 60 * 60;

type Download = { name: string; url: string | null; openUrl: string | null };

/** What was bought, with a download link for each file that's ready. */
async function downloadsFor(session: Stripe.Checkout.Session): Promise<{ downloads: Download[]; pending: boolean }> {
  const none = { downloads: [], pending: false };
  if (session.metadata?.source !== 'kiteestudio-store') return none;
  if (session.status !== 'complete' || !['paid', 'no_payment_required'].includes(session.payment_status)) return none;
  if (Date.now() / 1000 - session.created > BUTTONS_FOR_SECONDS) return none;
  const { data: orders, error } = await sbAdmin.from('orders').select('id, product_id, product_name, status').eq('stripe_session_id', session.id);
  if (error) throw new Error(error.message);
  const good = (orders || []).filter(o => o.status === 'complete');
  const ids = good.map(o => o.product_id).filter(Boolean);
  const { data: products } = ids.length ? await sbAdmin.from('products').select('id, slug, file_url').in('id', ids) : { data: [] };
  return {
    downloads: good.map(o => {
      const p = products?.find(x => x.id === o.product_id);
      const ready = !!p?.file_url;
      return { name: o.product_name || 'Your product', url: ready ? downloadUrl(o.id) : null, openUrl: p?.file_url?.startsWith('storage:') && webApp(p.slug) ? openUrl(o.id, p.slug) : null };
    }),
    // The payment webhook may still be saving the rest of the order.
    pending: (orders || []).length < (session.line_items?.data.length || 0),
  };
}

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

    const { downloads, pending } = await downloadsFor(session).catch(e => { console.error('Thank-you page downloads failed:', e); return { downloads: [] as Download[], pending: false }; });

    return NextResponse.json({
      downloads,
      pending,
      welcomes,
      session_id: session.id,
      value: (session.amount_total || 0) / 100,
      currency: session.currency,
      email: session.customer_details?.email || null,
      items,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
