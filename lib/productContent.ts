import type { SupabaseClient } from '@supabase/supabase-js';
import type { Product } from './products';

// Product words and pictures edited in Admin. Stored in the site_settings
// key/value table as JSON under "product_content:<slug>", so no database
// migration is needed. Only fields Tarrah has actually edited are stored;
// everything else keeps coming from the catalogue in lib/products.ts.
export const CONTENT_PREFIX = 'product_content:';

export type ProductContent = Partial<Pick<Product,
  'name' | 'tagline' | 'description' | 'image' | 'gallery' | 'video' | 'features' | 'seoTitle' | 'seoDescription'
>>;

const STRING_FIELDS = ['name', 'tagline', 'description', 'image', 'video', 'seoTitle', 'seoDescription'] as const;

// Keeps only known fields with sensible types/lengths, so a bad save can't
// break the storefront.
export function cleanContent(raw: unknown): ProductContent {
  const out: ProductContent = {};
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  for (const k of STRING_FIELDS) {
    const v = r[k];
    if (typeof v === 'string' && v.trim()) (out as Record<string, string>)[k] = v.trim().slice(0, 8000);
  }
  for (const k of ['gallery', 'features'] as const) {
    const v = r[k];
    if (Array.isArray(v)) {
      const list = v.filter((x): x is string => typeof x === 'string' && !!x.trim()).map(x => x.trim().slice(0, 2000)).slice(0, 30);
      if (list.length) out[k] = list;
    }
  }
  return out;
}

export async function loadAllContent(sb: SupabaseClient): Promise<Map<string, ProductContent>> {
  const map = new Map<string, ProductContent>();
  const { data, error } = await sb.from('site_settings').select('key, value').like('key', `${CONTENT_PREFIX}%`);
  if (error || !data) return map;
  for (const row of data as { key: string; value: string }[]) {
    try { map.set(row.key.slice(CONTENT_PREFIX.length), cleanContent(JSON.parse(row.value))); } catch { /* ignore bad row */ }
  }
  return map;
}

export async function saveContent(sb: SupabaseClient, slug: string, content: ProductContent) {
  const clean = cleanContent(content);
  return sb.from('site_settings').upsert(
    { key: `${CONTENT_PREFIX}${slug}`, value: JSON.stringify(clean), updated_at: new Date().toISOString() },
    { onConflict: 'key' },
  );
}
