import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { sbAdmin } from './adminData';
import { getSubscriber, idFromSubToken, type Subscriber } from './subscribers';
import type { DrawerItem, Vote } from './shelf';
import { RUG, cleanRoom, isPatch, type Patch, type Room, type Rug } from './room';

// The subscriber drawer on The Shelf, in the site_settings table:
//   drawer:state              the freebies in the drawer, and the current vote
//   vote:<vote id>:<sub id>   what one subscriber picked
//   room:<sub id>             their members' room (pets, shelf, blanket, sounds)
//   kept:<sub id>             what they've kept from The Shelf, newest first
//   rug:now                   the number of the rug everyone is making
//   rug:<number>:<cell>       one square of it, with no note of whose it is
//   rugday:<sub id>           the last day a member added one, and which are theirs
// People open it with the private link in their emails, which leaves a cookie
// on that device so the shop knows they're a subscriber.
const STATE = 'drawer:state';
const VOTE = 'vote:';
export const SUB_COOKIE = 'kt_sub';
export const DRAWER_FOLDER = 'subscriber-drawer/';

export type DrawerState = { items: DrawerItem[]; vote: Vote | null };

// The first vote, for February. Admin › The Shelf can end it or start another.
const FIRST: DrawerState = {
  items: [],
  vote: {
    id: 'feb-2027', open: true, question: 'What should KiTee Studio make in February?',
    options: [
      { id: 'pt-website', label: 'A bold new personal trainer website' },
      { id: 'job-hunt', label: 'A job hunt tracker' },
      { id: 'wellness-website', label: 'A website for yoga and wellness teachers' },
      { id: 'sound-tool', label: 'A sound tool for focus and calm' },
    ],
  },
};

/** Throws if it can't be read, so a save never overwrites the real drawer with the starting one. */
export async function drawerState(): Promise<DrawerState> {
  const { data, error } = await sbAdmin.from('site_settings').select('value').eq('key', STATE).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.value ? JSON.parse(data.value) : FIRST;
}

