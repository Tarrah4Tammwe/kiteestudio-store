import { NextRequest, NextResponse } from 'next/server';
import { saveRoom, subscriberFrom } from '@/lib/drawer';
import { cleanRoom } from '@/lib/room';

export const dynamic = 'force-dynamic';

// Keeps a member's room: their pets, their shelf, their blanket and their sounds.
export async function POST(req: NextRequest) {
  const s = await subscriberFrom(req);
  if (!s) return NextResponse.json({ error: 'Please open your drawer from the link in your email.' }, { status: 401 });
  try {
    await saveRoom(s.id, cleanRoom(await req.json().catch(() => null)));
  } catch {
    return NextResponse.json({ error: 'We couldn’t save that just now.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
