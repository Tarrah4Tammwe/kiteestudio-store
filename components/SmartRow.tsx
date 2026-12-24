'use client';
import { useEffect, useState } from 'react';
import ProductCard from './ProductCard';
import { useCart } from '@/lib/cartContext';
import type { Product } from '@/lib/products';

// What someone told Help me choose, kept for this visit only (this tab, this
// device), so the suggestions they see next follow on from it.
const KEY = 'kt-needs';
export function rememberNeeds(needs: string[]) {
  try { if (needs.length) sessionStorage.setItem(KEY, JSON.stringify(needs)); } catch { /* private mode */ }
}
export function recallNeeds(): string[] {
  try { const n = JSON.parse(sessionStorage.getItem(KEY) || '[]'); return Array.isArray(n) ? n : []; } catch { return []; }
}

export type RowItem = { product: Product; tag: string; why: string; needs: string[] };

/** A row of suggestions. The page picks more than fit, so anything already in the cart can make way. */
export default function SmartRow({ items, show = 5 }: { items: RowItem[]; show?: number }) {
  const { hasItem } = useCart();
  const [needs, setNeeds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { setNeeds(recallNeeds()); setReady(true); }, []);

  let row = items;
  if (ready) {
    row = items.filter(i => !hasItem(i.product.slug));
    if (row.length < 3) row = items;
    if (needs.length) row = [...row.filter(i => i.needs.some(n => needs.includes(n))), ...row.filter(i => !i.needs.some(n => needs.includes(n)))];
  }
  row = row.slice(0, show);
  return (
    <div className={`related-grid has-${row.length}`}>
      {row.map(i => <ProductCard key={i.product.slug} product={i.product} note={{ tag: i.tag, why: i.why }} />)}
    </div>
  );
}
