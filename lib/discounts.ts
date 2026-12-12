import type { SupabaseClient } from '@supabase/supabase-js';

export type DiscountCode = {
  id: string | number;
  code: string;
  type: 'percent' | 'fixed' | string;
  value: number;
  active: boolean;
  expires_at: string | null;
  max_uses: number | null;
  uses_count: number | null;
};

// Shared by the cart's "Apply" check and by checkout, so both agree on
// whether a code is valid.
export async function findDiscountCode(
  sb: SupabaseClient,
  raw: string,
): Promise<{ ok: true; code: DiscountCode } | { ok: false; error: string }> {
  const code = raw.trim().toUpperCase();
  if (!code || code.length > 64) return { ok: false, error: 'Invalid or expired code' };

  const { data, error } = await sb.from('discount_codes')
    .select('*').eq('code', code).eq('active', true).maybeSingle();
  if (error || !data) return { ok: false, error: 'Invalid or expired code' };
  const d = data as DiscountCode;
  if (d.expires_at && new Date(d.expires_at) < new Date()) return { ok: false, error: 'Code has expired' };
  if (d.max_uses && (d.uses_count ?? 0) >= d.max_uses) return { ok: false, error: 'Code usage limit reached' };
  if (!(Number(d.value) > 0)) return { ok: false, error: 'Invalid or expired code' };
  return { ok: true, code: d };
}
