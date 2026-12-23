import { createClient } from '@supabase/supabase-js';
import { PRODUCTS, type Product } from './products';
import { loadAllContent } from './productContent';
import { saleIsOn } from './sale';
import { seasonalSalePrice } from './salePricing';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

type DbProductRow = {
  slug: string;
  price_gbp: number | null;
  sale_price_gbp: number | null;
  stripe_price_id: string | null;
  status: string | null;
};

// Price, sale price, Stripe price ID and live/draft status are managed from
// Admin -> Products and live in Supabase. Everything else (name, images,
// features, copy) comes from the curated catalogue in products.ts, with any
// edits made in Admin -> Products laid over it (see lib/productContent.ts).
// This overlays the admin-managed fields onto that catalogue by slug, so
// changing a price in the admin panel takes effect on the storefront
// immediately with no redeploy. Falls back to the static catalogue
// untouched if Supabase is unreachable or a product has no matching row yet.
export async function getLiveProducts(): Promise<Product[]> {
  try {
    const [{ data, error }, content] = await Promise.all([
      supabase.from('products').select('slug, price_gbp, sale_price_gbp, stripe_price_id, status'),
      loadAllContent(supabase),
    ]);
    if (error || !data) return PRODUCTS.map(applySale);

    const bySlug = new Map<string, DbProductRow>(data.map((row: DbProductRow) => [row.slug, row]));

    return PRODUCTS.map(base => {
      // Words and pictures edited in Admin (only the fields actually edited).
      const p = { ...base, ...(content.get(base.slug) || {}) };
      const row = bySlug.get(p.slug);
      if (!row) return applySale(p);
      return applySale({
        ...p,
        price: row.sale_price_gbp ?? row.price_gbp ?? p.price,
        fullPrice: row.price_gbp ?? p.price,
        salePrice: row.sale_price_gbp,
        priceId: row.stripe_price_id || p.priceId,
        status: (row.status === 'live' || row.status === 'coming-soon') ? row.status : p.status,
      });
    });
  } catch {
    return PRODUCTS.map(applySale);
  }
}

// While the sale runs, `price` is the sale price everywhere it is read: shop,
// feed, search data, cart and checkout.
function applySale(p: Product): Product {
  if (!saleIsOn()) return p;
  const fullPrice = p.fullPrice ?? p.price;
  const salePrice = seasonalSalePrice(p.slug, fullPrice, p.salePrice ?? null);
  return salePrice == null ? p : { ...p, fullPrice, salePrice, price: salePrice };
}

export async function getLiveProductBySlug(slug: string): Promise<Product | undefined> {
  const products = await getLiveProducts();
  return products.find(p => p.slug === slug);
}

// What the pricing rules in lib/bundles.ts need to know about a product.
export function pricedItem(p: Product) {
  const fullPrice = p.fullPrice ?? p.price;
  const salePrice = p.salePrice ?? null;
  return { slug: p.slug, name: p.name, fullPrice, salePrice, seasonal: saleIsOn() && salePrice != null };
}
