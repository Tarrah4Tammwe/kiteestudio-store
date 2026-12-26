import { NextRequest, NextResponse } from 'next/server';
import { webApp } from '@/lib/webApps';

// One page out of several, such as a kit's website or its media kit. It lives
// on the device and public/open-sw.js opens it, so this is only reached when
// the browser has cleared it: back to the front door, which fetches it again.
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return NextResponse.redirect(new URL(webApp(slug) ? `/open/${slug}` : '/shop', req.url), 302);
}
