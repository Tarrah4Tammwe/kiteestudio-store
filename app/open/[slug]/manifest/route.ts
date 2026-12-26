import { NextRequest, NextResponse } from 'next/server';
import { cleanToken, webApp } from '@/lib/webApps';

// The Home Screen icon keeps the buyer's own link, because an iPad gives the
// icon its own empty storage, so it has to be able to fetch the app itself.
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const app = webApp((await params).slug);
  if (!app) return new NextResponse('Not found', { status: 404 });
  const t = cleanToken(req.nextUrl.searchParams.get('t'));
  const home = `/open/${app.slug}`;
  return NextResponse.json({
    id: home, scope: home, start_url: t ? `${home}?t=${t}` : home,
    name: app.name, short_name: app.name, display: 'standalone',
    background_color: app.colours.back, theme_color: app.colours.back,
    icons: [{ src: app.icons.small, sizes: '180x180', type: 'image/png', purpose: 'any' }, { src: app.icons.big, sizes: '512x512', type: 'image/png', purpose: 'any' }],
  }, { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'private, no-store' } });
}
