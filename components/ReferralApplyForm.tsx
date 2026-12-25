'use client';
import { useState, type FormEvent } from 'react';

// "Become a referral partner". Tarrah approves each one in Admin, then the
// partner gets their personal link by email.
export default function ReferralApplyForm() {
  const [f, setF] = useState({ name: '', email: '', about: '', website: '' });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setErr('');
    const r = await fetch('/api/referral', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, agree }) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r || !r.ok) return setErr(d.error || 'Something went wrong. Please try again.');
    setDone(true);
  }

  if (done) return (
    <div role="status" className="raf-done">
      <strong>Thank you, you’re on the list ✦</strong>
      <p>I’ll email your personal link within 2 working days. Check your spam folder if it doesn’t arrive.</p>
      <style>{css}</style>
    </div>
  );

  return (
    <form className="raf" onSubmit={submit}>
      <div className="raf-row">
        <label>Your name<input required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
        <label>Your email<input required type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
      </div>
      <label>Who might you send my way? <small>Optional. For example: “I’m a bookkeeper and my clients often ask who can build their website, or help them start a business.”</small>
        <textarea rows={4} value={f.about} onChange={e => setF({ ...f, about: e.target.value })} />
      </label>
      <label className="raf-hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={e => setF({ ...f, website: e.target.value })} /></label>
      <label className="raf-check">
        <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
        <span>I agree to the partner terms on this page, including telling people I get a reward if they book.</span>
      </label>
      {err && <p className="raf-err" role="alert">{err}</p>}
      <div><button className="btn-gold" type="submit" disabled={busy || !agree}>{busy ? 'Sending…' : 'Get my referral link'}</button></div>
      <style>{css}</style>
    </form>
  );
}

const css = `
.raf { display: flex; flex-direction: column; gap: 18px; }
.raf-row { display: flex; flex-wrap: wrap; gap: 18px; }
.raf-row label { flex: 1 1 240px; }
.raf label { display: flex; flex-direction: column; gap: 7px; font-weight: 600; font-size: 15px; color: var(--cream); }
.raf label small { font-weight: 400; color: var(--cream-muted); }
.raf input, .raf textarea { font: inherit; font-weight: 400; padding: 13px 14px; border-radius: 10px; border: 1px solid var(--border-mid); background: transparent; color: var(--cream); width: 100%; box-sizing: border-box; }
.raf .raf-check { flex-direction: row; align-items: flex-start; gap: 10px; font-weight: 400; line-height: 1.5; }
.raf .raf-check input { width: 20px; height: 20px; flex: none; margin-top: 2px; accent-color: var(--gold); }
.raf-hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.raf-err { color: #E07A6B; margin: 0; }
.raf-done { display: flex; flex-direction: column; gap: 6px; color: var(--cream-dim); }
.raf-done strong { color: var(--cream); font-size: 18px; }
`;
