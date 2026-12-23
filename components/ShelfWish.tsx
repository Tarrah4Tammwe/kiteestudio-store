'use client';
import { useState, type FormEvent } from 'react';
import { WISH_CHOICES } from '@/lib/shelf';

export default function ShelfWish() {
  const [choice, setChoice] = useState('');
  const [text, setText] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [err, setErr] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!choice && text.trim().length < 3) { setErr('Pick one, or tell us in a few words.'); return; }
    setErr(''); setState('busy');
    const website = (e.currentTarget.elements.namedItem('website') as HTMLInputElement | null)?.value || '';
    const r = await fetch('/api/shelf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ choice, text, email, website }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) setState('sent'); else { setState('idle'); setErr(j.error || 'Something went wrong. Please try again.'); }
  }

  if (state === 'sent') return <p role="status" className="sh-thanks">✦ Thank you. That’s gone straight to Tarrah.{email && ' If we make it, you’ll be the first to know.'}</p>;
  return (
    <form onSubmit={submit} className="sh-form">
      <div className="sh-votes" role="group" aria-label="Pick one">
        {WISH_CHOICES.map(c => <button key={c.id} type="button" aria-pressed={choice === c.id} onClick={() => setChoice(choice === c.id ? '' : c.id)}>{c.label}</button>)}
      </div>
      <label>Or something else<textarea rows={3} maxLength={1000} value={text} onChange={e => setText(e.target.value)} placeholder="I wish there was a…" /></label>
      <label>Your email, if you want to hear when it’s ready (optional)<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <p className="sh-small">We’ll only use it to tell you about this. It doesn’t sign you up for anything. <a href="/privacy">Privacy</a></p>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }} />
      <button className="btn-gold" type="submit" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Send my wish'}</button>
      {err && <p role="alert">{err}</p>}
    </form>
  );
}
