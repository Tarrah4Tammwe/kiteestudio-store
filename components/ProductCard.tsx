import { money } from '@/lib/sale';
import Link from 'next/link';
import type { Product } from '@/lib/products';
import HoverMedia from './HoverMedia';
import SpoonMeter from './SpoonMeter';
import LocalPrice from './LocalPrice';
import { spoonsFor, usesSpoonMethod } from '@/lib/spoons';

export default function ProductCard({ product: p }: { product: Product }) {
  const soon = p.status !== 'live';
  return (
    <Link href={`/products/${p.slug}`} className={`product-card${soon ? ' is-soon' : ''}`}>
      <div className="product-card-img">
        <HoverMedia image={p.image} video={p.video} alt={p.name} sizes="(max-width:560px) 50vw, (max-width:1000px) 50vw, 25vw" />
        {p.badge && <span className="badge">{p.badge}</span>}
      </div>
      <div className="product-card-body">
        <div className="product-card-cat">{p.categoryLabel}</div>
        <div className="product-card-name">{p.name}</div>
        <div className="product-card-tagline">{p.tagline}</div>
        <div className="product-card-spoons">
          <SpoonMeter spoons={spoonsFor(p)} showLabel />
          {usesSpoonMethod(p.slug) && <span className="spoon-method-tag">Built around spoons</span>}
        </div>
        <div className="product-card-footer">
          {soon
            ? <span className="soon-label">{p.earlyUntil ? 'Subscribers first' : 'Coming soon'}</span>
            : <span className="product-card-price">£{money(p.price)} <LocalPrice gbp={p.price} /></span>}
          <span className="product-card-cta">View →</span>
        </div>
      </div>
    </Link>
  );
}
