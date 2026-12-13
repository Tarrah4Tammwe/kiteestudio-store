import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/products';
import { COLLECTIONS, DEPARTMENTS, splitByStatus } from '@/lib/catalog';
import ProductCard from './ProductCard';
import CustomWorkBand from './CustomWorkBand';
import Star from '@/components/Star';

export default function ShopHome({ products }: { products: Product[] }) {
  const { live } = splitByStatus(products);
  const heroImage = live.find(p => p.slug === 'burnout-recovery-blueprint')?.image ?? '/images/products/burnout-01.jpg';
  const chips = [
    { href: '/shop/apps/adhd-neurodivergent', label: 'AuDHD tools' },
    { href: '/shop/apps/business-tools', label: 'Business tools' },
    { href: '/shop/apps/fitness-wellness', label: 'Fitness' },
    { href: '/shop/templates/coaches', label: 'Coach websites' },
    { href: '/shop/press-kits', label: 'Press kits' },
  ];

  return (
    <>
      <section className="shop-hero">
        <div className="container shop-hero-grid">
          <div>
            <div className="eyebrow">The Shop</div>
            <h1>Tools that fit real life. <em>Pick where to start.</em></h1>
            <p>Offline apps and ready-to-edit websites. Buy once, download straight away, keep it forever. No accounts, no subscriptions.</p>
            <form action="/shop" method="get" role="search" className="shop-search">
              <label htmlFor="shop-q" className="sr-only">Search the shop</label>
              <input id="shop-q" type="search" name="q" placeholder="Search apps and templates" autoComplete="off" />
              <button type="submit" className="btn-gold">Search</button>
            </form>
            <div className="hero-chips">
              {chips.map(c => <Link key={c.href} href={c.href} className="chip">{c.label}</Link>)}
            </div>
          </div>
          <div className="shop-hero-art" aria-hidden="true">
            <div className="arch-frame" style={{ maxWidth: 340, marginLeft: 'auto' }}>
              <div className="arch">
                <Image src={heroImage} alt="" fill sizes="340px" style={{ objectFit: 'cover' }} priority />
              </div>
              <Star className="spark" size={26} style={{ top: 64, left: -18 }} />
              <Star className="spark" size={16} style={{ bottom: 40, right: -12 }} />
            </div>
          </div>
        </div>
      </section>

      <section className="shop-section" style={{ paddingTop: 40 }}>
        <div className="container">
          <div className="trust-strip">
            <div><strong>Instant download</strong><span>Your download link arrives by email as soon as you pay.</span></div>
            <div><strong>Works offline</strong><span>Apps open in your browser. No log-ins, no data sent anywhere.</span></div>
            <div><strong>Buy once, keep it</strong><span>No subscriptions and nothing to renew. It’s yours.</span></div>
            <div><strong>Made by a neurodivergent founder</strong><span>Designed around how real brains actually work.</span></div>
          </div>
        </div>
      </section>

      <section className="shop-section" aria-labelledby="depts">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="depts"><Star className="sparkle" />Browse the shop</h2>
              <p>Three departments. Pick one, then narrow it down by category.</p>
            </div>
          </div>
          <div className="dept-grid">
            {DEPARTMENTS.map(d => {
              const n = products.filter(d.has).length;
              return (
                <Link key={d.id} href={`/shop/${d.id}`} className="dept-tile">
                  <div>
                    <h3>{d.label}</h3>
                    <p>{d.description}</p>
                    <div className="count">{n} products →</div>
                  </div>
                  <div className="thumb"><Image src={d.image} alt="" fill sizes="112px" style={{ objectFit: 'cover' }} /></div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="shop-section" id="collections" aria-labelledby="cols">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">KiTee Collections</div>
              <h2 id="cols">Shop by how today feels</h2>
            </div>
          </div>
          <div className="collection-grid">
            {COLLECTIONS.map(c => (
              <Link key={c.id} href={`/shop/collections/${c.id}`} className="collection-tile">
                <div className="arch-frame">
                  <div className="arch"><Image src={c.image} alt="" fill sizes="(max-width:1000px) 50vw, 25vw" style={{ objectFit: 'cover' }} /></div>
                </div>
                <h3>{c.label}</h3>
                <p>{c.line}</p>
              </Link>
            ))}
          </div>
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
            <div className="product-grid">
              {live.slice(0, 8).map(p => <ProductCard key={p.slug} product={p} />)}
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
