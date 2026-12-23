// The New Year Reset sale (Tarrah, 23 Dec 2026): 20% off from Boxing Day to
// 18 January, subscribers from Christmas Eve. Times are UK time, which is UTC
// all winter. It turns itself on and off; nothing to remember.
//
// It works like any sale price, so the one-offer-per-order rule in
// lib/bundles.ts covers it: a bundle or code replaces it, never adds to it.
export const SALE = {
  name: 'New Year Reset',
  percent: 20,
  early: Date.parse('2026-12-24T00:00:00Z'),
  start: Date.parse('2026-12-26T00:00:00Z'),
  end: Date.parse('2027-01-19T00:00:00Z'),
  endLabel: 'Monday 18 January',
};

export const saleIsOn = (now = Date.now()) => now >= SALE.start && now < SALE.end;
export const earlyIsOn = (now = Date.now()) => now >= SALE.early && now < SALE.start;

export const salePriceOf = (full: number) => Math.round(Math.round(full * 100) * (100 - SALE.percent) / 100) / 100;

// "£20" or "£15.20", never "£15.2".
export const money = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
