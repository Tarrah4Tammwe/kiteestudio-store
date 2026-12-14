import { NextRequest, NextResponse } from 'next/server';
import { cleanInterests, idFromSubToken, setInterests } from '@/lib/subscribers';

export const dynamic = 'force-dynamic';

// Thank-you page: "What brings you here?" for people who skipped it at sign-up.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const id = idFromSubToken(String(body.t || ''));
  if (!id) return NextResponse.json({ error: 'That link has expired.' }, { status: 400 });
  const s = await setInterests(id, cleanInterests(body.interests));
  if (!s) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
