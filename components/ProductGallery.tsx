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
  // Sound: browsers only allow sound after a tap or click, so the video starts muted
  // and products with real sound get a clear "Hear it" button.
  const [soundOn, setSoundOn] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const toggleSound = () => {
    const v = vid.current;
    if (!v) return;
    const next = !soundOn;
    v.muted = !next;
    if (next) { v.currentTime = 0; v.play().catch(() => {}); }
    setSoundOn(next);
  };
  const thumbs = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const go = useCallback((i: number) => { setSoundOn(false); setActive((i + slides.length) % slides.length); }, [slides.length]);

  useEffect(() => {
    const el = thumbs.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [active]);

  const s = slides[active];
  const label = (sl: Slide, i: number) => (sl.kind === 'video' ? `${p.name} demo video, shown in use with sample data` : i === 0 ? `${p.name}: ${p.tagline}` : `${p.name}, view ${i + 1} with sample data`);

  return (
    <div className={`gallery${slides.length > 1 ? ' has-thumbs' : ''}`} style={{ minWidth: 0, maxWidth: '100%' }}>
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
          <>
            <video
              key={s.src}
              ref={vid}
              src={s.src}
              poster={s.poster}
              autoPlay loop muted={!soundOn} playsInline preload="metadata"
              aria-label={label(s, active)}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
            />
            {p.sound && (
              <button
                type="button"
                className={`hear-it${soundOn ? ' on' : ''}`}
                onClick={toggleSound}
                aria-pressed={soundOn}
                title={p.sound}
              >
                {soundOn ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M23 9l-6 6M17 9l6 6" /></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14" /></svg>
                )}
                <span>{soundOn ? 'Sound off' : 'Hear it'}</span>
              </button>
            )}
          </>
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

      {p.sound && (
        <p className="sound-note">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 010 7" /></svg>
          {s.kind === 'video'
            ? <>Real sound from the app: {p.sound.charAt(0).toLowerCase() + p.sound.slice(1)}.</>
            : <>Sound is part of this one. <button type="button" className="linklike" onClick={() => go(slides.findIndex((x) => x.kind === 'video'))}>Play the demo</button> and tap Hear it.</>}
        </p>
      )}

      {slides.length > 1 && (
        <div className="gallery-thumbs" ref={thumbs}>
          {slides.map((sl, i) => (
            <button
              key={sl.src + i}
              className="gallery-thumb"
              onClick={() => { setSoundOn(false); setActive(i); }}
              aria-label={sl.kind === 'video' ? 'Play demo video' : `View image ${i + 1}`}
              aria-current={active === i}
            >
              <Image src={sl.kind === 'video' ? sl.poster : sl.src} alt="" fill style={{ objectFit: 'cover' }} sizes="88px" />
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
