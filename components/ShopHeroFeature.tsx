'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import LocalPrice from './LocalPrice';

export type FeatureItem = { slug: string; name: string; price: number; image: string; line: string };

// Shop hero: one bold, colourful product shown whole and big (square listing
// image, never cropped), with two more fanned behind it. Tap a card behind to
// bring it forward. Rotates gently, but holds still in Low Spoon Mode, for
// reduced motion, and while the pointer is over it.
export default function ShopHeroFeature({ items }: { items: FeatureItem[] }) {
  const [front, setFront] = useState(0);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (hold || items.length < 2) return;
    const root = document.documentElement;
    if (root.dataset.calm === 'on' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setFront(f => (f + 1) % items.length), 6000);
    return () => clearInterval(id);
  }, [hold, items.length]);

  if (!items.length) return null;
  const n = items.length;
  const cur = items[front];

  return (
    <div className="feat" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="feat-glow" aria-hidden="true" />
      <div className="feat-stage">
        {items.map((it, i) => {
          const pos = (i - front + n) % n; // 0 = front, 1 = back right, 2 = back left
          const cls = pos === 0 ? 'feat-card is-front' : pos === 1 ? 'feat-card is-right' : 'feat-card is-left';
          // Same element and same image settings in every position, so moving
          // a card to the front never reloads (or loses) its picture. All three
          // load straight away: they're above the fold.
          return (
            <Link
              key={it.slug}
              href={`/products/${it.slug}`}
              className={cls}
              aria-label={pos === 0 ? `${it.name}: see the product` : `Show ${it.name}`}
              onClick={e => { if (pos !== 0) { e.preventDefault(); setFront(i); } }}
            >
              <Image src={it.image} alt={pos === 0 ? `${it.name}: ${it.line}` : ''} fill sizes="(max-width:700px) 80vw, (max-width:1199px) 440px, 38vw" priority style={{ objectFit: 'contain' }} />
            </Link>
          );
        })}
      </div>
      <Link href={`/products/${cur.slug}`} className="feat-tag">
        <span className="spark" aria-hidden="true">✦</span>
        <span className="feat-name">{cur.name}</span>
        <span className="feat-price">£{cur.price % 1 ? cur.price.toFixed(2) : cur.price} <LocalPrice gbp={cur.price} /></span>
        <span className="feat-go">See it <span aria-hidden="true">→</span></span>
      </Link>
    </div>
  );
}
