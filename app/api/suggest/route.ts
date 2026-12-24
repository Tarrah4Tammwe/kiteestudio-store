import { NextRequest, NextResponse } from 'next/server';
import { getLiveProducts } from '@/lib/db';
import { goesWith } from '@/lib/suggest';

// What goes with everything in the cart (lib/suggest.ts), from today's live
// products. A few spares are included so the cart can skip any it already offers.
export async function POST(req: NextRequest) {
  const { cart } = await req.json().catch(() => ({ cart: [] }));
  if (!Array.isArray(cart)) return NextResponse.json({ items: [] });
  const slugs = new Set(cart.filter((s): s is string => typeof s === 'string').slice(0, 50));
  const all = await getLiveProducts();
  const items = goesWith(all.filter(p => slugs.has(p.slug)), all, { n: 6 })
    .map(({ product, tag, why }) => ({ product: { ...product, description: '', features: [], gallery: undefined }, tag, why }));
  return NextResponse.json({ items });
}
