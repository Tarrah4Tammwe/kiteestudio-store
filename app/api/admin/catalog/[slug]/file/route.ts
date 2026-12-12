import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { FILES_BUCKET, ensureProductRow, sbAdmin } from '@/lib/adminData';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ slug: string }> };

// After an upload: attach the file to the product, so every buyer (past and
// future) downloads this one.
export async function POST(req: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { slug } = await params;
  const { path } = await req.json();
  if (typeof path !== 'string' || !path.startsWith(`${slug}/`) || path.includes('..')) {
    return NextResponse.json({ error: 'Bad file path' }, { status: 400 });
  }
  const folder = path.slice(0, path.lastIndexOf('/'));
  const file = path.slice(path.lastIndexOf('/') + 1);
  const { data: list } = await sbAdmin.storage.from(FILES_BUCKET).list(folder, { search: file });
  if (!list?.some(o => o.name === file)) return NextResponse.json({ error: 'The upload did not finish. Please try again.' }, { status: 400 });

  const id = await ensureProductRow(slug);
  if (!id) return NextResponse.json({ error: 'Could not set this product up in the database.' }, { status: 500 });
  const { error } = await sbAdmin.from('products').update({ file_url: `storage:${path}` }).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, file: file });
}

// "Download to check": opens the exact file customers get.
export async function GET(req: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { slug } = await params;
  const { data: row } = await sbAdmin.from('products').select('file_url').eq('slug', slug).maybeSingle();
  const fileUrl = row?.file_url;
  if (!fileUrl) return NextResponse.json({ error: 'No file attached yet' }, { status: 404 });
  if (!fileUrl.startsWith('storage:')) return NextResponse.redirect(fileUrl, 302);
  const path = fileUrl.slice(8);
  const { data, error } = await sbAdmin.storage.from(FILES_BUCKET).createSignedUrl(path, 120, { download: path.split('/').pop() });
  if (error || !data) return NextResponse.json({ error: 'File not found in storage' }, { status: 404 });
  return NextResponse.redirect(data.signedUrl, 302);
}
