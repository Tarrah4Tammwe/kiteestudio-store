import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import { getProductBySlug } from '@/lib/products';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getGuide, publishedGuides, GROUP_LABELS, formatGuideDate, type Block } from '@/lib/guides';
import { getLiveProducts } from '@/lib/db';
import { getFreebie } from '@/lib/freebies';
import type { Product } from '@/lib/products';
import GuideBridge from '@/components/GuideBridge';
import LocalPrice from '@/components/LocalPrice';
import { getSettings, type CustomSettings } from '@/lib/customOrders';
import { READER_PERCENT } from '@/lib/readerOffer';
import '../guides.css';

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return publishedGuides().map(g => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return { title: 'Not found', robots: { index: false } };
  const url = `https://kiteestudio.com/guides/${g.slug}`;
  return {
    title: { absolute: `${g.seoTitle} — KiTee Studio` },
    description: g.description,
    alternates: { canonical: url },
    ...share({ title: g.seoTitle, description: g.description, path: `/guides/${g.slug}`, image: guideImage(g), type: 'article', publishedTime: g.published, modifiedTime: g.updated }),
  };
}

// A guide's share picture (and Article image, which Google wants for rich
// results) is the main image of the product it leads into.
function guideImage(g: { products?: string[] }) {
  const p = g.products?.map(getProductBySlug).find(Boolean);
  return p ? `https://kiteestudio.com${p.imageWide || p.image}` : 'https://kiteestudio.com/images/brand/kitee-cover.jpg';
}

function Rich({ b, text }: { b?: string; text: string }) {
  return <>{b && <strong>{b}</strong>}{b ? ' ' : ''}{text}</>;
}

function render(block: Block, i: number, products: Product[], guideSlug: string, freebie?: { id: string; title: string }, custom?: CustomSettings) {
  switch (block.t) {
    case 'p': return <p key={i}>{block.text}</p>;
    case 'h2': return <h2 key={i}>{block.text}</h2>;
    case 'ul': return <ul key={i}>{block.items.map((x, j) => <li key={j}><Rich {...x} /></li>)}</ul>;
    case 'ol': return <ol key={i}>{block.items.map((x, j) => <li key={j}><Rich {...x} /></li>)}</ol>;
    case 'quote': return <blockquote key={i} className="guide-quote"><span className="lbl">{block.label}</span><p>{block.text}</p></blockquote>;
    case 'note': return <p key={i} className="guide-note">{block.text}</p>;
    case 'nudge': return <p key={i} className="guide-nudge"><span aria-hidden="true">✦</span> {block.text} <a href="#next-step">Jump to it ↓</a></p>;
    case 'table': return (
      <div key={i} className="guide-table-wrap">
        <table className="guide-table">
          <caption>{block.caption}</caption>
          <thead><tr>{block.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{block.rows.map((r, j) => <tr key={j}>{r.map((c, k) => k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k} data-label={block.head[k]}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
    case 'tool': return (
      <Link key={i} href={block.href} className="guide-tool">
        <span className="lbl">{block.label}</span>
        <span className="ttl">{block.title}</span>
        <span className="txt">{block.text}</span>
        <span className="go">{block.go || 'Take the check'} →</span>
      </Link>
    );
    case 'sources': return (
      <p key={i} className="guide-sources">Where these numbers come from: {block.items.map((x, j) => <span key={x.href}>{j > 0 && '; '}<a href={x.href} target="_blank" rel="noopener">{x.label}</a></span>)}. Prices change, so treat them as a guide, not a quote.</p>
    );
    case 'custom': {
      const tiers = (custom?.tiers || []).filter(t => t.from > 0);
      return (
        <section key={i} id="next-step" className="guide-bridge" aria-labelledby="next-step-h">
          <div className="eyebrow">Your next step</div>
          <h2 id="next-step-h">Want a price for your own project?</h2>
          <p className="lead">{block.lead}</p>
          <ul className="bridge-points">{block.points.map(x => <li key={x}><span aria-hidden="true">✦</span>{x}</li>)}</ul>
          {tiers.length > 0 && (
            <ul className="guide-tiers" aria-label="KiTee Studio starting prices">
              {tiers.map(t => <li key={t.id}><span className="nm">{t.name}</span><span className="pr">from £{t.from.toLocaleString('en-GB')} <LocalPrice gbp={t.from} /></span></li>)}
            </ul>
          )}
          <Link href="/custom/estimate" className="btn-gold">Get my price range in 2 minutes</Link>
          <p className="small">Prefer to talk it through? <Link href="/custom#enquire">Tell me about your project</Link>.</p>
          {freebie && <p className="bridge-free">Doing it yourself? Get the free <Link href={`/free/${freebie.id}`}>{freebie.title}</Link> so nothing gets missed before launch.</p>}
        </section>
      );
    }
    case 'bridge': {
      const p = products.find(x => x.slug === block.slug);
      if (!p) return null;
      return (
        <GuideBridge
          key={i}
          guide={guideSlug}
          product={{ slug: p.slug, name: p.name, image: p.image, price: p.price, fullPrice: p.fullPrice ?? p.price, live: p.status === 'live' }}
          lead={block.lead}
          points={block.points}
          percent={READER_PERCENT}
          freebie={freebie ? { id: freebie.id, title: freebie.title } : undefined}
        />
      );
    }
  }
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const products = await getLiveProducts();
  const freebie = g.freebie ? getFreebie(g.freebie) : undefined;
  const custom = g.blocks.some(b => b.t === 'custom') ? await getSettings() : undefined;
  const more = publishedGuides().filter(x => x.slug !== g.slug).slice(0, 2);
  const url = `https://kiteestudio.com/guides/${g.slug}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: g.title,
      description: g.description,
      datePublished: g.published,
      dateModified: g.updated || g.published,
      image: guideImage(g),
      mainEntityOfPage: url,
      url,
      author: { '@type': 'Person', name: 'Tarrah', url: 'https://kiteestudio.com/about' },
      publisher: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Guides', item: 'https://kiteestudio.com/guides' },
        { '@type': 'ListItem', position: 2, name: g.title, item: url },
      ],
    },
    ...(g.faq?.length ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: g.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }] : []),
  ];
  return (
    <article style={{ paddingTop: 'calc(var(--nav-h) + 56px)', paddingBottom: 96 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container">
        <div className="guide-wrap">
          <nav className="guide-crumbs"><Link href="/guides">Guides</Link> <span>›</span> <span>{GROUP_LABELS[g.group]}</span></nav>
          <h1 className="guide-h1">{g.title}</h1>
          <div className="guide-meta">By <Link href="/about">Tarrah</Link> · {formatGuideDate(g.published)} · {g.minutes} min read</div>
          <div className="guide-body">
            {g.blocks.map((b, i) => render(b, i, products, g.slug, freebie, custom))}
          </div>
          {g.faq && g.faq.length > 0 && (
            <section className="guide-faq" aria-labelledby="faq-h">
              <h2 id="faq-h">Quick answers</h2>
              {g.faq.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
            </section>
          )}
          {more.length > 0 && (
            <div className="guide-end">
              <div className="eyebrow">More guides</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 10 }}>
                {more.map(m => <li key={m.slug}><Link href={`/guides/${m.slug}`} style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 22, color: 'var(--cream)' }}>{m.title} →</Link></li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
