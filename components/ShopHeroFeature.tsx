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
          return pos === 0 ? (
            <Link key={it.slug} href={`/products/${it.slug}`} className={cls} aria-label={`${it.name}: see the product`}>
              <Image src={it.image} alt={`${it.name}: ${it.line}`} fill sizes="(max-width:700px) 80vw, 440px" priority={i === 0} style={{ objectFit: 'contain' }} />
            </Link>
          ) : (
            <button key={it.slug} type="button" className={cls} onClick={() => setFront(i)} aria-label={`Show ${it.name}`}>
              <Image src={it.image} alt="" fill sizes="260px" style={{ objectFit: 'contain' }} />
            </button>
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
