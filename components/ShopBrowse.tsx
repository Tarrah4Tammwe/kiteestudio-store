import Link from 'next/link';
import type { Product } from '@/lib/products';
import { COLLECTIONS, DEPARTMENTS, SORTS, countLive, inCollection, sectionsIn, splitByStatus, type SortKey } from '@/lib/catalog';
import ProductCard from './ProductCard';
import SearchBox from './SearchBox';
import Star from '@/components/Star';
import SpoonMeter from './SpoonMeter';
import { spoonsFor, spoonMethodFirst, type Spoons } from '@/lib/spoons';
import EnergyMemory from './EnergyMemory';

type Crumb = { href?: string; label: string };

// The browsing layout shared by department, category, collection and search
// pages: breadcrumbs and a header, a sidebar of every department and category,
// then the products. Ready-to-buy products come first; coming-soon ones sit
// in their own section underneath so they never crowd out what can be bought.
export default function ShopBrowse({
  all, products: allHere, title, description, crumbs, activeHref, basePath, sort, query, chips, groups, spoons,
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
  /** A department page shows its products section by section, until someone sorts or filters. */
  groups?: { href: string; label: string; description: string; total: number; products: Product[] }[];
  spoons?: Spoons;
}) {
  // Energy filter: only show products that take at most this many spoons.
  const products = spoons ? allHere.filter(p => spoonsFor(p) <= spoons) : allHere;
  const split = splitByStatus(products, sort);
  // Smart order: when someone tells us their energy, tools built around
  // spoons come first (unless they picked a price or name sort).
  const live = spoons && sort === 'featured' ? spoonMethodFirst(split.live) : split.live;
  const soon = split.soon;
  const shelves = !spoons && sort === 'featured'
    ? (groups ?? []).map(g => ({ ...g, live: g.products.filter(p => p.status === 'live') })).filter(g => g.total > 0)
    : [];
  const href = (next: { sort?: SortKey; spoons?: Spoons | 0 }) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    const s = next.sort ?? sort;
    if (s !== 'featured') params.set('sort', s);
    const sp = next.spoons === undefined ? spoons : next.spoons;
    if (sp) params.set('spoons', String(sp));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const sortHref = (id: SortKey) => href({ sort: id });
  const energy: { v: Spoons | 0; label: string; meter?: Spoons }[] = [
    { v: 0, label: 'Any' },
    { v: 1, label: 'Open and go', meter: 1 },
    { v: 2, label: 'Up to 2', meter: 2 },
  ];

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
          <SearchBox id="browse-q" query={query} />
        </div>
      </header>

      <div className="container">
        <div className="shop-layout">
          <aside className="shop-sidebar" aria-label="Shop categories">
            {DEPARTMENTS.map(d => {
              const cats = sectionsIn(d, all).filter(c => c.n > 0);
              return (
                <details key={d.id} className="side-group" open={activeHref.startsWith(`/shop/${d.id}`)}>
                  <summary className="side-title">{d.label}</summary>
                  <Link href={`/shop/${d.id}`} className={`side-link${activeHref === `/shop/${d.id}` ? ' active' : ''}`}>
                    <span>All {d.short.toLowerCase()}</span><span className="n">{countLive(all.filter(d.has))}</span>
                  </Link>
                  {cats.map(c => {
                    const href = c.href;
                    return (
                      <Link key={c.id} href={href} className={`side-link${activeHref === href ? ' active' : ''}`}>
                        <span>{c.label}</span><span className="n">{c.n}</span>
                      </Link>
                    );
                  })}
                </details>
              );
            })}
            <details className="side-group" open={activeHref.startsWith('/shop/collections')}>
              <summary className="side-title">By how you feel</summary>
              {COLLECTIONS.map(c => {
                const href = `/shop/collections/${c.id}`;
                return (
                  <Link key={c.id} href={href} className={`side-link${activeHref === href ? ' active' : ''}`}>
                    <span>{c.label}</span><span className="n">{countLive(inCollection(c, all))}</span>
                  </Link>
                );
              })}
            </details>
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

            <nav className="energy-filter" aria-label="Filter by energy needed">
              <span className="energy-q">How much energy have you got?</span>
              {energy.map(e => {
                const on = (spoons || 0) === e.v;
                return (
                  <Link key={e.v} href={href({ spoons: e.v })} className={`spoon-filter${on ? ' on' : ''}`} aria-current={on ? 'true' : undefined} scroll={false} data-spoons={e.v}>
                    {e.meter && <SpoonMeter spoons={e.meter} />}
                    <span>{e.label}</span>
                  </Link>
                );
              })}
              <Link href="/spoons" className="energy-help">What are spoons?</Link>
            </nav>
            <EnergyMemory current={spoons || 0} basePath={basePath} query={query} sort={sort} />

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

            {live.length > 0 && shelves.length > 0 ? (
              shelves.map(g => (
                <section key={g.href} className="shelf-group" aria-label={g.label}>
                  <div className="shelf-head">
                    <h2><Link href={g.href}>{g.label}</Link></h2>
                    {g.total > g.live.length && <Link href={g.href} className="more">See all {g.total} →</Link>}
                  </div>
                  <p>{g.description}</p>
                  {g.live.length > 0 && <div className="product-grid">{g.live.map(p => <ProductCard key={p.slug} product={p} />)}</div>}
                </section>
              ))
            ) : live.length > 0 ? (
              <div className="product-grid">
                {live.map(p => <ProductCard key={p.slug} product={p} />)}
              </div>
            ) : (
              <div className="empty-state">
                <h3>{products.length === 0 ? 'Nothing here yet' : 'New tools are on the way'}</h3>
                <p>
                  {products.length === 0
                    ? (spoons ? 'Nothing this gentle here yet. Try “Up to 2” or “Any”.' : query ? `Nothing matched “${query}”. Try a shorter word, or browse the shop.` : 'Browse another category, or start from the shop home.')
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
