import { NextRequest, NextResponse } from 'next/server';
import { loadKept, loadRoom, subscriberFrom } from '@/lib/drawer';

export const dynamic = 'force-dynamic';

// Is this device a subscriber's? A yes or no, and with ?kept=1 what they've kept from The Shelf and the pet in their room.
export async function GET(req: NextRequest) {
  const s = await subscriberFrom(req);
  const [kept, room] = s && req.nextUrl.searchParams.has('kept') ? await Promise.all([loadKept(s.id).catch(() => null), loadRoom(s.id).catch(() => null)]) : [];
  return NextResponse.json({ subscriber: !!s, ...(kept && { kept }), ...(room && { pet: { pet: room.pet, coats: room.coats, quilt: room.quilt } }) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
