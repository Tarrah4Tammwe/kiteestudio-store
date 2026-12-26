import { COMMITTEE_NAME } from '@/lib/committee';
import type { Metadata } from 'next';
import Link from 'next/link';
import { confirm, getSubscriber, idFromSubToken, welcomePercent } from '@/lib/subscribers';
import { sendWelcomeEmail } from '@/lib/subscriberEmails';
import { WELCOME_PERCENT } from '@/lib/offers';
import { getFreebie } from '@/lib/freebies';
import ConfirmInterests from '@/components/ConfirmInterests';

export const metadata: Metadata = { title: 'Email confirmed', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ t?: string; f?: string }> }) {
  const { t, f } = await searchParams;
  const id = idFromSubToken(t || '');
  const freebie = f ? getFreebie(f) : undefined;

  let code: string | undefined;
  let percent: number = WELCOME_PERCENT;
  let ok = false;
  let name: string | undefined;
  let askWhy = false;
  if (id) {
    const before = await getSubscriber(id);
    if (before) {
      const s = await confirm(id);
      ok = !!s;
      code = s?.code;
      if (s) percent = welcomePercent(s);
      name = s?.firstName;
      askWhy = !!s && !s.interests?.length;
      // Send the freebie and code once, the first time they confirm.
      if (s && before.status !== 'confirmed') await sendWelcomeEmail(s, freebie?.id).catch(() => {});
    }
  }

  return (
    <section style={{ minHeight: '70vh', paddingTop: 'calc(var(--nav-h) + 72px)', paddingBottom: 80 }}>
      <div className="container narrow" style={{ maxWidth: 620, textAlign: 'center' }}>
        {ok ? (
          <>
            {/* They've just joined, so the footer doesn't ask them to. */}
            <style>{'.ft-join { display: none !important; } .ft-top { grid-template-columns: 1fr !important; }'}</style>
            <div className="eyebrow" style={{ justifyContent: 'center' }}>You’re in ✦</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'clamp(34px,5vw,54px)', color: 'var(--cream)', margin: '12px 0 16px' }}>Your seat’s ready{name ? `, ${name}` : ''}</h1>
            <p style={{ color: 'var(--cream-dim)', marginBottom: 28 }}>Welcome to the {COMMITTEE_NAME}. We’ve emailed you a copy of everything below, so you can find it later.</p>
            {freebie && (
              <p style={{ marginBottom: 32 }}>
                <a className="btn-gold" href={freebie.file} download>Download the {freebie.title}</a>
              </p>
            )}
            {code && (
              <div style={{ border: '1px dashed var(--gold)', padding: '22px 20px', marginBottom: 32 }}>
                <div style={{ color: 'var(--cream-dim)', marginBottom: 8 }}>Your welcome gift: {percent}% off anything in the shop for 30 days</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: 26, letterSpacing: '0.12em', color: 'var(--gold)' }}>{code}</div>
                <div style={{ color: 'var(--cream-muted)', fontSize: 13, marginTop: 8 }}>Add it in your cart at checkout. One use.</div>
              </div>
            )}
            {t && (askWhy || !name) && <ConfirmInterests token={t} askName={!name} askWhy={askWhy} />}
            {t && <p style={{ marginBottom: 20 }}><a className={freebie ? 'btn-outline' : 'btn-gold'} href={`/shelf/open?t=${encodeURIComponent(t)}`}>Open your drawer and pick your pet</a></p>}
            <Link className="btn-outline" href={freebie ? freebie.next.href : '/shop'}>{freebie ? freebie.next.label : 'Browse the shop'}</Link>
          </>
        ) : (
          <>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'clamp(34px,5vw,54px)', color: 'var(--cream)', margin: '12px 0 16px' }}>That link didn’t work</h1>
            <p style={{ color: 'var(--cream-dim)' }}>Please use the newest confirm email we sent you, or <Link href="/shelf" style={{ color: 'var(--gold)' }}>sign up again</Link>.</p>
          </>
        )}
      </div>
    </section>
  );
}
