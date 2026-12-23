'use client';
import { useEffect, useState } from 'react';
import { readOffer, type StoredOffer } from '@/lib/readerOfferClient';

// Product page reminder that a guide reader's discount is waiting in the cart.
export default function OfferNote({ price, fullPrice = price }: { price: number; fullPrice?: number }) {
  const [o, setO] = useState<StoredOffer | null>(null);
  useEffect(() => setO(readOffer()), []);
  if (!o || !(price > 0)) return null;
  // One offer per order: the reader discount comes off the normal price, and
  // only shows when it beats today's price.
  const now = Math.round(fullPrice * (100 - o.percent)) / 100;
  if (now >= price) return null;
  const ends = new Date(o.expires).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  return (
    <p className="offer-note">
      <span aria-hidden="true">✦</span> Guide reader offer: <strong>£{Number.isInteger(now) ? now : now.toFixed(2)}</strong> with your {o.percent}% off. It’s applied automatically in your cart, until {ends}.
    </p>
  );
}
