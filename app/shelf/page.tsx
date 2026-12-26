import { COMMITTEE } from '@/lib/committee';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ShelfBrowse, { type ShelfRow } from '@/components/ShelfBrowse';
import Bookend from '@/components/room/Bookend';
import ShelfWish from '@/components/ShelfWish';
import CommitteeJoin from '@/components/CommitteeJoin';
import { getFreebie } from '@/lib/freebies';
import { publishedGuides } from '@/lib/guides';
import { PEOPLE, personPath } from '@/lib/people';
import { freebieOnShelf, guideOnShelf, shelfFor, toolOnShelf } from '@/lib/personShelf';
import { OFFICIAL_STARTS, SHELVES, TOOLS, pickOnShelf } from '@/lib/shelf';
import { livePicks } from '@/lib/shelfStore';
import { share, SITE } from '@/lib/seo';
import './shelf.css';

export const revalidate = 300;

const TITLE = 'Free Tools and Resources for AuDHD Brains and New Businesses';
const DESC = 'Free tools, printables, guides and books for AuDHD adults, authors, coaches, freelancers, makers, students, wedding planners and more. No account needed.';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} — KiTee Studio` },
  description: DESC,
  alternates: { canonical: `${SITE}/shelf` },
  ...share({ title: TITLE, description: DESC, path: '/shelf' }),
};

export default async function ShelfPage() {
  const picks = await livePicks();
  const guides = publishedGuides().slice().sort((a, b) => b.published.localeCompare(a.published));

  const ends = ['cat', 'rabbit', 'chicken', 'dog', 'pig'] as const;
  const rows: ShelfRow[] = SHELVES.map((s, n) => ({
    id: s.id, name: s.name, line: s.line,
    items: [
      // Tarrah’s picks go near the front: real covers and well-known colours catch the eye first.
      ...TOOLS.filter(t => t.shelf === s.id).slice(0, 2).map(toolOnShelf),
      ...picks.filter(p => p.shelf === s.id).map(pickOnShelf),
      ...TOOLS.filter(t => t.shelf === s.id).slice(2).map(toolOnShelf),
      ...s.freebies.map(getFreebie).filter(f => !!f).map(freebieOnShelf),
      ...guides.filter(g => s.guideGroups.includes(g.group)).map(guideOnShelf),
    ],
    end: <Bookend pet={ends[n % ends.length]} coats={{}} quilt={null} />,
    official: s.id === 'business' ? OFFICIAL_STARTS : undefined,
  }));

  // The same books, put together for one kind of person.
  const people: ShelfRow[] = PEOPLE.map((p, n) => ({
    id: p.id, name: p.name, line: p.says, items: shelfFor(p, picks, guides), page: personPath(p.id),
    end: <Bookend pet={ends[n % ends.length]} coats={{}} quilt={null} />,
  }));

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
      <ShelfBrowse rows={rows} people={people} />
      <section className="container sh-two" id="wish">
        <div>
          <h2>What do you wish existed?</h2>
          <p className="sh-lead">Your answers help decide what KiTee Studio makes next.</p>
          <div className="sh-who"><Image src="/images/tarrah-nhari.jpg" alt="Tarrah, founder of KiTee Studio" width={76} height={76} /><p>These go straight to Tarrah, who runs KiTee Studio. Say it however it comes out.</p></div>
        </div>
        <ShelfWish />
      </section>
      <section className="sh-join" id="join"><div className="container">
        <CommitteeJoin source="shelf" />
        <p style={{ paddingBottom: 48 }}>Already on the {COMMITTEE}? <Link href="/shelf/drawer" style={{ textDecoration: 'underline' }}>Open your drawer</Link></p>
      </div></section>
    </div>
  );
}
