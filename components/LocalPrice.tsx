'use client';
import { useEffect, useState } from 'react';

// "≈ $31": a visitor abroad sees roughly what a GBP price is in their own
// currency. Shown next to the £ price, never instead of it. Stripe checkout
// can then charge in their currency (Adaptive Pricing, set in Stripe).
type Local = { currency: string; rate: number };
const KEY = 'kt-local-currency';
let pending: Promise<Local> | null = null;

function load(): Promise<Local> {
  if (pending) return pending;
  try {
    const c = sessionStorage.getItem(KEY);
    if (c) return (pending = Promise.resolve(JSON.parse(c)));
  } catch { /* private mode */ }
  pending = fetch('/api/locale').then(r => r.json()).then((l: Local) => {
    try { sessionStorage.setItem(KEY, JSON.stringify(l)); } catch { /* ignore */ }
    return l;
  }).catch(() => ({ currency: 'GBP', rate: 1 }));
  return pending;
}

export function useLocalCurrency() {
  const [l, setL] = useState<Local | null>(null);
  useEffect(() => { let on = true; load().then(x => on && setL(x)); return () => { on = false; }; }, []);
  const abroad = !!l && l.currency !== 'GBP';
  const format = (gbp: number) => {
    if (!l || !abroad) return null;
    const v = gbp * l.rate;
    // Round so it reads as an approximation: whole units, and to the nearest
    // 10 for big numbers.
    const rounded = v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v);
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: l.currency, maximumFractionDigits: 0 }).format(rounded); }
    catch { return null; }
  };
  return { abroad, format, currency: l?.currency };
}

export default function LocalPrice({ gbp, prefix = '≈ ', className = 'local-price' }: { gbp: number; prefix?: string; className?: string }) {
  const { format } = useLocalCurrency();
  const s = gbp > 0 ? format(gbp) : null;
  if (!s) return null;
  return <span className={className} title="Approximate, in your currency">{prefix}{s}</span>;
}
