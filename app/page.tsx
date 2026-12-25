import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import HeroShowcase from '@/components/HeroShowcase';
import MoodPicker from '@/components/MoodPicker';
import FinderBand from '@/components/FinderBand';
import ProductCard from '@/components/ProductCard';
import Star from '@/components/Star';
import { getLiveProducts } from '@/lib/db';
import { COLLECTIONS, DEPARTMENTS, countLive, numberWord, plural, splitByStatus } from '@/lib/catalog';

export const metadata: Metadata = {
  alternates: { canonical: 'https://kiteestudio.com' },
  title: { absolute: 'Offline Apps & Website Templates | KiTee Studio' },
  description: 'Shop AuDHD-friendly offline apps, planners, business tools and SiteFill™ website templates. Instant download. Buy once, no subscription.',
  ...share({
    title: 'KiTee Studio — Offline Apps & Website Templates',
    description: 'AuDHD-friendly offline apps, planners and website templates. Instant download. Buy once, no subscription.',
    path: '/',
  }),
};

// Hero pictures, newest first. Only the ones on sale are shown.
const SHOWCASE = [
  'life-on-pause', 'fidget-tin', 'the-whole-picture', 'do-not-disturb', 'coach-bold-editorial-website-template',
  'dopamine-menu', 'quest-log-planner', 'gentle-home-reset', 'author-launch-kit-cosy-paper', 'shop-website-template',
];

