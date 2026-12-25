'use client';
import { COMMITTEE, COMMITTEE_NAME } from '@/lib/committee';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/products';
import { useCart } from '@/lib/cartContext';

export default function AddToCartSection({ product: p }: { product: Product }) {
  const { addItem, hasItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState(false);

  const inCart = hasItem(p.slug);
  // In its first week only subscribers can buy it (checkout checks again).
  const [subscriber, setSubscriber] = useState(false);
  useEffect(() => {
    if (p.earlyUntil) fetch('/api/shelf/me').then(r => r.json()).then(d => setSubscriber(!!d.subscriber)).catch(() => {});
  }, [p.earlyUntil]);
  const buyable = p.price > 0 && (p.status === 'live' || (subscriber && !!p.earlyUntil));

  function handleAdd() {
    if (inCart || !buyable) return;
    setAdding(true);
    addItem(p);
    setTimeout(() => { setAdding(false); setToast(true); setTimeout(() => setToast(false), 3000); }, 400);
  }

  if (!buyable && p.earlyUntil && p.price > 0) {
    return (
      <div>
        <p style={{ marginBottom: 14 }}>The {COMMITTEE_NAME} can get this now. It opens to everyone on {new Date(p.earlyUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' })}.</p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link href="/shelf#join" className="btn-gold">Join free to get it now</Link>
          <Link href="/shelf/drawer" className="btn-outline">I’m already on the {COMMITTEE}</Link>
        </div>
      </div>
    );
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
