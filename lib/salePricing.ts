// Server side of the sale: which prices change, and the subscribers' early code.
import crypto from 'crypto';
import { earlyIsOn, salePriceOf } from './sale';
import { SALE_SLUGS } from './saleProducts';
import type { PricedItem } from './bundles';

// The repository is public, so only a fingerprint of the early code is kept here.
const EARLY_HASH = '99dece67cbe76adfbcab814ca83d26306c3977360f8ad907acc9006b70028104';

export const isEarlyCode = (raw: string) =>
  crypto.createHash('sha256').update(raw.trim().toUpperCase()).digest('hex') === EARLY_HASH;

/** The sale price for a product, keeping an Admin sale price if that's lower. */
export function seasonalSalePrice(slug: string, full: number, current: number | null): number | null {
  if (!SALE_SLUGS.has(slug) || !(full > 0)) return current;
  const sale = salePriceOf(full);
  return current != null && current < sale ? current : sale;
}

export function withEarlyAccess(item: PricedItem, code: string, now = Date.now()): PricedItem {
  if (!earlyIsOn(now) || !isEarlyCode(code) || !SALE_SLUGS.has(item.slug)) return item;
  return { ...item, salePrice: seasonalSalePrice(item.slug, item.fullPrice, item.salePrice ?? null), seasonal: true };
}
