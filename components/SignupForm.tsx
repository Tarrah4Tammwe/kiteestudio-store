'use client';
import { useState, type FormEvent } from 'react';
import { consentText } from '@/lib/consent';
import InterestPicker from './InterestPicker';

// Email sign-up used on freebie pages, at the end of guides, and in the footer.
// The consent box starts unticked (UK marketing email rules).
export default function SignupForm({ freebie, source, button = 'Send it to me', compact = false, ask, wide = false, row = false }: {
  freebie?: string; source: string; button?: string; compact?: boolean; ask?: boolean; wide?: boolean; row?: boolean;
}) {
  const showAsk = ask ?? !compact; // the footer stays small; it asks on the thank-you page instead
  const [interests, setInterests] = useState<string[]>([]);
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!consent) { setState('error'); setMsg('Please tick the box so we can email you.'); return; }
    setState('busy');
    const website = (e.currentTarget.elements.namedItem('website') as HTMLInputElement | null)?.value || '';
    const r = await fetch('/api/subscribe', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, firstName, consent, freebie, source, website, interests }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) { setState('sent'); setMsg(j.confirmed ? 'Sent! Check your inbox.' : 'Nearly there: check your inbox and tap the confirm link. (Have a look in spam or promotions too.)'); }
    else { setState('error'); setMsg(j.error || 'Something went wrong. Please try again.'); }
  }

  if (state === 'sent') return <p role="status" style={{ color: 'var(--gold)', fontSize: compact ? 14 : 17, lineHeight: 1.6 }}>✦ {msg}</p>;

  const input: React.CSSProperties = {
    width: '100%', padding: compact ? '10px 12px' : '14px 16px', background: 'var(--black-2, transparent)', color: 'var(--cream)',
    border: '1px solid var(--border-mid, var(--border))', fontSize: compact ? 14 : 16, fontFamily: 'var(--font-body)',
  };
  return (
    <form onSubmit={submit} className={row ? 'signup-row' : undefined} style={{ display: 'grid', gap: compact ? 8 : 12, maxWidth: wide || row ? 'none' : compact ? 320 : 460 }}>
      {!compact && (
        <label style={{ display: 'grid', gap: 6, color: 'var(--cream-dim)', fontSize: 14 }}>What should we call you? (optional)
          <input value={firstName} onChange={e => setFirstName(e.target.value)} autoComplete="nickname" maxLength={30} style={input} />
        </label>
      )}
      <label style={{ display: 'grid', gap: 6, color: 'var(--cream-dim)', fontSize: compact ? 12 : 14 }}>Email
        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" style={input} />
      </label>
      {showAsk && <InterestPicker value={interests} onChange={setInterests} small={compact} />}
      {/* Honeypot: hidden from people, bots fill it in. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }} />
      <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: 'var(--cream-dim)', fontSize: compact ? 12 : 14, lineHeight: 1.5 }}>
        <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} style={{ marginTop: 3, accentColor: 'var(--gold)' }} />
        <span>{consentText(!!freebie)} <a href="/privacy" style={{ color: 'var(--gold)' }}>Privacy</a></span>
      </label>
      <button className="btn-gold" type="submit" disabled={state === 'busy'} style={compact ? { padding: '10px 16px', fontSize: 11 } : undefined}>
        {state === 'busy' ? 'Sending…' : button}
      </button>
      {state === 'error' && <p role="alert" style={{ color: 'var(--cream)', fontSize: 14 }}>{msg}</p>}
    </form>
  );
}
