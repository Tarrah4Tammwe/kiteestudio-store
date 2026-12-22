import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { actOnTask, attachProof, getTask, listTasks, proofUrl, removeProof, startProofUpload } from '@/lib/tasks';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  // ?id=…&proof=N opens one of the task's screenshots.
  const id = req.nextUrl.searchParams.get('id');
  if (id) {
    const p = (await getTask(id))?.proofs?.[Number(req.nextUrl.searchParams.get('proof'))];
    const url = p ? await proofUrl(p.path, 600) : null;
    return url ? NextResponse.redirect(url) : NextResponse.json({ error: 'Screenshot not found' }, { status: 404 });
  }
  return NextResponse.json({ tasks: await listTasks() });
}

// Tarrah ticks a task off (or answers a review) from Admin.
export async function PATCH(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { id, action, note, filename, path, name } = await req.json().catch(() => ({}));
  if (!['done', 'undo', 'approve', 'changes', 'upload', 'attach', 'detach'].includes(action)) return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  try {
    if (action === 'upload') return NextResponse.json(await startProofUpload(String(id), String(filename || 'screenshot.png')));
    if (action === 'attach') await attachProof(String(id), String(path || ''), String(name || ''));
    else if (action === 'detach') await removeProof(String(id), String(path || ''));
    else await actOnTask(String(id), action, 'Tarrah', note);
    return NextResponse.json({ tasks: await listTasks() });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
