import { NextRequest, NextResponse } from 'next/server';
import { SUB_COOKIE, subscriberFromToken } from '@/lib/drawer';

export const dynamic = 'force-dynamic';

// The private link in subscriber emails: remembers them on this device, then
// opens the drawer at an address without their token in it.
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('t') || '';
  const ok = await subscriberFromToken(token);
  const res = NextResponse.redirect(new URL(ok ? '/shelf/drawer' : '/shelf/drawer?link=old', req.url), {
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' },
  });
  if (ok) res.cookies.set(SUB_COOKIE, token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 365 * 86400 });
  return res;
}
