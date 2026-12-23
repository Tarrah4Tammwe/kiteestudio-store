import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getLiveProducts } from '@/lib/db';
import { share, SITE } from '@/lib/seo';
import '@/app/shelf/shelf.css';

export type ToolPage = {
  id: string; name: string; h1: string; seoTitle: string; seoDescription: string; category: string;
  lead: string; steps: string[]; faq: { q: string; a: string }[];
  next: { slug: string; title: string; line: string };
};

export const toolMeta = (t: ToolPage): Metadata => ({
  title: { absolute: `${t.seoTitle} — KiTee Studio` },
  description: t.seoDescription,
  alternates: { canonical: `${SITE}/shelf/${t.id}` },
  ...share({ title: t.seoTitle, description: t.seoDescription, path: `/shelf/${t.id}` }),
});

// The frame around each free tool: what it is, the tool, how to use it,
// questions, then the one product it leads to (only if that's on sale).
export default async function ShelfToolPage({ tool: t, children, extra }: { tool: ToolPage; children: ReactNode; extra?: ReactNode }) {
  const p = (await getLiveProducts()).find(x => x.slug === t.next.slug && x.status === 'live');
  const url = `${SITE}/shelf/${t.id}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: t.name, url, description: t.seoDescription,
      applicationCategory: t.category, operatingSystem: 'Any (web browser)', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'GBP' },
      creator: { '@type': 'Organization', name: 'KiTee Studio', url: SITE },
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'The Shelf', item: `${SITE}/shelf` },
        { '@type': 'ListItem', position: 2, name: t.name, item: url },
      ],
    },
  ];
  return (
    <div className="sh-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container"><div className="sh-tool">
        <nav className="bc" aria-label="Breadcrumb"><Link href="/shelf">The Shelf</Link> › {t.name}</nav>
        <h1>{t.h1}</h1>
        <p className="sh-lead">{t.lead}</p>
        {children}
        <h2>How to use it</h2>
        <ol className="sh-steps">{t.steps.map(s => <li key={s}>{s}</li>)}</ol>
        {extra}
        <h2>Questions people ask</h2>
        {t.faq.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        {p && (
          <div className="sh-panel sh-next" style={{ marginTop: 56 }}>
            <Link href={`/products/${p.slug}`} aria-hidden tabIndex={-1}><Image src={p.image} alt="" width={300} height={300} /></Link>
            <div><h2>{t.next.title}</h2><p>{t.next.line}</p><Link className="btn-gold" href={`/products/${p.slug}`}>See {p.name}</Link></div>
          </div>
        )}
        <p style={{ marginTop: 32 }}><Link href="/shelf" style={{ textDecoration: 'underline' }}>Back to The Shelf for more free tools</Link></p>
      </div></div>
    </div>
  );
}
