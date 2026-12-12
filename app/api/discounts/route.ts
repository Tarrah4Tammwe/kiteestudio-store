import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { findDiscountCode } from '@/lib/discounts';
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

// Lets the cart preview a code before checkout. Checkout re-checks it.
export async function POST(req: NextRequest) {
  const { code } = await req.json().catch(() => ({ code: '' }));
  const result = await findDiscountCode(sb, typeof code === 'string' ? code : '');
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  const d = result.code;
  return NextResponse.json({ valid: true, code: d.code, type: d.type === 'percent' ? 'percent' : 'fixed', value: Number(d.value) });
}
