import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { canBuy, getLiveProducts, pricedItem } from '@/lib/db';
import { subscriberFrom } from '@/lib/drawer';
import { findDiscountCode } from '@/lib/discounts';
import { isEarlyCode, withEarlyAccess } from '@/lib/salePricing';
import { bestOffer, type CodeOffer } from '@/lib/bundles';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

type CheckoutBody = { slugs?: unknown; code?: unknown; earlyCode?: unknown; consent?: unknown };

// The browser only tells us WHICH products are in the cart (by slug). Price,
// availability and the Stripe price are all looked up here on the server, so
// what the buyer is charged always matches what the storefront shows and a
// tampered request can't swap in a cheaper price or buy a coming-soon item.
export async function POST(req: NextRequest) {
  try {
    const { slugs, code: rawCode, earlyCode, consent } = (await req.json()) as CheckoutBody;

    if (!Array.isArray(slugs) || slugs.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }
    // UK Consumer Contracts Regulations: the buyer must agree to immediate
    // access to digital content and acknowledge losing the 14-day right to cancel.
    if (consent !== true) {
      return NextResponse.json({ error: 'Please tick the box to confirm you want instant access to your download.' }, { status: 400 });
    }

    const catalogue = await getLiveProducts();
    const uniqueSlugs = [...new Set(slugs.filter((s): s is string => typeof s === 'string'))].slice(0, 50);
    const products = uniqueSlugs.map(slug => catalogue.find(p => p.slug === slug));

    // Products in their subscriber week need the subscriber's own cookie.
    const subscriber = products.some(p => p?.earlyUntil) && !!(await subscriberFrom(req));
    const unavailable = uniqueSlugs.filter((slug, i) => {
      const p = products[i];
      return !p || !canBuy(p, subscriber);
    });
    if (unavailable.length) {
      return NextResponse.json({ error: 'Some items in your cart are not available to buy yet. Please remove them and try again.', unavailable }, { status: 400 });
    }

    const live = products as NonNullable<(typeof products)[number]>[];

    // Discount codes created in Admin → Discounts (welcome, guide reader...).
    let code: { id: string; offer: CodeOffer } | undefined;
    // The subscribers' early code isn't a discount code: it opens the sale
    // prices two days early. After Boxing Day it is simply ignored.
    const early = typeof earlyCode === 'string' ? earlyCode : '';
    if (typeof rawCode === 'string' && rawCode.trim() && !isEarlyCode(rawCode)) {
      const result = await findDiscountCode(sb, rawCode);
      if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
      const d = result.code;
      code = { id: String(d.id), offer: { code: d.code, type: d.type === 'percent' ? 'percent' : 'fixed', value: Number(d.value) } };
    }

    // ONE offer per order, never stacked (Tarrah's rule): sale prices, a
    // bundle, or the code, whichever saves the customer most. Same rule the
    // cart shows (lib/bundles.ts).
    const { best } = bestOffer(live.map(p => withEarlyAccess(pricedItem(p), early)), code?.offer);
    const useCode = best.kind === 'code' && code;
    const bundleOf = new Map(best.bundles.flatMap(b => b.slugs.map(s => [s, b] as const)));

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    for (const p of live) {
      const pence = Math.round((best.unit[p.slug] ?? p.fullPrice ?? p.price) * 100);
      const bundle = bundleOf.get(p.slug);

      // Use the product's own Stripe price when it matches what we're
      // charging — keeps Stripe reports tidy and the webhook looks the
      // product up by it.
      if (p.priceId && !bundle) {
        try {
          const sp = await stripe.prices.retrieve(p.priceId);
          if (sp.active && sp.currency === 'gbp' && sp.unit_amount === pence) {
            lineItems.push({ price: sp.id, quantity: 1 });
            continue;
          }
        } catch {
          // Unknown / deleted price — fall through to an inline price.
        }
      }

      // Bundle or sale price, or no matching Stripe price: charge inline.
      // The slug travels in product metadata so the webhook can still find
      // the right file to deliver.
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: 'gbp',
          unit_amount: pence,
          product_data: {
            name: p.name,
            ...(bundle ? { description: `${bundle.name}: ${bundle.percent}% off when bought together` } : {}),
            metadata: { slug: p.slug, ...(bundle ? { bundle: bundle.id } : {}) },
          },
        },
      });
    }

    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
    if (useCode) {
      const o = code!.offer;
      const coupon = await stripe.coupons.create({
        name: o.code,
        duration: 'once',
        max_redemptions: 1,
        ...(o.type === 'percent'
          ? { percent_off: Math.min(100, o.value) }
          : { amount_off: Math.round(o.value * 100), currency: 'gbp' }),
        metadata: { discount_code_id: code!.id },
      });
      discounts = [{ coupon: coupon.id }];
    }
    // Only count a use of the code when it was the offer actually applied.
    const discountId = useCode ? code!.id : undefined;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      ...(discounts ? { discounts } : {}),
      success_url: `${process.env.NEXT_PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/cart`,
      custom_text: {
        submit: { message: 'This is a digital download. You asked for instant access, so the 14-day cancellation period does not apply once your download link is sent. See kiteestudio.com/refunds.' },
      },
      metadata: {
        source: 'kiteestudio-store',
        slugs: uniqueSlugs.join(',').slice(0, 500),
        digital_content_consent: `accepted ${new Date().toISOString()}`,
        ...(discountId ? { discount_code_id: discountId } : {}),
        offer: best.kind,
        ...(best.bundles.length ? { bundles: best.bundles.map(b => b.id).join(',') } : {}),
      },
      // Buyers abroad can pay in their own currency (Stripe Adaptive Pricing).
      // The parameter arrived in API version 2024-11-20, so this one call asks
      // for that version; we only read url back.
      adaptive_pricing: { enabled: true },
    } as Stripe.Checkout.SessionCreateParams, { apiVersion: '2024-11-20.acacia' as any });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: 'Something went wrong starting checkout. Please try again.' }, { status: 500 });
  }
}
