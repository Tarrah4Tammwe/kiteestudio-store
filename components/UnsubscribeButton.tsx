'use client';
import { useState } from 'react';

export default function UnsubscribeButton({ token }: { token: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  async function go() {
    setState('busy');
    const r = await fetch('/api/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) }).catch(() => null);
    setState(r?.ok ? 'done' : 'error');
  }
  if (state === 'done') return <p style={{ color: 'var(--gold)', fontSize: 18 }}>✦ Done. You’re unsubscribed, and we won’t email you again.</p>;
  return (
    <div>
      <button className="btn-gold" onClick={go} disabled={state === 'busy'}>{state === 'busy' ? 'One moment…' : 'Unsubscribe me'}</button>
      {state === 'error' && <p style={{ color: 'var(--cream-dim)', marginTop: 16 }}>That link didn’t work. Please try the link in your most recent email, or send us a message on the Contact page.</p>}
    </div>
  );
}
