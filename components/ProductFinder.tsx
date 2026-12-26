'use client';
import { money } from '@/lib/sale';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import LocalPrice from './LocalPrice';
import BundleOfferCard from './BundleOfferCard';
import { recallSpoons } from './EnergyMemory';
import { useCart } from '@/lib/cartContext';
import type { Product } from '@/lib/products';
import type { Bundle } from '@/lib/bundles';
import { CRISIS_LINES } from '@/lib/burnoutCheck';
import { FORMAT_QUESTION, STYLE_QUESTION, FORMATS, STYLES, type Area, type AreaId } from '@/lib/productFinder';
import { answerById, deal, heardAnswers, isLine, nextSpecific, without, TIPS, type Answer, type Line, type Question } from '@/lib/finderQuestions';
import { hear, plain, saysWebsite, type RealFormat, type RealStyle } from '@/lib/hear';
import { recommend, nextQuestion, justOutside, needById, type Ask, type FollowUp, type Pick } from '@/lib/suggest';
import { rememberNeeds } from './SmartRow';
import FinderWish from './FinderWish';

type Step = 'ask' | 'more' | 'lines' | 'result' | 'care';
type Asking = Question | FollowUp;   // about their situation, or about how they like to work
const EMPTY: Ask = { needs: [] };
const MAX_NEEDS = 3;
const MAX_OWN = 4;       // questions about their situation
const MAX_GENERAL = 2;   // setup, format, feel, price
const ROUNDS = 2;        // of lines to tap, for people who are just looking
const GENERAL: string[] = ['energy', 'format', 'style', 'budget'];

const EXAMPLES = [
  'I’m burnt out and the house is a mess',
  'I can’t start anything',
  'Money makes me anxious, no spreadsheets please',
  'Something pretty to track my reading, under £20',
  'I need a website for my coaching business',
  'I keep forgetting everything',
];

const ENERGY = [
  { v: 1, label: 'None, I want to open it and go', hint: 'Ready the moment you download it' },
  { v: 2, label: 'A little, once', hint: 'Fill in a few things, then it’s yours' },
  { v: 3, label: 'Plenty, I enjoy that part', hint: 'A full system you can settle into' },
] as const;
const ENERGY_CHIP = { 1: 'Nothing to set up', 2: 'A little setup is fine', 3: 'Happy to set it up' };
const BUDGETS = [15, 25, 40];

const AREA_ICONS: Record<AreaId, JSX.Element> = {
  // A jar of coins
  money: <><path d="M15 9h18M17 9v5c-4 2-6 5-6 10v10a6 6 0 0 0 6 6h14a6 6 0 0 0 6-6V24c0-5-2-8-6-10V9" /><circle cx="20" cy="32" r="3.5" /><circle cx="28" cy="29" r="3.5" /></>,
  // A battery, running low
  energy: <><rect x="6" y="15" width="32" height="18" rx="5" /><path d="M42 21v6M13 21v6" /></>,
  // A list, one thing ticked
  focus: <><path d="M8 13l3 3 6-7M23 13h18M23 25h18M23 37h18" /><circle cx="12" cy="25" r="2.5" /><circle cx="12" cy="37" r="2.5" /></>,
  // A calendar with one day marked
  plan: <><rect x="8" y="11" width="32" height="29" rx="5" /><path d="M8 20h32M17 6v8M31 6v8" /><path d="M24 25l1.7 3.3 3.6.5-2.6 2.5.6 3.6-3.3-1.7-3.3 1.7.6-3.6-2.6-2.5 3.6-.5z" /></>,
  // A shop front
  business: <><path d="M9 21v18h30V21M7 17l4-9h26l4 9a5 5 0 0 1-8.5 3 6 6 0 0 1-8.5 0 6 6 0 0 1-8.5 0A5 5 0 0 1 7 17z" /><path d="M20 39V29h8v10" /></>,
  // A web page with a pointer
  online: <><path d="M20 38H11a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v9M7 17h34" /><path d="M25 25l15 6-6.5 2.5L31 40z" /></>,
  // A heart with a beat
  body: <><path d="M24 40S7 30 7 18.5A8.5 8.5 0 0 1 24 15a8.5 8.5 0 0 1 17 3.5C41 30 24 40 24 40z" /><path d="M13 25h6l3-6 4 10 3-4h6" /></>,
  // A present
  event: <><rect x="8" y="17" width="32" height="8" rx="2" /><path d="M11 25v15h26V25M24 17v23M24 17c-9 0-11-4-9-7s7-1 9 7zM24 17c9 0 11-4 9-7s-7-1-9 7z" /></>,
};

