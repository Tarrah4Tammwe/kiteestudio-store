import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyDownloadToken } from '@/lib/downloadToken';
import { cleanToken, webApp } from '@/lib/webApps';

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
  const { data: product } = order.product_id
    ? await sb.from('products').select('slug, file_url').eq('id', order.product_id).single()
    : { data: null };
  const fileUrl: string | null = product?.file_url || null;

  // iPhones and iPads can't open these files, so the same link, however old,
  // takes them to the version that opens in the browser. ?file=1 skips this.
  const app = req.nextUrl.searchParams.get('file') ? null : webApp(product?.slug);
  if (app && fileUrl?.startsWith('storage:')) {
    const open = `/open/${app.slug}?t=${cleanToken(token)}`;
    const ua = req.headers.get('user-agent') || '';
    if (/iPhone|iPad|iPod/.test(ua)) return NextResponse.redirect(new URL(open, req.url), { status: 302, headers: noStore });
    // An iPad says it's a Mac. Only the browser itself can tell them apart.
    if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) {
      const file = `/api/download?t=${cleanToken(token)}&file=1`;
      return new NextResponse(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${app.name}</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;background:${app.colours.back};color:${app.colours.text};font:18px/1.6 system-ui,sans-serif;text-align:center}a{color:${app.colours.accent}}</style></head><body><h1>${app.name}</h1><p id="s">Your download is starting.</p><p><a href="${file}">Download the file</a></p><p>On an iPad? <a href="${open}">Open it in your browser</a>.</p><script>location.replace(navigator.maxTouchPoints>1?${JSON.stringify(open)}:${JSON.stringify(file)})</script></body></html>`, { headers: { ...noStore, 'Content-Type': 'text/html; charset=utf-8' } });
    }
  }

  if ((order.download_count || 0) >= MAX_DOWNLOADS) {
    return NextResponse.json({ error: 'Download limit reached for this order. Message us at kiteestudio.com/contact and we will help.' }, { status: 429 });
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
