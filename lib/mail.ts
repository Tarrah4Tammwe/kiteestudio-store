import { createClient } from '@supabase/supabase-js';

// Where shop emails come FROM. The address doesn't need an inbox, but its
// domain must be verified in Resend. Override with EMAIL_FROM in Vercel.
export const EMAIL_FROM = process.env.EMAIL_FROM || 'KiTee Studio <hello@kiteestudio.com>';

// The public contact address shown on the site (contact page, footer, shop
// data). It forwards to Tarrah's private inbox, which is never shown.
export const CONTACT_EMAIL = 'hello@kiteestudio.com';

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

// The shop owner's own inbox, for password resets and new-support-message
// alerts. Set in Admin › Shop settings (site_settings "owner_email"), or
// ADMIN_EMAIL in Vercel. Never shown to customers.
export async function ownerEmail(): Promise<string | null> {
  const { data } = await sb.from('site_settings').select('value').eq('key', 'owner_email').maybeSingle();
  const v = (data?.value || process.env.ADMIN_EMAIL || '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : null;
}

export const SITE_URL = process.env.NEXT_PUBLIC_URL || 'https://kiteestudio.com';
