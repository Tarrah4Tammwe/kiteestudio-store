import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { requireAdmin } from '@/lib/adminAuth';
import { sbAdmin } from '@/lib/adminData';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

// Refunds one item of an order (the amount that was paid for it) through
// Stripe, then marks it refunded, which also switches its download link off
// (/api/download only serves orders whose status is "complete").
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  const { orderId } = await req.json();
  const { data: order } = await sbAdmin.from('orders').select('*').eq('id', orderId).maybeSingle();
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  if (order.status === 'refunded') return NextResponse.json({ error: 'This item is already refunded.' }, { status: 400 });
  if (!order.stripe_session_id) return NextResponse.json({ error: 'No Stripe payment linked to this order. Refund it in Stripe instead.' }, { status: 400 });

  const amount = Number(order.amount_paid ?? order.amount ?? 0);
  try {
    const session = await stripe.checkout.sessions.retrieve(order.stripe_session_id);
    const pi = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;
    if (!pi) return NextResponse.json({ error: 'No payment found for this order.' }, { status: 400 });
    if (amount > 0) {
      await stripe.refunds.create({ payment_intent: pi, amount, metadata: { order_id: String(order.id) } }, { idempotencyKey: `refund-order-${order.id}` });
    }
  } catch (err: any) {
    return NextResponse.json({ error: `Stripe said: ${err?.message || 'refund failed'}` }, { status: 502 });
  }

  await sbAdmin.from('orders').update({ status: 'refunded' }).eq('id', order.id);
  return NextResponse.json({ ok: true });
}
