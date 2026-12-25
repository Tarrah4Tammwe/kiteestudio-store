import { NextRequest, NextResponse } from 'next/server';
import { addToRug, loadRug, subscriberFrom } from '@/lib/drawer';
import { RUG, isPatch } from '@/lib/room';

export const dynamic = 'force-dynamic';

// Adds a member's square of the day to the rug everyone is making.
export async function POST(req: NextRequest) {
  const s = await subscriberFrom(req);
  if (!s) return NextResponse.json({ error: 'Please open your drawer from the link in your email.' }, { status: 401 });
  const { cell, patch } = (await req.json().catch(() => null)) ?? {};
  if (!Number.isInteger(cell) || cell < 0 || cell >= RUG * RUG || !isPatch(patch)) return NextResponse.json({ error: 'That isn’t a square we can add.' }, { status: 400 });
  try {
    const ok = await addToRug(s.id, cell, patch);
    return NextResponse.json({ rug: await loadRug(s.id) }, { status: ok ? 200 : 409 });
  } catch {
    return NextResponse.json({ error: 'We couldn’t add that just now.' }, { status: 502 });
  }
}
