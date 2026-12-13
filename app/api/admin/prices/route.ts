import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { ensureProductRow, sbAdmin } from '@/lib/adminData';
import { PRODUCTS } from '@/lib/products';
import { PRICE_LIST, PRICE_LIST_NAME } from '@/lib/priceList';

export const dynamic = 'force-dynamic';

type Change = { slug: string; name: string; from: number | null; to: number; sale: number | null; clearsSale: boolean };

// Products whose saved price differs from the approved price list.
async function pending(): Promise<Change[]> {
  const { data } = await sbAdmin.from('products').select('slug, price_gbp, sale_price_gbp');
  const rows = new Map((data || []).map((r: { slug: string; price_gbp: number | null; sale_price_gbp: number | null }) => [r.slug, r]));
  const out: Change[] = [];
  for (const [slug, to] of Object.entries(PRICE_LIST)) {
    const p = PRODUCTS.find(x => x.slug === slug);
    if (!p) continue;
    const row = rows.get(slug);
    const from = row?.price_gbp ?? null;
    if (from !== null && Number(from) === to) continue;
    const sale = row?.sale_price_gbp ?? null;
    out.push({ slug, name: p.name, from: from === null ? null : Number(from), to, sale, clearsSale: sale !== null && Number(sale) >= to });
  }
  return out;
}

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  return NextResponse.json({ name: PRICE_LIST_NAME, changes: await pending() });
}

// Applies the list. Only the normal price changes. A sale price is kept,
// unless it would now be the same as or higher than the new price.
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const changes = await pending();
  const results: { slug: string; ok: boolean; error?: string }[] = [];
  for (const c of changes) {
    const id = await ensureProductRow(c.slug);
    if (!id) { results.push({ slug: c.slug, ok: false, error: 'Could not set this product up in the database.' }); continue; }
    const updates: Record<string, unknown> = { price_gbp: c.to, price: c.to };
    if (c.clearsSale) updates.sale_price_gbp = null;
    const { error } = await sbAdmin.from('products').update(updates).eq('id', id);
    results.push(error ? { slug: c.slug, ok: false, error: error.message } : { slug: c.slug, ok: true });
  }
  return NextResponse.json({ results });
}
