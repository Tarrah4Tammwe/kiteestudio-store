import type { Metadata } from 'next';
import { getLiveProducts } from '@/lib/db';
import ShopHome from '@/components/ShopHome';
import ShopBrowse, { parseSort } from '@/components/ShopBrowse';
import { parseSpoons } from '@/lib/spoons';

type Props = { searchParams: Promise<{ q?: string | string[]; sort?: string | string[]; spoons?: string | string[] }> };

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)?.trim() ?? '';

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = first((await searchParams).q);
  if (q) return { title: `Search: ${q}`, robots: { index: false, follow: true }, alternates: { canonical: 'https://kiteestudio.com/shop' } };
  return {
    title: 'Shop — Apps, Website Templates & Press Kits',
    description: 'Shop offline apps, SiteFill™ website templates and press kits from KiTee Studio. Browse by category or by how today feels. Buy once, own forever, no subscription.',
    alternates: { canonical: 'https://kiteestudio.com/shop' },
    openGraph: {
      title: 'KiTee Studio Shop — Apps, Website Templates & Press Kits',
      description: 'Offline apps, website templates and press kits. Buy once, own forever, no subscription.',
      url: 'https://kiteestudio.com/shop',
      type: 'website',
    },
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams;
  const products = await getLiveProducts();
  const q = first(params.q).slice(0, 80);

  if (!q) return <ShopHome products={products} />;

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = products.filter(p => {
    const text = [p.name, p.tagline, p.description, p.categoryLabel, ...p.features].join(' ').toLowerCase();
    return words.every(w => text.includes(w));
  });

  return (
    <ShopBrowse
      all={products}
      products={matches}
      title={`Results for “${q}”`}
      crumbs={[{ href: '/shop', label: 'Shop' }, { label: 'Search' }]}
      activeHref=""
      basePath="/shop"
      sort={parseSort(params.sort)}
      spoons={parseSpoons(params.spoons)}
      query={q}
    />
  );
}
