import { COMMITTEE } from '@/lib/committee';
import { money } from '@/lib/sale';
import Link from 'next/link';
import type { Product } from '@/lib/products';
import HoverMedia from './HoverMedia';
import SpoonMeter from './SpoonMeter';
import LocalPrice from './LocalPrice';
import { sectionLabel } from '@/lib/catalog';
import { spoonsFor, usesSpoonMethod } from '@/lib/spoons';

/** note: why this one is being suggested here, shown instead of its category and tagline. */
export default function ProductCard({ product: p, note }: { product: Product; note?: { tag: string; why: string } }) {
  const soon = p.status !== 'live';
  return (
    <Link href={`/products/${p.slug}`} className={`product-card${soon ? ' is-soon' : ''}`}>
      <div className="product-card-img">
        <HoverMedia image={p.image} video={p.video} alt={p.name} sizes="(max-width:1000px) 50vw, 440px" />
        {p.badge && <span className="badge">{p.badge}</span>}
      </div>
      <div className="product-card-body">
        <div className="product-card-cat">{note?.tag ?? sectionLabel(p)}</div>
        <div className="product-card-name">{p.name}</div>
        {note ? <div className="product-card-tagline is-note">{note.why}</div> : <div className="product-card-tagline">{p.tagline}</div>}
        <div className="product-card-spoons">
          <SpoonMeter spoons={spoonsFor(p)} showLabel />
          {usesSpoonMethod(p.slug) && <span className="spoon-method-tag">Built around spoons</span>}
        </div>
        <div className="product-card-footer">
          {soon
            ? <span className="soon-label" style={p.earlyUntil ? { textTransform: 'none', letterSpacing: '.04em' } : undefined}>{p.earlyUntil ? `${COMMITTEE} first` : 'Coming soon'}</span>
            : <span className="product-card-price">£{money(p.price)} <LocalPrice gbp={p.price} /></span>}
          <span className="product-card-cta">View →</span>
        </div>
      </div>
    </Link>
  );
}
