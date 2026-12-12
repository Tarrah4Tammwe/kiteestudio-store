import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { ensureProductRow, loadAdminProducts } from '@/lib/adminData';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  return NextResponse.json({ products: await loadAdminProducts() });
}

// "Set them up": creates the Supabase row for every catalogue product that
// doesn't have one yet, so prices, status and files can be managed.
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const products = await loadAdminProducts();
  let created = 0, failed = 0;
  for (const p of products.filter(x => !x.dbId)) {
    (await ensureProductRow(p.slug)) ? created++ : failed++;
  }
  return NextResponse.json({ created, failed });
}
