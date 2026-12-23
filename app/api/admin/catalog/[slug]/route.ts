import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { ensureProductRow, loadAdminProducts, sbAdmin } from '@/lib/adminData';
import { setEarly } from '@/lib/early';
import { PRODUCTS } from '@/lib/products';
import { CONTENT_PREFIX, cleanContent, saveContent, type ProductContent } from '@/lib/productContent';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { slug } = await params;
  const product = (await loadAdminProducts()).find(p => p.slug === slug);
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  return NextResponse.json({ product });
}

const num = (v: unknown) => (v === null || v === '' || v === undefined ? null : Number(v));

// Saves everything from the product page in one go: words and pictures
// (kept as Admin edits over the catalogue), price, sale price and status.
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { slug } = await params;
  const base = PRODUCTS.find(p => p.slug === slug);
  if (!base) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

  const body = await req.json();

  // Content: store only the fields that differ from the catalogue, so later
  // catalogue improvements still show for anything Tarrah hasn't changed.
  if (body.content) {
    const incoming = cleanContent(body.content);
    const diff: ProductContent = {};
    for (const [k, v] of Object.entries(incoming) as [keyof ProductContent, any][]) {
      if (JSON.stringify(v) !== JSON.stringify((base as any)[k] ?? (Array.isArray(v) ? [] : ''))) (diff as any)[k] = v;
    }
    if (Object.keys(diff).length) {
      const { error } = await saveContent(sbAdmin, slug, diff);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    } else {
      await sbAdmin.from('site_settings').delete().eq('key', `${CONTENT_PREFIX}${slug}`);
    }
  }

  const updates: Record<string, unknown> = {};
  if ('price' in body) {
    const v = num(body.price);
    if (v === null || !(v > 0) || v > 10000) return NextResponse.json({ error: 'Please enter a price above £0.' }, { status: 400 });
    updates.price_gbp = Math.round(v * 100) / 100;
  }
  if ('salePrice' in body) {
    const v = num(body.salePrice);
    if (v !== null && (!(v > 0) || (updates.price_gbp && v >= (updates.price_gbp as number)))) {
      return NextResponse.json({ error: 'The sale price must be lower than the normal price (or leave it empty).' }, { status: 400 });
    }
    updates.sale_price_gbp = v === null ? null : Math.round(v * 100) / 100;
  }
  if ('status' in body) {
    if (!['live', 'coming-soon', 'early'].includes(body.status)) return NextResponse.json({ error: 'Unknown status' }, { status: 400 });
    updates.status = body.status === 'coming-soon' ? 'coming-soon' : 'live';
  }
  if (Object.keys(updates).length) {
    const id = await ensureProductRow(slug);
    if (!id) return NextResponse.json({ error: 'Could not set this product up in the database.' }, { status: 500 });
    // The subscriber week starts before the product goes live and ends after any
    // other change, so it never opens to everyone by accident.
    const early = async (on: boolean) => setEarly(sbAdmin, slug, on).then(() => null, (e: Error) => NextResponse.json({ error: e.message }, { status: 500 }));
    if (body.status === 'early') { const err = await early(true); if (err) return err; }
    const { error } = await sbAdmin.from('products').update(updates).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if ('status' in body && body.status !== 'early') { const err = await early(false); if (err) return err; }
  }

  const product = (await loadAdminProducts()).find(p => p.slug === slug);
  return NextResponse.json({ product });
}
