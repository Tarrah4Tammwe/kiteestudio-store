import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { actOnTask, addTask, getTask, listTasks, proofUrl, updateTask, ukToday, type Task, type TaskInput } from '@/lib/tasks';

export const dynamic = 'force-dynamic';

// Claude's door into Tarrah's task list (Admin › Today › Needs you).
// Cloud threads can't POST to the shop, so every action also works as a GET
// (through the Vercel web fetch tool). Protected by TASKS_AGENT_KEY, which
// only opens this task list and nothing else in the shop.
//
//   ?key=…&do=list                    open tasks + ones waiting for a check
//   ?key=…&do=list&status=checking    only the ones Tarrah ticked
//   ?key=…&do=get&id=…                (screenshots come with 1-hour links)
//   ?key=…&do=add&id=…&title=…&why=…&due=YYYY-MM-DD&link=…&linkLabel=…&area=…&from=…&kind=do|review&step=…&step=…
//   ?key=…&do=update&id=…&(any add field)
//   ?key=…&do=confirm&id=…&by=…            it's done, well done
//   ?key=…&do=sendback&id=…&note=…&by=…    still missing something
//   ?key=…&do=cancel&id=…&by=…             no longer needed
// POST takes the same fields as JSON (steps as an array).

function keyOk(given: string) {
  const want = process.env.TASKS_AGENT_KEY || '';
  if (want.length < 24 || !given) return false;
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(want).digest();
  return crypto.timingSafeEqual(a, b);
}

// A short, readable version for Claude.
function brief(t: Task) {
  return {
    id: t.id, status: t.status, kind: t.kind, title: t.title, due: t.due, dueTime: t.dueTime,
    from: t.from, area: t.area, link: t.link, answer: t.answer || undefined,
    tarrahNote: t.tarrahNote || undefined, sentBack: t.sentBack || undefined,
    screenshots: t.proofs?.length || undefined,
    doneAt: t.doneAt || undefined, confirmedAt: t.confirmedAt || undefined,
  };
}

async function handle(p: Record<string, any>, keyHeader: string) {
  if (!process.env.TASKS_AGENT_KEY) return NextResponse.json({ error: 'TASKS_AGENT_KEY is not set on the shop yet.' }, { status: 503 });
  if (!keyOk(String(p.key || keyHeader || ''))) return NextResponse.json({ error: 'Wrong key' }, { status: 401 });

  const action = String(p.do || 'list');
  const input: TaskInput = {};
  for (const f of ['id', 'title', 'why', 'link', 'linkLabel', 'chat', 'due', 'dueTime', 'area', 'kind', 'from'] as const) {
    if (p[f] !== undefined) (input as any)[f] = p[f];
  }
  if (p.steps !== undefined) input.steps = p.steps;
  else if (p.step !== undefined) input.steps = Array.isArray(p.step) ? p.step : [p.step];

  try {
    if (action === 'list') {
      const status = String(p.status || '');
      const all = await listTasks({ includeOld: status === 'all' });
      const tasks = status && status !== 'all' ? all.filter(t => t.status === status) : all;
      return NextResponse.json({
        today: ukToday(),
        counts: { todo: all.filter(t => t.status === 'todo').length, checking: all.filter(t => t.status === 'checking').length },
        tasks: tasks.map(brief),
      });
    }
    if (action === 'get') {
      const t = await getTask(String(p.id || ''));
      if (!t) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
      // Screenshots come with links that work for an hour.
      const proofs = await Promise.all((t.proofs || []).map(async x => ({ name: x.name, at: x.at, url: await proofUrl(x.path) })));
      return NextResponse.json({ task: { ...t, proofs } });
    }
    if (action === 'add') return NextResponse.json({ task: brief(await addTask(input)) });
    if (action === 'update') return NextResponse.json({ task: brief(await updateTask(String(p.id || ''), input)) });
    if (action === 'confirm' || action === 'sendback' || action === 'cancel') {
      const t = await actOnTask(String(p.id || ''), action, String(p.by || p.from || 'Claude').slice(0, 40), String(p.note || ''));
      return NextResponse.json({ task: brief(t) });
    }
    return NextResponse.json({ error: `Unknown do=${action}` }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

const noStore = (r: NextResponse) => { r.headers.set('Cache-Control', 'no-store'); return r; };

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const p: Record<string, any> = {};
  for (const k of new Set(sp.keys())) {
    const all = sp.getAll(k);
    p[k] = k === 'step' ? all : all[0];
  }
  return noStore(await handle(p, req.headers.get('x-agent-key') || ''));
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  return noStore(await handle(body || {}, req.headers.get('x-agent-key') || ''));
}
