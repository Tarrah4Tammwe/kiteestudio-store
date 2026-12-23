'use client';
import { money } from '@/lib/sale';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import SignupForm from './SignupForm';
import LocalPrice from './LocalPrice';
import BundleOfferCard from './BundleOfferCard';
import type { Bundle } from '@/lib/bundles';
import type { Product } from '@/lib/products';
import {
  ANSWERS, QUESTIONS, BETTER_QUESTION, BETTER_ANSWERS, NUMB_QUESTION, STAGES, SAFETY, CRISIS_LINES,
  stageFor, planId, type StageId,
} from '@/lib/burnoutCheck';

export type CheckProduct = { slug: string; name: string; image: string; price: number; tagline: string };

// One question at a time, big tap targets, a visible way back. Nothing is
// sent anywhere: the answers and the result stay in this browser tab.
// pair: the bundle for a stage that recommends two products (both live), shown
// instead of two separate cards so the 25% saving is one tap away.
export default function BurnoutCheck({ products, pair }: { products: CheckProduct[]; pair?: { bundle: Bundle; products: Product[] } }) {
  const total = QUESTIONS.length + 1; // 10 scored + "feeling better"
  const [step, setStep] = useState(-1); // -1 = intro
  const [answers, setAnswers] = useState<number[]>([]);
  const [better, setBetter] = useState<(typeof BETTER_ANSWERS)[number] | undefined>();
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { if (step >= 0) headRef.current?.focus(); }, [step]);

  const pick = (i: number) => {
    const next = answers.slice(0, step);
    next[step] = i;
    setAnswers(next);
    setStep(step + 1);
  };
  const restart = () => { setAnswers([]); setBetter(undefined); setStep(0); };

  if (step === -1) {
    return (
      <div className="bc-card bc-intro">
        <ul className="bc-facts">
          <li><span aria-hidden="true">✦</span>10 short questions about the last two weeks, plus one about how you feel now</li>
          <li><span aria-hidden="true">✦</span>About 2 minutes. Your result shows straight away</li>
          <li><span aria-hidden="true">✦</span>Private: your answers stay on your device and are never sent or saved</li>
        </ul>
        <button type="button" className="btn-gold bc-start" onClick={() => setStep(0)}>Start the check</button>
      </div>
    );
  }

  if (step < total) {
    const scored = step < QUESTIONS.length;
    const options: readonly string[] = scored ? ANSWERS : BETTER_ANSWERS;
    const chosen = scored ? answers[step] : better ? BETTER_ANSWERS.indexOf(better) : undefined;
    return (
      <div className="bc-card">
        <div className="bc-progress" aria-hidden="true"><span style={{ width: `${(step / total) * 100}%` }} /></div>
        <div className="bc-count">Question {step + 1} of {total}{scored ? ' · in the last two weeks' : ''}</div>
        <h2 className="bc-q" tabIndex={-1} ref={headRef}>{scored ? QUESTIONS[step] : BETTER_QUESTION}</h2>
        <div className="bc-options" role="group" aria-label="Your answer">
          {options.map((label, i) => (
            <button
              key={label}
              type="button"
              className={`bc-opt${chosen === i ? ' on' : ''}`}
              aria-pressed={chosen === i}
              onClick={() => (scored ? pick(i) : (setBetter(BETTER_ANSWERS[i]), setStep(total)))}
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
  const recs = st.products.map(s => products.find(p => p.slug === s)).filter((p): p is CheckProduct => !!p);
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

      <div className="bc-card">
        <div className="eyebrow">Your free plan</div>
        <h3 className="bc-h3">Get your one-page plan for “{st.name}”</h3>
        <p className="bc-p">What this stage usually looks like, three things to lower this week, three things to add back, and a 7-day tick list for small wins. Printable, or keep it on your phone.</p>
        <SignupForm freebie={planId(id)} source="burnout-stage-check" button="Email me my plan" />
      </div>

      <div className="bc-card">
        <div className="eyebrow">Your next step</div>
        {recs.length > 1 && pair && st.products.every(s => pair.bundle.slugs.includes(s)) ? (
          <BundleOfferCard bundle={pair.bundle} products={pair.products} heading="Two tools for this stage" />
        ) : recs.length ? (
          <>
            <h3 className="bc-h3">{recs.length > 1 ? 'Two tools for this stage' : 'A tool for this stage'}</h3>
            <div className="bc-recs">
              {recs.map(p => (
                <Link key={p.slug} href={`/products/${p.slug}?from=burnout-check`} className="bc-rec">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" loading="lazy" />
                  <span className="nm">{p.name}</span>
                  <span className="tg">{p.tagline}</span>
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
        <p className="bc-more">Want to understand it more? Read <Link href="/guides/autistic-adhd-burnout-recovery">how to recover from autistic and ADHD burnout</Link>.</p>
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
