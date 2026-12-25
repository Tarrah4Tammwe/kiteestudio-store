'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import LocalPrice from './LocalPrice';
import { money } from '@/lib/sale';
import type { Product } from '@/lib/products';

type Item = { product: Product; tag: string; why: string };

/** What goes with everything in the cart. Bundle partners already offered above are left out. */
export default function CartSuggestions({ cart, leaveOut, onAdd }: { cart: string[]; leaveOut: string[]; onAdd: (p: Product) => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const key = cart.join(',');
  useEffect(() => {
    if (!key) { setItems([]); return; }
    let old = false;
    fetch('/api/suggest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cart: key.split(',') }) })
      .then(r => r.json())
      .then(d => { if (!old) setItems(Array.isArray(d.items) ? d.items : []); })
      .catch(() => {});
    return () => { old = true; };
  }, [key]);

  const shown = items.filter(i => !cart.includes(i.product.slug) && !leaveOut.includes(i.product.slug)).slice(0, 3);
  if (!shown.length) return null;
  return (
    <section className="cart-more" aria-labelledby="cart-more-h">
      <h2 id="cart-more-h">Goes well with your order</h2>
      <div className="cart-more-row">
        {shown.map(({ product: p, tag, why }) => (
          <article key={p.slug} className="cart-more-card">
            <Link href={`/products/${p.slug}`} className="cart-more-img" tabIndex={-1} aria-hidden="true"><Image src={p.image} alt="" fill sizes="(max-width:600px) 96px, 320px" style={{ objectFit: 'cover' }} /></Link>
            <div className="cart-more-body">
              {cart.length > 1 && <div className="cart-more-tag">{tag}</div>}
              <h3><Link href={`/products/${p.slug}`}>{p.name}</Link></h3>
              <p>{why}</p>
              <div className="cart-more-foot">
                <span className="cart-more-price">£{money(p.price)} <LocalPrice gbp={p.price} /></span>
                <button type="button" className="btn-outline" onClick={() => onAdd(p)} aria-label={`Add ${p.name} to your cart`}>Add</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
