import type { SupabaseClient } from '@supabase/supabase-js';

// Products that open to subscribers a week before everyone else. Admin sets a
// product to "Subscribers first", which saves it as live plus a date here:
//   early:products   { "<slug>": "<ISO date it opens to everyone>" }
// Until that date the shop treats it as not on sale yet (see lib/db.ts) and
// only a confirmed subscriber can buy it. After it, nothing needs switching.
const KEY = 'early:products';
export const EARLY_DAYS = 7;

export async function loadEarly(sb: SupabaseClient): Promise<Record<string, string>> {
  const { data, error } = await sb.from('site_settings').select('value').eq('key', KEY).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.value ? JSON.parse(data.value) : {};
}

/** The date a product opens to everyone, if that is still to come. */
export const stillEarly = (until?: string) => (until && Date.parse(until) > Date.now() ? until : undefined);

/** Starts the subscriber week, or ends it. Saving a product again during its week keeps the same date. */
export async function setEarly(sb: SupabaseClient, slug: string, on: boolean) {
  const all = await loadEarly(sb);
  if (on ? stillEarly(all[slug]) : !all[slug]) return;
  if (on) all[slug] = new Date(Date.now() + EARLY_DAYS * 86400_000).toISOString();
  else delete all[slug];
  const { error } = await sb.from('site_settings').upsert({ key: KEY, value: JSON.stringify(all), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}
