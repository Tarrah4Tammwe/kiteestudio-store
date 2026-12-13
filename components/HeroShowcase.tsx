'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

// Home hero showcase: wide (4:3) listing images of our best-looking products,
// apps and website templates, cross-fading every few seconds.
const ROTATION = [
  { slug: 'shop-website-template',              label: 'Shop & Artisan website' },
  { slug: 'aura-grounding-mixer',               label: 'Aura Grounding Mixer' },
  { slug: 'the-empress-full-life-planner',      label: 'The Empress life planner' },
  { slug: 'life-coach-website-template',        label: 'Life Coach website' },
  { slug: 'content-calendar-generator',         label: 'Content Calendar Generator' },
  { slug: 'author-website-velvetheat-template', label: 'VelvetHeat author website' },
  { slug: 'fuel-log',                           label: 'Fuel Log' },
  { slug: 'home-maintenance-tracker',           label: 'Home Maintenance Tracker' },
];

export default function HeroShowcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // Low Spoon Mode: hold still on the first picture.
    if (paused || document.documentElement.dataset.calm === 'on') return;
    const id = setInterval(() => setIndex(i => (i + 1) % ROTATION.length), 4500);
    return () => clearInterval(id);
  }, [paused]);

  const current = ROTATION[index];

  return (
    <div className="showcase" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="showcase-glow" aria-hidden="true" />
      <Link href={`/products/${current.slug}`} className="showcase-window" aria-label={`See ${current.label}`}>
        <div className="showcase-bar" aria-hidden="true"><i /><i /><i /></div>
        <div className="showcase-stage">
          {ROTATION.map((r, i) => {
            // Only mount the current, previous and next slides: keeps the first load light.
            const n = ROTATION.length;
            if (i !== index && i !== (index + 1) % n && i !== (index - 1 + n) % n) return null;
            return (
            <Image
              key={r.slug}
              src={`/images/products/${r.slug}/01.jpg`}
              alt={i === index ? `${r.label}: listing preview` : ''}
              fill
              sizes="(max-width:1050px) 92vw, 560px"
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
          {ROTATION.map((r, i) => (
            <button key={r.slug} aria-label={`Show ${r.label}`} onClick={() => setIndex(i)} className={i === index ? 'active' : ''} />
          ))}
        </div>
      </div>
    </div>
  );
}
