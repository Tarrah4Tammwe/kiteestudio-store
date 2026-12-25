import { COMMITTEE, COMMITTEE_NAME } from '@/lib/committee';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ShelfBrowse, { type ShelfRow } from '@/components/ShelfBrowse';
import ShelfWish from '@/components/ShelfWish';
import SignupForm from '@/components/SignupForm';
import { WELCOME_PERCENT } from '@/lib/offers';
import { getFreebie } from '@/lib/freebies';
import { publishedGuides } from '@/lib/guides';
import { OFFICIAL_STARTS, SHELVES, TOOLS } from '@/lib/shelf';
import { livePicks } from '@/lib/shelfStore';
import { share, SITE } from '@/lib/seo';
import './shelf.css';

export const revalidate = 300;

const TITLE = 'Free Tools and Resources for AuDHD Brains and New Businesses';
const DESC = 'The Shelf: free tools, printables, guides, books and links for autistic, ADHD and AuDHD adults, and for anyone starting a business. Free to use, no account needed.';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} — KiTee Studio` },
  description: DESC,
  alternates: { canonical: `${SITE}/shelf` },
  ...share({ title: TITLE, description: DESC, path: '/shelf' }),
};

const GUIDES_EACH = 2;   // the newest guides on each shelf
const OWN_ROW = 3;       // fewer books and links than this sit beside the tools instead of on their own shelf

export default async function ShelfPage() {
  const picks = await livePicks();
  const guides = publishedGuides().slice().sort((a, b) => b.published.localeCompare(a.published));

  const rows: ShelfRow[] = SHELVES.map(s => {
    const mine = picks.filter(p => p.shelf === s.id);
    const together = mine.length < OWN_ROW;
    return {
      id: s.id, name: s.name, line: s.line,
      items: [
        ...TOOLS.filter(t => t.shelf === s.id).map(t => ({ id: t.id, name: t.name, type: 'Free tool', line: t.line, href: t.href, cover: t.cover, face: t.face })),
        ...s.freebies.map(getFreebie).filter(f => !!f).map(f => ({ id: f.id, name: f.title, type: 'Free printable, by email', line: f.short, href: `/free/${f.id}`, cover: f.cover })),
        ...(together ? mine.map(p => ({ id: p.id, name: p.title, by: p.by, type: p.kind === 'book' ? `Book by ${p.by}` : p.by, line: p.note, href: p.url || undefined, external: true })) : []),
        ...guides.filter(g => s.guideGroups.includes(g.group)).slice(0, GUIDES_EACH).map(g => ({ id: `guide-${g.slug}`, name: g.title, type: 'Guide', line: g.description, href: `/guides/${g.slug}` })),
      ],
      picks: together ? [] : mine,
      official: s.id === 'business' ? OFFICIAL_STARTS : undefined,
    };
  });

  const own = rows.flatMap(r => r.items.filter(i => i.href && !i.external));
  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'The Shelf', url: `${SITE}/shelf`, description: DESC,
      isPartOf: { '@type': 'WebSite', name: 'KiTee Studio', url: SITE },
      mainEntity: { '@type': 'ItemList', itemListElement: own.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.name, url: `${SITE}${i.href}` })) },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'KiTee Studio', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'The Shelf', item: `${SITE}/shelf` },
      ],
    },
  ];

  return (
    <div className="sh-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="container sh-head">
        <h1>The Shelf</h1>
        <p>Free tools, guides, books and links for AuDHD brains and people starting something of their own. Take what you need. No account needed.</p>
      </header>
      <ShelfBrowse rows={rows} />
      <section className="container sh-two" id="wish">
        <div>
          <h2>What do you wish existed?</h2>
          <p className="sh-lead">Your answers help decide what KiTee Studio makes next.</p>
          <div className="sh-who"><Image src="/images/tarrah-nhari.jpg" alt="Tarrah, founder of KiTee Studio" width={76} height={76} /><p>These go straight to Tarrah, who runs KiTee Studio. Say it however it comes out.</p></div>
        </div>
        <ShelfWish />
      </section>
      <section className="sh-join" id="join"><div className="container sh-two">
        <div>
          <h2>The {COMMITTEE} drawer</h2>
          <p className="sh-lead">Join the {COMMITTEE_NAME} free, and you get things before anyone else does.</p>
          <ul className="sh-perks">
            {['A room of your own, with a cat and soothing games', 'New free printables and tools first', 'New products a week early', 'A vote on what gets made next', `A code just for the ${COMMITTEE} every month`, `${WELCOME_PERCENT}% off your first order`].map(p => <li key={p}><span aria-hidden="true">✦</span>{p}</li>)}
          </ul>
          <p>Already on the {COMMITTEE}? <Link href="/shelf/drawer" style={{ textDecoration: 'underline' }}>Open your drawer</Link></p>
        </div>
        <SignupForm source="shelf" button="Save me a seat" ask={false} />
      </div></section>
    </div>
  );
}
