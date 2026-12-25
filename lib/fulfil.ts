import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { buildDeliveryEmail } from './deliveryEmail';
import { getWelcome } from './welcome';
import { EMAIL_FROM } from './mail';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY!);

export type FulfilResult = { status: 'done' | 'already' | 'not-paid' | 'not-ours' | 'locked'; orders: number; emailed: number; problems: string[] };

// Turns a paid Stripe Checkout session into orders + download emails.
// Called by the Stripe webhook, by the thank-you page (as a safety net if the
// webhook is missing or failing), and by Admin's "Send missed orders".
// Safe to call more than once: a lock row in site_settings
// ("fulfilled:<session id>") makes sure only one caller ever fulfils a session.
export async function fulfilSession(sessionId: string): Promise<FulfilResult & { session?: Stripe.Checkout.Session }> {
  const problems: string[] = [];
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['line_items.data.price.product'] });

  if (session.metadata?.source !== 'kiteestudio-store') return { status: 'not-ours', orders: 0, emailed: 0, problems, session };
  if (session.status !== 'complete' || !['paid', 'no_payment_required'].includes(session.payment_status)) {
    return { status: 'not-paid', orders: 0, emailed: 0, problems, session };
  }

  // Already fulfilled (e.g. by the webhook before this lock existed)?
  const { count } = await supabase.from('orders').select('id', { count: 'exact', head: true }).eq('stripe_session_id', session.id);
  if (count && count > 0) return { status: 'already', orders: 0, emailed: 0, problems, session };

  // Atomic lock: the key column is unique, so only the first insert wins.
  const { error: lockErr } = await supabase.from('site_settings').insert({
    key: `fulfilled:${session.id}`, value: new Date().toISOString(), updated_at: new Date().toISOString(),
  });
  if (lockErr) return { status: 'locked', orders: 0, emailed: 0, problems, session };

  let orders = 0, emailed = 0;
  for (const item of session.line_items?.data || []) {
    const price = item.price as Stripe.Price;
    const stripeProduct = price.product as Stripe.Product;

    // Find our product: by its Stripe price, else by the slug carried on
    // inline-priced items.
    let { data: ourProduct } = await supabase.from('products').select('id, name, file_url, slug').eq('stripe_price_id', price.id).maybeSingle();
    const slug = stripeProduct?.metadata?.slug;
    if (!ourProduct && slug) {
      ({ data: ourProduct } = await supabase.from('products').select('id, name, file_url, slug').eq('slug', slug).maybeSingle());
    }
    if (!ourProduct) problems.push(`No product found for "${stripeProduct?.name}" (slug ${slug || 'none'}). Press "Set them up" on Today.`);

    const { data: order, error: orderErr } = await supabase.from('orders').insert({
      stripe_session_id: session.id,
      customer_email: session.customer_details?.email,
      customer_name: session.customer_details?.name,
      product_id: ourProduct?.id || null,
      product_name: ourProduct?.name || stripeProduct.name,
      price_id: price.id,
      amount: item.amount_total,
      amount_paid: item.amount_total,
      currency: price.currency,
      status: 'complete',
      download_count: 0,
    }).select().single();
    if (orderErr || !order) {
      console.error(`ORDER INSERT FAILED for session ${session.id}:`, orderErr?.message);
      problems.push(`Could not save the order for ${stripeProduct.name}: ${orderErr?.message}`);
      continue;
    }
    orders++;

    if (session.customer_details?.email) {
      const hasFile = !!ourProduct?.file_url;
      if (!hasFile) console.error(`ORDER ${order.id}: product "${order.product_name}" has no file_url — customer told file is being prepared`);
      const welcome = ourProduct?.slug ? (await getWelcome(ourProduct.slug).catch(() => ({ welcome: null }))).welcome : null;
      const mail = buildDeliveryEmail({ orderId: order.id, productName: order.product_name, customerName: session.customer_details.name, hasFile, slug: ourProduct?.slug, welcome });
      const { error: mailErr } = await resend.emails.send({ from: EMAIL_FROM, to: session.customer_details.email, ...mail });
      if (mailErr) {
        console.error(`EMAIL FAILED for order ${order.id}:`, mailErr.message);
        problems.push(`Email for ${order.product_name} failed: ${mailErr.message}`);
      } else emailed++;
    }
  }

  // Nothing could be saved: release the lock so it can be retried later.
  if (orders === 0) await supabase.from('site_settings').delete().eq('key', `fulfilled:${session.id}`);

  // Count a use of the Admin discount code, once per session.
  const discountId = session.metadata?.discount_code_id;
  if (discountId && orders > 0) {
    const { data: dc } = await supabase.from('discount_codes').select('uses_count').eq('id', discountId).maybeSingle();
    if (dc) await supabase.from('discount_codes').update({ uses_count: (dc.uses_count || 0) + 1 }).eq('id', discountId);
  }

  if (problems.length) console.error(`FULFIL ${session.id} problems:`, problems.join(' | '));
  return { status: 'done', orders, emailed, problems, session };
}
