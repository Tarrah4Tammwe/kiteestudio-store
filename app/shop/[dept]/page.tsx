import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLiveProducts } from '@/lib/db';
import { COLLECTIONS, categoryHref, getDepartment, sectionsIn } from '@/lib/catalog';
import ShopBrowse, { parseSort } from '@/components/ShopBrowse';
import { parseSpoons } from '@/lib/spoons';
import Star from '@/components/Star';

type Props = { params: Promise<{ dept: string }>; searchParams: Promise<{ sort?: string | string[]; spoons?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dept } = await params;
  if (dept === 'collections') {
    const description = 'KiTee Studio collections: tools grouped by how today feels.';
    return { title: 'Collections', description, alternates: { canonical: 'https://kiteestudio.com/shop/collections' }, ...share({ title: 'Shop by how today feels — KiTee Studio', description, path: '/shop/collections', image: COLLECTIONS[0]?.image }) };
  }
  const d = getDepartment(dept);
  if (!d) return {};
  const url = `https://kiteestudio.com/shop/${d.id}`;
  return {
    title: `${d.label} — Shop`,
    description: `${d.description} Browse ${d.label.toLowerCase()} from KiTee Studio by section.`,
    alternates: { canonical: url },
    ...share({ title: `${d.label} — KiTee Studio`, description: d.description, path: `/shop/${d.id}`, image: d.image }),
  };
}

export default async function DepartmentPage({ params, searchParams }: Props) {
  const { dept } = await params;

  if (dept === 'collections') {
    return (
      <>
        <header className="page-header">
          <div className="container">
            <nav aria-label="Breadcrumb" className="crumbs"><Link href="/shop">Shop</Link><span aria-hidden="true">/</span><span aria-current="page">Collections</span></nav>
            <h1><Star className="sparkle" />Shop by how today feels</h1>
            <p>Hand-picked groups of tools for the kind of day you’re having.</p>
          </div>
        </header>
        <section className="shop-section">
          <div className="container collection-grid">
            {COLLECTIONS.map(c => (
              <Link key={c.id} href={`/shop/collections/${c.id}`} className="collection-tile">
                <div className="arch-frame"><div className="arch"><Image src={c.image} alt="" fill sizes="(max-width:1000px) 50vw, 25vw" style={{ objectFit: 'cover' }} /></div></div>
                <h3>{c.label}</h3>
                <p>{c.line}</p>
              </Link>
            ))}
          </div>
        </section>
      </>
    );
  }

  const d = getDepartment(dept);
  if (!d) notFound();
  const all = await getLiveProducts();
  const inDept = all.filter(d.has);
  const sections = sectionsIn(d, all);
  const chips = [
    { href: `/shop/${d.id}`, label: `All ${d.short.toLowerCase()}` },
    ...sections.map(c => ({ href: c.href, label: c.label })),
  ];

  return (
    <ShopBrowse
      all={all}
      products={inDept}
      title={d.label}
      description={d.description}
      crumbs={[{ href: '/shop', label: 'Shop' }, { label: d.label }]}
      activeHref={`/shop/${d.id}`}
      basePath={`/shop/${d.id}`}
      sort={parseSort((await searchParams).sort)}
      spoons={parseSpoons((await searchParams).spoons)}
      chips={chips}
      groups={sections.map(c => ({ href: c.href, label: c.label, description: c.description, total: c.n, products: c.products.filter(p => categoryHref(p) === c.href) }))}
    />
  );
}
