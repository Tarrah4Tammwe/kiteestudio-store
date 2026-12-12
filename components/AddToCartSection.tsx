'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/lib/products';
import { useCart } from '@/lib/cartContext';

export default function AddToCartSection({ product: p }: { product: Product }) {
  const { addItem, hasItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState(false);

  const inCart = hasItem(p.slug);
  const buyable = p.status === 'live' && p.price > 0;

  function handleAdd() {
    if (inCart || !buyable) return;
    setAdding(true);
    addItem(p);
    setTimeout(() => { setAdding(false); setToast(true); setTimeout(() => setToast(false), 3000); }, 400);
  }

  // Coming-soon products can't be bought: no cart button, just a clear label.
  if (!buyable) {
    return (
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button disabled className="btn-gold" aria-disabled="true">Coming Soon</button>
        <Link href="/shop" className="btn-outline">Browse what&apos;s available →</Link>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button onClick={handleAdd} disabled={inCart || adding} className="btn-gold">
          {adding ? 'Adding...' : inCart ? '✓ In Cart' : 'Add to Cart'}
        </button>
        {inCart && <Link href="/cart" className="btn-outline">View Cart →</Link>}
      </div>
      <div className={`toast${toast ? ' show' : ''}`}>{p.name} added to cart</div>
    </>
  );
}
