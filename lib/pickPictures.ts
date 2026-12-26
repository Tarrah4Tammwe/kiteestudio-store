import sharp from 'sharp';
import type { Pick, Site } from './shelf';

// What makes a book or link on The Shelf recognisable, found by itself:
//   a book   its real cover, from Open Library (free to show, linked from where it lives),
//            else the picture on the page Tarrah linked to
//   a link   a book bound in the website's own colours, with its logo on the spine
// Answers are kept for a month. Nothing found? The Shelf draws a plain book instead.
// A picture address typed in Admin always wins: a book's cover, or a link's logo.
const MONTH = 60 * 60 * 24 * 30;

/** Outside pages only: https, a real host name, nothing on a private network. */
export function outside(v: string): URL | null {
  try {
    const u = new URL(v);
    const h = u.hostname.toLowerCase();
    if (u.protocol !== 'https:' || u.port || u.username || !/\.[a-z]{2,}$/.test(h)) return null;
    return /(^|\.)(localhost|local|internal|lan|home|test|example)$/.test(h) ? null : u;
  } catch { return null; }
}

/** Open Library drops the odd connection, so anything that fails gets a second go. */
const twice = <T>(ask: () => Promise<T>): Promise<T | undefined> => ask().catch(ask).catch(() => undefined);

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim();

async function bookCover(title: string, by: string): Promise<string | undefined> {
  const q = new URLSearchParams({ title: title.split(':')[0], author: by.split(/,| and /)[0], fields: 'title,author_name,cover_i', limit: '10' });
  const r = await fetch(`https://openlibrary.org/search.json?${q}`, { next: { revalidate: MONTH }, signal: AbortSignal.timeout(5000) });
  if (!r.ok) return;
  const { docs = [] } = await r.json() as { docs?: { title?: string; author_name?: string[]; cover_i?: number }[] };
  const want = plain(title.split(':')[0]), surname = plain(by.split(/,| and /)[0]).split(' ').pop()!;
  const hit = docs.find(d => d.cover_i && d.cover_i > 0 && plain(d.title || '').startsWith(want) && (d.author_name || []).some(a => plain(a).split(' ').includes(surname)));
  return hit && `https://covers.openlibrary.org/b/id/${hit.cover_i}-L.jpg`;
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'))?.slice(2).find(x => x !== undefined);

/** An outside page or picture, following redirects only to other outside places. */
async function get(address: string, accept: string): Promise<{ r: Response; at: URL } | undefined> {
  let at = outside(address);
  for (let hop = 0; at && hop < 4; hop++) {
    const r: Response = await fetch(at, { redirect: 'manual', next: { revalidate: MONTH }, signal: AbortSignal.timeout(5000), headers: { accept, 'user-agent': 'Mozilla/5.0 (compatible; link preview)' } });
    const to = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (!to) return r.ok ? { r, at } : undefined;
    at = outside(new URL(to, at).href);
  }
}

async function sharePicture(page: string): Promise<string | undefined> {
  const got = await get(page, 'text/html');
  if (!got || !/text\/html/.test(got.r.headers.get('content-type') || '')) return;
  const html = (await got.r.text()).slice(0, 1_500_000);
  const tag = (html.match(/<meta\b[^>]*>/gi) || []).find(m => /^(og:image(:secure_url)?|twitter:image)$/i.test(attr(m, 'property') || attr(m, 'name') || ''));
  const src = tag && attr(tag, 'content')?.replace(/&amp;/g, '&');
  return src ? outside(new URL(src, got.at).href)?.href : undefined;
}

export async function pictureFor(p: { title: string; by: string; url: string; picture?: string }): Promise<string | undefined> {
  if (p.picture) return p.picture;
  const cover = await twice(() => bookCover(p.title, p.by));
  return cover || (p.url ? await twice(() => sharePicture(p.url)) : undefined);
}

const hex = (c: number[]) => `#${c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
/** How light a colour looks, 0 to 1 (WCAG relative luminance). */
const light = (c: number[]) => c.map(v => v / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0);

/** The one or two colours a logo is made of, the strongest first, and the ink that reads on them. */
async function coloursOf(logo: Buffer): Promise<Omit<Site, 'logo'>> {
  const px = await sharp(logo).resize(48, 48, { fit: 'inside' }).ensureAlpha().raw().toBuffer();
  // Pixels in 16 wedges of the colour wheel, so a shaded logo still counts as one colour. White, grey and black only count when there's nothing else.
  const wedges = new Map<number, { n: number; sum: number[] }>();
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 200) continue;
    const c = [px[i], px[i + 1], px[i + 2]], hi = Math.max(...c), lo = Math.min(...c), range = hi - lo;
    if (hi < 45 || lo > 225) continue;
    const hue = range < 28 ? -1 : (hi === c[0] ? ((c[1] - c[2]) / range + 6) % 6 : hi === c[1] ? (c[2] - c[0]) / range + 2 : (c[0] - c[1]) / range + 4);
    const w = wedges.get(hue < 0 ? -1 : Math.floor(hue / 6 * 16)) || { n: 0, sum: [0, 0, 0] };
    w.n++; c.forEach((v, k) => { w.sum[k] += v; });
    wedges.set(hue < 0 ? -1 : Math.floor(hue / 6 * 16), w);
  }
  const grey = wedges.get(-1); wedges.delete(-1);
  const found = [...wedges].sort((a, b) => b[1].n - a[1].n), first = found[0] || (grey && [-1, grey] as const);
  if (!first || first[1].n < 20) return { from: '#2B2630', to: '#2B2630', dark: false };   // a black and white logo
  const mean = (w: { n: number; sum: number[] }) => w.sum.map(v => v / w.n);
  const apart = (a: number, b: number) => Math.min(Math.abs(a - b), 16 - Math.abs(a - b));
  const second = found.find(f => apart(f[0], first[0]) >= 2 && f[1].n > first[1].n * .4);
  let two = [mean(first[1]), mean((second || first)[1])];
  const dark = two.every(c => light(c) > .28);
  // Pale ink needs a cover deep enough to read it on.
  if (!dark) two = two.map(c => { let d = c; while (light(d) > .175) d = d.map(v => v * .94); return d; });
  return { from: hex(two[0]), to: hex(two[1]), dark };
}

/** A website's logo and colours, to bind its book in. */
export async function siteLook(p: { url: string; picture?: string }): Promise<Site | undefined> {
  const page = outside(p.url);
  const got = page && await twice(() => get(p.picture || `https://www.google.com/s2/favicons?domain=${page.hostname}&sz=128`, 'image/*'));
  if (!got) return;
  try {
    const small = await sharp(Buffer.from(await got.r.arrayBuffer()), { limitInputPixels: 20_000_000 }).resize(128, 128, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 88 }).toBuffer();
    return { ...await coloursOf(small), logo: `data:image/webp;base64,${small.toString('base64')}` };
  } catch { return; }
}
