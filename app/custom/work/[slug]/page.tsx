import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { share } from '@/lib/seo';
import { getPublicShowcase } from '@/lib/showcase';
import { Quote, workCss } from '@/components/ClientWork';

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getPublicShowcase()).work.find(w => w.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = await find((await params).slug);
  if (!w) return { title: 'Not found', robots: { index: false } };
  const description = w.summary.replace(/\s+/g, ' ').slice(0, 155);
  const path = `/custom/work/${w.slug}`;
  return { title: w.title, description, alternates: { canonical: `https://kiteestudio.com${path}` }, ...share({ title: `${w.title} — KiTee Studio`, description, path }) };
}

export default async function WorkPage({ params }: Props) {
  const w = await find((await params).slug);
  if (!w) notFound();
  const url = `https://kiteestudio.com/custom/work/${w.slug}`;
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'CreativeWork', name: w.title, description: w.summary, url, creator: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' }, ...(w.images.length ? { image: w.images } : {}) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Custom work', item: 'https://kiteestudio.com/custom' },
      { '@type': 'ListItem', position: 2, name: w.title, item: url },
    ] },
  ];
  return (
    <main className="wp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container">
        <nav className="wp-crumbs" aria-label="Breadcrumb"><Link href="/custom">Custom work</Link> <span aria-hidden="true">›</span> {w.title}</nav>
        <div className="eyebrow">Built by KiTee Studio</div>
        <h1>{w.title}</h1>
        <p className="wp-summary">{w.summary}</p>
        {w.url && <p><a className="btn-outline" href={w.url} target="_blank" rel="noopener noreferrer">Visit the live site ↗</a></p>}
        {w.review && <div className="wp-review"><Quote r={w.review} /></div>}
        {w.images.length > 0 && <div className="wp-pics">{w.images.map((src, i) => <img key={src} src={src} alt={`${w.title}: screen ${i + 1}`} loading={i ? 'lazy' : 'eager'} />)}</div>}
        <div className="wp-cta">
          <h2>Want something like this?</h2>
          <div><Link href="/custom#enquire" className="btn-gold">Tell me what you need</Link> <Link href="/custom/estimate" className="btn-outline">What will it cost?</Link></div>
        </div>
      </div>
      <style>{workCss + `
        .wp { padding: calc(var(--nav-h) + 48px) 0 80px; }
        .wp-crumbs { color: var(--cream-muted); font-size: 14px; margin-bottom: 20px; }
        .wp-crumbs a { color: var(--gold); }
        .wp h1 { font-family: var(--font-display); font-weight: 600; font-size: clamp(38px, 5vw, 62px); line-height: 1.08; color: var(--cream); margin: 10px 0 16px; }
        .wp-summary { max-width: 720px; color: var(--cream-dim); font-size: 17px; line-height: 1.7; white-space: pre-line; margin-bottom: 22px; }
        .wp-review { max-width: 760px; margin: 28px 0; }
        .wp-pics { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(520px, 100%), 1fr)); gap: 18px; align-items: start; margin-top: 30px; }
        .wp-pics img { display: block; width: 100%; height: auto; border-radius: 14px; border: 1px solid var(--border); box-shadow: var(--card-shadow); }
        .wp-cta { margin-top: 56px; }
        .wp-cta h2 { font-family: var(--font-display); font-weight: 600; font-size: 34px; color: var(--cream); margin-bottom: 16px; }
        .wp-cta div { display: flex; flex-wrap: wrap; gap: 12px; }
      `}</style>
    </main>
  );
}
