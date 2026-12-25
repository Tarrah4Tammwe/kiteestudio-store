import { CREW, CREW_NAME } from '@/lib/crew';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SignupForm from '@/components/SignupForm';
import { FREEBIE_WELCOME_PERCENT } from '@/lib/offers';
import { LISTED_FREEBIES, getFreebie } from '@/lib/freebies';

export function generateStaticParams() {
  return LISTED_FREEBIES.map(f => ({ id: f.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const f = getFreebie((await params).id);
  if (!f || f.hidden) return { title: 'Not found', robots: { index: false } };
  const url = `https://kiteestudio.com/free/${f.id}`;
  return {
    title: { absolute: `${f.seoTitle} — KiTee Studio` },
    description: f.seoDescription,
    alternates: { canonical: url },
    openGraph: { title: f.seoTitle, description: f.seoDescription, url, type: 'website', images: [{ url: `https://kiteestudio.com${f.cover}` }] },
  };
}

export default async function FreebiePage({ params }: { params: Promise<{ id: string }> }) {
  const f = getFreebie((await params).id);
  if (!f || f.hidden) notFound();
  return (
    <section style={{ paddingTop: 'calc(var(--nav-h) + 56px)', paddingBottom: 96 }}>
      <div className="container">
        <nav style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--cream-muted)', marginBottom: 28 }}>
          <Link href="/shelf">The Shelf</Link> <span>›</span> <span style={{ color: 'var(--cream-dim)' }}>{f.title}</span>
        </nav>
        <style>{`.free-grid{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:start}@media(max-width:900px){.free-grid{grid-template-columns:1fr;gap:32px}}`}</style>
        <div className="free-grid">
          <div style={{ position: 'relative', aspectRatio: '3 / 4', border: '1px solid var(--border)' }}>
            <Image src={f.cover} alt={`${f.title} preview`} fill priority sizes="(max-width:900px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
          </div>
          <div>
            <div className="eyebrow">Free download</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'clamp(38px,4.5vw,60px)', color: 'var(--cream)', lineHeight: 1.05, margin: '10px 0 18px' }}>{f.title}</h1>
            {f.description.map((p, i) => <p key={i} style={{ color: 'var(--cream-dim)', fontSize: 17, lineHeight: 1.75, marginBottom: 14 }}>{p}</p>)}
            <h2 style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold)', margin: '28px 0 12px' }}>What’s inside</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px', display: 'grid', gap: 10 }}>
              {f.includes.map(x => <li key={x} style={{ color: 'var(--cream)', display: 'flex', gap: 10 }}><span style={{ color: 'var(--gold)' }}>✦</span>{x}</li>)}
            </ul>
            <SignupForm freebie={f.id} source={f.id} button={`Send me the ${f.title}`} />
            <h2 style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold)', margin: '28px 0 12px' }}>What the {CREW_NAME} gets</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
              {[`Your free ${f.title}, straight away`, `${FREEBIE_WELCOME_PERCENT}% off your first order`, `A ${CREW}-only code every month`, 'A free guide every month, picked for you', 'First look at new tools'].map(x =>
                <li key={x} style={{ color: 'var(--cream-dim)', display: 'flex', gap: 10, fontSize: 15 }}><span style={{ color: 'var(--gold)' }}>✦</span>{x}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
