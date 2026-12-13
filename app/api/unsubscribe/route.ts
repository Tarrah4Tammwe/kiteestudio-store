import { NextRequest, NextResponse } from 'next/server';
import { idFromSubToken, unsubscribe } from '@/lib/subscribers';

export const dynamic = 'force-dynamic';

// One-click unsubscribe (RFC 8058): mail apps POST here from their own
// "Unsubscribe" button. The /unsubscribe page posts here too.
export async function POST(req: NextRequest) {
  let token = req.nextUrl.searchParams.get('t') || '';
  if (!token) {
    const body = await req.json().catch(() => ({}));
    token = String(body.t || '');
  }
  const id = idFromSubToken(token);
  if (!id) return NextResponse.json({ error: 'This unsubscribe link isn’t valid.' }, { status: 400 });
  await unsubscribe(id);
  return NextResponse.json({ ok: true });
}
