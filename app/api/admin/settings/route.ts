import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireAdmin } from '@/lib/adminAuth';
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  const { data, error } = await sb.from('site_settings').select('*');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const settings: Record<string, string> = {};
  // Only the simple settings: not stored records (support messages, product
  // edits, order locks) or secrets.
  const hidden = /^(support:|support_open:|custom:|custom_open:|custom_work$|referrer:|traffic:|fulfilled:|product_content:|ratelimit:|admin_password_hash$|admin_reset_nonce$|stripe_webhook_secret$|welcome:|sub:|newsletter_last$)/;
  (data || []).forEach((row: any) => { if (!hidden.test(row.key)) settings[row.key] = row.value; });
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  const { updates } = await req.json(); // { key: value, ... }
  const allowed = new Set(['gtm_id', 'meta_pixel_id', 'meta_capi_token', 'owner_email']);
  for (const k of Object.keys(updates || {})) if (!allowed.has(k)) delete updates[k];
  const upserts = Object.entries(updates).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }));
  const { error } = await sb.from('site_settings').upsert(upserts, { onConflict: 'key' });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
