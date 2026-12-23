'use client';
import Link from 'next/link';
import LocalPrice from './LocalPrice';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FREEBIE_WELCOME_PERCENT } from '@/lib/offers';
import { readOffer, saveOffer } from '@/lib/readerOfferClient';

type Props = {
  guide: string;
  product: { slug: string; name: string; image: string; price: number; fullPrice: number; live: boolean };
  lead: string;
  points: string[];
  percent: number;
  freebie?: { id: string; title: string };
};

// The end of every guide: a personal lead-in to the one tool that does the
// guide's job, with the reader's discount claimed in one click and carried to
// the cart. Readers who aren't ready get a free next step instead.
export default function GuideBridge({ guide, product: p, lead, points, percent, freebie }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const href = `/products/${p.slug}`;
  // One offer per order: the reader discount comes off the normal price.
  const offerPrice = Math.round(p.fullPrice * (100 - percent)) / 100;
  const better = offerPrice < p.price;
  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

  async function claim() {
    setBusy(true);
    if (!readOffer()) {
      try {
        const res = await fetch('/api/reader-offer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ guide }) });
        if (res.ok) {
          const d = await res.json();
          saveOffer({ code: d.code, percent: d.percent, expires: d.expires, guide });
        }
      } catch { /* go to the product anyway */ }
    }
    router.push(`${href}?from=guide`);
  }

  return (
    <section id="next-step" className="guide-bridge" aria-labelledby="next-step-h">
      <div className="eyebrow">Your next step</div>
      <h2 id="next-step-h">Want something more practical?</h2>
      <p className="lead">{lead}</p>
      <div className="bridge-card">
        <Link href={href} className="bridge-img" aria-label={p.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt={p.name} loading="lazy" />
        </Link>
        <div>
          <div className="nm">{p.name}</div>
          <ul>{points.map(x => <li key={x}><span aria-hidden="true">✦</span>{x}</li>)}</ul>
          {p.live && p.price > 0 && !better ? (
            <>
              <div className="bridge-price">
                <strong>£{fmt(p.price)}</strong> <LocalPrice gbp={p.price} />
                <span>in today’s sale</span>
              </div>
              <Link href={href} className="btn-gold">See it →</Link>
              <p className="small">One payment, yours forever, works offline.</p>
            </>
          ) : p.live && p.price > 0 ? (
            <>
              <div className="bridge-price">
                <s>£{fmt(p.fullPrice)}</s> <strong>£{fmt(offerPrice)}</strong> <LocalPrice gbp={offerPrice} />
                <span>{percent}% off for guide readers</span>
              </div>
              <button type="button" className="btn-gold" onClick={claim} disabled={busy}>
                {busy ? `Saving your ${percent}%…` : `Claim ${percent}% off and see it`}
              </button>
              <p className="small">One payment, yours forever, works offline. Your code is saved on this device and applied in your cart for 7 days.</p>
            </>
          ) : (
            <Link href={href} className="btn-outline">See it →</Link>
          )}
        </div>
      </div>
      {freebie && (
        <p className="bridge-free">Not ready to buy? Start with the free <Link href={`/free/${freebie.id}`}>{freebie.title}</Link>. It’s yours by email, with {FREEBIE_WELCOME_PERCENT}% off your first order.</p>
      )}
    </section>
  );
}
