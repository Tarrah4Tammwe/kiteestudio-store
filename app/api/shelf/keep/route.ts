import { NextRequest, NextResponse } from 'next/server';
import { changeKept, subscriberFrom } from '@/lib/drawer';

export const dynamic = 'force-dynamic';

// Members keep things from The Shelf in their own drawer, or put them back.
export async function POST(req: NextRequest) {
  const s = await subscriberFrom(req);
  if (!s) return NextResponse.json({ error: 'Please open your drawer from the link in your email.' }, { status: 401 });
  const { add, remove } = await req.json().catch(() => ({}));
  try {
    return NextResponse.json({ kept: await changeKept(s.id, Array.isArray(add) ? add : [], remove) });
  } catch {
    return NextResponse.json({ error: 'We couldn’t save that just now. Please try again in a minute.' }, { status: 502 });
  }
}
