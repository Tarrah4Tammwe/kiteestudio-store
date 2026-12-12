import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { requireAdmin } from '@/lib/adminAuth';
import { buildDeliveryEmail } from '@/lib/deliveryEmail';
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY!);

export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  const { orderId } = await req.json();
  const { data: order, error } = await sb.from('orders').select('*').eq('id', orderId).single();
  if (error || !order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  // Get product file_url
  let fileUrl = order.file_url;
  if (!fileUrl && order.product_id) {
    const { data: product } = await sb.from('products').select('file_url, name').eq('id', order.product_id).single();
    fileUrl = product?.file_url;
  }

  if (!fileUrl) return NextResponse.json({ error: 'No download file attached to this product yet' }, { status: 400 });

  const mail = buildDeliveryEmail({ orderId: order.id, productName: order.product_name || 'your product', customerName: order.customer_name, hasFile: true });
  await resend.emails.send({ from: 'KiTee Studio <hello@kiteestudio.com>', to: order.customer_email, ...mail });

  return NextResponse.json({ ok: true });
}
