'use client';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';

// A client's private review page (/custom/review?t=…). They choose what is
// shown, including nothing. The review box starts empty, with no example and
// no leading question.
type Details = { title: string; summary: string; url: string; anonTitle: string; anonSummary: string };
type Data = {
  firstName: string; name: string; details: Details;
  images: { url: string; anonSafe: boolean }[];
  answer: null | { project: string; review: string; words: string; name: string; business: string; role: string };
};

export default function ClientReview() {
  const [t, setT] = useState('');
  const [d, setD] = useState<Data | null>(null);
  const [missing, setMissing] = useState(false);
  const [project, setProject] = useState('');
  const [review, setReview] = useState('');
  const [f, setF] = useState({ words: '', name: '', business: '', role: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('t') || '';
    setT(token);
    fetch(`/api/custom/review?t=${encodeURIComponent(token)}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(({ review: x }: { review: Data }) => {
        setD(x);
        const a = x.answer;
        setF({ words: a?.words || '', name: a?.name || x.name, business: a?.business || '', role: a?.role || '' });
        if (a) { setProject(a.project); setReview(a.review); }
      })
      .catch(() => setMissing(true));
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!d) return;
    setBusy(true); setErr(''); setDone(false);
    const r = await fetch('/api/custom/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t, project, review, ...f, details: d.details, images: d.images }) }).catch(() => null);
    const x = await r?.json().catch(() => ({}));
    setBusy(false);
    if (!r?.ok) return setErr(x?.error || 'Something went wrong. Please try again.');
    setD(x.review); setDone(true);
  }

  const pickProject = (v: string) => { setProject(v); setDone(false); if (v === 'anon' && review === 'name') setReview('role'); };
  const set = (k: keyof typeof f) => (v: string) => { setF(x => ({ ...x, [k]: v })); setDone(false); };

  if (missing) return <div className="rv"><h1>Page not found</h1><p>This link doesn’t look right. Please use the link you were sent, or send a message from the <a href="/contact">contact page</a>.</p><style>{css}</style></div>;
  if (!d) return <p style={{ color: 'var(--cream-dim)' }}>Loading…</p>;
  const anon = project === 'anon';

  const Opt = (name: string, value: string, checked: boolean, pick: (v: string) => void, title: string, sub: ReactNode, disabled = false) => (
    <label className="rv-opt">
      <input type="radio" name={name} required checked={checked} disabled={disabled} onChange={() => pick(value)} />
      <span><b>{title}</b><small>{sub}</small></span>
    </label>
  );
  const pics = (list: Data['images']) => list.length > 0 && <div className="rv-pics">{list.map((i, n) => <a key={i.url} href={i.url} target="_blank" rel="noopener"><img src={i.url} alt={`Picture ${n + 1} of your project`} /></a>)}</div>;

  return (
    <form className="rv" onSubmit={save}>
      <h1>Hi {d.firstName} ✦</h1>
      <p>Thank you for letting me build this for you. You decide what I can share, and nothing appears until you say so.</p>

      <label className="rv-field">Your review<small>It really helps, thank you.</small>
        <textarea rows={6} maxLength={2000} value={f.words} onChange={e => set('words')(e.target.value)} required={review === 'name' || review === 'role'} />
      </label>

      <fieldset>
        <legend>Can I show the project?</legend>
        {Opt('project', 'named', project === 'named', pickProject, 'Yes, with my name', <>Shown as “{d.details.title}”{d.details.url ? ', with a link' : ''}</>)}
        {Opt('project', 'anon', anon, pickProject, 'Yes, but don’t say who I am', <>Shown as “{d.details.anonTitle}”, with no link</>)}
        {Opt('project', 'no', project === 'no', pickProject, 'No, keep it private', 'Completely fine. It never appears')}
      </fieldset>

      {(project === 'named' || anon) && <div className="rv-preview">
        <strong>This is exactly what would show</strong>
        <h2>{anon ? d.details.anonTitle : d.details.title}</h2>
        {(anon ? d.details.anonSummary : d.details.summary) && <p>{anon ? d.details.anonSummary : d.details.summary}</p>}
        {!anon && d.details.url && <p><a href={d.details.url.startsWith('http') ? d.details.url : `https://${d.details.url}`} target="_blank" rel="noopener">{d.details.url}</a></p>}
        {pics(d.images.filter(i => !anon || i.anonSafe))}
      </div>}

      <fieldset>
        <legend>Can I share your words?</legend>
        {Opt('review', 'name', review === 'name', v => { setReview(v); setDone(false); }, 'Yes, with my name', anon ? 'Not possible while your project is unnamed' : 'Your name, and your business if you add it', anon)}
        {Opt('review', 'role', review === 'role', v => { setReview(v); setDone(false); }, 'Yes, without my name', 'Shown with a short description, or “A client”')}
        {Opt('review', 'no', review === 'no', v => { setReview(v); setDone(false); }, 'No, they’re just for you', 'Private feedback, or leave the box empty')}
      </fieldset>

      {review === 'name' && <>
        <label className="rv-field">Name to show<input maxLength={80} required value={f.name} onChange={e => set('name')(e.target.value)} /></label>
        <label className="rv-field">Business (optional)<input maxLength={100} value={f.business} onChange={e => set('business')(e.target.value)} /></label>
      </>}
      {review === 'role' && <label className="rv-field">How should I describe you? (optional)<input maxLength={100} value={f.role} onChange={e => set('role')(e.target.value)} /></label>}

      <button className="btn-gold" type="submit" disabled={busy}>{busy ? 'Saving…' : d.answer ? 'Save my changes' : 'Send to Tarrah'}</button>
      {err && <p role="alert" style={{ color: '#d9534f' }}>{err}</p>}
      {done && <p role="status" className="rv-ok">Thank you! That’s saved. You can change your choices on this page any time.</p>}
      <style>{css}</style>
    </form>
  );
}

const css = `
.rv { display: flex; flex-direction: column; gap: 22px; color: var(--cream-dim); line-height: 1.6; }
.rv h1 { font-family: var(--font-display); font-weight: 600; font-size: clamp(34px, 5vw, 50px); color: var(--cream); margin: 0; }
.rv a { color: var(--gold); }
.rv-field { display: flex; flex-direction: column; gap: 6px; font-weight: 600; color: var(--cream); }
.rv-field small { font-weight: 400; font-size: 14px; color: var(--cream-muted); }
.rv-field input, .rv-field textarea { font: inherit; font-weight: 400; font-size: 16px; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border-mid); background: transparent; color: var(--cream); resize: vertical; }
.rv fieldset { border: 0; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
.rv legend { font-weight: 700; color: var(--cream); margin-bottom: 8px; }
.rv-opt { display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border-radius: 14px; border: 1px solid var(--border-mid); background: var(--card-bg); cursor: pointer; }
.rv-opt input { width: 20px; height: 20px; margin-top: 2px; flex: none; accent-color: var(--gold); }
.rv-opt b { display: block; color: var(--cream); }
.rv-opt small { display: block; font-size: 14px; color: var(--cream-muted); }
.rv-opt:has(input:checked) { border-color: var(--gold); box-shadow: 0 0 0 1px var(--gold) inset; }
.rv-opt:has(input:disabled) { opacity: .5; cursor: not-allowed; }
.rv-preview { border: 1px dashed var(--border-mid); border-radius: 16px; padding: 18px; }
.rv-preview strong { display: block; font-size: 14px; color: var(--gold); }
.rv-preview h2 { font-family: var(--font-display); font-weight: 600; font-size: 28px; color: var(--cream); margin: 6px 0; }
.rv-preview p { white-space: pre-line; overflow-wrap: anywhere; }
.rv-pics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 12px; }
.rv-pics img { display: block; width: 100%; height: auto; border-radius: 10px; }
.rv-ok { padding: 14px 16px; border-radius: 12px; background: var(--gold-glow-strong); color: var(--cream); }
`;
