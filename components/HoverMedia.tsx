'use client';
import { useState } from 'react';
import Image from 'next/image';

// Shows the product's static screenshot normally; on hover (or tap, on touch
// devices), fades in a muted looping demo clip on top if the product has one.
// The video only mounts on hover so idle cards never pay for decode/bandwidth.
export default function HoverMedia({
  image, video, alt, sizes,
}: { image: string; video?: string; alt: string; sizes?: string }) {
  const [hovering, setHoveringRaw] = useState(false);
  // Low Spoon Mode: no moving pictures on hover.
  const setHovering = (v: boolean) =>
    setHoveringRaw(v && document.documentElement.dataset.calm !== 'on');

  return (
    <div
      style={{ position: 'absolute', inset: 0 }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onTouchStart={() => setHovering(true)}
    >
      {/* Blurred copy fills the frame so non-square listing images show whole, never cropped */}
      <Image src={image} alt="" aria-hidden="true" fill className="media-backdrop" sizes={sizes} />
      <Image src={image} alt={alt} fill style={{ objectFit: 'contain' }} sizes={sizes} />
      {video && hovering && (
        <video
          src={video}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: 'rgba(0,0,0,0.25)' }}
        />
      )}
    </div>
  );
}