export async function saveDrawer(state: DrawerState) {
  const { error } = await sbAdmin.from('site_settings')
    .upsert({ key: STATE, value: JSON.stringify(state), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}

export const newId = () => crypto.randomBytes(6).toString('hex');

/** The confirmed subscriber a private token belongs to. Unsubscribing closes the drawer. */
export async function subscriberFromToken(token?: string): Promise<Subscriber | null> {
  const id = idFromSubToken(token || '');
  const s = id ? await getSubscriber(id) : null;
  return s?.status === 'confirmed' ? s : null;
}
export const subscriberFrom = (req: NextRequest) => subscriberFromToken(req.cookies.get(SUB_COOKIE)?.value);

/** Throws if it can't be read, so an empty room is never saved over a full one. */
export async function loadRoom(subId: string): Promise<Room> {
  const { data, error } = await sbAdmin.from('site_settings').select('value').eq('key', `room:${subId}`).maybeSingle();
  if (error) throw new Error(error.message);
  return cleanRoom(data?.value ? JSON.parse(data.value) : null);
}
/** The name each member gave the pet in their room, for the monthly email. */
export async function petNames(): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sbAdmin.from('site_settings').select('key,value').like('key', 'room:%').order('key').range(from, from + 999);
    if (error) throw new Error(error.message);
    for (const r of (data || []) as { key: string; value: string }[]) {
      const room = cleanRoom(JSON.parse(r.value)), name = room.names[room.pet];
      if (name) out.set(r.key.slice(5), name);
    }
    if (!data || data.length < 1000) return out;
  }
}
export async function saveRoom(subId: string, room: Room) {
  const { error } = await sbAdmin.from('site_settings')
    .upsert({ key: `room:${subId}`, value: JSON.stringify(room), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}

const CELLS = RUG * RUG;
const rugDay = () => new Date().toISOString().slice(0, 10);
type Square = { p: Patch; d: string };
type MyRug = { day: string; number: number; cells: number[] };

async function setting<T>(key: string): Promise<T | null> {
  const { data, error } = await sbAdmin.from('site_settings').select('value').eq('key', key).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.value ? JSON.parse(data.value) : null;
}
async function keepSetting(key: string, value: unknown) {
  const { error } = await sbAdmin.from('site_settings').upsert({ key, value: JSON.stringify(value), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}

const KEPT = 400;
/** What a member has kept from The Shelf, newest first. */
export const loadKept = async (subId: string) => (await setting<string[]>(`kept:${subId}`)) ?? [];
export async function changeKept(subId: string, add: unknown[], remove?: unknown): Promise<string[]> {
  const ok = add.filter((id): id is string => typeof id === 'string' && /^[a-z0-9-]{1,120}$/i.test(id));
  const next = [...new Set([...ok, ...(await loadKept(subId))])].filter(id => id !== remove).slice(0, KEPT);
  await keepSetting(`kept:${subId}`, next);
  return next;
}

/** The rug the whole list is making, as one member sees it. */
export async function loadRug(subId: string): Promise<Rug> {
  const today = rugDay(), mine = await setting<MyRug>(`rugday:${subId}`);
  let number = (await setting<number>('rug:now')) ?? 1;
  for (;;) {
    const { data, error } = await sbAdmin.from('site_settings').select('key,value').like('key', `rug:${number}:%`);
    if (error) throw new Error(error.message);
    const squares: Rug['squares'] = Array(CELLS).fill(null);
    let last = '';
    for (const r of (data || []) as { key: string; value: string }[]) {
      const cell = Number(r.key.split(':')[2]), s = JSON.parse(r.value) as Square;
      if (cell in squares && isPatch(s.p)) { squares[cell] = s.p; if (s.d > last) last = s.d; }
    }
    const full = squares.every(Boolean);
    // A finished rug stays out for the rest of its day, then a new one begins.
    if (full && last < today) { await keepSetting('rug:now', ++number); continue; }
    return { number, squares, mine: mine?.number === number ? mine.cells : [], canAdd: !full && mine?.day !== today };
  }
}

/** Add today's square. False if they've had today's, or somebody already filled that gap. */
export async function addToRug(subId: string, cell: number, p: Patch): Promise<boolean> {
  const rug = await loadRug(subId), today = rugDay();
  if (!rug.canAdd || rug.squares[cell]) return false;
  // Inserted, never replaced: keys are unique, so two people can't take the same gap.
  const { error } = await sbAdmin.from('site_settings').insert({ key: `rug:${rug.number}:${cell}`, value: JSON.stringify({ p, d: today } satisfies Square), updated_at: new Date().toISOString() });
  if (error?.code === '23505') return false;
  if (error) throw new Error(error.message);
  await keepSetting(`rugday:${subId}`, { day: today, number: rug.number, cells: [...rug.mine, cell] } satisfies MyRug);
  return true;
}

export async function castVote(voteId: string, subId: string, choice: string) {
  const { error } = await sbAdmin.from('site_settings')
    .upsert({ key: `${VOTE}${voteId}:${subId}`, value: choice, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}

export async function myVote(voteId: string, subId: string): Promise<string | null> {
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', `${VOTE}${voteId}:${subId}`).maybeSingle();
  return data?.value || null;
}

export async function countVotes(vote: Vote): Promise<Record<string, number>> {
  const counts: Record<string, number> = Object.fromEntries(vote.options.map(o => [o.id, 0]));
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sbAdmin.from('site_settings').select('value').like('key', `${VOTE}${vote.id}:%`).order('key').range(from, from + 999);
    if (error) throw new Error(error.message);
    for (const r of (data || []) as { value: string }[]) if (r.value in counts) counts[r.value]++;
    if (!data || data.length < 1000) return counts;
  }
}
