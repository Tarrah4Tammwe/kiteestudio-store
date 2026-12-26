import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { FILES_BUCKET, ensureBuckets, safeFileName, sbAdmin } from '@/lib/adminData';
import { DRAWER_FOLDER, countVotes, drawerState, newId, saveDrawer } from '@/lib/drawer';
import type { DrawerItem } from '@/lib/shelf';
import { cleanInterests } from '@/lib/subscribers';
import { clean } from '@/lib/support';

export const dynamic = 'force-dynamic';

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const failed = (e: unknown) => bad(`That didn’t work: ${(e as Error).message}`, 502);

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  try {
    const { items, vote } = await drawerState();
    return NextResponse.json({ items, vote, counts: vote ? await countVotes(vote) : {} });
  } catch (e) { return failed(e); }
}

export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const body = await req.json().catch(() => ({}));
  try {
    // A one-time address to upload the file straight to private storage.
    if (body.action === 'upload') {
      await ensureBuckets();
      const { data, error } = await sbAdmin.storage.from(FILES_BUCKET).createSignedUploadUrl(`${DRAWER_FOLDER}${newId()}/${safeFileName(String(body.filename || 'file'))}`);
      if (error || !data) return bad(error?.message || 'Could not start the upload', 502);
      return NextResponse.json({ uploadUrl: data.signedUrl, path: data.path });
    }

    const state = await drawerState();
    if (body.action === 'item') {
      const file = clean(body.file, 300), url = clean(body.url, 500);
      const item: DrawerItem = {
        id: clean(body.id, 40) || newId(), title: clean(body.title, 120), line: clean(body.line, 300), month: clean(body.month, 40), for: cleanInterests(body.for),
        ...(file ? { file } : url ? { url } : {}), live: body.live === true,
      };
      if (!item.title) return bad('Add a title first.');
      if (file && !file.startsWith(DRAWER_FOLDER)) return bad('Please upload the file again.');
      if (!file && url && !/^https:\/\/[^\s]+\.[^\s]+$/.test(url)) return bad('The link needs to start with https://');
      if (item.live && !file && !url) return bad('Add a file or a link before it goes in the drawer.');
      const at = state.items.findIndex(i => i.id === item.id);
      if (at >= 0) state.items[at] = item; else state.items.unshift(item);
    } else if (body.action === 'vote') {
      const question = clean(body.question, 160);
      const labels: string[] = (Array.isArray(body.options) ? body.options : []).map((o: unknown) => clean(o, 100)).filter(Boolean).slice(0, 5);
      if (!question || labels.length < 2) return bad('Add a question and at least two options.');
      state.vote = { id: newId(), open: true, question, options: labels.map((label, i) => ({ id: `o${i + 1}`, label })) };
    } else if (body.action === 'end-vote') {
      if (state.vote) state.vote.open = false;
    } else return bad('Unknown action');
    await saveDrawer(state);
    return NextResponse.json({ ok: true });
  } catch (e) { return failed(e); }
}

export async function DELETE(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const id = req.nextUrl.searchParams.get('id');
  try {
    const state = await drawerState();
    const item = state.items.find(i => i.id === id);
    if (!item) return bad('Not found', 404);
    await saveDrawer({ ...state, items: state.items.filter(i => i.id !== id) });
    if (item.file) await sbAdmin.storage.from(FILES_BUCKET).remove([item.file]);
    return NextResponse.json({ ok: true });
  } catch (e) { return failed(e); }
}
