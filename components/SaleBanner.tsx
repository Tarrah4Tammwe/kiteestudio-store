import Link from 'next/link';
import { SALE } from '@/lib/sale';

// The strip above the menu while the sale runs. One real end date, no
// countdown. Its height is --sale-h (globals.css).
export default function SaleBanner() {
  return (
    <div className="sale-banner">
      <p>
        <strong>{SALE.name}: {SALE.percent}% off</strong> until {SALE.endLabel}. New releases not included.{' '}
        <Link href="/shop">Shop the sale →</Link>
      </p>
    </div>
  );
}
