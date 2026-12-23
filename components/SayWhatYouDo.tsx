'use client';
import { useState } from 'react';
import CopyButton from './CopyButton';

const tidy = (s: string) => s.trim().replace(/[.!\s]+$/, '');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function SayWhatYouDo() {
  const [who, setWho] = useState('');
  const [what, setWhat] = useState('');
  const [how, setHow] = useState('');
  const [name, setName] = useState('');
  const a = tidy(who) || 'busy parents', b = tidy(what) || 'get a healthy dinner on the table', c = tidy(how) || 'weekly meal boxes', n = tidy(name);
  const sample = !who.trim() && !what.trim() && !how.trim();
  const lines = [
    { t: 'Your one line', x: `I help ${a} ${b} with ${c}.` },
    { t: 'For your website', x: `${n ? `${n}: ` : ''}${cap(c)} that help ${a} ${b}.` },
    { t: 'When someone asks what you do', x: `You know how ${a} want to ${b}? I help them do it with ${c}.${n ? ` My business is called ${n}.` : ''}` },
  ];
  return (
    <div className="sh-panel sh-form">
      <label>Who do you help?<input value={who} maxLength={90} onChange={e => setWho(e.target.value)} placeholder="busy parents" /></label>
      <label>What do you help them do?<input value={what} maxLength={120} onChange={e => setWhat(e.target.value)} placeholder="get a healthy dinner on the table" /></label>
      <label>What do you make or offer?<input value={how} maxLength={120} onChange={e => setHow(e.target.value)} placeholder="weekly meal boxes" /></label>
      <label>Your business name (optional)<input value={name} maxLength={60} onChange={e => setName(e.target.value)} /></label>
      {sample && <p className="sh-small">This is an example. Start typing and it changes to yours.</p>}
      <div aria-live="polite">
        {lines.map(l => <div key={l.t} style={{ marginBottom: 20 }}><strong>{l.t}</strong><div className="sh-out" style={{ marginTop: 8 }}>{l.x}</div><div className="sh-actions"><CopyButton text={l.x} /></div></div>)}
      </div>
    </div>
  );
}
