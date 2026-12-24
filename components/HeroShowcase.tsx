'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

// Home hero showcase: listing images of a few products, cross-fading every few
// seconds. The page passes in the ones on sale, so names and pictures come from
// the product data and a new product joins once it's live.
export type ShowcaseItem = { slug: string; label: string; image: string };

export default function HeroShowcase({ items }: { items: ShowcaseItem[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // Low Spoon Mode: hold still on the first picture.
    if (paused || document.documentElement.dataset.calm === 'on') return;
    const id = setInterval(() => setIndex(i => (i + 1) % items.length), 4500);
    return () => clearInterval(id);
  }, [paused, items.length]);

  const current = items[index];
  if (!current) return null;

  return (
    <div className="showcase" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="showcase-glow" aria-hidden="true" />
      <Link href={`/products/${current.slug}`} className="showcase-window" aria-label={`See ${current.label}`}>
        <div className="showcase-bar" aria-hidden="true"><i /><i /><i /></div>
        <div className="showcase-stage">
          {items.map((r, i) => {
            // Only mount the current, previous and next slides: keeps the first load light.
            const n = items.length;
            if (i !== index && i !== (index + 1) % n && i !== (index - 1 + n) % n) return null;
            return (
            <Image
              key={r.slug}
              src={r.image}
              alt={i === index ? `${r.label}: listing preview` : ''}
              fill
              sizes="(max-width:1050px) 122vw, (max-width:1199px) 746px, 58vw"
              priority={i === 0}
              className={i === index ? 'on' : ''}
              style={{ objectFit: 'cover' }}
            />
            );
          })}
        </div>
      </Link>
      <div className="showcase-foot">
        <Link href={`/products/${current.slug}`} className="showcase-tag">
          <span className="spark" aria-hidden="true">✦</span> {current.label} <span aria-hidden="true">→</span>
        </Link>
        <div className="showcase-dots">
          {items.map((r, i) => (
            <button key={r.slug} aria-label={`Show ${r.label}`} onClick={() => setIndex(i)} className={i === index ? 'active' : ''} />
          ))}
        </div>
      </div>
    </div>
  );
}
