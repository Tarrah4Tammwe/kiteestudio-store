import { createClient } from '@supabase/supabase-js';
import { PRODUCTS } from './products';
import { sectionLabel } from './catalog';
import { getLiveProducts } from './db';
import { loadAllContent } from './productContent';

export const sbAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export const FILES_BUCKET = 'product-files';     // private: customer downloads
export const IMAGES_BUCKET = 'product-images';   // public: product photos

export type DbProduct = {
  id: string;
  slug: string;
  name: string | null;
  status: string | null;
  price_gbp: number | null;
  sale_price_gbp: number | null;
  file_url: string | null;
};

export type AdminProduct = {
  slug: string;
  dbId: string | null;            // null = not set up in Supabase yet
  name: string;
  tagline: string;
  description: string;
  image: string;
  gallery: string[];
  features: string[];
  seoTitle: string;
  seoDescription: string;
  productType: string;
  categoryLabel: string;
  status: 'live' | 'coming-soon' | 'early';   // early = subscribers first, until earlyUntil
  earlyUntil?: string;
  price: number;                  // what the shop charges now
  basePrice: number | null;       // Admin price (before sale)
  salePrice: number | null;
  file: string | null;            // file name customers get, if any
  edited: boolean;                // has Admin word/picture edits
  missing: string[];              // what stops it selling well
};

export function fileName(fileUrl: string | null): string | null {
  if (!fileUrl) return null;
  const path = fileUrl.startsWith('storage:') ? fileUrl.slice(8) : fileUrl;
  return decodeURIComponent(path.split('/').pop() || path);
}

export function isPlaceholderImage(src: string) {
  return !src || /coming-soon/i.test(src);
}

// One merged view of every catalogue product for Admin: what the shop shows
// (catalogue + Admin edits + prices/status) plus the delivery file.
export async function loadAdminProducts(): Promise<AdminProduct[]> {
  const [live, { data: rows }, content] = await Promise.all([
    getLiveProducts(),
    sbAdmin.from('products').select('id, slug, name, status, price_gbp, sale_price_gbp, file_url'),
    loadAllContent(sbAdmin),
  ]);
  const bySlug = new Map<string, DbProduct>((rows || []).map((r: DbProduct) => [r.slug, r]));
  const baseBySlug = new Map(PRODUCTS.map(p => [p.slug, p]));

  return live.map(p => {
    const row = bySlug.get(p.slug);
    const base = baseBySlug.get(p.slug);
    const missing: string[] = [];
    if (!row?.file_url) missing.push('download file');
    // A plain web link (e.g. Google Drive) hands buyers a permanent address
    // they can share. Files uploaded in Admin are stored privately instead.
    else if (!row.file_url.startsWith('storage:')) missing.push('re-upload file (old link is not protected)');
    if (isPlaceholderImage(p.image)) missing.push('main photo');
    if (!(p.price > 0)) missing.push('price');
    if (!p.description?.trim()) missing.push('description');
    return {
      slug: p.slug,
      dbId: row?.id ?? null,
      name: p.name,
      tagline: p.tagline || '',
      description: p.description || '',
      image: p.image || '',
      gallery: p.gallery || [],
      features: p.features || [],
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      productType: p.productType,
      categoryLabel: sectionLabel(p),
      status: p.earlyUntil ? 'early' : p.status,
      earlyUntil: p.earlyUntil,
      price: p.price,
      basePrice: row?.price_gbp ?? base?.price ?? null,
      salePrice: row?.sale_price_gbp ?? null,
      file: fileName(row?.file_url ?? null),
      edited: content.has(p.slug),
      missing,
    };
  });
}

// Makes sure a catalogue product has its Supabase row (needed for prices,
// status and the download file). Returns the row id.
export async function ensureProductRow(slug: string): Promise<string | null> {
  const { data: existing } = await sbAdmin.from('products').select('id').eq('slug', slug).maybeSingle();
  if (existing?.id) return existing.id;
  const p = PRODUCTS.find(x => x.slug === slug);
  if (!p) return null;
  const niche = p.productType === 'template' ? 'website-templates'
    : p.productType === 'planner' ? 'general'
    : p.category === 'adhd-neurodivergent' ? 'audhd-mini-apps'
    : p.category === 'fitness-wellness' ? 'fitness-wellness' : 'general';
  const { data, error } = await sbAdmin.from('products').insert({
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    price: p.price,
    price_gbp: p.price,
    status: p.status,
    product_type: p.productType === 'template' ? 'website' : p.productType === 'planner' ? 'document' : 'app',
    category_label: p.categoryLabel,
    category_slug: p.categorySlug,
    // The table has older NOT NULL columns too; fill them the same way the
    // bulk import does so a brand-new product row can always be created.
    category: p.categorySlug || '',
    stripe_price_id: '',
    seo_title: '',
    seo_description: '',
    file_url: '',
    image_url: '',
    drive_folder_url: '',
    features: p.features || [],
    niche,
  }).select('id').single();
  if (error) { console.error('ensureProductRow', slug, error.message); return null; }
  return data.id;
}

export async function ensureBuckets() {
  const { data } = await sbAdmin.storage.listBuckets();
  const names = new Set((data || []).map(b => b.name));
  if (!names.has(FILES_BUCKET)) await sbAdmin.storage.createBucket(FILES_BUCKET, { public: false });
  if (!names.has(IMAGES_BUCKET)) await sbAdmin.storage.createBucket(IMAGES_BUCKET, { public: true });
}

export function safeFileName(name: string) {
  const clean = name.normalize('NFKD').replace(/[^\w.\- ]+/g, '').trim().replace(/\s+/g, '-');
  return (clean || 'file').slice(0, 120);
}
