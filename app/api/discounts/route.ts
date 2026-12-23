import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { findDiscountCode } from '@/lib/discounts';
import { clientIp, consume } from '@/lib/rateLimit';
import { SALE, earlyIsOn, saleIsOn } from '@/lib/sale';
import { isEarlyCode } from '@/lib/salePricing';
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

// Lets the cart preview a code before checkout. Checkout re-checks it.
// 20 checks per IP per 15 minutes, so nobody can sit and guess codes.
export async function POST(req: NextRequest) {
  const limit = await consume('discount-check', clientIp(req), 20, 15 * 60 * 1000);
  if (limit.limited) return NextResponse.json({ error: 'Too many tries. Please wait a few minutes.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } });
  const { code } = await req.json().catch(() => ({ code: '' }));
  if (typeof code === 'string' && isEarlyCode(code)) {
    if (!earlyIsOn()) return NextResponse.json({ error: saleIsOn() ? 'The sale is open to everyone now, so you don’t need a code.' : 'This early access code isn’t open right now.' }, { status: 400 });
    return NextResponse.json({ valid: true, code: code.trim().toUpperCase(), type: 'early', value: SALE.percent });
  }
  const result = await findDiscountCode(sb, typeof code === 'string' ? code : '');
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  const d = result.code;
  return NextResponse.json({ valid: true, code: d.code, type: d.type === 'percent' ? 'percent' : 'fixed', value: Number(d.value) });
}
