'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useReferral, readReferral } from './ReferralBanner';
import { launchOn } from '@/lib/estimate';
import { CLEAN_START, kickstartPack } from '@/lib/kickstart';
import { SERVICE_KIND, SERVICES, priceText, service } from '@/lib/services';

const KINDS = ['Business Kickstart', 'Website', 'Website and back office platform', 'Online shop', 'Business app', 'Personal app', 'AI features', 'Something else'];
const BUDGETS = ['Under £500', '£500–£1,000', '£1,000–£2,500', '£2,500–£5,000', '£5,000+', 'Not sure yet'];
const TIMELINES = ['No rush', 'Within a month', 'Within 2–3 months', 'I have a fixed date'];
const MAX_FILES = 3;
const MAX_TOTAL = 4 * 1024 * 1024;

// The Custom work enquiry form. Enquiries land in Admin › Custom orders, and
// the client gets an email with a private link to their project page.
// kickstart: the form on /custom/kickstart, for people who only have an idea.
// services: the form on the /services pages, listing these add-on service ids.
export default function CustomEnquiryForm({ kickstart = false, services }: { kickstart?: boolean; services?: string[] }) {
  const [kind, setKind] = useState(services ? SERVICE_KIND : kickstart ? 'Business Kickstart' : 'Website');
  // "Book this" on a service links here with ?add=<id>.
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => { const s = services && service(new URLSearchParams(location.search).get('add')); if (s) setPicked([s.id]); }, [services]);
  const [budget, setBudget] = useState('Not sure yet');
  const [timeline, setTimeline] = useState('No rush');
  const [f, setF] = useState({ name: '', email: '', link: '', description: '', website: '' });
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  // "Claim this offer" links here with ?offer=new-year-launch or ?offer=clean-start.
  const [offer, setOffer] = useState<'' | 'new-year-launch' | 'clean-start'>('');
  const referral = useReferral();
  // "Start here" on a Kickstart package links here with ?pack=<id>.
  const [pack, setPack] = useState('');
  useEffect(() => { if (kickstart) setPack(kickstartPack(new URLSearchParams(location.search).get('pack'))?.name || ''); }, [kickstart]);
  useEffect(() => {
    const onHash = () => {
      if (!launchOn()) return;
      const wanted = new URLSearchParams(location.search).get('offer');
      if (kickstart) {
        if (wanted === CLEAN_START.id) { setOffer('clean-start'); setKind('Business Kickstart'); setPack(''); setBudget(b => (b === 'Not sure yet' ? '£500–£1,000' : b)); }
      } else if (wanted === 'new-year-launch' || location.hash === '#new-year-launch') {
        setOffer('new-year-launch'); setKind('Website'); setBudget(b => (b === 'Not sure yet' ? '£500–£1,000' : b));
      }
    };
    onHash(); window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [kickstart]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files, ...Array.from(list)].slice(0, MAX_FILES);
    if (next.reduce((n, x) => n + x.size, 0) > MAX_TOTAL) return setErr('Those files are too big together. Please keep them under 4 MB, or add a link instead.');
    setErr(''); setFiles(next);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (services && picked.length === 0) return setErr('Please pick at least one service at the top of the form. “Not sure yet” is fine.');
    setBusy(true); setErr('');
    const fd = new FormData();
    fd.set('kind', kind); fd.set('budget', budget); fd.set('timeline', timeline);
    Object.entries(f).forEach(([k, v]) => fd.set(k, v));
    if (offer) { fd.set('offer', offer); fd.set('description', `[${offer === 'clean-start' ? `${CLEAN_START.name} offer, Kickstart Essentials` : 'New Year Launch offer'}] ${f.description}`); }
    else if (pack && kind === 'Business Kickstart') fd.set('description', `[Kickstart: ${pack}] ${f.description}`);
    if (services) fd.set('description', `[Asked for: ${picked.map(id => { const s = service(id); return s ? `${s.name}, ${priceText(s)}` : 'Not sure yet'; }).join('; ')}] ${f.description}`);
    files.forEach(x => fd.append('files', x));
    const ref = readReferral();
    if (ref) fd.set('ref', ref.code);
    const r = await fetch('/api/custom', { method: 'POST', body: fd }).catch(() => null);
    const data = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r || !r.ok) return setErr(data.error || 'Something went wrong. Please try again.');
    setDone(data.t || '');
  }

  if (done !== null) return (
    <div role="status" className="cef-done">
      <strong>{services ? 'Thank you, your request is in ✦' : 'Thank you, your idea is in ✦'}</strong>
      <p>I’ll reply within 2 working days. You’ll get an email with a private link to your project page, where you’ll see my replies and your quote. Check your spam folder if it doesn’t arrive.</p>
      {done && <a className="btn-outline" href={`/custom/project?t=${encodeURIComponent(done)}`}>Open your project page</a>}
      <style>{css}</style>
    </div>
  );

  // One offer per project: the January extras take the place of a partner's 5%.
  const swap = referral && <span>You get these extras instead of the {referral.pct}% off from {referral.name}’s link, as it’s one offer per project. {referral.name} still gets their thank-you. Prefer the {referral.pct}%? Tap Remove.</span>;

  return (
    <form onSubmit={submit} className="cef">
      {offer === 'new-year-launch' && (
        <div className="cef-offer" role="status">
          <strong>✦ New Year Launch claimed</strong>
          <span>Your small business website (up to 5 pages), built in 10 focused working days once I have your words and photos, with your first month of care included. Book by 31 January. <button type="button" onClick={() => setOffer('')}>Remove</button></span>
          {swap}
        </div>
      )}
      {offer === 'clean-start' && (
        <div className="cef-offer" role="status">
          <strong>✦ {CLEAN_START.name} claimed</strong>
          <span>Kickstart Essentials, plus a quote form made for your service, a matching price list and your first month of care. Book by 31 January. <button type="button" onClick={() => setOffer('')}>Remove</button></span>
          {swap}
        </div>
      )}
      {pack && kind === 'Business Kickstart' && (
        <div className="cef-offer" role="status">
          <strong>✦ Kickstart: {pack}</strong>
          <span>Just a starting point. We can change it once I’ve heard your idea. <button type="button" onClick={() => setPack('')}>Remove</button></span>
        </div>
      )}
      {services && (
        <fieldset>
          <legend>What would you like help with? <span className="cef-opt">Pick as many as you like</span></legend>
          <div className="cef-chips">
            {[...SERVICES.filter(s => services.includes(s.id) || picked.includes(s.id)).map(s => [s.id, s.name, priceText(s)]), ['unsure', 'Not sure yet', '']].map(([id, name, price]) => (
              <button type="button" key={id} aria-pressed={picked.includes(id)} onClick={() => { setErr(''); setPicked(picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id]); }}>{name}{price && <span className="cef-chip-price"> {price}</span>}</button>
            ))}
          </div>
        </fieldset>
      )}
      {!services && <fieldset>
        <legend>What would you like made?</legend>
        <div className="cef-chips">
          {KINDS.map(k => <button type="button" key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>)}
        </div>
      </fieldset>}
      {!services && <fieldset>
        <legend>Rough budget</legend>
        <div className="cef-chips">
          {BUDGETS.map(b => <button type="button" key={b} aria-pressed={budget === b} onClick={() => setBudget(b)}>{b}</button>)}
        </div>
      </fieldset>}
      <div className="cef-row">
        <label>When do you need it?
          <select value={timeline} onChange={e => setTimeline(e.target.value)}>{TIMELINES.map(t => <option key={t}>{t}</option>)}</select>
        </label>
        <label><span>{services ? 'Your website address' : 'Anything to look at?'} <span className="cef-opt">{services ? '(if you have one)' : '(optional)'}</span></span>
          <input value={f.link} onChange={e => setF({ ...f, link: e.target.value })} placeholder={services ? 'yourbusiness.com' : 'Your current site, or one you love'} />
        </label>
      </div>
      <label>{services ? 'What’s going on?' : 'Describe your idea'}
        <textarea required minLength={10} rows={6} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} placeholder={services ? 'What does your business do, who is it for, and what would you like to be different? A few lines is plenty.' : kickstart ? 'What do you want to sell or do? What have you got so far? “Nothing yet” is a fine answer.' : 'What should it do? Who is it for? What’s frustrating you about how it works now?'} />
      </label>
      <div>
        <button type="button" className="cef-drop" onClick={() => fileInput.current?.click()}
          onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
          Add up to 3 pictures or PDFs (sketches, screenshots, notes) · optional
        </button>
        <input ref={fileInput} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" hidden onChange={e => { addFiles(e.target.files); e.target.value = ''; }} />
        {files.length > 0 && <ul className="cef-files">{files.map((x, i) => (
          <li key={i}>{x.name} <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${x.name}`}>Remove</button></li>
        ))}</ul>}
      </div>
      <div className="cef-row">
        <label>Your name<input required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
        <label>Your email<input required type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
      </div>
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={e => setF({ ...f, website: e.target.value })} style={{ position: 'absolute', left: -9999, width: 1, height: 1 }} />
      {err && <div role="alert" className="cef-err">{err}</div>}
      <button type="submit" className="btn-gold cef-submit" disabled={busy}>{busy ? 'Sending…' : services ? 'Send my request ✦' : 'Send my enquiry ✦'}</button>
      <p className="cef-note">Your details are only used to reply to you. See the <a href="/privacy">privacy policy</a>.</p>
      <style>{css}</style>
    </form>
  );
}

const css = `
.cef { display: flex; flex-direction: column; gap: 20px; position: relative; }
.cef-offer { display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border-radius: 14px; background: linear-gradient(135deg, #FFF6E2, #F6E3B4); border: 1.5px solid #C9A04A; color: #3C0A28; font-size: 15px; line-height: 1.5; box-shadow: 0 4px 0 #D9B970; }
.cef-offer strong { font-family: var(--font-display); font-weight: 700; font-size: 20px; }
.cef-offer button { background: none; border: 0; padding: 0; color: #6B1A4A; text-decoration: underline; cursor: pointer; font: inherit; }
.cef fieldset { border: 0; padding: 0; margin: 0; }
.cef legend, .cef label { font-weight: 600; font-size: 15px; color: var(--cream); }
.cef legend { margin-bottom: 10px; }
.cef label { display: flex; flex-direction: column; gap: 7px; flex: 1 1 240px; min-width: 0; }
.cef-opt { font-weight: 400; color: var(--cream-muted); }
.cef input, .cef select, .cef textarea { font: inherit; font-weight: 400; padding: 13px 14px; border-radius: 10px; border: 1px solid var(--border-mid); background: transparent; color: var(--cream); width: 100%; box-sizing: border-box; }
.cef select option { color: #2B1F2A; }
.cef textarea { resize: vertical; min-height: 140px; }
.cef input:focus, .cef select:focus, .cef textarea:focus { outline: 2px solid var(--gold); outline-offset: 0; }
.cef-row { display: flex; flex-wrap: wrap; gap: 16px; }
.cef-chips { display: flex; flex-wrap: wrap; gap: 10px; }
.cef-chips button { font: inherit; font-size: 15px; min-height: 44px; padding: 10px 18px; border-radius: 999px; border: 1px solid var(--border-mid); background: transparent; color: var(--cream); cursor: pointer; }
.cef-chips button[aria-pressed="true"] { background: var(--btn-bg); color: var(--btn-text); border-color: transparent; font-weight: 600; }
.cef-chip-price { font-weight: 400; opacity: .8; }
.cef-chips button:focus-visible, .cef-drop:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.cef-drop { width: 100%; font: inherit; border: 1.5px dashed var(--border-mid); border-radius: 12px; padding: 18px; text-align: center; color: var(--cream-dim); background: transparent; cursor: pointer; }
.cef-files { margin: 10px 0 0; padding: 0; list-style: none; color: var(--cream-dim); font-size: 14px; display: flex; flex-direction: column; gap: 6px; }
.cef-files button { font: inherit; font-size: 13px; background: none; border: 0; color: var(--gold); cursor: pointer; text-decoration: underline; margin-left: 8px; }
.cef-err { color: #d9534f; }
.cef-submit { width: 100%; justify-content: center; }
.cef-note { font-size: 13px; color: var(--cream-muted); text-align: center; }
.cef-note a { color: var(--gold); }
.cef-done { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; color: var(--cream-dim); line-height: 1.6; }
.cef-done strong { color: var(--cream); font-size: 20px; }
`;
