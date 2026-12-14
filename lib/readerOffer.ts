import crypto from 'crypto';
import { sbAdmin } from './adminData';

// Guide reader offer: someone who reads a guide and clicks through to the
// tool it recommends gets their own single-use code, applied automatically
// in the cart. Codes start READER- so they stay out of Admin's Codes list,
// and the guide they came from rides along to Stripe for attribution.
export const READER_PERCENT = 15;
export const READER_DAYS = 7;
export const READER_PREFIX = 'READER-';

export async function createReaderCode(): Promise<{ code: string; expires: string }> {
  const expires = new Date(Date.now() + READER_DAYS * 86400_000).toISOString();
  for (let i = 0; i < 5; i++) {
    const code = READER_PREFIX + crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
    const { error } = await sbAdmin.from('discount_codes').insert({
      code, type: 'percent', value: READER_PERCENT, active: true, max_uses: 1, expires_at: expires,
    });
    if (!error) return { code, expires };
  }
  throw new Error('Could not create a reader code');
}
