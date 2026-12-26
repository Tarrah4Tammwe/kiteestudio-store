import { COMMITTEE } from '@/lib/committee';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ShelfBrowse, { type ShelfRow } from '@/components/ShelfBrowse';
import Bookend from '@/components/room/Bookend';
import MadeFor from '@/components/MadeFor';
import ShelfWish from '@/components/ShelfWish';
import CommitteeJoin from '@/components/CommitteeJoin';
import { getFreebie } from '@/lib/freebies';
import { publishedGuides } from '@/lib/guides';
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
      ...TOOLS.filter(t => t.shelf === s.id).map(t => ({ id: t.id, name: t.name, kind: 'Tool', type: 'Free tool', line: t.line, href: t.href, cover: t.cover, face: t.face })),
      ...s.freebies.map(getFreebie).filter(f => !!f).map(f => ({ id: f.id, name: f.title, kind: 'Print', type: 'Free printable, by email', line: f.short, href: `/free/${f.id}`, cover: f.cover })),
      ...picks.filter(p => p.shelf === s.id).map(pickOnShelf),
      ...guides.filter(g => s.guideGroups.includes(g.group)).map(g => ({ id: `guide-${g.slug}`, name: g.title, kind: 'Guide', type: 'Guide', line: g.description, href: `/guides/${g.slug}` })),
    ],
    end: <Bookend pet={ends[n % ends.length]} coats={{}} quilt={null} />,
    official: s.id === 'business' ? OFFICIAL_STARTS : undefined,
  }));

  const own = rows.flatMap(r => r.items.filter(i => i.href && !('external' in i && i.external)));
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
      <MadeFor title="Which one’s you today?" line="Every door has something free behind it that was made for exactly that." />
      <h2 className="container sh-all">Or browse the whole bookcase</h2>
      <ShelfBrowse rows={rows} />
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
