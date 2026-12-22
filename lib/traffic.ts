import { sbAdmin } from './adminData';

// First-party, cookieless visit counts so Admin can show organic growth.
// One count per visit (the first page someone lands on in a browser session),
// grouped by where they came from. No IPs, cookies or personal data are kept:
// only daily totals, in site_settings under "traffic:YYYY-MM-DD".
// Not perfectly atomic under heavy concurrency, which is fine for a trend line.
export type Source = 'google' | 'bing' | 'search' | 'ai' | 'pinterest' | 'social' | 'email' | 'direct' | 'other';
export const SOURCE_LABELS: Record<Source, string> = {
  google: 'Google', bing: 'Bing', search: 'Other search', ai: 'AI assistants', pinterest: 'Pinterest',
  social: 'Social', email: 'Email', direct: 'Direct', other: 'Other sites',
};
// Visitors we earn rather than pay for or bring ourselves.
export const ORGANIC: Source[] = ['google', 'bing', 'search', 'ai', 'pinterest'];
export type Day = { visits: number; src: Partial<Record<Source, number>>; pages: Record<string, number> };

export function classify(referrer: string, utmSource: string, host = 'kiteestudio.com'): Source {
  const u = utmSource.toLowerCase();
  if (u) {
    if (u.includes('pinterest')) return 'pinterest';
    if (/(newsletter|email|resend|substack)/.test(u)) return 'email';
    if (/(chatgpt|openai|perplexity|claude|gemini|copilot)/.test(u)) return 'ai';
    if (/(tiktok|instagram|facebook|linkedin|threads|twitter|x\.com|youtube)/.test(u)) return 'social';
  }
  let h = '';
  try { h = new URL(referrer).hostname.replace(/^www\./, ''); } catch { return 'direct'; }
  if (!h || h === host || h.endsWith(`.${host}`)) return 'direct';
  if (/(^|\.)google\./.test(h)) return 'google';
  if (/(^|\.)bing\.com$/.test(h)) return 'bing';
  if (/(duckduckgo|yahoo|ecosia|brave|yandex|baidu|startpage|qwant)\./.test(h)) return 'search';
  if (/(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google|copilot\.microsoft|you\.com|phind\.com)/.test(h)) return 'ai';
  if (/(^|\.)pinterest\.|(^|\.)pin\.it$/.test(h)) return 'pinterest';
  if (/(tiktok|instagram|facebook|fb\.|linkedin|lnkd\.in|t\.co|twitter|x\.com|threads|youtube|reddit)/.test(h)) return 'social';
  if (/(mail\.|outlook|substack)/.test(h)) return 'email';
  return 'other';
}

const KEY = (d: string) => `traffic:${d}`;
const dayOf = (t: Date) => t.toISOString().slice(0, 10);

export async function recordVisit(source: Source, path: string) {
  const key = KEY(dayOf(new Date()));
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', key).maybeSingle();
  let d: Day = { visits: 0, src: {}, pages: {} };
  try { if (data?.value) d = JSON.parse(data.value); } catch { /* start fresh */ }
  d.visits += 1;
  d.src[source] = (d.src[source] || 0) + 1;
  // Landing pages are only kept for organic visits, capped so a day stays small.
  if (ORGANIC.includes(source)) {
    const p = path.slice(0, 120);
    if (d.pages[p] || Object.keys(d.pages).length < 300) d.pages[p] = (d.pages[p] || 0) + 1;
  }
  await sbAdmin.from('site_settings').upsert({ key, value: JSON.stringify(d), updated_at: new Date().toISOString() }, { onConflict: 'key' });
}

export async function lastDays(n: number, now = new Date()): Promise<{ date: string; day: Day }[]> {
  const dates = Array.from({ length: n }, (_, i) => dayOf(new Date(now.getTime() - i * 864e5)));
  const { data } = await sbAdmin.from('site_settings').select('key, value').in('key', dates.map(KEY));
  const byKey = new Map((data || []).map((r: any) => [r.key, r.value]));
  return dates.map(date => {
    let day: Day = { visits: 0, src: {}, pages: {} };
    try { const v = byKey.get(KEY(date)); if (v) day = JSON.parse(v); } catch { /* empty */ }
    return { date, day };
  });
}

const organicOf = (d: Day) => ORGANIC.reduce((n, s) => n + (d.src[s] || 0), 0);

// The numbers behind "Organic growth" in Admin.
export async function organicSummary(now = new Date()) {
  const days = await lastDays(14, now);
  const week = days.slice(0, 7), prev = days.slice(7);
  const sum = (xs: typeof days, f: (d: Day) => number) => xs.reduce((n, x) => n + f(x.day), 0);
  const bySource = ORGANIC.map(s => ({ source: s, label: SOURCE_LABELS[s], visits: sum(week, d => d.src[s] || 0) })).filter(x => x.visits > 0).sort((a, b) => b.visits - a.visits);
  const pages: Record<string, number> = {};
  week.forEach(x => Object.entries(x.day.pages || {}).forEach(([p, n]) => { pages[p] = (pages[p] || 0) + n; }));
  return {
    organic: sum(week, organicOf), organicPrev: sum(prev, organicOf),
    visits: sum(week, d => d.visits), visitsPrev: sum(prev, d => d.visits),
    bySource,
    topPages: Object.entries(pages).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([path, visits]) => ({ path, visits })),
    daily: days.slice().reverse().map(x => ({ date: x.date, organic: organicOf(x.day) })),
    tracking: days.some(x => x.day.visits > 0),
  };
}
