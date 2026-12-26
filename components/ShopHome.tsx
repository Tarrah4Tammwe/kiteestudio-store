import { Medal } from './Medal';
import Link from 'next/link';
import type { Product } from '@/lib/products';
import { DEPARTMENTS, numberWord, readyNow, splitByStatus } from '@/lib/catalog';
import DeptTiles from '@/components/DeptTiles';
import SearchBox from '@/components/SearchBox';
import ProductCard from './ProductCard';
import CustomWorkBand from './CustomWorkBand';
import Star from '@/components/Star';
import MoodPicker from './MoodPicker';
import FinderBand from './FinderBand';
import ShopHeroFeature, { type FeatureItem } from './ShopHeroFeature';

// The hero's star products: money tools for the New Year, led by the most
// colourful one (The Whole Picture, shown on every screen).
const FEATURED = ['the-whole-picture', 'neurodivergent-budget-tracker', 'multi-income-profit-tracker'];

export default function ShopHome({ products }: { products: Product[] }) {
  const { live } = splitByStatus(products);
  const featured: FeatureItem[] = FEATURED
    .map(slug => live.find(p => p.slug === slug) ?? products.find(p => p.slug === slug))
    .filter((p): p is Product => !!p)
    .map(p => ({ slug: p.slug, name: p.name, price: p.price, image: p.image, line: p.tagline }));
  const chips = [
    { href: '/shop/planners/life-planners', label: 'Life planners' },
    { href: '/shop/apps/adhd-neurodivergent', label: 'AuDHD tools' },
    { href: '/shop/apps/business-starter-kits', label: 'Business starter kits' },
    { href: '/shop/apps/money', label: 'Money' },
    { href: '/shop/planners/wedding-planners', label: 'Weddings' },
    { href: '/shop/templates', label: 'Website templates' },
  ];

  return (
    <>
      <section className="shop-hero">
        <div className="container shop-hero-grid">
          <div>
            <div className="eyebrow">The Shop</div>
            <h1>Tools that fit real life. <em>Pick where to start.</em></h1>
            <p>Offline apps and ready-to-edit websites. Buy once, download straight away, keep it forever. No accounts, no subscriptions.</p>
            <SearchBox id="shop-q" />
            <div className="hero-chips">
              {chips.map(c => <Link key={c.href} href={c.href} className="chip">{c.label}</Link>)}
            </div>
          </div>
          <div className="shop-hero-art">
            <ShopHeroFeature items={featured} />
          </div>
        </div>
      </section>

      <MoodPicker products={products} />
      <FinderBand />

      <section className="shop-section" style={{ paddingTop: 40 }}>
        <div className="container">
          <div className="trust-strip">
            <div><Medal i="download" /><strong>Instant download</strong><span>Your download button appears as soon as you pay, and we email you the link too.</span></div>
            <div><Medal i="offline" /><strong>Works offline</strong><span>Apps open in your browser. No log-ins, no data sent anywhere.</span></div>
            <div><Medal i="key" /><strong>Buy once, keep it</strong><span>No subscriptions and nothing to renew. It’s yours.</span></div>
            <div><Medal i="heart" /><strong>Made by a neurodivergent founder</strong><span>Designed around how real brains actually work.</span></div>
          </div>
        </div>
      </section>

      <section className="shop-section" aria-labelledby="depts">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="depts"><Star className="sparkle" />Browse the shop</h2>
              <p>{numberWord(DEPARTMENTS.length)} departments. Pick one, or go straight to the section you want.</p>
            </div>
          </div>
          <DeptTiles products={products} />
        </div>
      </section>

      {live.length > 0 && (
        <section className="shop-section" aria-labelledby="ready">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="ready"><Star className="sparkle" />Ready to download now</h2>
                <p>Everything here can be yours in the next two minutes.</p>
              </div>
              <Link href="/shop/apps" className="more">See all apps →</Link>
            </div>
            <div className="product-grid full-rows">
              {readyNow(live).map(p => <ProductCard key={p.slug} product={p} />)}
            </div>
          </div>
        </section>
      )}

      <CustomWorkBand />

      <section className="founder-band">
        <div className="container">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/kitee-logo-gold.png" alt="" aria-hidden="true" width={96} height={121} className="logo-on-dark" style={{ margin: '0 auto', display: 'block' }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/kitee-logo-plum.png" alt="" aria-hidden="true" width={96} height={121} className="logo-on-light" style={{ margin: '0 auto', display: 'block' }} />
          <blockquote>“I find the problem. Then I build the fix. Built by a neurodivergent brain, for every brain.”</blockquote>
          <cite>Tarrah · Founder, KiTee Studio</cite>
        </div>
      </section>
    </>
  );
}
