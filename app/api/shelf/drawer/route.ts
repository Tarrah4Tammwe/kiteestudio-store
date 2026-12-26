import { NextRequest, NextResponse } from 'next/server';
import { SUB_COOKIE, castVote, drawerState, subscriberFrom } from '@/lib/drawer';
import { cleanInterests, cleanName, setExtras, setFirstName, setInterests } from '@/lib/subscribers';

export const dynamic = 'force-dynamic';

// What a subscriber can do inside their drawer: vote, say what brings
// them here and what to call them, choose the extra emails, or forget this device.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body.leave === true) {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(SUB_COOKIE);
    return res;
  }
  const s = await subscriberFrom(req);
  if (!s) return NextResponse.json({ error: 'Please open your drawer from the link in your email.' }, { status: 401 });
  try {
    if (typeof body.extras === 'boolean') await setExtras(s.id, body.extras);
    else if (typeof body.name === 'string') await setFirstName(s.id, cleanName(body.name));
    else if (Array.isArray(body.reasons)) await setInterests(s.id, cleanInterests(body.reasons));
    else {
      const { vote } = await drawerState();
      if (!vote?.open || body.vote !== vote.id) return NextResponse.json({ error: 'That vote has closed.' }, { status: 400 });
      if (!vote.options.some(o => o.id === body.choice)) return NextResponse.json({ error: 'Pick one of the options.' }, { status: 400 });
      await castVote(vote.id, s.id, body.choice);
    }
  } catch {
    return NextResponse.json({ error: 'We couldn’t save that just now. Please try again in a minute.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
