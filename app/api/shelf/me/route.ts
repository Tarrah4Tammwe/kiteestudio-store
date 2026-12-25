import { NextRequest, NextResponse } from 'next/server';
import { subscriberFrom } from '@/lib/drawer';

export const dynamic = 'force-dynamic';

// Is this device a subscriber's? Only a yes or no.
export async function GET(req: NextRequest) {
  return NextResponse.json({ subscriber: !!(await subscriberFrom(req)) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
