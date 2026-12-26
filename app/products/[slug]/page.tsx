import { money } from '@/lib/sale';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LocalPrice from '@/components/LocalPrice';
import type { Metadata } from 'next';
import { getLiveProductBySlug, getLiveProducts } from '@/lib/db';
import SmartRow from '@/components/SmartRow';
import { profileOf, suggestFor } from '@/lib/suggest';
import { categoryHref, departmentOf, sectionLabel } from '@/lib/catalog';
import ProductGallery from '@/components/ProductGallery';
import { webApp } from '@/lib/webApps';
import AddToCartSection from '@/components/AddToCartSection';
import ProductFaq from '@/components/ProductFaq';
import { productFaq } from '@/lib/productFaq';
import OfferNote from '@/components/OfferNote';
import Star from '@/components/Star';
import SpoonMeter from '@/components/SpoonMeter';
import { SPOON_LEVELS, spoonsFor } from '@/lib/spoons';
import { bundlesFor, seriesFor } from '@/lib/bundles';
import SeriesOfferCard from '@/components/SeriesOfferCard';
import BundleOfferCard from '@/components/BundleOfferCard';

// Countries the store sells to (Merchant Center targets). No EU until VAT OSS.
const SELLING_COUNTRIES = ['GB', 'US', 'CA', 'AU', 'NZ'];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getLiveProductBySlug(slug);
  if (!p) return { title: 'Product not found', robots: { index: false } };

  const title = p.seoTitle || (p.productType === 'template' ? `${p.name} — SiteFill™ by KiTee Studio` : `${p.name} — KiTee Studio`);
  const description = p.seoDescription || p.tagline;
  const url = `https://kiteestudio.com/products/${p.slug}`;
  const image = `https://kiteestudio.com${p.image}`;
  const wide = p.imageWide ? `https://kiteestudio.com${p.imageWide}` : image;
  const standard = /-main\.jpg$/.test(p.image);

  return {
    // absolute: seoTitles often already end in "KiTee Studio"; the layout
    // template would append it a second time.
    title: { absolute: /KiTee Studio/i.test(title) ? title : `${title} — KiTee Studio` },
    description,
    alternates: { canonical: url },
    // Coming-soon products are reachable via internal links but aren't
    // finished listings yet — keep them out of search results until they
    // go live, rather than indexing a thin/pre-launch page.
    robots: p.status === 'live' || p.earlyUntil ? undefined : { index: false, follow: true },
    openGraph: {
      title, description, url, type: 'website',
      images: p.imageWide
        ? [{ url: wide, width: 1920, height: 1080, alt: `${p.name} by KiTee Studio` }, { url: image, width: 2000, height: 2000, alt: `${p.name} by KiTee Studio` }]
        : [{ url: image, width: standard ? 2000 : 900, height: standard ? 2000 : 900, alt: p.name }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [wide] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getLiveProductBySlug(slug);

  if (!p) notFound();

  const allProducts = await getLiveProducts();
  const spoons = spoonsFor(p);
  // "Better together" bundles, only when every product in them can be bought now.
  const buyable = (x?: (typeof allProducts)[number]) => !!x && x.status === 'live' && x.price > 0;
  const bundles = buyable(p) ? bundlesFor(p.slug).flatMap(b => {
    const items = b.slugs.map(s => allProducts.find(x => x.slug === s));
    return items.every(buyable) ? [{ bundle: b, items: items as typeof allProducts }] : [];
  }).slice(0, 2) : [];
  // "Build your set": the rest of this product's series that can be bought now.
  const series = buyable(p) ? seriesFor(p.slug) : undefined;
  const seriesItems = series ? series.slugs.map(s => allProducts.find(x => x.slug === s)).filter(buyable) as typeof allProducts : [];
  // What goes with it and what to pick instead, each with a reason (lib/suggest.ts).
  // Two spares, for anything already in the cart; anything in the cards above is left out.
  const related = suggestFor(p, allProducts, { n: 7, leaveOut: [...bundles.flatMap(b => b.items.map(i => i.slug)), ...(seriesItems.length > 1 ? seriesItems.map(i => i.slug) : [])] })
    .map(({ product, tag, why }) => ({ product: { ...product, description: '', features: [], gallery: undefined, seoDescription: undefined }, tag, why, needs: [...profileOf(product).needs.keys()] }));

  const url = `https://kiteestudio.com/products/${p.slug}`;
  const images = [p.image, p.imageWide, ...(p.gallery || []).filter(g => g !== p.image)].filter((i): i is string => !!i).map(i => `https://kiteestudio.com${i}`);
  // Google only treats a page as a product listing when the Offer has a real
  // price. £0 / unpriced products get no Offer rather than a misleading one.
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.seoDescription || p.description,
    image: images,
    sku: p.slug,
    url,
    category: sectionLabel(p),
    brand: { '@type': 'Brand', name: 'KiTee Studio' },
    ...(p.price > 0 && {
      offers: {
        '@type': 'Offer',
        url,
        priceCurrency: 'GBP',
        price: p.price.toFixed(2),
        itemCondition: 'https://schema.org/NewCondition',
        availability: p.status === 'live' ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
        seller: { '@type': 'Organization', name: 'KiTee Studio' },
        // Instant digital download — no physical shipping cost, in every
        // country the store sells to (matches the Merchant Center targets).
        shippingDetails: SELLING_COUNTRIES.map(country => ({
          '@type': 'OfferShippingDetails',
          shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'GBP' },
          shippingDestination: { '@type': 'DefinedRegion', addressCountry: country },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
          },
        })),
        // Digital downloads: the cancellation right is waived at checkout
        // (see /refunds), so no returns — faulty files are still refunded.
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: SELLING_COUNTRIES,
          returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
          merchantReturnLink: 'https://kiteestudio.com/refunds',
        },
      },
    }),
  };

  // Demo clip as a VideoObject, so it can show in Google video results.
  const videoJsonLd = p.video ? {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `${p.name} demo`,
    description: `${p.tagline} A short, silent walk-through of ${p.name} by KiTee Studio.`,
    thumbnailUrl: [`https://kiteestudio.com${p.image}`, ...(p.imageWide ? [`https://kiteestudio.com${p.imageWide}`] : [])],
    contentUrl: `https://kiteestudio.com${p.video}`,
    uploadDate: '2026-12-13',
    embedUrl: url,
  } : null;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://kiteestudio.com' },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: 'https://kiteestudio.com/shop' },
      { '@type': 'ListItem', position: 3, name: departmentOf(p).label, item: `https://kiteestudio.com/shop/${departmentOf(p).id}` },
      { '@type': 'ListItem', position: 4, name: sectionLabel(p), item: `https://kiteestudio.com${categoryHref(p)}` },
      { '@type': 'ListItem', position: 5, name: p.name, item: `https://kiteestudio.com/products/${p.slug}` },
    ],
  };

  return (
    <>
      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        // Escaping "<" prevents the browser from parsing "</script>" or "<!--"
        // sequences inside the JSON early, which desyncs SSR output from what
        // React expects to hydrate.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
      {videoJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Breadcrumb */}
      <div style={{ paddingTop: 'var(--nav-h)', background: 'var(--purple-deep)', borderBottom: '1px solid var(--border)' }}>
        <div className="container" style={{ paddingTop: 14, paddingBottom: 14 }}>
          <nav style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--cream-muted)', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <Link href="/shop">Shop</Link><span>›</span>
            <Link href={`/shop/${departmentOf(p).id}`}>{departmentOf(p).label}</Link><span>›</span>
            <Link href={categoryHref(p)}>{sectionLabel(p)}</Link><span>›</span>
            <span style={{ color: 'var(--cream-dim)' }}>{p.name}</span>
          </nav>
        </div>
      </div>

      {/* Main */}
      <section style={{ padding: '56px 0 72px', background: 'var(--black)' }}>
        <div className="container">
          <div className="product-page-grid">

            {/* Image */}
            <div className="product-page-media">
              <ProductGallery product={p} />
            </div>

            {/* Details */}
            <div>
              <div className="eyebrow">{sectionLabel(p)}</div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 4vw, 60px)', fontWeight: 600, color: 'var(--cream)', lineHeight: 1.05, marginBottom: '12px' }}>
                {p.name}
                {/* "Life Coach" alone doesn't say what it is, to a reader or to Google. */}
                {departmentOf(p).id === 'templates' && !/website|template/i.test(p.name) && <span style={{ display: 'block', fontSize: '0.55em', marginTop: '6px' }}>website template</span>}
              </h1>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontStyle: 'italic', fontSize: '20px', color: 'var(--gold)', marginBottom: '24px' }}>
                {p.tagline}
              </p>
              <p className="product-page-text">
                {p.description}
              </p>

              <div className="no-pills" aria-label="Good to know">
                <span>No subscription</span>
                <span>No account needed</span>
              </div>

              {/* Features */}
              <div style={{ background: 'var(--plum-mid)', border: '1px solid var(--border)', padding: '28px', marginBottom: '32px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '20px' }}>
                  What's included
                </div>
                <div className="included-list">
                {p.features.map((f, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--gold)', marginTop: '3px', fontSize: '12px', flexShrink: 0 }}><Star size={12} /></span>
                    <span style={{ fontSize: '15px', color: 'var(--cream-dim)', lineHeight: 1.65 }}>{f}</span>
                  </div>
                ))}
                </div>
              </div>

              <div className="spoon-box">
                <SpoonMeter spoons={spoons} />
                <div>
                  <strong>{spoons} spoon{spoons > 1 ? 's' : ''}: {SPOON_LEVELS[spoons].label}</strong>
                  <p>{SPOON_LEVELS[spoons].setup}. {SPOON_LEVELS[spoons].line} <Link href="/spoons">What are spoons?</Link></p>
                </div>
              </div>

              {/* Price + CTA */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '48px', fontWeight: 600, color: 'var(--gold)', lineHeight: 1 }}>
                  {p.price > 0 ? `£${money(p.price)}` : 'Coming soon'}
                </span>
                {p.price > 0 && <LocalPrice gbp={p.price} className="local-price local-price-lg" />}
                {p.price > 0 && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.12em', color: 'var(--cream-muted)', textTransform: 'uppercase' }}>
                    One-time · Yours forever
                  </span>
                )}
              </div>

              <OfferNote price={p.status === 'live' ? p.price : 0} fullPrice={p.fullPrice ?? p.price} />
              <AddToCartSection product={p} />

              <p style={{ marginTop: '14px', fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.08em', color: 'var(--cream-muted)' }}>
                {p.status === 'live' || p.earlyUntil
                  ? <>Digital product — instant download after purchase. <Link href="/refunds" style={{ textDecoration: 'underline' }}>Refund policy</Link></>
                  : 'Not available to buy yet — check back soon.'}
              </p>
              {webApp(p.slug) && <p style={{ marginTop: '8px', fontSize: '15px', fontWeight: 600, color: 'var(--cream)' }}>Opens on iPhone, iPad, Android, Windows and Mac.</p>}
            </div>
          </div>
        </div>
      </section>

      <ProductFaq faqs={productFaq(p)} />

      {/* Better together */}
      {(bundles.length > 0 || seriesItems.length > 1) && (
        <section style={{ padding: '0 0 80px', background: 'var(--black)' }}>
          <div className={`container bundle-row${bundles.length === 1 ? ' is-single' : ''}`}>
            {series && seriesItems.length > 1 && <SeriesOfferCard series={series} products={seriesItems} current={p.slug} />}
            {bundles.map(({ bundle, items }) => <BundleOfferCard key={bundle.id} bundle={bundle} products={items} />)}
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="related-section" style={{ padding: '64px 0 96px', background: 'var(--purple-deep)', borderTop: '1px solid var(--border)' }}>
          <div className="container">
            <div className="eyebrow" style={{ marginBottom: '12px' }}>Picked to go with this</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 600, color: 'var(--cream)', marginBottom: '36px' }}>
              You might also like
            </h2>
            <SmartRow items={related} />
          </div>
        </section>
      )}
    </>
  );
}
