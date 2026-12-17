import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Image from 'next/image';
import Link from 'next/link';
import { LISTED_FREEBIES } from '@/lib/freebies';

export const metadata: Metadata = {
  title: 'Free Downloads for Neurodivergent Brains',
  description: 'Free printables and tools from KiTee Studio, made by a neurodivergent founder for autistic and ADHD brains. Download them free by email.',
  alternates: { canonical: 'https://kiteestudio.com/free' },
  ...share({ title: 'Free Downloads for Neurodivergent Brains — KiTee Studio', description: 'Free printables and tools from KiTee Studio, made by a neurodivergent founder for autistic and ADHD brains. Download them free by email.', path: '/free' }),
};

export default function FreePage() {
  return (
    <section style={{ paddingTop: 'calc(var(--nav-h) + 64px)', paddingBottom: 96 }}>
      <div className="container">
        <div className="eyebrow">Free downloads</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'clamp(38px,5vw,64px)', color: 'var(--cream)', margin: '10px 0 14px' }}>Something free, to start</h1>
        <p style={{ color: 'var(--cream-dim)', maxWidth: 560, marginBottom: 44 }}>Small, genuinely useful things, made the same way as everything in the shop: built by a neurodivergent brain, for every brain.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 28 }}>
          <Link href="/free/burnout-stage-check" style={{ border: '1px solid var(--gold)', display: 'block' }}>
            <div style={{ position: 'relative', aspectRatio: '3 / 4' }}>
              <Image src="/freebies/burnout-stage-check-cover.jpg" alt="Burnout Stage Check preview" fill sizes="(max-width:700px) 100vw, 33vw" style={{ objectFit: 'cover' }} />
            </div>
            <div style={{ padding: '18px 20px 22px' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 26, color: 'var(--cream)' }}>Burnout Stage Check</div>
              <div style={{ color: 'var(--cream-dim)', fontSize: 15, marginTop: 6 }}>A private 2-minute check: see which stage of burnout you’re in, and get a free plan for it.</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold)', marginTop: 14 }}>Take the check →</div>
            </div>
          </Link>
          {LISTED_FREEBIES.map(f => (
            <Link key={f.id} href={`/free/${f.id}`} style={{ border: '1px solid var(--border)', display: 'block' }}>
              <div style={{ position: 'relative', aspectRatio: '3 / 4' }}>
                <Image src={f.cover} alt={`${f.title} preview`} fill sizes="(max-width:700px) 100vw, 33vw" style={{ objectFit: 'cover' }} />
              </div>
              <div style={{ padding: '18px 20px 22px' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 26, color: 'var(--cream)' }}>{f.title}</div>
                <div style={{ color: 'var(--cream-dim)', fontSize: 14, marginTop: 6 }}>{f.short}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold)', marginTop: 14 }}>Get it free →</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
