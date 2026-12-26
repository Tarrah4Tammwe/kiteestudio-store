import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BookShelf from '@/components/BookShelf';
import MadeFor from '@/components/MadeFor';
import PeopleTool from '@/components/PeopleTool';
import ProductCard from '@/components/ProductCard';
import type { OnShelf } from '@/components/ShelfArt';
import { sectionLabel } from '@/lib/catalog';
import { COMMITTEE_NAME } from '@/lib/committee';
import { getLiveProducts } from '@/lib/db';
import { getFreebie } from '@/lib/freebies';
import { publishedGuides } from '@/lib/guides';
import { PEOPLE, personPath } from '@/lib/people';
import { PEOPLE_TOOLS } from '@/lib/peopleTools';
import { share, SITE } from '@/lib/seo';
import { TOOLS, pickOnShelf } from '@/lib/shelf';
import { livePicks } from '@/lib/shelfStore';
import { recommend } from '@/lib/suggest';
import '../../shelf.css';

export const revalidate = 300;
export const generateStaticParams = () => PEOPLE.map(p => ({ who: p.id }));

type Props = { params: Promise<{ who: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { who } = await params;
  const person = PEOPLE.find(x => x.id === who);
  if (!person) return {};
  return {
    title: { absolute: `${person.seoTitle} — KiTee Studio` },
    description: person.seoDescription,
    alternates: { canonical: `${SITE}${personPath(who)}` },
    ...share({ title: person.seoTitle, description: person.seoDescription, path: personPath(who) }),
  };
}

// One page for one kind of person: their tool first, then the free things that suit
// them, then what the shop sells for them.
export default async function MadeForPage({ params }: Props) {
  const { who } = await params;
  const p = PEOPLE.find(x => x.id === who);
  if (!p) notFound();
  const [all, picks] = await Promise.all([getLiveProducts(), livePicks()]);
  const guides = publishedGuides();

  const free: OnShelf[] = [
    ...picks.filter(k => k.people?.includes(p.id)).map(pickOnShelf),
    ...p.free.map((id): OnShelf | null => {
      const t = TOOLS.find(x => x.id === id), f = getFreebie(id);
      if (t) return { id: t.id, name: t.name, kind: 'Tool', type: 'Free tool', line: t.line, href: t.href, cover: t.cover, face: t.face };
      return f ? { id: f.id, name: f.title, kind: 'Print', type: 'Free printable, by email', line: f.short, href: `/free/${f.id}`, cover: f.cover } : null;
    }).filter(x => !!x),
    ...p.guides.map(slug => guides.find(g => g.slug === slug)).filter(g => !!g).map((g): OnShelf => ({ id: `guide-${g.slug}`, name: g.title, kind: 'Guide', type: 'Guide', line: g.description, href: `/guides/${g.slug}` })),
  ];
  const live = all.filter(x => x.status === 'live');
  const shop = recommend({ needs: p.needs }, live, 4).map(k => ({ why: k.why, product: live.find(x => x.slug === k.slug)! }));

  const tabs = PEOPLE_TOOLS[p.id], url = `${SITE}${personPath(p.id)}`;
  const jsonLd = [
    ...(tabs ? [{
      '@context': 'https://schema.org', '@type': 'WebApplication', name: p.tool, url, description: p.seoDescription,
      applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (web browser)', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'GBP' },
      creator: { '@type': 'Organization', name: 'KiTee Studio', url: SITE },
    }] : []),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'The Shelf', item: `${SITE}/shelf` },
        { '@type': 'ListItem', position: 2, name: p.name, item: url },
      ],
    },
  ];

  return (
    <div className="sh-page ff">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="container ff-head">
        <div>
          <nav className="ff-bc" aria-label="Breadcrumb"><Link href="/shelf">The Shelf</Link> › {p.name}</nav>
          <h1>{p.h1}</h1>
          <p className="sh-lead">{p.lead}</p>
        </div>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/shelf/for/${p.id}.webp`} alt="" width={1200} height={800} fetchPriority="high" />
          <figcaption>{p.says}</figcaption>
        </figure>
      </header>

      <section className="container" aria-label={p.tool}>
        {tabs
          ? <><h2>{p.tool}</h2><PeopleTool tabs={tabs} /></>
          : <div className="sh-panel sh-next ff-go">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/freebies/burnout-stage-check-cover.jpg" alt="" width={300} height={300} loading="lazy" />
              <div><h2>{p.tool}</h2><p className="sh-lead">{p.toolLine} You’ll get a plan sized for how you are today.</p><Link className="btn-gold" href="/free/burnout-stage-check">Start the check</Link></div>
            </div>}
      </section>

      <section className="sh-case ff-gap"><div className="container">
        <h2>More that’s free, and fits</h2>
        <BookShelf name={`Free things for you: ${p.name}`} items={free} />
      </div></section>

      {p.help && (
        <section className="container ff-gap">
          <h2>{p.help.title}</h2>
          <p className="sh-lead">{p.help.line}</p>
          <div className="sh-links">{p.help.links.map(l => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"><b>{l.place}</b>{l.name} ↗</a>)}</div>
        </section>
      )}

      {!!shop.length && (
        <section className={`container ff-gap${shop.length < 3 ? ' ff-few' : ''}`}>
          <div>
            <h2>{p.shop}</h2>
            <p className="sh-lead">Made by KiTee Studio. You pay once and it’s yours.</p>
            {(p.more || shop.length < 3) && <p><Link className="btn-outline" href={p.more?.href ?? '/help-me-choose'}>{p.more?.label ?? 'Help me choose something else'}</Link></p>}
          </div>
          <div className="product-grid" style={{ marginTop: 24 }}>{shop.map(s => <ProductCard key={s.product.slug} product={s.product} note={{ tag: sectionLabel(s.product), why: s.why }} />)}</div>
        </section>
      )}

      <section className="container ff-gap ff-faq">
        <h2>Questions people ask</h2>
        <div>{p.faq.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </section>

      <div className="ff-gap"><MadeFor not={p.id} title="Know somebody who’d want one of these?" /></div>
      <p className="container ff-join">New free things land here as we make them. <Link href="/shelf#join">Join the {COMMITTEE_NAME}</Link> and they come to you, with a room of your own and a pet to run it.</p>
    </div>
  );
}
