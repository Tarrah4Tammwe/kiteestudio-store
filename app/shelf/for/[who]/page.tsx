import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BookShelf from '@/components/BookShelf';
import NextStepCard from '@/components/NextStepCard';
import PeopleTool from '@/components/PeopleTool';
import ProductCard from '@/components/ProductCard';
import { AFTER_TOOL, afterTool } from '@/lib/afterTool';
import { sectionLabel } from '@/lib/catalog';
import { COMMITTEE_NAME } from '@/lib/committee';
import { getLiveProducts } from '@/lib/db';
import { publishedGuides } from '@/lib/guides';
import { PEOPLE, personPath } from '@/lib/people';
import { PEOPLE_TOOLS } from '@/lib/peopleTools';
import { shelfFor } from '@/lib/personShelf';
import { share, SITE } from '@/lib/seo';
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

// One page for one kind of person: their tool first, the product it leads to, the free
// things that suit them, then what else the shop sells for them.
export default async function MadeForPage({ params }: Props) {
  const { who } = await params;
  const p = PEOPLE.find(x => x.id === who);
  if (!p) notFound();
  const [all, picks] = await Promise.all([getLiveProducts(), livePicks()]);
  const free = shelfFor(p, picks, publishedGuides()).filter(i => i.href !== personPath(p.id));
  const live = all.filter(x => x.status === 'live');
  const after = afterTool(AFTER_TOOL[p.id], live);
  const shop = recommend({ needs: p.needs }, live, 5).filter(k => k.slug !== after?.product.slug).slice(0, 4).map(k => ({ why: k.why, product: live.find(x => x.slug === k.slug)! }));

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
        <nav className="ff-bc" aria-label="Breadcrumb"><Link href="/shelf">The Shelf</Link> › {p.name}</nav>
        <h1>{p.h1}</h1>
        <p className="sh-lead">{p.lead}</p>
      </header>

      <section className="container" aria-label={p.tool}>
        {tabs
          ? <><h2>{p.tool}</h2><PeopleTool tabs={tabs} />{after && <NextStepCard {...after} />}</>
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

      <nav className="container ff-gap" aria-labelledby="ff-others">
        <h2 id="ff-others">Know somebody who’d want one of these?</h2>
        <ul className="ff-others">{PEOPLE.filter(x => x.id !== p.id).map(x => <li key={x.id}><Link href={personPath(x.id)}><b>{x.name}</b> {x.tool}</Link></li>)}</ul>
      </nav>
      <p className="container ff-join">New free things land here as we make them. <Link href="/shelf#join">Join the {COMMITTEE_NAME}</Link> and they come to you, with a room of your own and a pet to run it.</p>
    </div>
  );
}
