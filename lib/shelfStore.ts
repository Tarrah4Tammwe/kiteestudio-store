import crypto from 'crypto';
import { sbAdmin } from './adminData';
import { pictureFor, siteLook } from './pickPictures';
import type { Pick } from './shelf';

// Server side of The Shelf, in the site_settings key/value table (no migration):
//   shelf:picks     every book and link, live or still a suggestion
//   wish:<id>       one answer to "What do you wish existed?", or to
//                   "Tell us what you were hoping to find" on Help me choose (from: finder)
const PICKS = 'shelf:picks';
export const WISH_PREFIX = 'wish:';

export type Wish = { id: string; choice?: string; text?: string; email?: string; from?: 'finder'; at: string };

const b = (id: string, shelf: Pick['shelf'], title: string, by: string, url = ''): Pick => ({ id, shelf, kind: 'book', title, by, url, note: '', live: false });
const l = (id: string, shelf: Pick['shelf'], title: string, by: string, url: string): Pick => ({ id, shelf, kind: 'link', title, by, url, note: '', live: false });

// Where the list starts. Everything with live: false is only a suggestion for
// Tarrah and never shows in the shop until they add their own words in Admin.
export const FIRST_PICKS: Pick[] = [
  { ...b('blooming-differently', 'life', 'AuDHD: Blooming Differently', 'Leanne Maskell', 'https://www.goodreads.com/book/show/227062366'), note: 'I’m listening to this one right now, on audiobook. I’ve only just started, so come back for my honest verdict.', live: true },
  b('unmasking-autism', 'life', 'Unmasking Autism', 'Devon Price'),
  b('dirty-laundry', 'life', 'Dirty Laundry', 'Richard Pink and Roxanne Emery'),
  b('keep-house', 'life', 'How to Keep House While Drowning', 'KC Davis'),
  b('unmasked', 'life', 'Unmasked', 'Ellie Middleton'),
  l('goblin-tools', 'life', 'Goblin Tools', 'Free website', 'https://goblin.tools'),
  l('how-to-adhd', 'life', 'How to ADHD', 'YouTube channel', 'https://www.youtube.com/@HowtoADHD'),
  l('nd-insights', 'life', 'Neurodivergent Insights', 'Website', 'https://neurodivergentinsights.com'),
  b('company-of-one', 'business', 'Company of One', 'Paul Jarvis'),
  b('100-startup', 'business', 'The $100 Startup', 'Chris Guillebeau'),
  b('show-your-work', 'business', 'Show Your Work!', 'Austin Kleon'),
  b('profit-first', 'business', 'Profit First', 'Mike Michalowicz'),
  l('canva', 'business', 'Canva', 'Design tool', 'https://www.canva.com'),
  l('answer-the-public', 'business', 'AnswerThePublic', 'What people search for', 'https://answerthepublic.com'),
  b('rest-is-resistance', 'mindset', 'Rest Is Resistance', 'Tricia Hersey'),
  b('big-magic', 'mindset', 'Big Magic', 'Elizabeth Gilbert'),
  b('four-thousand-weeks', 'mindset', 'Four Thousand Weeks', 'Oliver Burkeman'),
  l('vulnerability', 'mindset', 'The power of vulnerability', 'TED talk by Brené Brown', 'https://www.ted.com/talks/brene_brown_the_power_of_vulnerability'),
  l('creative-genius', 'mindset', 'Your elusive creative genius', 'TED talk by Elizabeth Gilbert', 'https://www.ted.com/talks/elizabeth_gilbert_your_elusive_creative_genius'),
];

/** Every pick. Throws if the saved list can't be read, so a save never overwrites it with the starting list. */
export async function allPicks(): Promise<Pick[]> {
  const { data, error } = await sbAdmin.from('site_settings').select('value').eq('key', PICKS).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.value ? JSON.parse(data.value) : FIRST_PICKS;
}

/** What the shop shows: live, with a line in Tarrah's own words, and its real cover, or the website's own colours and logo. */
export async function livePicks(): Promise<Pick[]> {
  const all = await allPicks().catch(() => FIRST_PICKS);
  return Promise.all(all.filter(p => p.live && p.note.trim()).map(async p => (p.kind === 'book' ? { ...p, picture: await pictureFor(p) } : { ...p, site: await siteLook(p) })));
}

export async function savePicks(picks: Pick[]) {
  const { error } = await sbAdmin.from('site_settings')
    .upsert({ key: PICKS, value: JSON.stringify(picks), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}

export async function addWish(w: Omit<Wish, 'id' | 'at'>) {
  const wish: Wish = { ...w, id: crypto.randomUUID(), at: new Date().toISOString() };
  const { error } = await sbAdmin.from('site_settings')
    .insert({ key: `${WISH_PREFIX}${wish.id}`, value: JSON.stringify(wish), updated_at: wish.at });
  if (error) throw new Error(error.message);
}

export async function listWishes(): Promise<Wish[]> {
  const out: Wish[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sbAdmin.from('site_settings').select('value')
      .like('key', `${WISH_PREFIX}%`).order('updated_at', { ascending: false }).range(from, from + 999);
    if (error) throw new Error(error.message);
    for (const r of data || []) { try { out.push(JSON.parse((r as { value: string }).value)); } catch { /* skip */ } }
    if (!data || data.length < 1000) return out;
  }
}

export async function removeWish(id: string) {
  const { error } = await sbAdmin.from('site_settings').delete().eq('key', `${WISH_PREFIX}${id}`);
  if (error) throw new Error(error.message);
}
