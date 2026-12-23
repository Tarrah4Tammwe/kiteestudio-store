'use client';
import { useState, type FormEvent } from 'react';
import type { Vote } from '@/lib/shelf';

// The interactive parts of the subscriber drawer (/shelf/drawer).
async function post(url: string, body: object): Promise<string | null> {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  if (r?.ok) return null;
  return (await r?.json().catch(() => null))?.error || 'Something went wrong. Please try again.';
}

export function DrawerVote({ vote, picked }: { vote: Vote; picked: string | null }) {
  const [mine, setMine] = useState(picked);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(picked ? 'Your vote is in. Tap another to change it.' : '');
  async function pick(choice: string) {
    if (choice === mine) return;
    setBusy(true);
    const err = await post('/api/shelf/drawer', { vote: vote.id, choice });
    setBusy(false);
    if (err) setMsg(err); else { setMine(choice); setMsg('Your vote is in. Tap another to change it.'); }
  }
  return (
    <div className="sh-form">
      <div className="sh-votes" role="group" aria-label={vote.question}>
        {vote.options.map(o => <button key={o.id} type="button" disabled={busy} aria-pressed={mine === o.id} onClick={() => pick(o.id)}>{o.label}</button>)}
      </div>
      <p role="status">{msg}</p>
    </div>
  );
}

export function DrawerExtras({ on }: { on: boolean }) {
  const [v, setV] = useState(on);
  const [msg, setMsg] = useState('');
  async function change(next: boolean) {
    setV(next); setMsg('');
    const err = await post('/api/shelf/drawer', { extras: next });
    if (err) { setV(!next); setMsg(err); } else setMsg('Saved.');
  }
  return (
    <>
      <label className="sh-tick"><input type="checkbox" checked={v} onChange={e => change(e.target.checked)} /> Also send me a short extra email when something new comes out</label>
      <p className="sh-small" role="status">{msg || 'You always get the monthly email. To stop everything, use the unsubscribe link in any email.'}</p>
    </>
  );
}

export function DrawerLeave() {
  return <p style={{ marginTop: 40 }}><button type="button" className="sh-text" onClick={async () => { if (!(await post('/api/shelf/drawer', { leave: true }))) window.location.href = '/shelf'; }}>Shared device? Close the drawer here</button></p>;
}

export function DrawerLinkForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [err, setErr] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('busy'); setErr('');
    const website = (e.currentTarget.elements.namedItem('website') as HTMLInputElement | null)?.value || '';
    const bad = await post('/api/shelf/link', { email, website });
    if (bad) { setErr(bad); setState('idle'); } else setState('sent');
  }
  if (state === 'sent') return <p role="status" className="sh-thanks">✦ If that email is on our list, your link is on its way. Check spam or promotions too.</p>;
  return (
    <form onSubmit={submit} className="sh-form">
      <label>Your email<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }} />
      <button className="btn-gold" type="submit" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Email me my link'}</button>
      {err && <p role="alert">{err}</p>}
    </form>
  );
}
