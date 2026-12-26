'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import type { Product } from '@/lib/products';
import type { Bundle } from '@/lib/bundles';
import { useCart } from '@/lib/cartContext';
import PriceBreakdown from '@/components/PriceBreakdown';

// "Better together": two products that belong together, both whole and
// visible, the honest price for each, the together price, and one button that
// puts both in the cart. The saving applies itself at checkout.
export default function BundleOfferCard({ bundle, products, heading = 'Better together' }: { bundle: Bundle; products: Product[]; heading?: string }) {
  const { addItem, hasItem } = useCart();
  const [added, setAdded] = useState(false);
  const pennies = (n: number) => Math.round(n * 100);
  // What buying them one by one costs today (sale prices included).
  const apart = products.reduce((s, p) => s + pennies(p.price), 0);
  const together = products.reduce((s, p) => s + Math.round(pennies(p.fullPrice ?? p.price) * (100 - bundle.percent) / 100), 0);
  const fmt = (p: number) => { const n = p / 100; return Number.isInteger(n) ? String(n) : n.toFixed(2); };
  const usual = products.reduce((s, p) => s + pennies(p.fullPrice ?? p.price), 0);
  // One offer per order: the pair price or the sale, whichever is lower.
  const pay = Math.min(together, apart);
  const onSale = apart < usual;
  const salePct = Math.round((1 - apart / usual) * 100);
  const headline = together >= apart ? 'the sale is already the best price'
    : onSale ? `${bundle.percent}% off when you buy both, instead of the sale’s ${salePct}%`
    : `${bundle.percent}% off when you buy both`;
  const allIn = products.every(p => hasItem(p.slug));

  function addBoth() {
    products.forEach(p => { if (!hasItem(p.slug)) addItem(p); });
    setAdded(true);
  }

  return (
    <section className="bundle-card" aria-labelledby={`bundle-${bundle.id}`}>
      <div className="bundle-eyebrow">{heading} · {headline}</div>
      <h2 id={`bundle-${bundle.id}`} className="bundle-title">{bundle.name}</h2>
      <p className="bundle-why">{bundle.why}</p>
      <div className="bundle-items" style={{ gridTemplateColumns: products.map(() => 'minmax(0, 1fr)').join(' auto ') }}>
        {products.flatMap((p, i) => [
          ...(i > 0 ? [<span key={`plus-${p.slug}`} className="bundle-plus" aria-hidden="true">+</span>] : []),
          <Link key={p.slug} href={`/products/${p.slug}`} className="bundle-item">
            <span className="bundle-img"><Image src={p.image} alt={p.name} fill sizes="(max-width: 600px) 45vw, 440px" style={{ objectFit: 'contain' }} /></span>
            <span className="bundle-name">{p.name}</span>
            <span className="bundle-price">
              £{fmt(pennies(p.price))} on its own
              {p.price < (p.fullPrice ?? p.price) && <> <s>£{fmt(pennies(p.fullPrice!))}</s></>}
            </span>
          </Link>,
        ])}
      </div>
      <div className="bundle-buy">
        <PriceBreakdown usual={usual / 100} sale={apart / 100} pay={pay / 100} label="Both together" />
        {allIn
          ? <Link href="/cart" className="btn-gold">{added ? 'Both added · View cart →' : 'Both in your cart · View cart →'}</Link>
          : <button onClick={addBoth} className="btn-gold">Add both · £{fmt(pay)}</button>}
      </div>
      <style>{`
        .bundle-card { background: var(--plum-mid); border: 1px solid var(--border-mid); border-radius: 18px; padding: 28px; box-shadow: 0 18px 40px rgba(0,0,0,0.18); }
        .bundle-eyebrow { font-family: var(--font-mono); font-weight: 500; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold); margin-bottom: 8px; }
        .bundle-title { font-family: var(--font-display); font-weight: 600; font-size: clamp(26px, 3vw, 34px); color: var(--cream); line-height: 1.1; margin-bottom: 8px; }
        .bundle-why { font-size: 16px; color: var(--cream-dim); line-height: 1.7; margin-bottom: 22px; max-width: 560px; }
        .bundle-items { display: grid; align-items: start; gap: 14px; margin-bottom: 22px; }
        .bundle-plus { font-family: var(--font-display); font-size: 34px; font-weight: 600; color: var(--gold); align-self: center; margin-top: -40px; }
        .bundle-item { display: flex; flex-direction: column; gap: 6px; min-width: 0; text-decoration: none; }
        .bundle-img { position: relative; width: 100%; aspect-ratio: 1; border-radius: 12px; overflow: hidden; background: var(--black); border: 1px solid var(--border); }
        .bundle-name { font-family: var(--font-display); font-weight: 600; font-size: 18px; color: var(--cream); line-height: 1.2; }
        .bundle-price { font-family: var(--font-mono); font-weight: 500; font-size: 12px; color: var(--cream-muted); }
        .bundle-buy { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; border-top: 1px solid var(--border); padding-top: 18px; }
        @media (max-width: 600px) { .bundle-card { padding: 20px; } .bundle-buy .btn-gold { width: 100%; text-align: center; } }
      `}</style>
    </section>
  );
}
