'use client';
import { money } from '@/lib/sale';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import SignupForm from './SignupForm';
import LocalPrice from './LocalPrice';
import {
  ANSWERS, QUESTIONS, BETTER_QUESTION, BETTER_ANSWERS, CAUSE_QUESTION, CAUSES, NUMB_QUESTION, STAGES, SAFETY, CRISIS_LINES,
  stageFor, planId, picksFor, type CauseId, type StageId,
} from '@/lib/burnoutCheck';

export type CheckProduct = { slug: string; name: string; image: string; price: number; tagline: string };

// One question at a time, big tap targets, a visible way back. Nothing is
// sent anywhere: the answers and the result stay in this browser tab.
export default function BurnoutCheck({ products }: { products: CheckProduct[] }) {
  const total = QUESTIONS.length + 2; // 10 scored + "feeling better" + what's behind it
  const [step, setStep] = useState(-1); // -1 = intro
  const [answers, setAnswers] = useState<number[]>([]);
  const [better, setBetter] = useState<(typeof BETTER_ANSWERS)[number] | undefined>();
  const [cause, setCause] = useState<CauseId | undefined>();
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { if (step >= 0) headRef.current?.focus(); }, [step]);

  const pick = (i: number) => {
    const next = answers.slice(0, step);
    next[step] = i;
    setAnswers(next);
    setStep(step + 1);
  };
  const restart = () => { setAnswers([]); setBetter(undefined); setCause(undefined); setStep(0); };

  if (step === -1) {
    return (
      <div className="bc-card bc-intro">
        <ul className="bc-facts">
          <li><span aria-hidden="true">✦</span>10 short questions about the last two weeks, plus two about how things are now</li>
          <li><span aria-hidden="true">✦</span>About 2 minutes. Your result shows straight away</li>
          <li><span aria-hidden="true">✦</span>Private: your answers stay on your device and are never sent or saved</li>
        </ul>
        <button type="button" className="btn-gold bc-start" onClick={() => setStep(0)}>Start the check</button>
      </div>
    );
  }

  if (step < total) {
    const scored = step < QUESTIONS.length;
    const last = step === total - 1;
    const options: readonly string[] = scored ? ANSWERS : last ? CAUSES.map(c => c.label) : BETTER_ANSWERS;
    const chosen = scored ? answers[step] : last ? CAUSES.findIndex(c => c.id === cause) : better ? BETTER_ANSWERS.indexOf(better) : undefined;
    const answer = (i: number) => {
      if (scored) return pick(i);
      if (last) setCause(CAUSES[i].id); else setBetter(BETTER_ANSWERS[i]);
      setStep(step + 1);
    };
    return (
      <div className="bc-card">
        <div className="bc-progress" aria-hidden="true"><span style={{ width: `${(step / total) * 100}%` }} /></div>
        <div className="bc-count">Question {step + 1} of {total}{scored ? ' · in the last two weeks' : ''}</div>
        <h2 className="bc-q" tabIndex={-1} ref={headRef}>{scored ? QUESTIONS[step] : last ? CAUSE_QUESTION : BETTER_QUESTION}</h2>
        <div className="bc-options" role="group" aria-label="Your answer">
          {options.map((label, i) => (
            <button
              key={label}
              type="button"
              className={`bc-opt${chosen === i ? ' on' : ''}`}
              aria-pressed={chosen === i}
              onClick={() => answer(i)}
            >{label}</button>
          ))}
        </div>
        {step > 0 && <button type="button" className="bc-back" onClick={() => setStep(step - 1)}>← Back</button>}
      </div>
    );
  }

  const score = answers.reduce((a, b) => a + b, 0);
  const id: StageId = stageFor(score, better);
  const st = STAGES[id];
  const recs = picksFor(id, cause, new Set(products.map(p => p.slug)))
    .map(k => ({ ...products.find(p => p.slug === k.slug)!, why: k.why }));
  const why = CAUSES.find(c => c.id === cause);
  const numb = answers[NUMB_QUESTION] === 3;

  return (
    <div className="bc-result" aria-live="polite">
      <div className="bc-card bc-stage">
        <div className="bc-count">Your stage right now</div>
        <h2 className="bc-name" tabIndex={-1} ref={headRef}>{st.name}</h2>
        <p className="bc-says">{st.says}</p>
        <p className="bc-score">You scored {score} out of 30.</p>
        {numb && (
          <div className="bc-gentle" role="note">
            <strong>You said you feel numb or far away from yourself almost all the time.</strong> That’s a heavy thing to carry alone. Please tell someone you trust how you’re feeling, or talk to your doctor.
          </div>
        )}
      </div>

      <div className="bc-card bc-advice">
        <div className="eyebrow">What to do with that</div>
        <h3 className="bc-h3">{st.plan.rule}</h3>
        <p className="bc-p">{st.plan.ruleWhy}</p>
        {why && (
          <>
            <h4 className="bc-h4">You said: {why.label.toLowerCase().replace(/^i /, 'I ')}. Try this first.</h4>
            <ol>{why.first.map(t => <li key={t}>{t}</li>)}</ol>
            <blockquote><span>Words you can borrow</span>{why.say}</blockquote>
            <p className="bc-p">{why.know}</p>
          </>
        )}
      </div>

      <div className="bc-card">
        <div className="eyebrow">Free to keep</div>
        <h3 className="bc-h3">Get your Burnout Blueprint for “{st.name}”</h3>
        <p className="bc-p">A drawing of the week ahead: what to put down, what to pick up, seven small wins to tick, and what helps for whatever’s wearing you out. Print it, or keep it on your phone. It works all by itself.</p>
        <SignupForm freebie={planId(id)} source="burnout-stage-check" button="Email me my Blueprint" />
      </div>

      <div className="bc-card">
        <div className="eyebrow">If you’d like more help</div>
        {recs.length ? (
          <>
            <h3 className="bc-h3">{recs.length > 1 ? 'Two tools that fit your answers' : 'A tool that fits your answers'}</h3>
            <div className="bc-recs">
              {recs.map(p => (
                <Link key={p.slug} href={`/products/${p.slug}?from=burnout-check`} className="bc-rec">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" loading="lazy" />
                  <span className="nm">{p.name}</span>
                  <span className="tg">{p.why ?? p.tagline}</span>
                  <span className="pr">£{money(p.price)} <LocalPrice gbp={p.price} /></span>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <>
            <h3 className="bc-h3">Keep your energy steady</h3>
            <p className="bc-p">The free Low Spoon Day Kit gives you a quick spoon check for the harder days, so you notice early if things start to slip.</p>
            <Link href="/free/low-spoon-day-kit" className="btn-outline">Get the Low Spoon Day Kit</Link>
          </>
        )}
        <p className="bc-more">Want to understand it more? Read <Link href="/guides/autistic-adhd-burnout-recovery">how to recover from autistic and ADHD burnout</Link>, or see <Link href="/adhd-burnout-tools">every burnout tool, sorted by how today feels</Link>.</p>
      </div>

      <div className="bc-safety" role="note">
        <p>{SAFETY}</p>
        <ul>{CRISIS_LINES.map(c => <li key={c.country}><strong>{c.country}:</strong> {c.line}</li>)}</ul>
        <p>Anywhere else, call your local emergency number.</p>
      </div>

      <button type="button" className="bc-back" onClick={restart}>Take the check again</button>
    </div>
  );
}
