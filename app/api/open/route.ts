import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyDownloadToken } from '@/lib/downloadToken';
import { isLimited, hit } from '@/lib/rateLimit';
import { cleanToken, webApp } from '@/lib/webApps';

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const BUCKET = 'product-files';
const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
// Each device fetches the app once, and again only when it's updated or the
// browser has cleared it, so this is roomy for a real buyer and runs out
// quickly for a link that has been posted somewhere.
const MAX_OPENS = 30;
const YEAR = 365 * 86400_000;
const no = (error: string, status: number) => NextResponse.json({ error }, { status, headers });

// Gives an app page the file its buyer paid for: a 60-second link to the ZIP
// in private storage, plus a version so a device knows when there's a newer one.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const app = webApp(q.get('slug'));
  const verified = verifyDownloadToken(cleanToken(q.get('t')));
  if (!app || !verified) return no('This link has expired, or part of it is missing.', 403);

  const { data: order } = await sb.from('orders').select('id, product_id, status').eq('id', verified.orderId).single();
  if (!order || order.status !== 'complete' || !order.product_id) return no('We couldn’t find an order for this link.', 404);
  const { data: product } = await sb.from('products').select('slug, file_url').eq('id', order.product_id).single();
  if (product?.slug !== app.slug) return no('This link is for something else you bought.', 403);
  if (!product.file_url?.startsWith('storage:')) return no('Your app isn’t ready to open here yet.', 404);

  const path = product.file_url.slice('storage:'.length);
  const cut = path.lastIndexOf('/');
  const { data: files } = await sb.storage.from(BUCKET).list(path.slice(0, Math.max(cut, 0)), { search: path.slice(cut + 1) });
  const version = files?.find(f => f.name === path.slice(cut + 1))?.updated_at || path;
  if (q.get('check')) return NextResponse.json({ version }, { headers });

  if ((await isLimited('webopen', order.id, MAX_OPENS)).limited) return no('This link has been used on a lot of devices, so it’s stopped working.', 429);
  const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(path, 60);
  if (error || !data?.signedUrl) {
    console.error('Web app link failed for', path, error);
    return no('We couldn’t fetch your app just now.', 502);
  }
  await hit('webopen', order.id, YEAR);
  return NextResponse.json({ url: data.signedUrl, version }, { headers });
}
