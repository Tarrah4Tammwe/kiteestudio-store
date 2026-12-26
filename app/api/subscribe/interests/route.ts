import { NextRequest, NextResponse } from 'next/server';
import { cleanInterests, cleanName, getSubscriber, idFromSubToken, setFirstName, setInterests } from '@/lib/subscribers';

export const dynamic = 'force-dynamic';

// Thank-you page: their name and "What brings you here?", for people who weren't asked at sign-up.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const id = idFromSubToken(String(body.t || ''));
  if (!id) return NextResponse.json({ error: 'That link has expired.' }, { status: 400 });
  const name = cleanName(body.name), interests = cleanInterests(body.interests);
  if (name) await setFirstName(id, name);
  const s = interests.length ? await setInterests(id, interests) : await getSubscriber(id);
  if (!s) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
