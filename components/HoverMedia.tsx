'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

// Card media. Shows the product's still; the demo clip fades in on top:
//  - desktop: on hover or keyboard focus
//  - touch screens: when the card sits in the middle of the screen (or on tap)
// Only one demo plays at a time across the page, and the video element only
// mounts when needed, so idle cards never download or decode video.
//
// Products on the KiTee shop standard ("-main.jpg") have a square still and a
// square demo with the same framing, so the clip lines up exactly with the
// still. Older non-square images keep the blurred backdrop so they show whole.

let current: HTMLVideoElement | null = null;
function claim(v: HTMLVideoElement) {
  if (current && current !== v) current.pause();
  current = v;
}

export default function HoverMedia({
  image, video, alt, sizes,
}: { image: string; video?: string; alt: string; sizes?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const standard = /-main\.(jpe?g|png|webp|avif)$/i.test(image);

  // Touch screens: play while the card is centred in the viewport.
  useEffect(() => {
    if (!video || !wrap.current) return;
    if (!window.matchMedia('(hover: none)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => setActive(e.isIntersecting && document.documentElement.dataset.calm !== 'on'),
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 },
    );
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [video]);

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (active) { claim(v); v.play().catch(() => {}); }
    else { v.pause(); setReady(false); }
  }, [active]);

  // Low Spoon Mode: no moving pictures on hover.
  const on = () => setActive(document.documentElement.dataset.calm !== 'on');
  const off = () => setActive(false);

  return (
    <div
      ref={wrap}
      style={{ position: 'absolute', inset: 0 }}
      onMouseEnter={on}
      onMouseLeave={off}
      onFocus={on}
      onBlur={off}
      onTouchStart={on}
    >
      {!standard && <Image src={image} alt="" aria-hidden="true" fill className="media-backdrop" sizes={sizes} />}
      <Image src={image} alt={alt} fill style={{ objectFit: standard ? 'cover' : 'contain' }} sizes={sizes} />
      {video && active && (
        <video
          ref={vid}
          src={video}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={() => setReady(true)}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: standard ? 'cover' : 'contain',
            background: standard ? 'transparent' : 'rgba(0,0,0,0.25)',
            opacity: ready ? 1 : 0, transition: 'opacity .35s ease',
          }}
        />
      )}
    </div>
  );
}
