import { NextRequest, NextResponse } from 'next/server';

// Which currency to show an approximate price in, from the visitor's country
// (Vercel's own geo header, so no third-party IP lookup). Prices stay in GBP:
// this only adds a friendly "about $31" next to them for visitors abroad.
const EURO = ['AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK'];
const CURRENCY: Record<string, string> = {
  US: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'NZD', ZA: 'ZAR', NG: 'NGN', KE: 'KES', GH: 'GHS', IN: 'INR', SG: 'SGD', AE: 'AED',
  JP: 'JPY', HK: 'HKD', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', MX: 'MXN', BR: 'BRL', JM: 'JMD', TT: 'TTD', BB: 'BBD',
  ...Object.fromEntries(EURO.map(c => [c, 'EUR'])),
};

async function rates(): Promise<Record<string, number> | null> {
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/GBP', { next: { revalidate: 6 * 3600 } });
    const d = await r.json();
    return d?.result === 'success' ? d.rates : null;
  } catch { return null; }
}

export async function GET(req: NextRequest) {
  const country = (req.headers.get('x-vercel-ip-country') || '').toUpperCase();
  const currency = CURRENCY[country];
  const none = NextResponse.json({ currency: 'GBP', rate: 1 }, { headers: { 'Cache-Control': 'private, max-age=3600' } });
  if (!currency) return none;
  const r = await rates();
  const rate = r?.[currency];
  if (!rate) return none;
  return NextResponse.json({ currency, rate }, { headers: { 'Cache-Control': 'private, max-age=3600' } });
}
