import { money } from '@/lib/sale';
import LocalPrice from '@/components/LocalPrice';

// The sum behind a together price, one line per step, so it can be checked at
// a glance: usual price, what the sale alone would cost, and what you pay.
// (Tarrah, 26 Dec: "this maths doesn't make sense to me".)
export default function PriceBreakdown({ usual, sale, pay, label }: { usual: number; sale: number; pay: number; label: string }) {
  const onSale = sale < usual;
  const beatsSale = onSale && pay < sale;
  return (
    <div className="sum">
    <dl>
      {pay < usual && <div><dt>Usual price</dt><dd><s>£{money(usual)}</s></dd></div>}
      {beatsSale && <div><dt>In the sale, one by one</dt><dd><s>£{money(sale)}</s></dd></div>}
      <div className="sum-pay"><dt>{label}</dt><dd>£{money(pay)} <LocalPrice gbp={pay} /></dd></div>
      {pay < usual && (
        <div className="sum-save"><dt>You save</dt><dd>£{money(Math.round((usual - pay) * 100) / 100)}</dd></div>
      )}
    </dl>
      {beatsSale && <p className="sum-note">That’s £{money(Math.round((sale - pay) * 100) / 100)} less than the sale price.</p>}
      <style>{`
        .sum dl { margin: 0; }
        .sum-note { margin: 4px 0 0; font-size: 13px; color: var(--cream-dim); }
        .sum { margin: 0; min-width: 280px; }
        .sum dl > div { display: flex; justify-content: space-between; align-items: baseline; gap: 20px; padding: 2px 0; }
        .sum dt, .sum dd { margin: 0; font-family: var(--font-mono); font-weight: 500; font-size: 13px; color: var(--cream-muted); text-align: right; }
        .sum dt { text-align: left; }
        .sum .sum-pay dt, .sum .sum-pay dd { font-family: var(--font-display); font-weight: 600; font-size: 28px; color: var(--gold); }
        .sum .sum-save dt, .sum .sum-save dd { color: var(--cream); }
        @media (max-width: 600px) { .sum { min-width: 0; width: 100%; } }
      `}</style>
    </div>
  );
}
