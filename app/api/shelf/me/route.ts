import { NextRequest, NextResponse } from 'next/server';
import { loadKept, subscriberFrom } from '@/lib/drawer';

export const dynamic = 'force-dynamic';

// Is this device a subscriber's? A yes or no, and with ?kept=1 what they've kept from The Shelf.
export async function GET(req: NextRequest) {
  const s = await subscriberFrom(req), kept = s && req.nextUrl.searchParams.has('kept') ? await loadKept(s.id).catch(() => null) : null;
  return NextResponse.json({ subscriber: !!s, ...(kept && { kept }) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
