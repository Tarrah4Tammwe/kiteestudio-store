import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { requireAdmin } from '@/lib/adminAuth';
import { buildDeliveryEmail } from '@/lib/deliveryEmail';
import { EMAIL_FROM } from '@/lib/mail';
import { clear } from '@/lib/rateLimit';
import { getWelcome } from '@/lib/welcome';
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY!);

export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  const { orderId, reset } = await req.json();
  const { data: order, error } = await sb.from('orders').select('*').eq('id', orderId).single();
  if (error || !order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  if (order.status === 'refunded') return NextResponse.json({ error: 'This item was refunded, so its download is switched off.' }, { status: 400 });

  // Get product file_url
  let fileUrl = order.file_url;
  let slug: string | null = null;
  if (order.product_id) {
    const { data: product } = await sb.from('products').select('file_url, name, slug').eq('id', order.product_id).single();
    if (!fileUrl) fileUrl = product?.file_url;
    slug = product?.slug || null;
  }

  if (!fileUrl) return NextResponse.json({ error: 'No download file attached to this product yet' }, { status: 400 });

  // "Give a fresh link": lets the customer download again if they hit the limit.
  if (reset) {
    await sb.from('orders').update({ download_count: 0 }).eq('id', order.id);
    await clear('webopen', order.id);
  }

  const mail = buildDeliveryEmail({ orderId: order.id, productName: order.product_name || 'your product', customerName: order.customer_name, hasFile: true, slug, welcome: slug ? (await getWelcome(slug).catch(() => ({ welcome: null }))).welcome : null });
  const { error: mailErr } = await resend.emails.send({ from: EMAIL_FROM, to: order.customer_email, ...mail });
  if (mailErr) return NextResponse.json({ error: `The email didn't send: ${mailErr.message}` }, { status: 502 });

  return NextResponse.json({ ok: true });
}
