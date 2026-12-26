import type { Pick } from './shelf';

// The real picture for a book or link on The Shelf, found by itself:
//   a book   its cover from Open Library (free to show, linked from where it lives),
//            else the picture on the page Tarrah linked to
//   a link   the picture the site itself hands out for sharing (og:image)
// Answers are kept for a month. No picture found? The Shelf draws a book instead, as before.
// A picture address typed in Admin always wins.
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

async function sharePicture(page: string): Promise<string | undefined> {
  let at = outside(page);
  for (let hop = 0; at && hop < 4; hop++) {
    const r: Response = await fetch(at, { redirect: 'manual', next: { revalidate: MONTH }, signal: AbortSignal.timeout(5000), headers: { accept: 'text/html', 'user-agent': 'Mozilla/5.0 (compatible; link preview)' } });
    const to = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (to) { at = outside(new URL(to, at).href); continue; }
    if (!r.ok || !/text\/html/.test(r.headers.get('content-type') || '')) return;
    const html = (await r.text()).slice(0, 1_500_000);
    const tag = (html.match(/<meta\b[^>]*>/gi) || []).find(m => /^(og:image(:secure_url)?|twitter:image)$/i.test(attr(m, 'property') || attr(m, 'name') || ''));
    const src = tag && attr(tag, 'content')?.replace(/&amp;/g, '&');
    return src ? outside(new URL(src, at).href)?.href : undefined;
  }
}

export async function pictureFor(p: { kind: Pick['kind']; title: string; by: string; url: string; picture?: string }): Promise<string | undefined> {
  if (p.picture) return p.picture;
  const cover = p.kind === 'book' ? await bookCover(p.title, p.by).catch(() => undefined) : undefined;
  return cover || (p.url ? await sharePicture(p.url).catch(() => undefined) : undefined);
}