// Home page, in the order a tired visitor needs it:
// 1 what this is (+ best-looking products), 2 how are you today?, 3 shelves,
// 4 ready to download now, 5 why KiTee (story + promises), 6 short closing band.
export default async function HomePage() {
  const products = await getLiveProducts();
  const { live } = splitByStatus(products);
  const showcase = SHOWCASE.flatMap(slug => {
    const p = live.find(p => p.slug === slug);
    return p ? [{ slug, label: p.name, image: p.imageWide ?? p.image }] : [];
  });
  const chips = [
    { href: '/shop/apps/adhd-neurodivergent', label: 'AuDHD tools' },
    { href: '/shop/apps/business-tools', label: 'Business tools' },
    { href: '/shop/planners', label: 'Planners & printables' },
    { href: '/shop/templates', label: 'Website templates' },
    { href: '/shop/press-kits', label: 'Press kits' },
  ];

  return (
    <>
      {/* 1 ── HERO: what this is + the best-looking products ── */}
      <section className="home-hero">
        <div className="container home-hero-row">
          <div className="home-hero-copy">
            <div className="eyebrow">KiTee Studio</div>
            <h1>Offline apps &amp; website templates <em>that fit real life.</em></h1>
            <p>AuDHD-friendly apps, planners and business tools, plus ready-to-edit websites for coaches, authors and small shops. Instant download, no accounts, no subscription: buy once and it&rsquo;s yours.</p>
            <form action="/shop" method="get" role="search" className="shop-search">
              <label htmlFor="home-q" className="sr-only">Search the shop</label>
              <input id="home-q" name="q" type="search" placeholder="Search apps and templates" autoComplete="off" />
              <button type="submit" className="btn-gold">Search</button>
            </form>
            <div className="hero-chips">
              {chips.map(c => <Link key={c.href} href={c.href} className="chip">{c.label}</Link>)}
            </div>
          </div>
          <div className="home-hero-show">
            <HeroShowcase items={showcase} />
          </div>
        </div>
      </section>

      {/* 2 ── HOW ARE YOU TODAY? ── */}
      <MoodPicker products={products} />

      {/* 2b ── NOT SURE? LET US HELP YOU CHOOSE ── */}
      <FinderBand />

      {/* 3 ── SHOP BY SHELF ── */}
      <section className="shop-section" aria-labelledby="shelves" style={{ paddingTop: 56 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="shelves"><Star className="sparkle" />Or shop by shelf</h2>
              <p>{numberWord(DEPARTMENTS.length)} shelves. Pick one, then narrow it down.</p>
            </div>
          </div>
          <div className="dept-grid">
            {DEPARTMENTS.map(d => {
              const n = countLive(products.filter(d.has));
              return (
                <Link key={d.id} href={`/shop/${d.id}`} className="dept-tile">
                  <div>
                    <h3>{d.label}</h3>
                    <p>{d.description}</p>
                    <div className="count">{plural(n, 'product')} →</div>
                  </div>
                  <div className="thumb"><Image src={d.image} alt={`${d.label} from KiTee Studio`} fill sizes="(min-width:1200px) 420px, 160px" style={{ objectFit: 'cover' }} /></div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 ── READY TO DOWNLOAD NOW ── */}
      {live.length > 0 && (
        <section className="shop-section" aria-labelledby="ready">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="ready"><Star className="sparkle" />Ready to download now</h2>
                <p>Buy it, get the download link by email, start using it today.</p>
              </div>
              <Link href="/shop" className="more">See everything →</Link>
            </div>
            <div className="product-grid full-rows">
              {live.slice(0, 12).map(p => <ProductCard key={p.slug} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* 5 ── WHY KITEE: founder story + three promises ── */}
      <section id="why" className="why-band" aria-labelledby="why-h">
        <div className="container why-band-row">
          <div className="why-story">
            <div className="eyebrow">Why shop with KiTee</div>
            <h2 id="why-h">I find the problem. <em>Then I build the fix.</em></h2>
            <p>After my AuDHD diagnosis I went looking for tools and found PDFs, Notion templates and worksheets scattered across five apps and three subscriptions. So I built what I actually needed: single-file apps that work offline and are yours to keep.</p>
            <div className="why-sign">
              <span className="why-avatar" aria-hidden="true">T</span>
              <span><strong>Tarrah</strong> · Founder. AuDHD. Builder. Problem gremlin.</span>
            </div>
            <Link href="/about" className="more" style={{ display: 'inline-block', marginTop: 16 }}>Read my story →</Link>
          </div>
          <div className="why-promises">
            {[
              { t: 'Yours. Full stop.', b: 'Pay once and download the file. No account to lose, no price hike in six months.' },
              { t: 'Offline, always.', b: 'Apps work with no Wi-Fi at all, and nothing you type is sent anywhere.' },
              { t: 'Built by this brain.', b: 'Every button is there because it fixes a real friction. If it annoyed me, it got fixed.' },
            ].map(x => (
              <div key={x.t} className="why-promise">
                <span className="why-tick" aria-hidden="true">✦</span>
                <div><strong>{x.t}</strong><span>{x.b}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 ── CLOSING BAND ── */}
      <section className="end-band">
        <div className="container end-band-row">
          <div className="end-band-copy">
            <div className="eyebrow">Ready?</div>
            <h2>Find your tool.</h2>
            <p>Pick how you feel, <Link href="/help-me-choose">let us help you choose</Link>, or jump straight to a shelf.</p>
            <div className="end-band-links">
              {COLLECTIONS.map(c => (
                <Link key={c.id} href={`/shop/collections/${c.id}`} className={`end-mood mood-${c.id}`}>{c.feel}</Link>
              ))}
            </div>
            <div className="end-band-links">
              {DEPARTMENTS.map(d => (
                <Link key={d.id} href={`/shop/${d.id}`} className="chip">{d.label}</Link>
              ))}
              <Link href="/shop" className="btn-gold" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 38, padding: '0 20px' }}>Browse the shop</Link>
            </div>
          </div>
          <div className="end-band-pics">
            {['the-empress-full-life-planner', 'aura-grounding-mixer', 'shop-website-template', 'fuel-log'].map(slug => (
              <Link key={slug} href={`/products/${slug}`}>
                <Image src={products.find(p => p.slug === slug)?.image ?? `/images/products/${slug}/${slug}-main.jpg`} alt={products.find(p => p.slug === slug)?.name ?? ''} fill sizes="(min-width:1200px) 300px, 50vw" style={{ objectFit: 'cover' }} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
