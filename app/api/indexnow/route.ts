import { NextResponse } from 'next/server';
import sitemap from '@/app/sitemap';
import { sbAdmin } from '@/lib/adminData';

// Tells Bing (and the other IndexNow search engines) about new pages, once a
// day (vercel.json). Only addresses not sent before go out, so calling this
// again does nothing. The key is public by design: public/79e8c2893b011b07092f490ee7ebf89c.txt proves we own the site.
export const dynamic = 'force-dynamic';

const KEY = '79e8c2893b011b07092f490ee7ebf89c';
const SENT = 'indexnow:sent';

export async function GET() {
  const { data, error } = await sbAdmin.from('site_settings').select('value').eq('key', SENT).maybeSingle();
  if (error) return NextResponse.json({ error: 'could not read sent list' }, { status: 500 });
  const sent = new Set<string>(data?.value ? JSON.parse(data.value) : []);
  const fresh = (await sitemap()).map(e => e.url).filter(u => !sent.has(u)).slice(0, 10000);
  if (!fresh.length) return NextResponse.json({ sent: 0 });

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'kiteestudio.com', key: KEY, keyLocation: `https://kiteestudio.com/${KEY}.txt`, urlList: fresh }),
  });
  if (!res.ok) return NextResponse.json({ error: 'IndexNow refused', status: res.status }, { status: 502 });

  await sbAdmin.from('site_settings').upsert({ key: SENT, value: JSON.stringify([...sent, ...fresh]), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  return NextResponse.json({ sent: fresh.length });
}
