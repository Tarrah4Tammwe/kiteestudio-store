import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { PEOPLE, personPath } from '@/lib/people';
import { outside } from '@/lib/pickPictures';
import { isShelf, type Pick } from '@/lib/shelf';
import { allPicks, listWishes, removeWish, savePicks } from '@/lib/shelfStore';
import { clean } from '@/lib/support';

export const dynamic = 'force-dynamic';

const failed = (e: unknown) => NextResponse.json({ error: `That didn’t work: ${(e as Error).message}` }, { status: 502 });

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  try {
    const [picks, wishes] = await Promise.all([allPicks(), listWishes()]);
    return NextResponse.json({ picks, wishes });
  } catch (e) { return failed(e); }
}

const refresh = () => { revalidatePath('/shelf'); PEOPLE.forEach(p => revalidatePath(personPath(p.id))); };

// Add or change one book or link.
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const body = await req.json().catch(() => ({}));
  const pick: Pick = {
    id: clean(body.id, 60) || crypto.randomUUID(),
    shelf: isShelf(body.shelf) ? body.shelf : 'life',
    kind: body.kind === 'link' ? 'link' : 'book',
    title: clean(body.title, 120), by: clean(body.by, 120), url: clean(body.url, 500), note: clean(body.note, 600),
    live: body.live === true,
    picture: clean(body.picture, 600) || undefined,
    people: PEOPLE.map(p => p.id).filter(id => Array.isArray(body.people) && body.people.includes(id)),
    ad: body.ad === true || undefined,
  };
  if (!pick.title) return NextResponse.json({ error: 'Add a title first.' }, { status: 400 });
  if (pick.url && !/^https:\/\/[^\s]+\.[^\s]+$/.test(pick.url)) return NextResponse.json({ error: 'The link needs to start with https://' }, { status: 400 });
  if (pick.picture && !outside(pick.picture)) return NextResponse.json({ error: 'The picture’s address needs to start with https://' }, { status: 400 });
  if (pick.kind === 'link' && !pick.url) return NextResponse.json({ error: 'Add the web address for this link.' }, { status: 400 });
  if (pick.live && !pick.note) return NextResponse.json({ error: 'Add a line in your own words before it goes on the shelf.' }, { status: 400 });
  try {
    const picks = await allPicks();
    const at = picks.findIndex(p => p.id === pick.id);
    if (at >= 0) picks[at] = pick; else picks.unshift(pick);
    await savePicks(picks);
  } catch (e) { return failed(e); }
  refresh();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const pick = req.nextUrl.searchParams.get('pick'), wish = req.nextUrl.searchParams.get('wish');
  try {
    if (pick) { await savePicks((await allPicks()).filter(p => p.id !== pick)); refresh(); }
    if (wish) await removeWish(wish);
  } catch (e) { return failed(e); }
  return NextResponse.json({ ok: true });
}
