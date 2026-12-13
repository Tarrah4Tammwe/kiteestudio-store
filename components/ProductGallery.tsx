'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { Product } from '@/lib/products';

type Slide = { kind: 'image'; src: string } | { kind: 'video'; src: string; poster: string };

// Listing gallery: hero image first, then the demo video, then every listing image.
// Images are shown whole (contain) over a blurred copy, so text on listing graphics is never cropped.
export default function ProductGallery({ product: p }: { product: Product }) {
  const images = [p.image, ...(p.gallery || []).filter((g) => g && g !== p.image)];
  const slides: Slide[] = images.map((src) => ({ kind: 'image', src }));
  if (p.video) slides.splice(1, 0, { kind: 'video', src: p.video, poster: p.image });

  const [active, setActive] = useState(0);
  const thumbs = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const go = useCallback((i: number) => setActive((i + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    const el = thumbs.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [active]);

  const s = slides[active];
  const label = (sl: Slide, i: number) => (sl.kind === 'video' ? `${p.name} demo video, shown in use with sample data` : i === 0 ? `${p.name}: ${p.tagline}` : `${p.name}, view ${i + 1} with sample data`);

  return (
    <div style={{ minWidth: 0, maxWidth: '100%' }}>
      <div
        className="gallery-stage"
        role="region"
        aria-roledescription="carousel"
        aria-label={`${p.name} images`}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(active + 1); if (e.key === 'ArrowLeft') go(active - 1); }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        <Image src={s.kind === 'video' ? s.poster : s.src} alt="" aria-hidden="true" fill className="media-backdrop" sizes="(max-width:900px) 100vw, 50vw" />
        {s.kind === 'video' ? (
          <video
            key={s.src}
            src={s.src}
            poster={s.poster}
            autoPlay loop muted playsInline preload="metadata"
            aria-label={label(s, active)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
          />
        ) : (
          <Image key={s.src} src={s.src} alt={label(s, active)} fill priority={active === 0} style={{ objectFit: 'contain' }} sizes="(max-width:900px) 100vw, 50vw" />
        )}
        {p.badge && <span className="badge">{p.badge}</span>}
        {slides.length > 1 && (
          <>
            <button className="gallery-nav" style={{ left: 12 }} onClick={() => go(active - 1)} aria-label="Previous image">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <button className="gallery-nav" style={{ right: 12 }} onClick={() => go(active + 1)} aria-label="Next image">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <span className="gallery-count" aria-live="polite">{active + 1} / {slides.length}</span>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="gallery-thumbs" ref={thumbs}>
          {slides.map((sl, i) => (
            <button
              key={sl.src + i}
              className="gallery-thumb"
              onClick={() => setActive(i)}
              aria-label={sl.kind === 'video' ? 'Play demo video' : `View image ${i + 1}`}
              aria-current={active === i}
            >
              <Image src={sl.kind === 'video' ? sl.poster : sl.src} alt="" fill style={{ objectFit: 'cover' }} sizes="72px" />
              {sl.kind === 'video' && (
                <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.45)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#D4AF37"><path d="M8 5v14l11-7z" /></svg>
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
