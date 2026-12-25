import { NextRequest, NextResponse } from 'next/server';
import { canBuy, getLiveProducts, pricedItem } from '@/lib/db';
import { subscriberFrom } from '@/lib/drawer';
import { withEarlyAccess } from '@/lib/salePricing';

// The cart asks here for today's real prices (normal and sale) of what's in
// it, so the bundle / sale / code comparison it shows (lib/bundles.ts) uses
// the same numbers checkout will charge. Prices only: no codes are checked
// here, so there's nothing to guess.
export async function POST(req: NextRequest) {
  const { slugs, code } = await req.json().catch(() => ({ slugs: [] }));
  const early = typeof code === 'string' ? code : '';
  if (!Array.isArray(slugs)) return NextResponse.json({ items: [] });
  const wanted = [...new Set(slugs.filter((s): s is string => typeof s === 'string'))].slice(0, 50);
  const catalogue = await getLiveProducts();
  const subscriber = catalogue.some(p => p.earlyUntil && wanted.includes(p.slug)) && !!(await subscriberFrom(req));
  const items = wanted.flatMap(slug => {
    const p = catalogue.find(x => x.slug === slug);
    if (!p) return [];
    return [{ ...withEarlyAccess(pricedItem(p), early), price: p.price, buyable: canBuy(p, subscriber) }];
  });
  return NextResponse.json({ items });
}
