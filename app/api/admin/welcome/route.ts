import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { PRODUCTS } from '@/lib/products';
import { DEFAULT_WELCOME, cleanWelcome, getWelcome, resetWelcome, saveWelcome } from '@/lib/welcome';

export const dynamic = 'force-dynamic';
const known = (slug: unknown): slug is string => typeof slug === 'string' && PRODUCTS.some(p => p.slug === slug);

// The "Start here" message for one product (shown in the download email and
// on the thank-you page).
export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const slug = req.nextUrl.searchParams.get('slug');
  if (!known(slug)) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  const { welcome, edited } = await getWelcome(slug);
  return NextResponse.json({ welcome, edited, hasDraft: !!DEFAULT_WELCOME[slug] });
}

// Save (or switch off with { off: true }).
export async function PUT(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { slug, welcome, off } = await req.json();
  if (!known(slug)) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  const w = off ? null : cleanWelcome(welcome);
  const { error } = await saveWelcome(slug, w);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ welcome: w, edited: true });
}

// Go back to the original draft.
export async function DELETE(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const slug = req.nextUrl.searchParams.get('slug');
  if (!known(slug)) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  await resetWelcome(slug);
  const { welcome } = await getWelcome(slug);
  return NextResponse.json({ welcome, edited: false });
}