// Someone can say it in their own words, tap what sounds like them, or both.
// Then it asks about that situation (lib/finderQuestions.ts), and only asks how
// they like to work if the answer would change what we show. People who are just
// looking get lines to tap instead of questions.
// Everything happens in this browser: the words they type are never sent
// anywhere, saved, or put in the page address.
export default function ProductFinder({ areas, products, bundles, siteFrom, appFrom, kickstart }: { areas: Area[]; products: Product[]; bundles: Bundle[]; siteFrom?: number; appFrom?: number; kickstart: { plan: number; from: number } }) {
  const bySlug = useMemo(() => new Map(products.map(p => [p.slug, p])), [products]);
  const live = useMemo(() => new Set(products.map(p => p.slug)), [products]);
  const allNeeds = useMemo(() => new Map(areas.flatMap(a => a.needs.map(n => [n.id, n] as const))), [areas]);
  const [step, setStep] = useState<Step>('ask');
  const [text, setText] = useState('');
  const [ask, setAsk] = useState<Ask>(EMPTY);
  const [asked, setAsked] = useState<string[]>([]);
  const [question, setQuestion] = useState<Asking>();
  const [past, setPast] = useState<{ ask: Ask; asked: string[]; question?: Asking }[]>([]);   // for going back a question
  const [lines, setLines] = useState<Line[][]>([]);
  const [openArea, setOpenArea] = useState<AreaId>();
  const [missed, setMissed] = useState('');   // what they typed, when we had nothing for it
  const [wishing, setWishing] = useState(false);
  const [prompt, setPrompt] = useState('');           // what we still need to know, said kindly
  const headRef = useRef<HTMLHeadingElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const { addItem, hasItem } = useCart();

  // Open a shared or saved result straight away (?n=debt,burnout&f=app&s=calm&e=1&b=20).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const needs = (q.get('n') ?? '').split(',').filter(n => allNeeds.has(n)).slice(0, MAX_NEEDS + 1);
    const answers = (q.get('a') ?? '').split(',').filter(answerById).slice(0, 20);
    if (!needs.length && !answers.length) return;
    const f = q.get('f'), s = q.get('s'), e = Number(q.get('e')), b = Number(q.get('b'));
    setAsk({
      needs, answers,
      format: f === 'app' || f === 'pen' || f === 'sheet' ? f : undefined,
      style: s === 'calm' || s === 'playful' || s === 'cosy' ? s : undefined,
      energy: e === 1 || e === 2 || e === 3 ? e : undefined,
      budget: b >= 5 && b < 1000 ? Math.round(b) : undefined,
    });
    setStep('result');
  }, [allNeeds]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    headRef.current?.focus({ preventScroll: true });
    headRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (step === 'result' && (ask.needs.length || ask.answers?.length)) {
      (window as any).dataLayer?.push({ event: 'finder_result', finder_area: needById(ask.needs[0])?.area, finder_need: ask.needs.join(','), finder_answers: (ask.answers ?? []).join(',') });
    }
  }, [step, question, lines.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the address in step with the answers, so a result can be saved or sent.
  useEffect(() => {
    if (step !== 'result') return;
    const q = new URLSearchParams();
    if (ask.needs.length) q.set('n', ask.needs.join(','));
    if (ask.answers?.length) q.set('a', ask.answers.join(','));
    if (ask.format) q.set('f', ask.format);
    if (ask.style) q.set('s', ask.style);
    if (ask.energy) q.set('e', String(ask.energy));
    if (ask.budget) q.set('b', String(ask.budget));
    const s = q.toString().replace(/%2C/g, ',');
    window.history.replaceState(null, '', s ? `?${s}` : window.location.pathname);
    rememberNeeds(ask.needs);
  }, [step, ask]);

  const picks = useMemo(() => (step === 'result' ? recommend(ask, products) : []), [step, ask, products]);
  const outside = useMemo(() => (step === 'result' ? justOutside(ask, products, picks) : undefined), [step, ask, products, picks]);

  /** Ask the next thing worth asking, otherwise show what fits. */
  function moveOn(next: Ask, done: string[]) {
    const general = done.filter(x => GENERAL.includes(x)) as FollowUp[];
    const own = done.length - general.length;
    const given = (next.answers ?? []).map(answerById);
    // Work we'd do for them, or something we don't make: more questions won't help.
    const settled = next.needs.some(n => allNeeds.get(n)?.custom) || given.some(a => a?.custom || a?.none);
    const q = settled ? undefined
      : (own < MAX_OWN ? nextSpecific(next, done, live) : undefined)
      ?? (general.length < (own > 1 ? 1 : MAX_GENERAL) ? nextQuestion(next, products, general) : undefined);
    setAsk(next);
    setAsked(done);
    setQuestion(q);
    setStep(q ? 'more' : 'result');
  }

  function submit(words = text, ignoreCrisis = false) {
    setMissed(''); setWishing(false);
    const h = hear(words);
    if (h.crisis && !ignoreCrisis) { setStep('care'); return; }
    // "A planner" on its own is a weak clue: only used if nothing they said matches better.
    if (!h.needs.length && !ask.needs.length && h.fallback && !recommend({ ...h, needs: [] }, products, 1).length) h.needs = [h.fallback];
    const needs = [...new Set([...h.needs, ...ask.needs])].filter(n => allNeeds.has(n)).slice(0, MAX_NEEDS + 1);
    // If they told the shop earlier today that they're running low, no need to say it twice.
    const today = recallSpoons();
    const next: Ask = {
      ...ask, needs, format: h.format ?? ask.format, style: h.style ?? ask.style, budget: h.budget ?? ask.budget,
      energy: h.energy ?? ask.energy ?? (today === 1 || today === 2 ? today : undefined), avoid: h.avoid, words: h.words, not: [],
    };
    // Don't ask what they've just told us, and keep what they've answered already.
    const kept = (ask.answers ?? []).filter(id => !isLine(id));
    const heard = heardAnswers(plain(words), needs, live).filter(id => !kept.some(k => answerById(k)?.question === answerById(id)?.question));
    next.answers = [...kept, ...heard];
    setPast([]);
    setPrompt('');
    if (!needs.length && saysWebsite(words)) {
      setAsk(next); setOpenArea('online');
      return askMore('A website, lovely. What’s it for?');
    }
    if (!needs.length && !recommend(next, products).length) {
      setAsk(next);
      if (next.words?.length) setMissed(words.trim());
      return askMore(next.budget || next.format || next.style || next.energy ? 'Got that. What would you like it to help with?' : words.trim() ? 'We don’t have that one yet. Is it close to any of these?' : 'Tell us in your own words, or tap what sounds like you.');
    }
    moveOn(next, next.answers.map(id => answerById(id)!.question!));
  }
  function askMore(line: string) {
    setPrompt(line);
    setStep('ask');
    setTimeout(() => tilesRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
  }

  const toggleNeed = (id: string) => setAsk(a => ({ ...a, needs: a.needs.includes(id) ? a.needs.filter(n => n !== id) : [...a.needs, id].slice(-MAX_NEEDS) }));
  const answer = (patch: Partial<Ask>) => {
    setPast(p => [...p, { ask, asked, question }]);
    moveOn({ ...ask, ...patch }, [...asked, typeof question === 'object' ? question.id : question!]);
  };
  const pick = (a: Answer) => answer({ ...a.set, answers: [...(ask.answers ?? []), a.id] });
  function back() {
    const last = past[past.length - 1];
    if (!last) return setStep('ask');
    setPast(past.slice(0, -1)); setAsk(last.ask); setAsked(last.asked); setQuestion(last.question);
  }

  // Just looking: lines to tap, then what we'd pick because of them.
  function browse() {
    setAsk(EMPTY); setText(''); setMissed(''); setPrompt(''); setPast([]); setAsked([]);
    setLines([deal(live, [], [])]);
    setStep('lines');
  }
  const tapped = ask.answers ?? [];
  const toggleLine = (id: string) => setAsk(a => ({ ...a, answers: a.answers?.includes(id) ? a.answers.filter(x => x !== id) : [...(a.answers ?? []), id] }));
  function moreLines() {
    if (lines.length < ROUNDS) {
      const next = deal(live, lines.flat().map(l => l.id), tapped);
      if (next.length) return setLines([...lines, next]);
    }
    const chosen = lines.flat().filter(l => tapped.includes(l.id));
    setAsk(chosen.length ? { needs: [...new Set(chosen.flatMap(l => l.needs))], answers: chosen.map(l => l.id) } : { needs: [], answers: ['l-none'] });
    setStep('result');
  }
  const restart = () => {
    setAsk(EMPTY); setText(''); setAsked([]); setPast([]); setLines([]); setQuestion(undefined); setOpenArea(undefined); setPrompt(''); setMissed(''); setWishing(false); setStep('ask');
    window.history.replaceState(null, '', window.location.pathname);
  };

  // ── Crisis: people, not products ──
  if (step === 'care') {
    return (
      <div className="bc-card pf-care">
        <h2 className="bc-q" tabIndex={-1} ref={headRef}>That sounds really heavy. Please don&rsquo;t carry it on your own.</h2>
        <p>If you&rsquo;re thinking about hurting yourself, or you don&rsquo;t feel safe, please talk to someone now. These lines are open day and night, and you don&rsquo;t need to know what to say.</p>
        <ul>{CRISIS_LINES.map(c => <li key={c.country}><strong>{c.country}:</strong> {c.line}</li>)}</ul>
        <p>Somewhere else? <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">findahelpline.com</a> lists free lines in most countries. If you&rsquo;re in danger right now, please call your local emergency number.</p>
        <p>If talking feels like too much, sending someone you trust &ldquo;please can you stay with me for a bit?&rdquo; is enough.</p>
        <button type="button" className="pf-link" onClick={() => submit(text, true)}>I&rsquo;m safe, I meant something else</button>
      </div>
    );
  }

  // ── Just looking ──
  if (step === 'lines') {
    const now = lines[lines.length - 1];
    const lastRound = lines.length >= ROUNDS;
    return (
      <div className="bc-card pf-card pf-more" key={lines.length}>
        <div className="bc-count">{lastRound ? 'Last few' : 'Just looking'}</div>
        <h2 className="bc-q" tabIndex={-1} ref={headRef}>{lastRound ? 'And any of these?' : 'Which of these are a bit true?'}</h2>
        <p className="pf-sub">Tap as many as you like. No one&rsquo;s keeping score.</p>
        <div className="pf-lines" role="group" aria-label="Lines that might be true of you">
          {now.map(l => {
            const on = tapped.includes(l.id);
            return (
              <button key={l.id} type="button" className={`pf-line pf-line-${l.theme}${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleLine(l.id)}>
                <span>{l.label}</span><span className="pf-tick" aria-hidden="true">{on ? '✓' : ''}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className="btn-gold pf-go" onClick={moreLines}>
          {lastRound ? 'See what we’d pick for you' : now.some(l => tapped.includes(l.id)) ? 'A few more' : 'None of them, show me more'}
        </button>
        <div className="pf-foot pf-foot-plain">
          <button type="button" className="pf-link" onClick={() => (lines.length > 1 ? setLines(lines.slice(0, -1)) : restart())}>← Back</button>
        </div>
      </div>
    );
  }

  // ── The next question ──
  if (step === 'more' && question) {
    type Opt = { key: string; label: string; hint?: string; go: () => void };
    const any: Opt = { key: 'any', label: 'I don’t mind', hint: 'Show me the best fit', go: () => answer({}) };
    const general = (f: FollowUp): { title: string; opts: Opt[] } => ({
      energy: { title: 'How much setting up can you face?', opts: [...ENERGY.map(o => ({ key: String(o.v), label: o.label, hint: o.hint, go: () => answer({ energy: o.v }) })), any] },
      format: { title: FORMAT_QUESTION, opts: FORMATS.map(o => (o.id === 'any' ? any : { key: o.id, label: o.label, hint: o.hint, go: () => answer({ format: o.id as RealFormat }) })) },
      style: { title: STYLE_QUESTION, opts: STYLES.map(o => (o.id === 'any' ? any : { key: o.id, label: o.label, hint: o.hint, go: () => answer({ style: o.id as RealStyle }) })) },
      budget: { title: 'Is there a price you’d like to stay under?', opts: [...BUDGETS.map(b => ({ key: String(b), label: `£${b}`, go: () => answer({ budget: b }) })), { ...any, label: 'No, show me the best fit', hint: undefined }] },
    }[f]);
    const q = typeof question === 'string' ? general(question)
      : { title: question.title, opts: [...question.answers.map(a => ({ key: a.id, label: a.label, hint: a.hint, go: () => pick(a) })), { key: 'none', label: 'None of these', go: () => answer({}) } as Opt] };
    // With more than one thing on their list, say which one this is about.
    const about = typeof question === 'object' && ask.needs.length > 1 ? allNeeds.get(question.id)?.label : undefined;
    return (
      <div className="bc-card pf-card pf-more" key={q.title}>
        <div className="bc-count">Question {past.length + 1}</div>
        {about && <p className="pf-sub pf-about">{about}</p>}
        <h2 className="bc-q" tabIndex={-1} ref={headRef}>{q.title}</h2>
        <div className="pf-options" role="group" aria-label="Your answer">
          {q.opts.map(o => (
            <button key={o.key} type="button" className={`pf-opt${o.key === 'none' || o.key === 'any' ? ' pf-opt-plain' : ''}`} onClick={o.go}>
              <span className="pf-l">{o.label}{question === 'budget' && o.key !== 'any' && <> <LocalPrice gbp={Number(o.key)} /></>}</span>
              {o.hint && <span className="pf-h">{o.hint}</span>}
            </button>
          ))}
        </div>
        <div className="pf-foot pf-foot-plain">
          <button type="button" className="pf-link" onClick={back}>← Back</button>
          <button type="button" className="pf-link" onClick={() => setStep('result')}>Skip to my matches</button>
        </div>
      </div>
    );
  }

  // ── Tell us, or tap ──
  if (step !== 'result') {
    const area = areas.find(a => a.id === openArea);
    return (
      <div className="pf-start">
        <button type="button" className="pf-nosy" onClick={browse}>
          <span className="pf-icon"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 24s7-13 20-13 20 13 20 13-7 13-20 13S4 24 4 24z" /><circle cx="24" cy="24" r="6" /></svg></span>
          <span className="pf-nosy-copy"><span className="pf-l">Just having a look?</span><span className="pf-h">Tap the lines that are a bit true and see what we&rsquo;d pick for you.</span></span>
          <span className="pf-nosy-go" aria-hidden="true">→</span>
        </button>
        <form className="bc-card pf-tell" onSubmit={e => { e.preventDefault(); submit(); }}>
          <h2 className="bc-q" id="pf-tell-h" tabIndex={-1} ref={headRef}>What&rsquo;s going on?</h2>
          <textarea
            className="pf-text" rows={4} maxLength={500} aria-labelledby="pf-tell-h" value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}
            placeholder="Say it however it comes out. Spelling doesn’t matter."
          />
          <button type="submit" className="btn-gold pf-go" disabled={!text.trim() && !ask.needs.length}>Show me what fits</button>
          <p className="pf-try">Or start with one of these:</p>
          <div className="pf-examples">
            {EXAMPLES.map(x => <button key={x} type="button" className="pf-chip" onClick={() => { setText(x); submit(x); }}>{x}</button>)}
          </div>
        </form>

        <div className="bc-card pf-tap" ref={tilesRef}>
          <h2 className="bc-q" aria-live="polite">{prompt || 'Or tap what sounds like you'}</h2>
          <div className="pf-areas" role="group" aria-label="Part of life">
            {areas.map(a => {
              const n = a.needs.filter(x => ask.needs.includes(x.id)).length;
              return (
                <button key={a.id} type="button" className={`pf-area pf-area-${a.id}${openArea === a.id ? ' on' : ''}`} aria-expanded={openArea === a.id} onClick={() => setOpenArea(openArea === a.id ? undefined : a.id)}>
                  <span className="pf-icon"><svg viewBox="0 0 48 48" aria-hidden="true">{AREA_ICONS[a.id]}</svg></span>
                  <span className="pf-l">{a.label}{n > 0 && <span className="pf-n">{n}</span>}</span>
                  <span className="pf-h">{a.hint}</span>
                </button>
              );
            })}
          </div>
          {area && (
            <div className="pf-needs" role="group" aria-label={area.needQuestion}>
              <p className="pf-needq">{area.needQuestion} <span>Pick up to {MAX_NEEDS}, from anywhere.</span></p>
              <div className="pf-examples">
                {area.needs.map(n => {
                  const on = ask.needs.includes(n.id);
                  return <button key={n.id} type="button" className={`pf-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleNeed(n.id)}>{on && <span aria-hidden="true">✓ </span>}{n.label}</button>;
                })}
              </div>
            </div>
          )}
          {missed && !ask.needs.length && <FinderWish key={missed} start={missed} onCrisis={() => setStep('care')} />}
          {ask.needs.length > 0 && (
            <div className="pf-bar">
              <span>{ask.needs.map(n => allNeeds.get(n)?.label).join(' · ')}</span>
              <button type="button" className="btn-gold" onClick={() => submit()}>Show me what fits</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── What fits ──
  const given = tapped.map(answerById).filter(a => !!a);
  const looking = tapped.some(isLine);
  const custom = given.map(a => a!.custom).find(Boolean) ?? ask.needs.map(n => allNeeds.get(n)?.custom).find(Boolean);
  const shown = custom ? picks.slice(0, 2) : picks;
  const best = custom ? undefined : shown[0];
  const rest = custom ? shown : shown.slice(1);
  const areaIds = new Set(ask.needs.map(n => needById(n)?.area));
  const slugs = new Set(shown.map(p => p.slug));
  const pair = custom ? undefined : bundles.find(b => b.slugs.every(s => slugs.has(s)));

  const sameCovers = shown.every(p => p.covers.join() === shown[0].covers.join());

  const drop = (patch: Partial<Ask>) => setAsk(a => ({ ...a, ...patch }));
  const said: { key: string; label: string; off: () => void }[] = [
    ...ask.needs.map(n => ({ key: n, label: allNeeds.get(n)?.label ?? n, off: () => drop({ needs: ask.needs.filter(x => x !== n), answers: tapped.filter(id => answerById(id)?.question === n).reduce(without, tapped) }) })),
    ...given.map(a => ({ key: a!.id, label: a!.label, off: () => drop({ answers: without(tapped, a!.id) }) })),
    ...(ask.energy ? [{ key: 'e', label: ENERGY_CHIP[ask.energy], off: () => drop({ energy: undefined }) }] : []),
    ...(ask.format ? [{ key: 'f', label: FORMATS.find(f => f.id === ask.format)!.label, off: () => drop({ format: undefined }) }] : []),
    ...(ask.avoid ?? []).map(f => ({ key: `no-${f}`, label: { sheet: 'No spreadsheets', app: 'No apps', pen: 'Nothing to handwrite' }[f], off: () => drop({ avoid: ask.avoid!.filter(x => x !== f) }) })),
    ...(ask.style ? [{ key: 's', label: STYLES.find(s => s.id === ask.style)!.label, off: () => drop({ style: undefined }) }] : []),
    ...(ask.budget ? [{ key: 'b', label: `Up to £${ask.budget}`, off: () => drop({ budget: undefined }) }] : []),
  ];

  // Nudges, only the ones that would really change what's on screen.
  const top = best && bySlug.get(best.slug);
  const cheaper = top ? Math.max(5, Math.floor(top.price * 0.8)) : 0;
  const nudges = custom ? [] : ([
    cheaper && (!ask.budget || cheaper < ask.budget) && { label: 'Something cheaper', patch: { budget: cheaper } },
    ask.energy !== 1 && { label: 'Less to set up', patch: { energy: 1 } },
    ask.style !== 'calm' && { label: 'Calmer', patch: { style: 'calm' } },
    ask.style !== 'playful' && { label: 'More playful', patch: { style: 'playful' } },
    ask.style !== 'cosy' && { label: 'Prettier', patch: { style: 'cosy' } },
    ask.format !== 'pen' && { label: 'I’d rather handwrite', patch: { format: 'pen' } },
    ask.format !== 'app' && { label: 'I’d rather have an app', patch: { format: 'app' } },
  ].filter(Boolean) as { label: string; patch: Partial<Ask> }[]).filter(n => {
    const r = recommend({ ...ask, ...n.patch }, products, 1)[0];
    return r && best && r.slug !== best.slug;
  });

  const Card = ({ r, lead }: { r: Pick; lead?: boolean }) => {
    const p = bySlug.get(r.slug)!;
    const href = `/products/${p.slug}?from=help-me-choose`;
    const wide = lead || (!custom && shown.length === 2);
    // Which part of it this one helps with, when they don't all help with the same part.
    const covers = (sameCovers || looking ? [] : r.covers).map(n => allNeeds.get(n)?.label).filter(Boolean);
    // The answers that led here, in their words.
    const because = given.filter(a => a!.id !== 'l-none' && a!.lean.some(([s]) => s === r.slug)).slice(0, 2);
    return (
      <article className={`pf-match${lead ? ' pf-best' : ''}`}>
        <Link href={href} className="pf-pic" tabIndex={-1} aria-hidden="true">
          <picture>
            {wide && p.imageWide && <source media="(min-width:1200px)" srcSet={p.imageWide} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt="" loading={lead ? 'eager' : 'lazy'} className={wide && p.imageWide ? 'has-wide' : undefined} />
          </picture>
        </Link>
        <div className="pf-body">
          {lead && <span className="pf-place"><span aria-hidden="true">✦ </span>{shown.length > 1 ? 'Start with this one' : 'The closest fit'}</span>}
          <h3 className="pf-name"><Link href={href}>{p.name}</Link></h3>
          {because.length > 0 && <p className="pf-because">You said {because.map((a, i) => <span key={a!.id}>{i > 0 && ' and '}<q>{a!.label}</q></span>)}</p>}
          <p className="pf-why">{r.why}</p>
          {(covers.length > 0 || r.fits.length > 0) && (
            <ul className="pf-fits">
              {covers.map(c => <li key={c}>{c}</li>)}
              {r.fits.map(f => <li key={f}>{f}</li>)}
            </ul>
          )}
          {r.insteadIf && !looking && <p className="pf-instead">{r.insteadIf}</p>}
          <p className="pf-price">£{money(p.price)} <LocalPrice gbp={p.price} /></p>
          <div className="pf-btns">
            <Link href={href} className={lead ? 'btn-gold' : 'btn-outline'}>Take a look</Link>
            {hasItem(p.slug)
              ? <Link href="/cart" className="pf-cart">In your cart ✓</Link>
              : <button type="button" className="pf-cart" onClick={() => addItem(p)}>Add to cart</button>}
            <button type="button" className="pf-not" onClick={() => drop({ not: [...(ask.not ?? []), p.slug] })} aria-label={`Not ${p.name}, show me another`}>Not this one</button>
          </div>
        </div>
      </article>
    );
  };

  const work = custom && {
    website: { href: '/custom?from=help-me-choose', go: 'See custom work', name: 'A website built for you', what: 'Small sites', from: siteFrom, why: 'A site made for your business, in your words and your style, set up and live without you having to do it.' },
    app: { href: '/custom?from=help-me-choose', go: 'See custom work', name: 'An app built around how you work', what: 'Mini apps', from: appFrom, why: 'Instead of bending your business to fit someone else’s software, you get a tool that works the way you already do.' },
    kickstart: { href: '/custom/kickstart?from=help-me-choose', go: 'See how it works', name: 'We build the business with you', what: 'Builds', from: kickstart.from, why: `You bring the idea. We work out the plan, the name and the look with you, build the website and hand it all over, yours to keep. If you only want the plan first, that’s £${money(kickstart.plan)}, and it comes off the build.` },
  }[custom];
  // Something they can do today without buying anything, about whatever led to the first pick.
  const lead = given.find(a => a!.lean.some(([s]) => s === best?.slug));
  const tip = TIPS[(looking && lead && (lead as Line).needs?.[0]) || ask.needs[0]];
  const near = outside && bySlug.get(outside.slug);
  return (
    <div className="pf-result">
      <div className="pf-head">
        <h2 className="bc-name pf-title" tabIndex={-1} ref={headRef}>{given.some(a => a!.none) ? 'We don’t make one for that yet' : looking ? (tapped[0] === 'l-none' ? 'You sound sorted. These are just for fun' : 'Here’s what we’d pick for you') : best || custom ? 'Here’s what fits' : 'Nothing fits all of that'}</h2>
        {looking ? (
          <button type="button" className="pf-link" onClick={browse}>Go through the lines again</button>
        ) : said.length > 0 && (
          <div className="pf-said">
            <span>You said:</span>
            {said.map(s => <button key={s.key} type="button" className="pf-chip on" onClick={s.off} aria-label={`${s.label}. Tap to take this off`}>{s.label} <span aria-hidden="true">✕</span></button>)}
            <button type="button" className="pf-link" onClick={() => setStep('ask')}>Add something</button>
          </div>
        )}
      </div>

      <div className="pf-grid" aria-live="polite">
        {work && (
          <article className="pf-match pf-best pf-custom">
            <div className="pf-body">
              <span className="pf-place"><span aria-hidden="true">✦ </span>Start with this one</span>
              <h3 className="pf-name"><Link href={work.href}>{work.name}</Link></h3>
              <p className="pf-why">{work.why}</p>
              {work.from && <p className="pf-price">{work.what} from £{money(work.from)} <LocalPrice gbp={work.from} /></p>}
              <div className="pf-btns">
                <Link href={work.href} className="btn-gold">{work.go}</Link>
                {custom !== 'kickstart' && <Link href="/custom/estimate" className="pf-cart">Get a price range in 5 taps</Link>}
              </div>
            </div>
          </article>
        )}
        {best && <Card key={best.slug} r={best} lead />}
        {rest.length > 0 && <div className="pf-rest">{rest.map(r => <Card key={r.slug} r={r} />)}</div>}
      </div>

      {tip && (
        <aside className="pf-tip" aria-labelledby="pf-tip-h">
          <h3 id="pf-tip-h">Try this today, it&rsquo;s free</h3>
          <p>{tip}</p>
        </aside>
      )}

      {near && (
        <p className="pf-near">
          {outside!.missed
            ? <>{shown.length ? <>Nothing for &ldquo;{allNeeds.get(outside!.need)?.label}&rdquo; comes in under £{ask.budget}.</> : <>Nothing comes in under £{ask.budget} for that.</>} The closest is <Link href={`/products/${near.slug}?from=help-me-choose`}>{near.name}</Link> at £{money(near.price)}.</>
            : <>Over your £{ask.budget}, but worth knowing about: <Link href={`/products/${near.slug}?from=help-me-choose`}>{near.name}</Link>, £{money(near.price)}. {outside!.why}</>}
        </p>
      )}

      {nudges.length > 0 && (
        <div className="pf-nudges">
          <span>Close, but could it be&hellip;</span>
          {nudges.map(n => <button key={n.label} type="button" className="pf-chip" onClick={() => drop({ ...n.patch, not: [] })}>{n.label}</button>)}
        </div>
      )}

      {pair && (
        <div className="pf-pair">
          <BundleOfferCard bundle={pair} products={pair.slugs.map(s => bySlug.get(s)!)} heading="Two of your matches, together" />
        </div>
      )}

      {areaIds.has('energy') && (
        <p className="bc-more">Not sure how low your battery is? The free <Link href="/free/burnout-stage-check">Burnout Stage Check</Link> takes 2 minutes.</p>
      )}
      {(areaIds.has('online') || areaIds.has('business')) && !custom && (
        <p className="bc-more">Rather have it built for you? See <Link href="/custom">custom websites and apps</Link>, made around how you work.</p>
      )}

      {!best && !custom ? <FinderWish key="none" onCrisis={() => setStep('care')} />
        : wishing ? <FinderWish onCrisis={() => setStep('care')} />
        : <p className="bc-more">Hoping for something else? <button type="button" className="pf-link" onClick={() => setWishing(true)}>Tell us what you were after</button></p>}

      <div className="pf-foot">
        {(ask.not?.length ?? 0) > 0 && <button type="button" className="pf-link" onClick={() => drop({ not: [] })}>Bring back the ones I skipped</button>}
        <button type="button" className="pf-link" onClick={restart}>Start again</button>
        <Link href="/shop/collections">Shop by how you feel</Link>
        <Link href="/shop">See everything</Link>
      </div>
    </div>
  );
}
