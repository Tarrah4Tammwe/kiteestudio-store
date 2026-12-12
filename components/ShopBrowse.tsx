import Link from 'next/link';
import type { Product } from '@/lib/products';
import { COLLECTIONS, DEPARTMENTS, SORTS, splitByStatus, type SortKey } from '@/lib/catalog';
import ProductCard from './ProductCard';
import Star from '@/components/Star';

type Crumb = { href?: string; label: string };

// The browsing layout shared by department, category, collection and search
// pages: breadcrumbs and a header, a sidebar of every department and category,
// then the products. Ready-to-buy products come first; coming-soon ones sit
// in their own section underneath so they never crowd out what can be bought.
export default function ShopBrowse({
  all, products, title, description, crumbs, activeHref, basePath, sort, query, chips,
}: {
  all: Product[];
  products: Product[];
  title: string;
  description?: string;
  crumbs: Crumb[];
  activeHref: string;
  basePath: string;
  sort: SortKey;
  query?: string;
  chips?: { href: string; label: string }[];
}) {
  const { live, soon } = splitByStatus(products, sort);
  const sortHref = (id: SortKey) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (id !== 'featured') params.set('sort', id);
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <>
      <header className="page-header" style={{ paddingBottom: 40 }}>
        <div className="container">
          <nav aria-label="Breadcrumb" className="crumbs">
            {crumbs.map((c, i) => (
              <span key={i} style={{ display: 'inline-flex', gap: 8 }}>
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </span>
            ))}
          </nav>
          <h1><Star className="sparkle" />{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </header>

      <div className="container">
        <div className="shop-layout">
          <aside className="shop-sidebar" aria-label="Shop categories">
            {DEPARTMENTS.map(d => {
              const inDept = all.filter(d.has);
              const cats = d.categories
                .map(c => ({ ...c, n: inDept.filter(p => d.categoryOf(p) === c.id).length }))
                .filter(c => c.n > 0);
              return (
                <div key={d.id} className="side-group">
                  <div className="side-title">{d.label}</div>
                  <Link href={`/shop/${d.id}`} className={`side-link${activeHref === `/shop/${d.id}` ? ' active' : ''}`}>
                    <span>All {d.short.toLowerCase()}</span><span className="n">{inDept.length}</span>
                  </Link>
                  {cats.map(c => {
                    const href = `/shop/${d.id}/${c.id}`;
                    return (
                      <Link key={c.id} href={href} className={`side-link${activeHref === href ? ' active' : ''}`}>
                        <span>{c.label}</span><span className="n">{c.n}</span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
            <div className="side-group">
              <div className="side-title">Collections</div>
              {COLLECTIONS.map(c => {
                const href = `/shop/collections/${c.id}`;
                return (
                  <Link key={c.id} href={href} className={`side-link${activeHref === href ? ' active' : ''}`}>
                    <span>{c.label}</span>
                  </Link>
                );
              })}
            </div>
          </aside>

          <section aria-label="Products">
            {chips && chips.length > 0 && (
              <nav className="mobile-cats" aria-label="Categories">
                {chips.map(c => (
                  <Link key={c.href} href={c.href} className="chip" style={activeHref === c.href ? { borderColor: 'var(--gold)', color: 'var(--cream)' } : undefined}>
                    {c.label}
                  </Link>
                ))}
              </nav>
            )}

            <div className="toolbar">
              <div className="found">
                {live.length} ready to download{soon.length > 0 && `, ${soon.length} coming soon`}
              </div>
              {live.length > 1 && (
                <nav className="sort-links" aria-label="Sort products">
                  {SORTS.map(s => (
                    <Link key={s.id} href={sortHref(s.id)} className={sort === s.id ? 'on' : undefined} aria-current={sort === s.id ? 'true' : undefined} scroll={false}>
                      {s.label}
                    </Link>
                  ))}
                </nav>
              )}
            </div>

            {live.length > 0 ? (
              <div className="product-grid">
                {live.map(p => <ProductCard key={p.slug} product={p} />)}
              </div>
            ) : (
              <div className="empty-state">
                <h3>{products.length === 0 ? 'Nothing here yet' : 'New tools are on the way'}</h3>
                <p>
                  {products.length === 0
                    ? (query ? `Nothing matched “${query}”. Try a shorter word, or browse the shop.` : 'Browse another category, or start from the shop home.')
                    : 'Everything in this section is still being finished. Have a look at what’s coming below.'}
                </p>
                {products.length === 0 && <p style={{ marginTop: 18 }}><Link href="/shop" className="btn-outline">Back to the shop</Link></p>}
              </div>
            )}

            {soon.length > 0 && (
              <>
                <div className="soon-head"><h2>Coming soon</h2></div>
                <p>These are being finished now. Open one to see what it does.</p>
                <div className="product-grid">
                  {soon.map(p => <ProductCard key={p.slug} product={p} />)}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

export function parseSort(raw: string | string[] | undefined): SortKey {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return SORTS.some(s => s.id === v) ? (v as SortKey) : 'featured';
}
