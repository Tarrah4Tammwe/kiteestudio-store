import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getGuide, publishedGuides, GROUP_LABELS, formatGuideDate, type Block } from '@/lib/guides';
import { getLiveProducts } from '@/lib/db';
import { getFreebie } from '@/lib/freebies';
import type { Product } from '@/lib/products';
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
    openGraph: { title: g.seoTitle, description: g.description, url, type: 'article', publishedTime: g.published, authors: ['Tarrah'] },
  };
}

function Rich({ b, text }: { b?: string; text: string }) {
  return <>{b && <strong>{b}</strong>}{b ? ' ' : ''}{text}</>;
}

function render(block: Block, i: number, products: Product[]) {
  switch (block.t) {
    case 'p': return <p key={i}>{block.text}</p>;
    case 'h2': return <h2 key={i}>{block.text}</h2>;
    case 'ul': return <ul key={i}>{block.items.map((x, j) => <li key={j}><Rich {...x} /></li>)}</ul>;
    case 'ol': return <ol key={i}>{block.items.map((x, j) => <li key={j}><Rich {...x} /></li>)}</ol>;
    case 'quote': return <blockquote key={i} className="guide-quote"><span className="lbl">{block.label}</span><p>{block.text}</p></blockquote>;
    case 'note': return <p key={i} className="guide-note">{block.text}</p>;
    case 'product': {
      const p = products.find(x => x.slug === block.slug);
      if (!p) return null;
      return (
        <Link key={i} href={`/products/${p.slug}`} className="guide-product">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt={p.name} loading="lazy" />
          <div>
            <div className="nm">{p.name}</div>
            <p>{block.text}</p>
            <span className="go">{p.status === 'live' ? `See it · £${p.price} →` : 'Coming soon →'}</span>
          </div>
        </Link>
      );
    }
  }
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const products = await getLiveProducts();
  const freebie = g.freebie ? getFreebie(g.freebie) : undefined;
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
            {g.blocks.map((b, i) => render(b, i, products))}
          </div>
          {freebie && (
            <p style={{ color: 'var(--cream-dim)', fontSize: 15 }}>
              Running on empty today? The free <Link href={`/free/${freebie.id}`} style={{ color: 'var(--gold)' }}>{freebie.title}</Link> is a gentle place to start.
            </p>
          )}
          {more.length > 0 && (
            <div className="guide-end">
              <div className="eyebrow">More guides</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 10 }}>
                {more.map(m => <li key={m.slug}><Link href={`/guides/${m.slug}`} style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--cream)' }}>{m.title} →</Link></li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
