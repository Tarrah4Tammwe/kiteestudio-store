import { COMMITTEE } from '@/lib/committee';
import type { Metadata } from 'next';
import Link from 'next/link';
import UnsubscribeButton from '@/components/UnsubscribeButton';

export const metadata: Metadata = { title: 'Unsubscribe', robots: { index: false, follow: false } };

// Opening the link doesn't unsubscribe by itself (email scanners open links);
// one button press does.
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  return (
    <section style={{ minHeight: '70vh', paddingTop: 'calc(var(--nav-h) + 72px)', paddingBottom: 80 }}>
      <div className="container narrow" style={{ maxWidth: 560, textAlign: 'center' }}>
        <div className="eyebrow" style={{ justifyContent: 'center' }}>Email settings</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'clamp(34px,5vw,52px)', color: 'var(--cream)', margin: '12px 0 16px' }}>Unsubscribe</h1>
        {t ? (
          <>
            <p style={{ color: 'var(--cream-dim)', marginBottom: 28 }}>Press the button and you won’t get KiTee Studio’s emails any more, and your {COMMITTEE} drawer closes. Your downloads and any orders aren’t affected.</p>
            <UnsubscribeButton token={t} />
          </>
        ) : (
          <p style={{ color: 'var(--cream-dim)' }}>Please use the unsubscribe link at the bottom of one of our emails. Stuck? <Link href="/contact" style={{ color: 'var(--gold)' }}>Send us a message</Link>.</p>
        )}
      </div>
    </section>
  );
}
