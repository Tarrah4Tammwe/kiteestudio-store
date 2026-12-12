import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyDownloadToken } from '@/lib/downloadToken';

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

const BUCKET = 'product-files';
// Cap per order. A buyer rarely needs more than a few downloads; a link that
// has been posted publicly burns through this quickly and then stops working.
// Admin's "Give a fresh link" resets the count for a genuine customer.
const MAX_DOWNLOADS = 10;
// How long the real storage link lives. The browser follows it immediately,
// so a short life means a copied storage link is useless almost at once.
const SIGNED_URL_SECONDS = 60;
const noStore = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };

// products.file_url may hold:
//   storage:<path>   -> private Supabase Storage object (preferred; see scripts/upload-product-files.mjs)
//   https://...      -> any direct URL (legacy / external host)
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('t') || '';
  const verified = verifyDownloadToken(token);
  if (!verified) return NextResponse.json({ error: 'This download link is invalid or has expired. Message us at kiteestudio.com/contact and we will send a fresh one.' }, { status: 403 });

  const { data: order } = await sb.from('orders').select('id, product_id, status, download_count').eq('id', verified.orderId).single();
  if (!order || order.status !== 'complete') return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  if ((order.download_count || 0) >= MAX_DOWNLOADS) {
    return NextResponse.json({ error: 'Download limit reached for this order. Message us at kiteestudio.com/contact and we will help.' }, { status: 429 });
  }

  let fileUrl: string | null = null;
  if (order.product_id) {
    const { data: product } = await sb.from('products').select('file_url').eq('id', order.product_id).single();
    fileUrl = product?.file_url || null;
  }
  if (!fileUrl) return NextResponse.json({ error: 'Your file is still being prepared. We will email you as soon as it is ready.' }, { status: 404 });

  // Only counts if nobody else counted in the meantime, so firing many
  // requests at once can't slip past the cap.
  const { data: counted } = await sb.from('orders')
    .update({ download_count: (order.download_count || 0) + 1 })
    .eq('id', order.id).eq('download_count', order.download_count || 0)
    .select('id');
  if (!counted?.length) return NextResponse.json({ error: 'Please try the link again.' }, { status: 409, headers: noStore });

  if (fileUrl.startsWith('storage:')) {
    const path = fileUrl.slice('storage:'.length);
    const filename = path.split('/').pop() || 'download';
    const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(path, SIGNED_URL_SECONDS, { download: filename });
    if (error || !data?.signedUrl) {
      console.error('Signed URL error for', path, error);
      return NextResponse.json({ error: 'Could not prepare your file. Please message us at kiteestudio.com/contact.' }, { status: 502 });
    }
    return NextResponse.redirect(data.signedUrl, { status: 302, headers: noStore });
  }

  // Legacy: a plain web address (e.g. a Drive link). This exposes the real,
  // permanent location to the buyer, so re-upload the file in Admin, which
  // stores it privately. Logged so it shows up in Vercel.
  console.warn(`DOWNLOAD ${order.id}: product ${order.product_id} uses an unprotected file_url. Re-upload it in Admin.`);
  return NextResponse.redirect(fileUrl, { status: 302, headers: noStore });
}
