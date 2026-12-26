'use client';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/lib/cartContext';
import { trackPurchase } from '@/lib/analytics';

type Download = { name: string; url: string | null; openUrl: string | null };

// The webhook saves the order a moment after Stripe sends the customer here,
// so ask again a few times before falling back to "it's in your inbox".
const TRIES = 6;
const WAIT_MS = 2500;

function SuccessContent() {
  const { clearCart } = useCart();
  const searchParams = useSearchParams();
  const [welcomes, setWelcomes] = useState<{ name: string; welcome: { greeting: string; steps: string[]; tip: string } }[]>([]);

  const [downloads, setDownloads] = useState<Download[]>([]);
  const [waiting, setWaiting] = useState(!!searchParams.get('session_id'));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    clearCart();

    const sessionId = searchParams.get('session_id');
    if (!sessionId) return;

    // Guard against double-firing the conversion if the page is refreshed.
    const firedKey = `kt_purchase_fired_${sessionId}`;

    const load = (tries: number) => fetch(`/api/checkout/session?session_id=${encodeURIComponent(sessionId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (gone) return;
        if (Array.isArray(data.downloads)) setDownloads(data.downloads);
        if (data.pending && tries > 1) timer = setTimeout(() => load(tries - 1), WAIT_MS);
        else setWaiting(false);
        if (data.error) return;
        if (Array.isArray(data.welcomes)) setWelcomes(data.welcomes);
        if (sessionStorage.getItem(firedKey)) return;
        trackPurchase({
          event_id: data.session_id,
          value: data.value,
          currency: data.currency,
          items: data.items,
          email: data.email,
        });
        sessionStorage.setItem(firedKey, '1');
      })
      .catch(() => setWaiting(false));
    load(TRIES);
    return () => { gone = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ready = downloads.some(d => d.url);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--plum)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', position: 'relative', overflow: 'hidden' }}>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.12, pointerEvents: 'none' }} viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="600" cy="400" rx="500" ry="380" fill="#6B1A4A" />
      </svg>

      <div style={{ textAlign: 'center', maxWidth: '620px', position: 'relative', zIndex: 2 }}>
        {/* Arch mark */}
        <svg width="60" height="68" viewBox="0 0 60 68" fill="none" style={{ margin: '0 auto 28px' }} xmlns="http://www.w3.org/2000/svg">
          <path d="M2 28C2 13.6 13.6 2 28 2C42.4 2 54 13.6 54 28V66H2V28Z" stroke="#D2AA64" strokeWidth="1.5" fill="none"/>
          <path d="M28 8 L28 18 M28 8 L35 14 M28 8 L21 14 M28 8 L37 9 M28 8 L19 9" stroke="#D2AA64" strokeWidth="1.2"/>
        </svg>

        <div className="eyebrow" style={{ justifyContent: 'center', marginBottom: '16px' }}>Order confirmed</div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 6vw, 68px)', fontWeight: 600, lineHeight: 0.95, color: 'var(--cream)', marginBottom: '8px' }}>
          You're all set.
        </h1>
        <h2 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 600, color: 'var(--gold)', marginBottom: '28px' }}>
          {ready ? 'Here’s your download.' : waiting ? 'Getting your download ready.' : 'Check your inbox.'}
        </h2>

        <p style={{ fontSize: '15px', color: 'var(--cream-dim)', lineHeight: 1.85, marginBottom: '32px' }}>
          {ready
            ? 'Press the button to save it now. We’ve emailed you the same link too, so you can come back for it any time in the next 12 months.'
            : waiting
              ? 'This takes a few seconds. We’re emailing you the link as well.'
              : 'Your download link has been sent to your email. If you don’t see it within a few minutes, check your spam or promotions folder.'}
        </p>

        {downloads.length > 0 && (
          <div className="dl-list">
            {downloads.map((d, i) => (
              <div key={i} className="dl-item">
                <strong>{d.name}</strong>
                {d.url
                  ? <span className="dl-go"><a href={d.url} className="btn-gold" aria-label={`Download ${d.name}`}>Download</a>{d.openUrl && <a href={d.openUrl} className="btn-outline" aria-label={`Open ${d.name} on iPhone or iPad`}>Open on iPhone or iPad</a>}</span>
                  : <p>Your file is being prepared. It will reach you by email within 24 hours.</p>}
              </div>
            ))}
          </div>
        )}

        {(welcomes.length ? welcomes.map(w => ({ title: welcomes.length > 1 ? w.name : 'Start here', greeting: w.welcome.greeting, steps: w.welcome.steps, tip: w.welcome.tip })) : [{
          title: 'Next steps', greeting: '', tip: '',
          steps: [ready ? 'Press Download above' : 'Open the download link in your email', 'Unzip the download if it’s a .zip file', 'Open the guide first, then open your product in your browser'],
        }]).map((box, b) => (
          <div key={b} style={{ background: 'var(--plum-mid)', border: '1px solid var(--border)', padding: '28px', marginBottom: '24px', textAlign: 'left' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '18px' }}>{box.title}</div>
            {box.greeting && <p style={{ fontSize: '15px', color: 'var(--cream)', lineHeight: 1.7, margin: '0 0 16px' }}>{box.greeting}</p>}
            {box.steps.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: i < box.steps.length - 1 ? '12px' : 0 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', color: 'var(--gold)', flexShrink: 0, marginTop: '2px', letterSpacing: '0.08em' }}>0{i + 1}</span>
                <span style={{ fontSize: '14px', color: 'var(--cream-dim)', lineHeight: 1.65 }}>{s}</span>
              </div>
            ))}
            {box.tip && <p style={{ fontSize: '13px', color: 'var(--cream-dim)', lineHeight: 1.6, margin: '16px 0 0' }}>✦ {box.tip}</p>}
          </div>
        ))}
        <div style={{ marginBottom: '12px' }} />

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/shop" className="btn-gold">Browse the shop</Link>
          <Link href="/" className="btn-outline">Back to Home</Link>
        </div>

        <p style={{ fontSize: '14px', color: 'var(--cream-dim)', lineHeight: 1.7, marginTop: '36px' }}>
          Need help with your order or download? <Link href="/contact" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>Send us a message</Link> and a real person will reply by email within 2 working days.
        </p>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessContent />
    </Suspense>
  );
}
