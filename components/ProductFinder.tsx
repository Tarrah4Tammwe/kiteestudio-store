'use client';
import { money } from '@/lib/sale';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import LocalPrice from './LocalPrice';
import BundleOfferCard from './BundleOfferCard';
import { useCart } from '@/lib/cartContext';
import type { Product } from '@/lib/products';
import type { Bundle } from '@/lib/bundles';
import {
  AREA_QUESTION, FORMAT_QUESTION, STYLE_QUESTION, FORMATS, STYLES, formatOf, formatsOnOffer, stylesOnOffer, rank,
  type Answers, type Area, type AreaId, type FormatId, type StyleId,
} from '@/lib/productFinder';

type Step = 'area' | 'need' | 'format' | 'style' | 'result';

// One question at a time, big tap targets, a visible way back, and questions
// that wouldn't change the answer are skipped. Answers stay in this tab (and
// the page address, so a result can be shared); nothing is sent anywhere.
export default function ProductFinder({ areas, products, bundles, siteFrom, appFrom }: { areas: Area[]; products: Product[]; bundles: Bundle[]; siteFrom?: number; appFrom?: number }) {
  const bySlug = useMemo(() => new Map(products.map(p => [p.slug, p])), [products]);
  const info = useMemo(() => Object.fromEntries(products.map(p => [p.slug, { format: formatOf(p) }])), [products]);
  const [a, setA] = useState<Answers>({});
  const [step, setStep] = useState<Step>('area');
  const headRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const { addItem, hasItem } = useCart();

  const area = areas.find(x => x.id === a.area);
  const askFormat = !!(area && a.need && formatsOnOffer(area, a.need, info).size > 1);
  const askStyle = !!(area && a.need && stylesOnOffer(area, a.need).size > 1);
  const path: Step[] = ['area', 'need', ...(askFormat ? ['format' as const] : []), ...(askStyle ? ['style' as const] : [])];
  const total = a.need ? path.length : 4;

  // Open a shared result (?a=money&n=debt&f=app&s=calm) straight away.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const ar = areas.find(x => x.id === q.get('a'));
    const nd = ar?.needs.find(n => n.id === q.get('n'));
    if (ar && nd) {
      setA({ area: ar.id, need: nd.id, format: (q.get('f') as FormatId) || undefined, style: (q.get('s') as StyleId) || undefined });
      setStep('result');
    }
  }, [areas]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    headRef.current?.focus({ preventScroll: true });
    headRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (step === 'result' && a.area && a.need) {
      const q = new URLSearchParams({ a: a.area, n: a.need, ...(a.format ? { f: a.format } : {}), ...(a.style ? { s: a.style } : {}) });
      window.history.replaceState(null, '', `?${q}`);
      (window as any).dataLayer?.push({ event: 'finder_result', finder_area: a.area, finder_need: a.need });
    }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextAfter = (s: Step, ans: Answers): Step => {
    const ar = areas.find(x => x.id === ans.area);
    if (s === 'area') return 'need';
    if (s === 'need') return ar && ans.need && formatsOnOffer(ar, ans.need, info).size > 1 ? 'format' : ar && ans.need && stylesOnOffer(ar, ans.need).size > 1 ? 'style' : 'result';
    if (s === 'format') return ar && ans.need && stylesOnOffer(ar, ans.need).size > 1 ? 'style' : 'result';
    return 'result';
  };
  const answer = (patch: Answers) => { const ans = { ...a, ...patch }; setA(ans); setStep(nextAfter(step, ans)); };
  const back = () => {
    if (step === 'result') { setStep(path[path.length - 1]); return; }
    const i = path.indexOf(step);
    setStep(i > 0 ? path[i - 1] : 'area');
  };
  const restart = () => { setA({}); setStep('area'); window.history.replaceState(null, '', window.location.pathname); };

  if (step !== 'result') {
    const n = Math.max(1, path.indexOf(step) + 1);
    let q = AREA_QUESTION;
    let opts: { key: string; label: string; hint?: string; on: boolean; go: () => void }[] = [];
    if (step === 'area') {
      opts = areas.map(x => ({ key: x.id, label: x.label, hint: x.hint, on: a.area === x.id, go: () => answer({ area: x.id as AreaId, need: undefined, format: undefined, style: undefined }) }));
    } else if (step === 'need' && area) {
      q = area.needQuestion;
      opts = area.needs.map(x => ({ key: x.id, label: x.label, on: a.need === x.id, go: () => answer({ need: x.id, format: undefined, style: undefined }) }));
    } else if (step === 'format') {
      q = FORMAT_QUESTION;
      opts = FORMATS.map(x => ({ key: x.id, label: x.label, hint: x.hint, on: a.format === x.id, go: () => answer({ format: x.id }) }));
    } else if (step === 'style') {
      q = STYLE_QUESTION;
      opts = STYLES.map(x => ({ key: x.id, label: x.label, hint: x.hint, on: a.style === x.id, go: () => answer({ style: x.id }) }));
    }
    return (
      <div className="bc-card pf-card">
        <div className="bc-progress" aria-hidden="true"><span style={{ width: `${((n - 1) / total) * 100}%` }} /></div>
        <div className="bc-count">Question {n} of {a.need || step !== 'area' ? total : 'up to 4'}</div>
        <h2 className="bc-q" tabIndex={-1} ref={headRef}>{q}</h2>
        <div className={`pf-options${step === 'area' ? ' pf-areas' : ''}`} role="group" aria-label="Your answer">
          {opts.map(o => (
            <button key={o.key} type="button" className={`pf-opt${o.on ? ' on' : ''}`} aria-pressed={o.on} onClick={o.go}>
              <span className="pf-l">{o.label}</span>
              {o.hint && <span className="pf-h">{o.hint}</span>}
            </button>
          ))}
        </div>
        {step !== 'area' && <button type="button" className="bc-back" onClick={back}>← Back</button>}
      </div>
    );
  }

  const ranked = area ? rank(area, a, info).filter(r => bySlug.has(r.slug)) : [];
  const need = area?.needs.find(x => x.id === a.need);
  const said = [area?.label, need?.label,
    a.format && a.format !== 'any' ? FORMATS.find(f => f.id === a.format)?.label : undefined,
    a.style && a.style !== 'any' ? STYLES.find(s => s.id === a.style)?.label : undefined].filter(Boolean);
  const top = new Set(ranked.map(r => r.slug));
  const pair = need?.custom ? undefined : bundles.find(b => b.slugs.every(s => top.has(s)));
  const custom = need?.custom;
  const shown = custom ? ranked.slice(0, 2) : ranked;
  const [best, ...rest] = custom ? [undefined, ...shown] : shown;
  const PLACES = ['Best match', '2nd match', '3rd match'];

  const Card = ({ r, i }: { r: (typeof ranked)[number]; i: number }) => {
    const p = bySlug.get(r.slug)!;
    const inCart = hasItem(p.slug);
    return (
      <article className={`pf-match${i === 0 ? ' pf-best' : ''}`}>
        <Link href={`/products/${p.slug}?from=help-me-choose`} className="pf-pic" tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt="" loading={i === 0 ? 'eager' : 'lazy'} />
        </Link>
        <div className="pf-body">
          <span className="pf-place"><span aria-hidden="true">{i === 0 ? '✦ ' : ''}</span>{PLACES[i]}</span>
          <h3 className="pf-name"><Link href={`/products/${p.slug}?from=help-me-choose`}>{p.name}</Link></h3>
          <p className="pf-why"><strong>Why it fits you:</strong> {r.why}</p>
          <p className="pf-price">£{money(p.price)} <LocalPrice gbp={p.price} /></p>
          <div className="pf-btns">
            <Link href={`/products/${p.slug}?from=help-me-choose`} className={i === 0 ? 'btn-gold' : 'btn-outline'}>Take a look</Link>
            {p.price > 0 && (inCart
              ? <Link href="/cart" className="pf-cart">In your cart ✓</Link>
              : <button type="button" className="pf-cart" onClick={() => addItem(p)}>Add to cart</button>)}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="pf-result" aria-live="polite">
      <div className="pf-head">
        <div className="bc-count">Your matches</div>
        <h2 className="bc-name pf-title" tabIndex={-1} ref={headRef}>{ranked.length ? 'Here’s what fits you best' : 'Nothing fits just yet'}</h2>
        {said.length > 0 && <p className="pf-said">You said: {said.join(' · ')}. <button type="button" className="pf-link" onClick={back}>Change an answer</button></p>}
      </div>

      {custom && (
        <article className="pf-match pf-best pf-custom">
          <div className="pf-body">
            <span className="pf-place"><span aria-hidden="true">✦ </span>Best match</span>
            <h3 className="pf-name"><Link href="/custom?from=help-me-choose">{custom === 'website' ? 'A website built for you' : 'An app built around how you work'}</Link></h3>
            <p className="pf-why"><strong>Why it fits you:</strong> {custom === 'website'
              ? 'You get a site made for your business, words and style, set up and live, without doing it yourself.'
              : 'Instead of bending your business to fit someone else’s software, you get a tool that works the way you already do.'}</p>
            <p className="pf-price">{custom === 'website' ? (siteFrom ? <>Small sites from £{money(siteFrom)} <LocalPrice gbp={siteFrom} /></> : null) : (appFrom ? <>Mini apps from £{money(appFrom)} <LocalPrice gbp={appFrom} /></> : null)}</p>
            <div className="pf-btns">
              <Link href="/custom?from=help-me-choose" className="btn-gold">See custom work</Link>
              <Link href="/custom/estimate" className="pf-cart">Get a price range in 5 taps</Link>
            </div>
          </div>
        </article>
      )}
      {best && <Card r={best} i={0} />}
      {rest.length > 0 && <div className="pf-rest">{rest.map((r, i) => r && <Card key={r.slug} r={r} i={i + 1} />)}</div>}

      {pair && (
        <div className="pf-pair">
          <BundleOfferCard bundle={pair} products={pair.slugs.map(s => bySlug.get(s)!)} heading="Two of your matches, together" />
        </div>
      )}

      {a.area === 'energy' && (
        <p className="bc-more">Not sure how low your battery is? Take the free <Link href="/free/burnout-stage-check">Burnout Stage Check</Link>. It takes 2 minutes.</p>
      )}
      {(a.area === 'online' || a.area === 'business') && !custom && (
        <p className="bc-more">Rather have it built for you? See <Link href="/custom">custom websites and apps</Link>, made around how you work.</p>
      )}

      <div className="pf-foot">
        <span>Not quite right?</span>
        <button type="button" className="pf-link" onClick={restart}>Start again</button>
        <Link href="/shop/collections">Shop by how you feel</Link>
        <Link href="/shop">See everything</Link>
      </div>
    </div>
  );
}
