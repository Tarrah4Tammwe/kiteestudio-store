import crypto from 'crypto';
import { safeFileName, sbAdmin } from './adminData';
import { SEED_TASKS } from './taskSeed';

// Tarrah's task list: everything the store needs from Tarrah, shown in
// Admin › Today › Needs you. Claude (the coordinator, the Head of Marketing
// runs, product threads) adds tasks through /api/agent/tasks; Tarrah ticks
// them off in Admin; the Claude who set the task checks the work and either
// confirms it or sends it back with what's missing.
//
// Stored in the site_settings key/value table like support and custom orders
// (no migration needed):
//   task:<id>      the whole task as JSON
//   tasks_seeded   set once the starting list has been loaded
//
// Flow:
//   todo      → Tarrah needs to do it (or look at it, for kind "review")
//   checking  → Tarrah ticked Done (or answered a review); Claude checks it
//   done      → Claude confirmed it
//   cancelled → no longer needed (hidden)
// "Send back" moves a task from checking to todo with a note on what's missing.

export type TaskStatus = 'todo' | 'checking' | 'done' | 'cancelled';
export type TaskKind = 'do' | 'review';
export type TaskArea = 'marketing' | 'products' | 'shop' | 'custom' | 'settings' | 'other';
export const AREAS: TaskArea[] = ['marketing', 'products', 'shop', 'custom', 'settings', 'other'];

export type Proof = { path: string; name: string; at: string };
export const PROOF_BUCKET = 'task-proof'; // private: screenshots Tarrah attaches as proof
export const PROOF_MAX = 10;
export const PROOF_TYPES = /\.(png|jpe?g|webp|gif|pdf)$/i;

export type TaskEvent = { at: string; by: string; what: string; note?: string };
export type Task = {
  id: string;
  title: string;          // what to do, starts with a verb
  why: string;            // one or two sentences on why it matters
  steps: string[];        // optional, short numbered steps
  link: string;           // where to do it: "#/products" for Admin pages, or a full https URL
  linkLabel: string;      // button text, e.g. "Open Pinterest"
  chat: string;           // optional: the Claude conversation about it
  due: string;            // YYYY-MM-DD (UK date), or '' for no deadline
  dueTime: string;        // optional, e.g. "6pm"
  area: TaskArea;
  kind: TaskKind;         // "do": Tarrah does something. "review": Tarrah checks Claude's work.
  from: string;           // who set it: "Coordinator", "Head of Marketing", "Products"…
  status: TaskStatus;
  answer: '' | 'approved' | 'changes'; // review tasks: Tarrah's answer
  tarrahNote: string;     // Tarrah's note when ticking Done / asking for changes
  sentBack: string;       // Claude's note when sending it back
  createdAt: string; updatedAt: string;
  doneAt: string | null;  // when Tarrah last ticked it
  confirmedAt: string | null;
  proofs?: Proof[];       // screenshots Tarrah attached
  history: TaskEvent[];
};

const KEY = (id: string) => `task:${id}`;
const SEEDED = 'tasks_seeded';

