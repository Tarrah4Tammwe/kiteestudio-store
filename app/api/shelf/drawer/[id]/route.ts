import { NextRequest, NextResponse } from 'next/server';
import { FILES_BUCKET, sbAdmin } from '@/lib/adminData';
import { drawerState, subscriberFrom } from '@/lib/drawer';

export const dynamic = 'force-dynamic';

// Hands a subscriber one file from the drawer, as a link that lasts a minute.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
  if (!(await subscriberFrom(req))) return NextResponse.redirect(new URL('/shelf/drawer', req.url), { headers });
  const { id } = await params;
  const item = (await drawerState()).items.find(i => i.id === id && i.live);
  if (!item?.file) return NextResponse.json({ error: 'That isn’t in the drawer any more.' }, { status: 404, headers });
  const { data, error } = await sbAdmin.storage.from(FILES_BUCKET).createSignedUrl(item.file, 60, { download: item.file.split('/').pop() });
  if (error || !data?.signedUrl) {
    console.error('Drawer file error for', item.file, error);
    return NextResponse.json({ error: 'We couldn’t get your file just now. Please try again, or message us at kiteestudio.com/contact.' }, { status: 502, headers });
  }
  return NextResponse.redirect(data.signedUrl, { status: 302, headers });
}
