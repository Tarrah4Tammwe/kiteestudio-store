import { NextRequest, NextResponse } from 'next/server';
import { normCode, validCode } from '@/lib/referrals';

// kiteestudio.com/r/CODE/kickstart: a partner's link straight to Business
// Kickstart, for people who only have an idea.
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const c = normCode((await params).code);
  const res = NextResponse.redirect(new URL(`/custom/kickstart${validCode(c) ? `?ref=${c}` : ''}`, req.nextUrl.origin), 307);
  res.headers.set('X-Robots-Tag', 'noindex');
  return res;
}
