import { NextRequest, NextResponse } from 'next/server';
import { normCode, validCode } from '@/lib/referrals';

// Short partner links: kiteestudio.com/r/CODE opens the Custom work page with
// the code, which the page checks and remembers for 60 days.
export function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  return params.then(({ code }) => {
    const c = normCode(code);
    const to = new URL(validCode(c) ? `/custom?ref=${c}` : '/custom', req.nextUrl.origin);
    const res = NextResponse.redirect(to, 307);
    res.headers.set('X-Robots-Tag', 'noindex');
    return res;
  });
}
