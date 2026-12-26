'use client';
import { useState } from 'react';
import InterestPicker from './InterestPicker';

// Shown on the thank-you page: their name and "What brings you here?", whichever we don't have yet.
export default function ConfirmInterests({ token, askName, askWhy }: { token: string; askName: boolean; askWhy: boolean }) {
  const [name, setName] = useState('');
  const [v, setV] = useState<string[]>([]);
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  async function save() {
    setState('busy');
    const r = await fetch('/api/subscribe/interests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, interests: v, name }) }).catch(() => null);
    setState(r?.ok ? 'done' : 'error');
  }
  if (state === 'done') return <p role="status" style={{ color: 'var(--gold)', marginBottom: 32 }}>✦ Thank you{name.trim() ? `, ${name.trim()}` : ''}. {v.length ? 'Your drawer and your emails will follow that.' : 'That’s what we’ll call you.'}</p>;
  return (
    <div style={{ border: '1px solid var(--border)', padding: '22px 20px', marginBottom: 32, textAlign: 'left' }}>
      {askName && (
        <label style={{ display: 'grid', gap: 6, color: 'var(--cream)', marginBottom: askWhy ? 20 : 0 }}>What should we call you?
          <input value={name} onChange={e => setName(e.target.value)} maxLength={30} autoComplete="nickname" style={{ width: '100%', padding: '14px 16px', background: 'var(--black-2, transparent)', color: 'var(--cream)', border: '1px solid var(--border-mid, var(--border))', fontSize: 16, fontFamily: 'var(--font-body)' }} />
        </label>
      )}
      {askWhy && <InterestPicker value={v} onChange={setV} />}
      <button className="btn-outline" type="button" onClick={save} disabled={!(v.length || name.trim()) || state === 'busy'} style={{ marginTop: 14 }}>
        {state === 'busy' ? 'Saving…' : 'Save'}
      </button>
      {state === 'error' && <p role="alert" style={{ color: 'var(--cream)', fontSize: 14, marginTop: 8 }}>That didn’t save. Please try again.</p>}
    </div>
  );
}
