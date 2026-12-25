'use client';
import { useState, type FormEvent } from 'react';
import { hear } from '@/lib/hear';

// "Tell us what you were hoping to find", on Help me choose. The only part of
// that page that sends anything, and only when they press the button. Answers
// go to Admin › Shelf, next to the wishes from The Shelf.
export default function FinderWish({ start = '', onCrisis }: { start?: string; onCrisis: () => void }) {
  const [text, setText] = useState(start);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [err, setErr] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (text.trim().length < 3) { setErr('A few words is plenty.'); return; }
    // Someone in danger needs people, not a suggestion box.
    if (hear(text).crisis) { onCrisis(); return; }
    setErr(''); setState('busy');
    const website = (e.currentTarget.elements.namedItem('website') as HTMLInputElement | null)?.value || '';
    const r = await fetch('/api/shelf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, email, website, from: 'finder' }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) setState('sent'); else { setState('idle'); setErr(j.error || 'That didn’t send. Please try again.'); }
  }

  if (state === 'sent') return <p role="status" className="pf-wish pf-wish-done">✦ Thank you, that&rsquo;s gone to Tarrah, who makes everything here.{email && ' If we make it, we’ll email you.'}</p>;
  return (
    <form onSubmit={submit} className="pf-wish">
      <h3 className="pf-name">Tell us what you were hoping to find</h3>
      <p className="pf-why">If enough people need it, we might make it. Only what&rsquo;s in this box is sent, and only when you press the button.</p>
      <label>What were you after?<textarea className="pf-text" rows={2} maxLength={500} value={text} onChange={e => setText(e.target.value)} placeholder="Something for my plants, I always forget to water them" /></label>
      <label>Your email, if you&rsquo;d like to hear when it&rsquo;s ready (optional)<input className="pf-text" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }} />
      <div className="pf-btns">
        <button className="btn-gold" type="submit" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Send it to Tarrah'}</button>
        <span className="pf-wish-small">Your email is only used for this. <a href="/privacy">Privacy</a></span>
      </div>
      {err && <p role="alert" className="pf-wish-err">{err}</p>}
    </form>
  );
}
