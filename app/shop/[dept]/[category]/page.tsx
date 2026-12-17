import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { getLiveProducts } from '@/lib/db';
import { getCollection, getDepartment } from '@/lib/catalog';
import ShopBrowse, { parseSort } from '@/components/ShopBrowse';
import { parseSpoons } from '@/lib/spoons';

type Props = { params: Promise<{ dept: string; category: string }>; searchParams: Promise<{ sort?: string | string[]; spoons?: string | string[] }> };

function resolve(dept: string, category: string) {
  if (dept === 'collections') {
    const c = getCollection(category);
    return c ? { kind: 'collection' as const, c } : null;
  }
  const d = getDepartment(dept);
  const cat = d?.categories.find(x => x.id === category);
  return d && cat ? { kind: 'category' as const, d, cat } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dept, category } = await params;
  const r = resolve(dept, category);
  if (!r) return {};
  const url = `https://kiteestudio.com/shop/${dept}/${category}`;
  if (r.kind === 'collection') {
    return { title: `${r.c.label} — Collections`, description: r.c.line, alternates: { canonical: url }, ...share({ title: `${r.c.label} — KiTee Studio`, description: r.c.line, path: `/shop/${dept}/${category}`, image: r.c.image }) };
  }
  const name = r.d.id === 'templates' ? `Website templates for ${r.cat.label.toLowerCase()}` : r.cat.label;
  return {
    title: `${name} — ${r.d.label}`,
    description: `${r.cat.description} Shop ${name.toLowerCase()} from KiTee Studio. Buy once, own forever, no subscription.`,
    alternates: { canonical: url },
    ...share({ title: `${name} — KiTee Studio`, description: r.cat.description, path: `/shop/${dept}/${category}`, image: r.d.image }),
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { dept, category } = await params;
  const r = resolve(dept, category);
  if (!r) notFound();
  const all = await getLiveProducts();
  const sort = parseSort((await searchParams).sort);
  const spoons = parseSpoons((await searchParams).spoons);
  const basePath = `/shop/${dept}/${category}`;

  if (r.kind === 'collection') {
    const products = r.c.slugs.map(s => all.find(p => p.slug === s)).filter((p): p is NonNullable<typeof p> => !!p);
    return (
      <ShopBrowse
        all={all}
        products={products}
        title={r.c.label}
        description={r.c.line}
        crumbs={[{ href: '/shop', label: 'Shop' }, { href: '/shop/collections', label: 'Collections' }, { label: r.c.label }]}
        activeHref={basePath}
        basePath={basePath}
        sort={sort}
        spoons={spoons}
      />
    );
  }

  const { d, cat } = r;
  const inDept = all.filter(d.has);
  const products = inDept.filter(p => d.categoryOf(p) === cat.id);
  const chips = [
    { href: `/shop/${d.id}`, label: `All ${d.short.toLowerCase()}` },
    ...d.categories.filter(c => inDept.some(p => d.categoryOf(p) === c.id)).map(c => ({ href: `/shop/${d.id}/${c.id}`, label: c.label })),
  ];
  const title = d.id === 'templates' ? `Websites for ${cat.label.toLowerCase()}` : cat.label;

  return (
    <ShopBrowse
      all={all}
      products={products}
      title={title}
      description={cat.description}
      crumbs={[{ href: '/shop', label: 'Shop' }, { href: `/shop/${d.id}`, label: d.label }, { label: cat.label }]}
      activeHref={basePath}
      basePath={basePath}
      sort={sort}
        spoons={spoons}
      chips={chips}
    />
  );
}
