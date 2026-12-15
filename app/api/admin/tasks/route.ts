import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { actOnTask, listTasks } from '@/lib/tasks';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  return NextResponse.json({ tasks: await listTasks() });
}

// Tarrah ticks a task off (or answers a review) from Admin.
export async function PATCH(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { id, action, note } = await req.json().catch(() => ({}));
  if (!['done', 'undo', 'approve', 'changes'].includes(action)) return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  try {
    await actOnTask(String(id), action, 'Tarrah', note);
    return NextResponse.json({ tasks: await listTasks() });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
