'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import type { Product } from '@/lib/products';
import { bestOffer, orderTotal, SERIES_LINE, SERIES_TIERS, type Series } from '@/lib/bundles';
import { money } from '@/lib/sale';
import { useCart } from '@/lib/cartContext';
import PriceBreakdown from '@/components/PriceBreakdown';

// "Build your set": every product in a series, whole and visible. Tap the ones
// you want; the price updates as you go and one button adds them all. The
// price shown comes from the same rule checkout uses, so a bigger shop sale
// wins over the set saving and says so.
export default function SeriesOfferCard({ series, products, current }: { series: Series; products: Product[]; current: string }) {
  const { addItem, hasItem } = useCart();
  const [picked, setPicked] = useState<string[]>([current]);
  const chosen = products.filter(p => picked.includes(p.slug));
  const priced = chosen.map(p => ({ slug: p.slug, name: p.name, fullPrice: p.fullPrice ?? p.price, salePrice: p.salePrice ?? null }));
  const { best } = bestOffer(priced);
  const total = orderTotal(priced, best);
  const sum = (f: (p: (typeof priced)[number]) => number) => priced.reduce((t, p) => t + Math.round(f(p) * 100), 0) / 100;
  const usual = sum(p => p.fullPrice);
  const sale = sum(p => p.salePrice ?? p.fullPrice);
  // While a sale is on, only promise the set savings that actually beat it.
  const salePct = Math.max(0, ...products.map(p => Math.round((1 - p.price / (p.fullPrice ?? p.price)) * 100)));
  const better = [...SERIES_TIERS].reverse().filter(t => t.percent > salePct);
  const line = !salePct ? SERIES_LINE
    : [`Sale: ${salePct}% off each`, ...better.map(t => `any ${t.min} or more get ${t.percent}% instead`)].join(' · ');
  const allIn = chosen.length > 0 && chosen.every(p => hasItem(p.slug));
  const toggle = (slug: string) => setPicked(x => (x.includes(slug) ? x.filter(s => s !== slug) : [...x, slug]));

  return (
    <section className="series-card" aria-labelledby={`series-${series.id}`}>
      <div className="series-eyebrow">{line}</div>
      <h2 id={`series-${series.id}`} className="series-title">Build your set: {series.name}</h2>
      <p className="series-why">Tap every {series.one} you want. The saving applies by itself.</p>
      <ul className="series-grid" style={{ ['--cols' as string]: products.length <= 6 ? products.length : 5 }}>
        {products.map(p => {
          const on = picked.includes(p.slug);
          return (
            <li key={p.slug} className={on ? 'series-item on' : 'series-item'}>
              <button type="button" aria-pressed={on} onClick={() => toggle(p.slug)}>
                <span className="series-img"><Image src={p.image} alt={p.name} fill sizes="(max-width: 600px) 45vw, 300px" style={{ objectFit: 'contain' }} /></span>
                <span className="series-name">{p.name}</span>
                <span className="series-pick">{on ? '✓ In your set' : '+ Add to set'} · £{money(p.price)}{p.price < (p.fullPrice ?? p.price) && <> <s>£{money(p.fullPrice!)}</s></>}</span>
              </button>
              {p.slug === current
                ? <span className="series-look">You’re looking at this one</span>
                : <Link href={`/products/${p.slug}`} className="series-look">Look inside →</Link>}
            </li>
          );
        })}
      </ul>
      <div className="series-buy">
        <div aria-live="polite">
          <PriceBreakdown usual={usual} sale={sale} pay={total} label={`${chosen.length} picked`} />
          {chosen.length < 2 && better.length > 0 && <div className="series-save">Pick {better[0].min - chosen.length} more to get {better[0].percent}% off</div>}
        </div>
        {allIn
          ? <Link href="/cart" className="btn-gold">In your cart · View cart →</Link>
          : <button type="button" className="btn-gold" disabled={!chosen.length} onClick={() => chosen.forEach(p => { if (!hasItem(p.slug)) addItem(p); })}>Add {chosen.length} to cart</button>}
      </div>
      <style>{`
        .series-card { background: var(--plum-mid); border: 1px solid var(--border-mid); border-radius: 18px; padding: 28px; box-shadow: 0 18px 40px rgba(0,0,0,0.18); }
        .series-eyebrow { font-family: var(--font-mono); font-weight: 500; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold); margin-bottom: 8px; }
        .series-title { font-family: var(--font-display); font-weight: 600; font-size: clamp(26px, 3vw, 34px); color: var(--cream); line-height: 1.1; margin-bottom: 8px; }
        .series-why { font-size: 16px; color: var(--cream-dim); line-height: 1.7; margin-bottom: 22px; }
        .series-grid { list-style: none; padding: 0; margin: 0 0 22px; display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 14px; }
        .series-item { display: flex; flex-direction: column; border: 2px solid var(--border); border-radius: 14px; padding: 10px; }
        .series-item.on { border-color: var(--gold); box-shadow: 0 8px 22px rgba(0,0,0,0.16); }
        .series-item button { display: flex; flex-direction: column; gap: 6px; background: none; border: 0; padding: 0; text-align: left; cursor: pointer; flex: 1; }
        .series-img { position: relative; display: block; width: 100%; aspect-ratio: 1; border-radius: 10px; overflow: hidden; background: var(--black); }
        .series-name { font-family: var(--font-display); font-weight: 600; font-size: 18px; line-height: 1.2; color: var(--cream); }
        .series-pick { font-family: var(--font-mono); font-weight: 500; font-size: 12px; color: var(--gold); margin-top: auto; }
        .series-look { font-size: 12px; color: var(--cream-muted); margin-top: 8px; }
        .series-buy { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; border-top: 1px solid var(--border); padding-top: 18px; }
        .series-save { font-family: var(--font-mono); font-weight: 500; font-size: 12px; color: var(--cream-muted); margin-top: 2px; }
        @media (max-width: 1100px) { .series-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @media (max-width: 600px) { .series-card { padding: 18px; } .series-grid { grid-template-columns: 1fr 1fr; gap: 10px; } .series-item { padding: 8px; } .series-buy .btn-gold { width: 100%; text-align: center; } }
      `}</style>
    </section>
  );
}
