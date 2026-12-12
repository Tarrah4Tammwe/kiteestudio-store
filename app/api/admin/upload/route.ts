import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { FILES_BUCKET, IMAGES_BUCKET, ensureBuckets, safeFileName, sbAdmin } from '@/lib/adminData';
import { PRODUCTS } from '@/lib/products';

// Gives the browser a one-time signed URL to upload straight to Supabase
// Storage (files can be far bigger than Vercel's 4.5 MB request limit).
// kind "download" -> private bucket (customers only ever get expiring links)
// kind "image"    -> public bucket (product photos shown on the shop)
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  const { slug, kind, filename } = await req.json();
  if (!PRODUCTS.some(p => p.slug === slug)) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  if (kind !== 'download' && kind !== 'image') return NextResponse.json({ error: 'Unknown upload type' }, { status: 400 });
  const name = safeFileName(String(filename || 'file'));
  if (kind === 'image' && !/\.(jpe?g|png|webp|gif|mp4|webm)$/i.test(name)) {
    return NextResponse.json({ error: 'Photos must be JPG, PNG, WebP or GIF (or an MP4/WebM video).' }, { status: 400 });
  }

  await ensureBuckets();
  const bucket = kind === 'download' ? FILES_BUCKET : IMAGES_BUCKET;
  const path = kind === 'download' ? `${slug}/${name}` : `${slug}/${Date.now()}-${name}`;
  const { data, error } = await sbAdmin.storage.from(bucket).createSignedUploadUrl(path, { upsert: true });
  if (error || !data) return NextResponse.json({ error: error?.message || 'Could not start the upload' }, { status: 500 });

  const publicUrl = kind === 'image' ? sbAdmin.storage.from(bucket).getPublicUrl(path).data.publicUrl : null;
  return NextResponse.json({ uploadUrl: data.signedUrl, path, publicUrl });
}
