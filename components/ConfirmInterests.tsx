'use client';
import { useState } from 'react';
import InterestPicker from './InterestPicker';

// Shown on the thank-you page to people who skipped "What brings you here?".
export default function ConfirmInterests({ token }: { token: string }) {
  const [v, setV] = useState<string[]>([]);
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  async function save() {
    setState('busy');
    const r = await fetch('/api/subscribe/interests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, interests: v }) }).catch(() => null);
    setState(r?.ok ? 'done' : 'error');
  }
  if (state === 'done') return <p role="status" style={{ color: 'var(--gold)', marginBottom: 32 }}>✦ Thank you. Your monthly guides will be picked for you.</p>;
  return (
    <div style={{ border: '1px solid var(--border)', padding: '22px 20px', marginBottom: 32, textAlign: 'left' }}>
      <p style={{ color: 'var(--cream)', marginBottom: 12 }}>One quick question, so your monthly guide fits you:</p>
      <InterestPicker value={v} onChange={setV} />
      <button className="btn-outline" type="button" onClick={save} disabled={!v.length || state === 'busy'} style={{ marginTop: 14 }}>
        {state === 'busy' ? 'Saving…' : 'Save'}
      </button>
      {state === 'error' && <p role="alert" style={{ color: 'var(--cream)', fontSize: 14, marginTop: 8 }}>That didn’t save. Please try again.</p>}
    </div>
  );
}
