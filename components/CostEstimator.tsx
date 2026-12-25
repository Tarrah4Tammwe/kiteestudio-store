'use client';
import { EMAILS } from '@/lib/consent';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useLocalCurrency } from './LocalPrice';
import { useReferral } from './ReferralBanner';
import {
  CONTENT, EXTRAS, SIZES, TYPES, WHENS, estimate, fitsLaunch, niceDate, normalDays, parseDate, pounds, timeLabel,
  type Answers, type Content, type ExtraId, type ProjectType, type Size, type Tier, type When,
} from '@/lib/estimate';

const CARE_NAMES = { essentials: 'Essentials', growth: 'Growth', 'shop-care': 'Shop & app care' } as const;

type Props = { tiers: Tier[]; care: { id: string; price: number }[]; depositPct: number; open: boolean; launch: boolean };

// "What will my website cost?": five taps, an honest price range straight
// away, then either an exact quote (lands in Admin › Custom orders) or the
// estimate by email.
export default function CostEstimator({ tiers, care, depositPct, open, launch }: Props) {
  const [type, setType] = useState<ProjectType | null>(null);
  const [size, setSize] = useState<Size>('small');
  const [extras, setExtras] = useState<ExtraId[]>([]);
  const [content, setContent] = useState<Content>('ready');
  const [when, setWhen] = useState<When>('month');
  const [date, setDate] = useState('');
  const [f, setF] = useState({ name: '', email: '', note: '', website: '' });
  const [tips, setTips] = useState(false);
  const [busy, setBusy] = useState<'' | 'quote' | 'email'>('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState<null | { action: 'quote' | 'email'; t?: string }>(null);

  const answers: Answers | null = type ? { type, size, extras, content, when, ...(when === 'date' ? { date } : {}) } : null;
  const est = useMemo(() => (answers ? estimate(answers, tiers, depositPct) : null), [type, size, extras, content, when, date, tiers, depositPct]); // eslint-disable-line react-hooks/exhaustive-deps
  const carePrice = est ? care.find(c => c.id === est.care)?.price : undefined;
  const referral = useReferral();
  const showLaunch = launch && !referral && answers && est && fitsLaunch(answers, est);
  const needDate = when === 'date' && !parseDate(date);
  const tooSoon = !!est && !est.timing.ok;
  const today = new Date().toISOString().slice(0, 10);

  // Phones: the result sits below the questions, so a small bar keeps the
  // range in sight until the result itself scrolls into view.
  const resultRef = useRef<HTMLElement>(null);
  const [resultSeen, setResultSeen] = useState(false);
  useEffect(() => {
    const el = resultRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setResultSeen(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const local = useLocalCurrency();

  const toggle = (id: ExtraId) => setExtras(x => (x.includes(id) ? x.filter(y => y !== id) : [...x, id]));

  async function send(action: 'quote' | 'email', e?: FormEvent) {
    e?.preventDefault();
    if (!answers) return;
    setBusy(action); setErr('');
    const r = await fetch('/api/custom/estimate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, answers, ...f, tips, ref: referral?.code }),
    }).catch(() => null);
    const data = r ? await r.json().catch(() => ({})) : {};
    setBusy('');
    if (!r || !r.ok) return setErr(data.error || 'Something went wrong. Please try again.');
    setDone({ action, t: data.t });
  }

  return (
    <div className="est">
      <div className="est-qs">
        <fieldset>
          <legend><span>1</span> What would you like made?</legend>
          <div className="est-cards">
            {TYPES.map(t => (
              <button type="button" key={t.id} aria-pressed={type === t.id} onClick={() => { setType(t.id); setSize('small'); }}>
                <strong>{t.label}</strong><small>{t.hint}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <div className={type ? '' : 'est-wait'} aria-hidden={!type}>
          <fieldset disabled={!type}>
            <legend><span>2</span> How big is it?</legend>
            <div className="est-cards est-three">
              {SIZES[type || 'site'].map(s => (
                <button type="button" key={s.id} aria-pressed={size === s.id} onClick={() => setSize(s.id)}>
                  <strong>{s.label}</strong><small>{s.hint}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset disabled={!type}>
            <legend><span>3</span> Anything extra? <em>Tap all that fit</em></legend>
            <div className="est-chips">
              {EXTRAS.map(x => {
                const inc = !!type && x.includedIn.includes(type);
                return (
                  <button type="button" key={x.id} aria-pressed={extras.includes(x.id)} onClick={() => toggle(x.id)}>
                    {x.label}{inc && <span className="est-inc"> · included</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset disabled={!type}>
            <legend><span>4</span> Words and photos</legend>
            <div className="est-cards est-three">
              {CONTENT.map(c => (
                <button type="button" key={c.id} aria-pressed={content === c.id} onClick={() => setContent(c.id)}>
                  <strong>{c.label}</strong><small>{c.hint}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset disabled={!type}>
            <legend><span>5</span> When do you need it?</legend>
            <div className="est-chips">
              {WHENS.map(w => <button type="button" key={w.id} aria-pressed={when === w.id} onClick={() => setWhen(w.id)}>{w.label}</button>)}
            </div>
            {when === 'date' && (
              <label className="est-date">Your date
                <input type="date" min={today} value={date} onChange={e => setDate(e.target.value)} />
              </label>
            )}
            {est && !needDate && (
              <p className={`est-when${tooSoon ? ' est-warn' : ''}`}>
                {tooSoon ? (<>
                  That’s too soon for this project. Quoting and booking take about 3 working days, and the build needs {timeLabel(Math.ceil(normalDays(est.subtotal) * 0.5))} at the very fastest.
                  Working days skip weekends and my 24 December to 1 January break. The earliest realistic finish is <strong>{niceDate(parseDate(est.timing.earliest)!)}</strong>.{' '}
                  <button type="button" onClick={() => { setWhen('date'); setDate(est.timing.earliest); }}>Use that date</button>
                </>) : est.adjust > 0 ? (<>That’s a tight timeline: {timeLabel(est.timing.available ?? est.days)} for a job that normally takes {timeLabel(normalDays(est.subtotal))}, so a {est.pct}% rush fee applies. Finishing by {niceDate(parseDate(est.timing.normalBy)!)} would avoid it.</>)
                  : est.adjust < 0 ? (<>Plenty of time: you save {-est.pct}% because I can fit the work around other bookings.</>)
                  : (<>Comfortable timing. This normally takes {timeLabel(normalDays(est.subtotal))}{when !== 'flexible' ? `, ready by ${niceDate(parseDate(est.timing.normalBy)!)}` : ''}.</>)}
              </p>
            )}
          </fieldset>
        </div>
      </div>

      {est && !resultSeen && (
        <a className="est-bar" href="#est-result"><span>Your estimate</span><strong>{pounds(est.low)} to {pounds(est.high)}</strong><span aria-hidden="true">See it ↓</span></a>
      )}
      <aside id="est-result" ref={resultRef} className="est-result" aria-live="polite">
        {!est ? (
          <div className="est-empty">
            <div className="est-label">Your estimate</div>
            <p>Tap what you’d like made and your price range appears here straight away.</p>
          </div>
        ) : (
          <>
            <div className="est-label">Your estimate</div>
            <div className="est-range">{pounds(est.low)} <span>to</span> {pounds(est.high)}</div>
            {local.abroad && local.format(est.low) && <div className="est-local">About {local.format(est.low)} to {local.format(est.high)} in your currency</div>}
            {referral && <div className="est-ref">✦ With {referral.name}’s {referral.pct}% referral discount: <strong>{pounds(Math.round(est.low * (100 - referral.pct) / 1000) * 10)} to {pounds(Math.round(est.high * (100 - referral.pct) / 1000) * 10)}</strong></div>}
            <p className="est-sub">A fixed quote comes before any work starts, so this is the most it should be unless you add more.</p>
            {showLaunch && (
              <div className="est-launch">
                <strong>New Year Launch ✦</strong>
                <span>Live in 10 working days, with your first month of Essentials care included. Book by 31 January.</span>
              </div>
            )}
            <ul className="est-lines">{est.lines.map(l => <li key={l}>{l}</li>)}</ul>
            <dl className="est-facts">
              <div><dt>To book your spot</dt><dd>{depositPct >= 100 ? 'Paid up front' : `${depositPct}% deposit, about ${pounds(est.deposit)}`}</dd></div>
              {carePrice !== undefined && <div><dt>Care plan, if you want one</dt><dd>{CARE_NAMES[est.care]}, {pounds(carePrice)} a month</dd></div>}
            </dl>

            {done ? (
              <div role="status" className="est-done">
                {done.action === 'quote' ? (<>
                  <strong>Thank you, your idea is in ✦</strong>
                  <p>I’ll reply within 2 working days with any questions and your exact quote. Your estimate is in your inbox too (check spam if it isn’t).</p>
                  {done.t && <a className="btn-outline" href={`/custom/project?t=${encodeURIComponent(done.t)}`}>Open your project page</a>}
                </>) : (<>
                  <strong>Sent ✦</strong>
                  <p>Your estimate is on its way. When you’re ready, ask for your exact quote here or reply through the link in the email.</p>
                  {open && <button type="button" className="btn-outline" onClick={() => setDone(null)}>Get my exact quote</button>}
                </>)}
              </div>
            ) : (
              (tooSoon || needDate) ? <p className="est-when est-warn">{needDate ? 'Pick your date above to see your estimate.' : `Your date is too soon. This price is for the earliest realistic finish, ${niceDate(parseDate(est!.timing.earliest)!)}. Pick that date or later to get your quote.`}</p> :
              <form className="est-form" onSubmit={e => send(open ? 'quote' : 'email', e)}>
                <div className="est-row">
                  <label>Your name<input required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
                  <label>Your email<input required type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
                </div>
                {open && <label>Anything I should know? <span className="est-opt">(optional)</span>
                  <textarea rows={3} value={f.note} onChange={e => setF({ ...f, note: e.target.value })} placeholder="What you do, a site you love, a date you’re working to" />
                </label>}
                <label className="est-tick"><input type="checkbox" checked={tips} onChange={e => setTips(e.target.checked)} /> Also send me {EMAILS}. I can leave any time, in one click.</label>
                <input tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={e => setF({ ...f, website: e.target.value })} style={{ position: 'absolute', left: -9999, width: 1, height: 1 }} />
                {err && <div role="alert" className="est-err">{err}</div>}
                {open && <button type="submit" className="btn-gold est-btn" disabled={!!busy}>{busy === 'quote' ? 'Sending…' : 'Get my exact quote ✦'}</button>}
                <button type={open ? 'button' : 'submit'} className={open ? 'est-link' : 'btn-gold est-btn'} disabled={!!busy}
                  onClick={open ? () => { const form = document.querySelector<HTMLFormElement>('.est-form'); if (form?.reportValidity()) send('email'); } : undefined}>
                  {busy === 'email' ? 'Sending…' : 'Just email me this estimate'}
                </button>
                <p className="est-note">Your details are only used to reply to you. See the <a href="/privacy">privacy policy</a>.</p>
              </form>
            )}
          </>
        )}
      </aside>
      <style>{css}</style>
    </div>
  );
}

const css = `
.est { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 32px; align-items: start; position: relative; }
@media (max-width: 900px) { .est { grid-template-columns: 1fr; } }
.est-qs { display: flex; flex-direction: column; gap: 30px; }
.est-qs > div { display: flex; flex-direction: column; gap: 30px; transition: opacity .2s; }
.est-wait { opacity: .45; }
.est fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
.est legend { font-weight: 600; font-size: 17px; color: var(--cream); margin-bottom: 12px; display: flex; align-items: center; gap: 10px; }
.est legend span { font-family: var(--font-display); font-weight: 600; font-size: 26px; color: var(--gold-pure); line-height: 1; }
[data-theme="light"] .est legend span { color: var(--gold); }
.est legend em { font-style: normal; font-weight: 400; color: var(--cream-muted); font-size: 14px; }
.est-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; }
.est-cards button { font: inherit; text-align: left; display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; min-height: 44px; border-radius: 14px; border: 1px solid var(--border-mid); background: var(--card-bg); color: var(--cream); cursor: pointer; }
.est-cards button small { color: var(--cream-dim); font-size: 13.5px; line-height: 1.4; }
.est-date { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; font-weight: 600; font-size: 14px; color: var(--cream); max-width: 240px; }
.est-date input { font: inherit; padding: 11px 12px; border-radius: 10px; border: 1px solid var(--border-mid); background: transparent; color: var(--cream); }
.est-when { margin-top: 12px; font-size: 14px; line-height: 1.55; color: var(--cream-dim); }
.est-warn { color: var(--cream); border-left: 3px solid #d9534f; padding-left: 12px; }
.est-when button { font: inherit; background: none; border: 0; color: var(--gold); text-decoration: underline; cursor: pointer; padding: 0; }
.est-four { grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); }
.est-cards button:disabled { opacity: .45; cursor: not-allowed; }
.est-cards button[aria-pressed="true"] { border-color: var(--gold); box-shadow: 0 0 0 2px var(--gold) inset; }
.est-chips { display: flex; flex-wrap: wrap; gap: 10px; }
.est-chips button { font: inherit; font-size: 15px; min-height: 44px; padding: 10px 18px; border-radius: 999px; border: 1px solid var(--border-mid); background: transparent; color: var(--cream); cursor: pointer; }
.est-chips button[aria-pressed="true"], .est-cards button[aria-pressed="true"] strong { font-weight: 700; }
.est-chips button[aria-pressed="true"] { background: var(--btn-bg); color: var(--btn-text); border-color: transparent; }
.est-inc { font-weight: 400; opacity: .8; font-size: 13px; }
.est button:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.est-result { position: sticky; top: calc(var(--nav-h) + 20px); background: var(--card-bg); box-shadow: var(--card-shadow); border: 1px solid var(--gold); border-radius: 160px 160px 20px 20px; padding: 64px clamp(20px, 3vw, 32px) 28px; display: flex; flex-direction: column; gap: 12px; }
@media (max-width: 900px) { .est-result { position: static; scroll-margin-top: calc(var(--nav-h) + 12px); } }
.est-bar { display: none; }
@media (max-width: 900px) { .est { padding-bottom: 72px; } .est-bar { display: flex; position: fixed; z-index: 40; left: 12px; right: 12px; bottom: 12px; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 18px; border-radius: 999px; background: var(--btn-bg); color: var(--btn-text); text-decoration: none; box-shadow: 0 8px 24px rgba(0,0,0,.18); font-size: 14px; } .est-bar strong { font-size: 17px; } }
.est-label { text-align: center; text-transform: uppercase; letter-spacing: .14em; font-size: 12px; font-weight: 700; color: var(--cream-muted); }
.est-empty p { text-align: center; color: var(--cream-dim); line-height: 1.6; margin-top: 10px; }
.est-range { text-align: center; font-family: var(--font-display); font-weight: 600; font-size: clamp(36px, 4.4vw, 50px); color: var(--cream); line-height: 1.1; }
.est-range span { font-size: .5em; color: var(--cream-muted); }
.est-ref { text-align: center; margin-top: 8px; font-size: 15px; color: var(--cream); background: rgba(226,184,103,.14); border-radius: 10px; padding: 8px 12px; }
.est-local { text-align: center; color: var(--cream-muted); font-size: 14px; margin-top: -4px; }
.est-sub { text-align: center; color: var(--cream-dim); font-size: 14px; line-height: 1.55; }
.est-launch { border-radius: 14px; background: var(--tint-bg); border: 1px dashed var(--gold); padding: 12px 14px; display: flex; flex-direction: column; gap: 3px; font-size: 14px; color: var(--cream-dim); line-height: 1.5; }
.est-launch strong { color: var(--cream); }
.est-lines { list-style: none; padding: 0; margin: 4px 0 0; display: flex; flex-direction: column; gap: 6px; color: var(--cream-dim); font-size: 14.5px; }
.est-lines li::before { content: '✦'; color: var(--gold); margin-right: 8px; }
.est-facts { margin: 0; display: flex; flex-direction: column; gap: 6px; border-top: 1px solid var(--border); padding-top: 12px; }
.est-facts div { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; }
.est-facts dt { color: var(--cream-muted); }
.est-facts dd { margin: 0; color: var(--cream); text-align: right; font-weight: 600; }
.est-form { display: flex; flex-direction: column; gap: 12px; border-top: 1px solid var(--border); padding-top: 16px; }
.est-row { display: flex; flex-wrap: wrap; gap: 12px; }
.est-form label { display: flex; flex-direction: column; gap: 6px; font-weight: 600; font-size: 14px; color: var(--cream); min-width: 0; }
.est-row label { flex: 1 1 160px; }
.est-opt { font-weight: 400; color: var(--cream-muted); }
.est-form input:not([type=checkbox]), .est-form textarea { font: inherit; font-weight: 400; padding: 12px 13px; border-radius: 10px; border: 1px solid var(--border-mid); background: transparent; color: var(--cream); width: 100%; box-sizing: border-box; }
.est-form input:focus, .est-form textarea:focus { outline: 2px solid var(--gold); outline-offset: 0; }
.est-form .est-tick { flex-direction: row; align-items: flex-start; gap: 10px; font-weight: 400; color: var(--cream-dim); font-size: 13.5px; line-height: 1.5; }
.est-tick input { margin-top: 3px; width: 18px; height: 18px; accent-color: var(--gold); }
.est-btn { width: 100%; justify-content: center; }
.est-link { font: inherit; font-size: 15px; background: none; border: 0; color: var(--gold); text-decoration: underline; cursor: pointer; padding: 6px; min-height: 44px; }
.est-err { color: #d9534f; font-size: 14px; }
.est-note { font-size: 12.5px; color: var(--cream-muted); text-align: center; }
.est-note a { color: var(--gold); }
.est-done { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; color: var(--cream-dim); line-height: 1.6; border-top: 1px solid var(--border); padding-top: 16px; }
.est-done strong { color: var(--cream); font-size: 19px; }
`;
