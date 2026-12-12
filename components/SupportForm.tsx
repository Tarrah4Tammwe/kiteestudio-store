'use client';
import { useEffect, useState, type FormEvent } from 'react';

type Msg = { from: 'customer' | 'shop'; text: string; at: string };

// The shop's support form. Messages land in Admin › Support, and replies come
// back by email with a private link to this page (?t=…) to continue the chat.
export default function SupportForm() {
  const [t, setT] = useState<string | null>(null);
  const [thread, setThread] = useState<{ name: string; subject: string; messages: Msg[] } | null>(null);
  const [f, setF] = useState({ name: '', email: '', subject: 'Help with an order', message: '', website: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  async function loadThread(token: string) {
    const r = await fetch(`/api/support?t=${encodeURIComponent(token)}`);
    if (r.ok) setThread(await r.json());
  }
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('t');
    if (token) { setT(token); loadThread(token); }
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setErr('');
    const r = await fetch('/api/support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(t ? { t, message: f.message } : f) });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(data.error || 'Something went wrong. Please try again.');
    setSent(true);
    setF(x => ({ ...x, message: '' }));
    if (t) loadThread(t);
  }

  const box: React.CSSProperties = { width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'transparent', color: 'inherit', font: 'inherit', boxSizing: 'border-box' };
  const label: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 6, fontWeight: 600, fontSize: 14, color: 'var(--cream)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {thread && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ marginTop: 0 }}>{thread.subject}</h2>
          {thread.messages.map((m, i) => (
            <div key={i} style={{ padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border)', background: m.from === 'shop' ? 'var(--plum-mid, rgba(120,80,120,.12))' : 'transparent' }}>
              <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 4 }}>{m.from === 'shop' ? 'KiTee Studio' : thread.name} · {new Date(m.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
            </div>
          ))}
        </div>
      )}
      {sent && !t ? (
        <div role="status" style={{ padding: 16, borderRadius: 12, border: '1px solid var(--border)' }}>
          <strong style={{ color: 'var(--cream)' }}>Thanks, your message is in.</strong> We&apos;ll reply by email within 2 working days. Check your spam folder if you don&apos;t see it.
        </div>
      ) : (
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!t && <>
            <label style={label}>Your name<input style={box} required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
            <label style={label}>Your email<input style={box} type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
            <label style={label}>What&apos;s it about?
              <select style={box} value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })}>
                <option>Help with an order</option><option>My download</option><option>A refund</option><option>A product question</option><option>Something else</option>
              </select>
            </label>
          </>}
          <label style={label}>{t ? 'Add a reply' : 'Your message'}<textarea style={{ ...box, minHeight: 140, resize: 'vertical' }} required value={f.message} onChange={e => setF({ ...f, message: e.target.value })} placeholder={t ? '' : 'If it’s about an order, the email you used at checkout helps.'} /></label>
          <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={e => setF({ ...f, website: e.target.value })} style={{ position: 'absolute', left: -9999, width: 1, height: 1 }} name="website" />
          {err && <div role="alert" style={{ color: '#e06060' }}>{err}</div>}
          {sent && t && <div role="status">Sent. We&apos;ll reply by email.</div>}
          <div><button type="submit" className="btn-gold" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button></div>
        </form>
      )}
    </div>
  );
}
