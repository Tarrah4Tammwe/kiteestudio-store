'use client';
import { useEffect, useState, type FormEvent } from 'react';
import CopyButton from './CopyButton';

type Win = { id: string; text: string; at: string };
const KEY = 'kt-proof-jar';

export default function ProofJar() {
  const [wins, setWins] = useState<Win[]>([]);
  const [text, setText] = useState('');
  const [given, setGiven] = useState<Win | null>(null);
  const [note, setNote] = useState('');
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) setWins(v); } catch { setNote('Your browser is blocking saving (private mode does this), so wins will go when you close this page.'); }
  }, []);
  function keep(next: Win[]) {
    setWins(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { setNote('Your browser isn’t letting us save, so wins will go when you close this page.'); }
  }
  function add(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    keep([{ id: `${Date.now()}`, text: text.trim(), at: new Date().toISOString() }, ...wins]);
    setText('');
  }
  function give() {
    const rest = wins.filter(w => w.id !== given?.id);
    const from = rest.length ? rest : wins;
    setGiven(from[Math.floor(Math.random() * from.length)]);
  }
  const day = (d: string) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div className="sh-panel">
      <form onSubmit={add} className="sh-form">
        <label>Something you did, however small<input value={text} maxLength={240} onChange={e => setText(e.target.value)} placeholder="I sent the email I was dreading" /></label>
        <div className="sh-actions" style={{ marginTop: 0 }}>
          <button className="btn-gold" type="submit" disabled={!text.trim()}>Put it in the jar</button>
          <button className="btn-outline" type="button" onClick={give} disabled={!wins.length}>Bad day? Give me one</button>
        </div>
      </form>
      <div aria-live="polite">
        {given && <div className="sh-out"><strong>You did this on {day(given.at)}:</strong>{'\n'}{given.text}</div>}
        {!wins.length && <p className="sh-small" style={{ marginTop: 16 }}>Your jar is empty. Getting here counts, if you want an easy first one.</p>}
        {note && <p className="sh-small" style={{ marginTop: 12 }}>{note}</p>}
      </div>
      {wins.length > 0 && (
        <details style={{ marginTop: 20 }}>
          <summary>In your jar: {wins.length}</summary>
          <ul className="sh-wins" style={{ marginTop: 12 }}>
            {wins.map(w => <li key={w.id}><span>{w.text}<br /><span className="sh-small">{day(w.at)}</span></span><button type="button" aria-label={`Remove: ${w.text}`} onClick={() => { keep(wins.filter(x => x.id !== w.id)); if (given?.id === w.id) setGiven(null); }}>Remove</button></li>)}
          </ul>
          <div className="sh-actions"><CopyButton label="Copy them all" text={wins.map(w => `${day(w.at)}: ${w.text}`).join('\n')} /></div>
        </details>
      )}
    </div>
  );
}
