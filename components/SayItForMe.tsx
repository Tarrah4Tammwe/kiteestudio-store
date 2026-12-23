'use client';
import { useState } from 'react';
import CopyButton from './CopyButton';
import { MESSAGES, fill } from '@/lib/sayItForMe';

export default function SayItForMe() {
  const [id, setId] = useState(MESSAGES[0].id);
  const [tone, setTone] = useState<'warm' | 'direct'>('warm');
  const [name, setName] = useState('');
  const out = fill(MESSAGES.find(m => m.id === id)![tone], name);
  return (
    <div className="sh-panel sh-form">
      <label>What do you need to say?
        <select value={id} onChange={e => setId(e.target.value)}>
          {(['Work', 'People', 'Life admin'] as const).map(g => <optgroup key={g} label={g}>{MESSAGES.filter(m => m.group === g).map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</optgroup>)}
        </select>
      </label>
      <div className="sh-pair">
        <label>How should it sound?
          <select value={tone} onChange={e => setTone(e.target.value as 'warm' | 'direct')}><option value="warm">Warm</option><option value="direct">Short and direct</option></select>
        </label>
        <label>Who is it to? (optional)<input value={name} maxLength={60} onChange={e => setName(e.target.value)} placeholder="Their name" /></label>
      </div>
      <div className="sh-out" aria-live="polite">{out}</div>
      <div className="sh-actions"><CopyButton text={out} /><span className="sh-small">Nothing you type leaves your device.</span></div>
    </div>
  );
}
