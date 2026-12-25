import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { sbAdmin } from './adminData';
import { getSubscriber, idFromSubToken, type Subscriber } from './subscribers';
import type { DrawerItem, Vote } from './shelf';
import { cleanRoom, type Room } from './room';

// The subscriber drawer on The Shelf, in the site_settings table:
//   drawer:state              the freebies in the drawer, and the current vote
//   vote:<vote id>:<sub id>   what one subscriber picked
//   room:<sub id>             their members' room (cat, shelf, blanket)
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
export async function saveRoom(subId: string, room: Room) {
  const { error } = await sbAdmin.from('site_settings')
    .upsert({ key: `room:${subId}`, value: JSON.stringify(room), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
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