export const clip = (v: unknown, max: number) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);
export const slugId = (v: unknown) => String(v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

// UK calendar date, so "due today" means Tarrah's today.
export function ukToday(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export function daysUntil(due: string, today = ukToday()) {
  if (!due) return null;
  return Math.round((Date.parse(`${due}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400_000);
}

function cleanLink(v: unknown) {
  const s = clip(v, 600);
  if (!s) return '';
  if (s.startsWith('#/')) return s;
  if (s.startsWith('/')) return s; // a page on the shop, e.g. /spoons
  return /^https:\/\/[^\s]+$/i.test(s) ? s : '';
}
function cleanDue(v: unknown) {
  const s = clip(v, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : '';
}
function cleanSteps(v: unknown): string[] {
  const arr = Array.isArray(v) ? v : typeof v === 'string' && v ? v.split(/\n|\s*\|\s*/) : [];
  return arr.map(x => clip(x, 300)).filter(Boolean).slice(0, 8);
}

// Fields Claude may set when adding or updating a task.
export type TaskInput = Partial<Pick<Task, 'title' | 'why' | 'steps' | 'link' | 'linkLabel' | 'chat' | 'due' | 'dueTime' | 'area' | 'kind' | 'from'>> & { id?: string };

function applyInput(t: Task, input: TaskInput) {
  if (input.title !== undefined) t.title = clip(input.title, 160);
  if (input.why !== undefined) t.why = clip(input.why, 600);
  if (input.steps !== undefined) t.steps = cleanSteps(input.steps);
  if (input.link !== undefined) t.link = cleanLink(input.link);
  if (input.linkLabel !== undefined) t.linkLabel = clip(input.linkLabel, 40);
  if (input.chat !== undefined) t.chat = /^https:\/\//.test(String(input.chat)) ? clip(input.chat, 600) : '';
  if (input.due !== undefined) t.due = cleanDue(input.due);
  if (input.dueTime !== undefined) t.dueTime = clip(input.dueTime, 20);
  if (input.area !== undefined) t.area = AREAS.includes(input.area as TaskArea) ? (input.area as TaskArea) : 'other';
  if (input.kind !== undefined) t.kind = input.kind === 'review' ? 'review' : 'do';
  if (input.from !== undefined) t.from = clip(input.from, 40) || 'Claude';
}

async function save(t: Task) {
  t.updatedAt = new Date().toISOString();
  t.history = t.history.slice(-30);
  const { error } = await sbAdmin.from('site_settings').upsert({ key: KEY(t.id), value: JSON.stringify(t), updated_at: t.updatedAt }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
  return t;
}

export async function getTask(id: string): Promise<Task | null> {
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', KEY(slugId(id))).maybeSingle();
  try { return data?.value ? JSON.parse(data.value) : null; } catch { return null; }
}

// Adds a task. With an id that already exists (scheduled runs re-adding the
// same thing), it updates the wording instead of making a duplicate, and a
// task that was already confirmed or cancelled comes back as a new to-do.
export async function addTask(input: TaskInput) {
  if (!clip(input.title, 160)) throw new Error('A task needs a title.');
  const id = slugId(input.id) || `${slugId(input.title).slice(0, 40)}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  const existing = await getTask(id);
  const t: Task = existing || {
    id, title: '', why: '', steps: [], link: '', linkLabel: '', chat: '', due: '', dueTime: '',
    area: 'other', kind: 'do', from: 'Claude', status: 'todo', answer: '', tarrahNote: '', sentBack: '',
    createdAt: now, updatedAt: now, doneAt: null, confirmedAt: null, history: [],
  };
  applyInput(t, input);
  if (!existing) t.history.push({ at: now, by: t.from, what: 'added' });
  else if (t.status === 'done' || t.status === 'cancelled') {
    t.status = 'todo'; t.answer = ''; t.tarrahNote = ''; t.sentBack = ''; t.doneAt = null; t.confirmedAt = null; t.proofs = [];
    t.history.push({ at: now, by: t.from, what: 'added again' });
  } else t.history.push({ at: now, by: t.from, what: 'updated' });
  return save(t);
}

export async function updateTask(id: string, input: TaskInput) {
  const t = await getTask(id);
  if (!t) throw new Error('Task not found');
  applyInput(t, input);
  t.history.push({ at: new Date().toISOString(), by: t.from, what: 'updated' });
  return save(t);
}

type Who = 'Tarrah' | string;
export type TaskAction =
  | 'done' | 'undo' | 'approve' | 'changes'   // Tarrah, in Admin
  | 'confirm' | 'sendback' | 'cancel';        // Claude, through the agent API

export async function actOnTask(id: string, action: TaskAction, by: Who, note = '') {
  const t = await getTask(id);
  if (!t) throw new Error('Task not found');
  const now = new Date().toISOString();
  note = clip(note, 2000);
  switch (action) {
    case 'done':
      t.status = 'checking'; t.answer = ''; t.tarrahNote = note; t.doneAt = now; break;
    case 'approve':
      t.status = 'checking'; t.answer = 'approved'; t.tarrahNote = note; t.doneAt = now; break;
    case 'changes':
      if (!note) throw new Error('Say what needs changing, so Claude can fix it.');
      t.status = 'checking'; t.answer = 'changes'; t.tarrahNote = note; t.doneAt = now; break;
    case 'undo':
      if (t.status !== 'checking') throw new Error('This one has already been checked.');
      t.status = 'todo'; t.answer = ''; t.doneAt = null; break;
    case 'confirm':
      t.status = 'done'; t.sentBack = ''; t.confirmedAt = now; break;
    case 'sendback':
      if (!note) throw new Error('Say what is still missing.');
      t.status = 'todo'; t.answer = ''; t.sentBack = note; t.doneAt = null; break;
    case 'cancel':
      t.status = 'cancelled'; break;
    default:
      throw new Error('Unknown action');
  }
  t.history.push({ at: now, by, what: action, ...(note ? { note } : {}) });
  return save(t);
}

// A one-time address the browser uploads a screenshot to (straight to storage,
// so size isn't limited by Vercel's 4.5 MB request cap).
export async function startProofUpload(id: string, filename: string) {
  const t = await getTask(id);
  if (!t) throw new Error('Task not found');
  if ((t.proofs || []).length >= PROOF_MAX) throw new Error(`That task already has ${PROOF_MAX} screenshots. Remove one first.`);
  const name = safeFileName(filename);
  if (!PROOF_TYPES.test(name)) throw new Error('Use a screenshot or photo (PNG, JPG, WebP or GIF) or a PDF.');
  const { data: buckets } = await sbAdmin.storage.listBuckets();
  if (!(buckets || []).some(b => b.name === PROOF_BUCKET)) {
    await sbAdmin.storage.createBucket(PROOF_BUCKET, { public: false, fileSizeLimit: 15 * 1024 * 1024 });
  }
  const path = `${t.id}/${Date.now()}-${name}`;
  const { data, error } = await sbAdmin.storage.from(PROOF_BUCKET).createSignedUploadUrl(path);
  if (error || !data) throw new Error(error?.message || 'Could not start the upload');
  return { uploadUrl: data.signedUrl, path, name };
}

export async function attachProof(id: string, path: string, name: string) {
  const t = await getTask(id);
  if (!t) throw new Error('Task not found');
  if (!path.startsWith(`${t.id}/`) || path.includes('..') || !PROOF_TYPES.test(path)) throw new Error('That file doesn’t belong to this task.');
  const at = new Date().toISOString();
  t.proofs = [...(t.proofs || []).filter(x => x.path !== path), { path, name: clip(name, 120) || 'screenshot', at }].slice(-PROOF_MAX);
  t.history.push({ at, by: 'Tarrah', what: 'added a screenshot' });
  return save(t);
}

export async function removeProof(id: string, path: string) {
  const t = await getTask(id);
  if (!t) throw new Error('Task not found');
  if (!(t.proofs || []).some(x => x.path === path)) return t;
  t.proofs = (t.proofs || []).filter(x => x.path !== path);
  await sbAdmin.storage.from(PROOF_BUCKET).remove([path]);
  t.history.push({ at: new Date().toISOString(), by: 'Tarrah', what: 'removed a screenshot' });
  return save(t);
}

// A temporary private link to one screenshot.
export async function proofUrl(path: string, seconds = 3600) {
  const { data } = await sbAdmin.storage.from(PROOF_BUCKET).createSignedUrl(path, seconds);
  return data?.signedUrl || null;
}

async function seedOnce() {
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', SEEDED).maybeSingle();
  if (data?.value) return;
  // Mark first so two page loads at once can't seed twice.
  await sbAdmin.from('site_settings').upsert({ key: SEEDED, value: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  for (const s of SEED_TASKS) {
    if (!(await getTask(s.id!))) await addTask(s);
  }
}

// Most urgent first: overdue, then by deadline, then tasks without one.
export function byUrgency(a: Task, b: Task) {
  const da = a.due || '9999', db = b.due || '9999';
  return da === db ? a.createdAt.localeCompare(b.createdAt) : da.localeCompare(db);
}

export async function listTasks(opts: { includeOld?: boolean } = {}): Promise<Task[]> {
  await seedOnce().catch(() => {});
  const { data } = await sbAdmin.from('site_settings').select('value').like('key', 'task:%');
  const all: Task[] = [];
  for (const row of data || []) {
    try { all.push(JSON.parse(row.value)); } catch { /* skip broken rows */ }
  }
  const weekAgo = new Date(Date.now() - 7 * 86400_000).toISOString();
  return all
    .filter(t => opts.includeOld || (t.status !== 'cancelled' && !(t.status === 'done' && (t.confirmedAt || '') < weekAgo)))
    .sort(byUrgency);
}
