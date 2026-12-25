import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import { getLiveProducts } from '@/lib/db';
import ShopHome from '@/components/ShopHome';
import ShopBrowse, { parseSort } from '@/components/ShopBrowse';
import { searchProducts } from '@/lib/shopSearch';
import { parseSpoons } from '@/lib/spoons';

type Props = { searchParams: Promise<{ q?: string | string[]; sort?: string | string[]; spoons?: string | string[] }> };

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)?.trim() ?? '';

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const q = first(sp.q);
  // Energy views are a filtered copy of the shop: keep them out of search.
  if (!q && parseSpoons(sp.spoons)) return { title: 'Shop by energy', robots: { index: false, follow: true }, alternates: { canonical: 'https://kiteestudio.com/shop' } };
  if (q) return { title: `Search: ${q}`, robots: { index: false, follow: true }, alternates: { canonical: 'https://kiteestudio.com/shop' } };
  return {
    title: 'Shop — Apps, Planners, Website Templates & Press Kits',
    description: 'Shop offline apps, digital planners, business starter kits and website templates from KiTee Studio. Browse by section or search. Buy once, no subscription.',
    alternates: { canonical: 'https://kiteestudio.com/shop' },
    ...share({
      title: 'KiTee Studio Shop — Apps, Website Templates & Press Kits',
      description: 'Offline apps, website templates and press kits. Buy once, own forever, no subscription.',
      path: '/shop',
    }),
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams;
  const products = await getLiveProducts();
  const q = first(params.q).slice(0, 80);

  const spoons = parseSpoons(params.spoons);

  // Smart store: "how much energy have you got?" across the whole shop.
  if (!q && spoons) {
    return (
      <ShopBrowse
        all={products}
        products={products}
        title={spoons === 1 ? 'Tools for a low-spoon day' : 'Tools for a gentle day'}
        description={spoons === 1
          ? 'Everything here opens and works straight away. Tools built around spoons come first.'
          : 'Open-and-go tools plus ones with a short first setup. Tools built around spoons come first.'}
        crumbs={[{ href: '/shop', label: 'Shop' }, { label: 'By energy' }]}
        activeHref=""
        basePath="/shop"
        sort={parseSort(params.sort)}
        spoons={spoons}
      />
    );
  }

  if (!q) return <ShopHome products={products} />;

  const { found, close } = searchProducts(q, products);

  return (
    <ShopBrowse
      all={products}
      products={found}
      title={`Results for “${q}”`}
      description={close && found.length > 0 ? 'Nothing matched every word, so here’s what comes closest.' : undefined}
      crumbs={[{ href: '/shop', label: 'Shop' }, { label: 'Search' }]}
      activeHref=""
      basePath="/shop"
      sort={parseSort(params.sort)}
      spoons={spoons}
      query={q}
    />
  );
}
