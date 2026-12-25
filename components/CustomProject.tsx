'use client';
import { useEffect, useState, type FormEvent } from 'react';
import LocalPrice from './LocalPrice';

type Project = {
  name: string; kind: string; stage: string; createdAt: string;
  messages: { from: 'client' | 'shop'; text: string; at: string }[];
  quote: null | { items: string; total: number; depositPct: number; readyBy: string; carePlan: string; deposit: number; balance: number; bookingFee: number; currency: string; kickoff?: string; fullTotal?: number; discountPct?: number };
  accepted: null | { at: string; termsVersion: string };
  referredBy?: string | null;
  deposit: null | { amount: number; paid: boolean };
  balance: null | { amount: number; paid: boolean };
};

const SYMBOL: Record<string, string> = { gbp: '£', usd: 'US$', cad: 'CA$', aud: 'A$', nzd: 'NZ$' };
const STAGE_TEXT: Record<string, string> = {
  new: 'Tarrah is reading your idea',
  quoted: 'Your quote is ready',
  deposit: 'Deposit paid: your spot is booked',
  progress: 'In progress',
  delivered: 'Delivered and paid. Thank you!',
  closed: 'Closed',
};

// A client's private project page (/custom/project?t=…): the conversation,
// their quote with "Accept and pay", and the final payment when it's due.
export default function CustomProject() {
  const [t, setT] = useState('');
  const [p, setP] = useState<Project | null>(null);
  const [missing, setMissing] = useState(false);
  const [msg, setMsg] = useState('');
  const [consent, setConsent] = useState(false);
  const [buyer, setBuyer] = useState<'' | 'business' | 'individual'>('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [justPaid, setJustPaid] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const token = q.get('t') || '';
    const sid = q.get('session_id');
    setT(token);
    if (sid) setJustPaid(true);
    fetch(`/api/custom?t=${encodeURIComponent(token)}${sid ? `&session_id=${encodeURIComponent(sid)}` : ''}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => setP(d.project))
      .catch(() => setMissing(true));
    if (sid) window.history.replaceState(null, '', `/custom/project?t=${encodeURIComponent(token)}`);
  }, []);

  async function send(e: FormEvent) {
    e.preventDefault();
    setBusy('msg'); setErr('');
    const r = await fetch('/api/custom', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t, message: msg }) });
    const d = await r.json().catch(() => ({}));
    setBusy('');
    if (!r.ok) return setErr(d.error || 'Something went wrong.');
    setP(d.project); setMsg('');
  }
  async function pay(part: 'deposit' | 'balance') {
    setBusy(part); setErr('');
    const r = await fetch('/api/custom', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t, part, consent, buyer }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.url) { setBusy(''); return setErr(d.error || 'Something went wrong.'); }
    window.location.href = d.url;
  }

  if (missing) return <div className="cp-card"><h1 className="cp-h1">Project not found</h1><p>This link doesn’t look right. Please use the button in your latest email, or send a message from the <a href="/contact">contact page</a>.</p><style>{css}</style></div>;
  if (!p) return <p style={{ color: 'var(--cream-dim)' }}>Loading your project…</p>;

  const q = p.quote;
  const gbp = (n: number) => `${SYMBOL[q?.currency || 'gbp'] || '£'}${(n / 100).toLocaleString('en-GB', { minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const depositDue = q && p.deposit && !p.deposit.paid && p.stage !== 'closed';
  const balanceDue = q && p.balance && !p.balance.paid;

  return (
    <div className="cp">
      <div className="eyebrow">Your custom {p.kind.toLowerCase()}</div>
      <h1 className="cp-h1">Hi {p.name.split(' ')[0]} ✦</h1>
      <div className="cp-stage">{STAGE_TEXT[p.stage] || p.stage}</div>
      {justPaid && (p.deposit?.paid || p.balance?.paid) && <div className="cp-ok" role="status">Payment received. Thank you! A receipt is on its way from Stripe.</div>}

      {q && (
        <section className="cp-card">
          <h2>Your quote</h2>
          <div className="cp-items">{q.items}</div>
          <dl className="cp-sum">
            {q.fullTotal && q.discountPct ? <div><dt>Price</dt><dd>{gbp(q.fullTotal)}</dd></div> : null}
            {q.fullTotal && q.discountPct ? <div><dt>{p.referredBy ? `${p.referredBy}’s referral discount` : 'Referral discount'} ({q.discountPct}%)</dt><dd>−{gbp(q.fullTotal - q.total)}</dd></div> : null}
            <div><dt>Total</dt><dd>{gbp(q.total)} <LocalPrice gbp={q.total / 100} /></dd></div>
            {q.depositPct < 100 && <div><dt>Deposit to start ({q.depositPct}%)</dt><dd>{gbp(q.deposit)} <LocalPrice gbp={q.deposit / 100} />{p.deposit?.paid ? ' · paid ✓' : ''}</dd></div>}
            {q.depositPct < 100 && <div><dt>Final payment on delivery</dt><dd>{gbp(q.balance)}{p.balance?.paid ? ' · paid ✓' : ''}</dd></div>}
            {q.kickoff && <div><dt>Kickoff call</dt><dd>{q.kickoff}</dd></div>}
            {q.readyBy && <div><dt>Ready by</dt><dd>{q.readyBy}</dd></div>}
            {q.carePlan && <div><dt>Care plan (optional, monthly)</dt><dd>{q.carePlan}</dd></div>}
          </dl>
          {depositDue && <>
            <p className="cp-small">
              {q.depositPct < 100 ? <>Your deposit includes a non-refundable booking fee of {gbp(q.bookingFee)}, which reserves your place and pays for planning. </> : null}
              If you cancel later, what you get back depends on how far the project has got (before the kickoff call, before you approve the design, and so on). It’s all in section 4 of the <a href="/custom/terms" target="_blank" rel="noopener">Client Agreement</a>. You own everything once it’s paid in full, and it runs on your own accounts.
            </p>
            <fieldset className="cp-buyer">
              <legend>I’m buying for</legend>
              <label><input type="radio" name="buyer" checked={buyer === 'business'} onChange={() => setBuyer('business')} /> A business</label>
              <label><input type="radio" name="buyer" checked={buyer === 'individual'} onChange={() => setBuyer('individual')} /> Myself, as an individual</label>
            </fieldset>
            <label className="cp-consent">
              <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
              <span>
                I have read and agree to the <a href="/custom/terms" target="_blank" rel="noopener">KiTee Studio Client Agreement</a>{q.carePlan ? ', the Care Plan terms' : ''} and this quote, which is my Statement of Work. I’d like work to start straight away.
                {buyer === 'individual' && <> I understand that if I cancel within 14 days, I get a full refund before the kickoff call, and after it I pay for the work done up to that point.</>}
              </span>
            </label>
            <button className="btn-gold" disabled={!consent || !buyer || busy === 'deposit'} onClick={() => pay('deposit')}>
              {busy === 'deposit' ? 'Opening secure payment…' : q.depositPct >= 100 ? `Accept and pay ${gbp(p.deposit!.amount)}` : `Accept and pay ${gbp(p.deposit!.amount)} deposit`}
            </button>
          </>}
          {balanceDue && <button className="btn-gold" disabled={busy === 'balance'} onClick={() => pay('balance')}>{busy === 'balance' ? 'Opening secure payment…' : `Pay the final ${gbp(p.balance!.amount)}`}</button>}
          {(depositDue || balanceDue) && <p className="cp-small">Card payment through Stripe. KiTee Studio never sees your card details.</p>}
          {p.accepted && <p className="cp-small">You accepted the <a href={`/custom/terms?v=${encodeURIComponent(p.accepted.termsVersion)}`} target="_blank" rel="noopener">Client Agreement (version {p.accepted.termsVersion})</a> on {new Date(p.accepted.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>}
        </section>
      )}

      <section className="cp-card">
        <h2>Messages</h2>
        <div className="cp-msgs">
          {p.messages.map((m, i) => (
            <div key={i} className={`cp-msg ${m.from}`}>
              <div className="cp-small">{m.from === 'shop' ? 'Tarrah, KiTee Studio' : 'You'} · {new Date(m.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
            </div>
          ))}
        </div>
        {p.stage !== 'closed' && (
          <form onSubmit={send} className="cp-form">
            <label>Send a message<textarea required rows={4} value={msg} onChange={e => setMsg(e.target.value)} /></label>
            <div><button className="btn-outline" type="submit" disabled={busy === 'msg'}>{busy === 'msg' ? 'Sending…' : 'Send'}</button></div>
          </form>
        )}
      </section>
      {p.stage === 'delivered' && (
        <section className="cp-card">
          <h2>Want something added?</h2>
          <p style={{ margin: 0, lineHeight: 1.6 }}>Being found on Google, new words, a booking page, a logo. You can add any of it whenever you’re ready, at a clear price.</p>
          <div><a className="btn-outline" href="/services" style={{ color: 'var(--cream)' }}>See what I can add</a></div>
        </section>
      )}
      {err && <div role="alert" style={{ color: '#d9534f' }}>{err}</div>}
      <style>{css}</style>
    </div>
  );
}

const css = `
.cp { display: flex; flex-direction: column; gap: 20px; }
.cp-h1 { font-family: var(--font-display); font-weight: 600; font-size: clamp(34px, 5vw, 50px); color: var(--cream); margin: 6px 0 0; }
.cp-stage { display: inline-block; align-self: flex-start; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--gold); color: var(--cream); font-size: 14px; }
.cp-ok { padding: 14px 16px; border-radius: 12px; background: var(--gold-glow-strong); color: var(--cream); }
.cp-card { background: var(--card-bg); box-shadow: var(--card-shadow); border: 1px solid var(--border); border-radius: 20px; padding: clamp(20px, 4vw, 32px); display: flex; flex-direction: column; gap: 16px; color: var(--cream-dim); }
.cp-card h2 { font-family: var(--font-display); font-weight: 600; font-size: 30px; color: var(--cream); margin: 0; }
.cp-card a { color: var(--gold); }
.cp-items { white-space: pre-wrap; line-height: 1.65; color: var(--cream); }
.cp-sum { margin: 0; display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--border); padding-top: 14px; }
.cp-sum div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; }
.cp-sum dt { color: var(--cream-dim); } .cp-sum dd { margin: 0; font-weight: 700; color: var(--cream); }
.cp-consent { display: flex; gap: 12px; align-items: flex-start; font-size: 14px; line-height: 1.55; cursor: pointer; }
.cp-consent input { width: 20px; height: 20px; margin-top: 2px; flex: none; accent-color: var(--gold); }
.cp-small { font-size: 13px; color: var(--cream-muted); line-height: 1.6; }
.cp-buyer { border: 0; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 8px 20px; font-size: 14px; color: var(--cream); }
.cp-buyer legend { font-weight: 600; margin-bottom: 6px; }
.cp-buyer label { display: flex; gap: 8px; align-items: center; cursor: pointer; }
.cp-buyer input { accent-color: var(--gold); width: 18px; height: 18px; }
.cp-msgs { display: flex; flex-direction: column; gap: 10px; }
.cp-msg { max-width: 88%; padding: 12px 16px; border-radius: 14px; border: 1px solid var(--border); color: var(--cream); line-height: 1.55; }
.cp-msg.shop { background: var(--gold-glow); }
.cp-msg.client { align-self: flex-end; }
.cp-form { display: flex; flex-direction: column; gap: 10px; }
.cp-form label { display: flex; flex-direction: column; gap: 6px; font-weight: 600; color: var(--cream); }
.cp-form textarea { font: inherit; font-weight: 400; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border-mid); background: transparent; color: var(--cream); resize: vertical; }
`;
