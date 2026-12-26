'use client';
import { useRef, useState } from 'react';
import CopyButton from './CopyButton';
import { CRISIS_LINES } from '@/lib/burnoutCheck';
import { FAMILIES, SIGNS, feeling, wordsFor } from '@/lib/feelings';

const at = (r: number, deg: number) => { const a = (deg - 90) * Math.PI / 180; return [+(300 + r * Math.cos(a)).toFixed(2), +(300 + r * Math.sin(a)).toFixed(2)]; };
const wedge = (i: number, n: number) => {
  const a = i * 360 / n, b = (i + 1) * 360 / n, [x1, y1] = at(292, a), [x2, y2] = at(292, b), [x3, y3] = at(92, b), [x4, y4] = at(92, a);
  return `M${x1} ${y1}A292 292 0 0 1 ${x2} ${y2}L${x3} ${y3}A92 92 0 0 0 ${x4} ${y4}Z`;
};
/** Two or three short lines, so every word fits its slice at a readable size. */
const lines = (w: string) => w.length > 12 && w.includes(' ') ? w.split(' ').reduce<string[]>((o, x) => (o.length && (o[o.length - 1] + ' ' + x).length < 11 ? [...o.slice(0, -1), o[o.length - 1] + ' ' + x] : [...o, x]), []) : w.includes('-') && w.length > 10 ? w.replace('-', '- ').split(' ') : [w];

export default function FeelsLike() {
  const [way, setWay] = useState<'wheel' | 'body'>('wheel');
  const [fam, setFam] = useState<string | null>(null);
  const [signs, setSigns] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const out = useRef<HTMLDivElement>(null);
  const family = FAMILIES.find(f => f.id === fam);
  const slices = family ? family.words.map(w => ({ id: w.id, name: w.word, text: lines(w.word), colour: family.colour })) : FAMILIES.map(f => ({ id: f.id, name: f.name, text: f.short, colour: f.colour }));
  const word = picked ? feeling(picked) : undefined;
  const maybe = wordsFor(signs);

  function choose(id: string) {
    setPicked(id);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => out.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }));
  }
  const tap = (id: string) => family ? choose(id) : (setFam(id), setPicked(null));

  return (
    <div className="sh-panel fl">
      <div className="sh-pills" role="group" aria-label="Where would you like to start?">
        <button type="button" aria-pressed={way === 'wheel'} onClick={() => { setWay('wheel'); setPicked(null); }}>Start with the wheel</button>
        <button type="button" aria-pressed={way === 'body'} onClick={() => { setWay('body'); setPicked(null); }}>Start with my body</button>
      </div>

      {way === 'wheel' ? (
        <div className="fl-wheel">
          <p>{family ? `${family.name}. Which one’s closest?` : 'Tap the part that’s closest. A rough guess is fine.'}</p>
          <svg viewBox="0 0 600 600" role="group" aria-label={family ? `Words for ${family.name}` : 'Feelings wheel'}>
            {slices.map((s, i) => {
              const [x, y] = at(196, (i + .5) * 360 / slices.length), on = picked === s.id;
              return (
                <g key={s.id} role="button" tabIndex={0} aria-label={s.name} aria-pressed={family ? on : undefined} className={on ? 'on' : ''}
                  onClick={() => tap(s.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(s.id); } }}>
                  <path d={wedge(i, slices.length)} fill={s.colour} />
                  <text x={x} y={y} textAnchor="middle" style={s.text[0].length > 13 ? { fontSize: 23 } : undefined}>{s.text.map((t, k) => <tspan key={k} x={x} dy={k ? 28 : 9 - (s.text.length - 1) * 14}>{t}</tspan>)}</text>
                </g>
              );
            })}
            {family ? (
              <g role="button" tabIndex={0} aria-label="Back to the whole wheel" className="fl-back" onClick={() => { setFam(null); setPicked(null); }}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFam(null); setPicked(null); } }}>
                <circle cx="300" cy="300" r="84" /><text x="300" y="296" textAnchor="middle">Whole</text><text x="300" y="324" textAnchor="middle">wheel</text>
              </g>
            ) : <g className="fl-mid" aria-hidden><circle cx="300" cy="300" r="84" /><text x="300" y="296" textAnchor="middle">I feel</text><text x="300" y="326" textAnchor="middle">like…</text></g>}
          </svg>
        </div>
      ) : (
        <div className="fl-body">
          <p>What can you notice? Tap any that fit, even one.</p>
          {SIGNS.map(a => (
            <div key={a.area} role="group" aria-label={a.area}>
              <h3>{a.area}</h3>
              <div className="sh-pills">{a.signs.map(s => <button type="button" key={s.id} aria-pressed={signs.includes(s.id)} onClick={() => { setPicked(null); setSigns(v => v.includes(s.id) ? v.filter(x => x !== s.id) : [...v, s.id]); }}>{s.label}</button>)}</div>
            </div>
          ))}
          {maybe.length > 0 && (
            <div className="fl-maybe" aria-live="polite">
              <h3>Could it be one of these?</h3>
              <div>{maybe.map(id => { const w = feeling(id)!; return <button type="button" key={id} aria-pressed={picked === id} style={{ background: w.family.colour }} onClick={() => choose(id)}>{w.word}</button>; })}</div>
              <p className="sh-small">None of them? <button type="button" onClick={() => { setWay('wheel'); setFam(null); setPicked(null); }}>Try the wheel</button> or <button type="button" onClick={() => { setSigns([]); setPicked(null); }}>clear these</button>.</p>
            </div>
          )}
        </div>
      )}

      <div ref={out} className="fl-out" aria-live="polite">
        {!word && <div className="fl-wait"><h3>Your word lands here</h3><p>With what it’s often like, something that might help, and a sentence you can send if talking’s too much.</p></div>}
        {word && (
          <div className="fl-word" style={{ borderColor: word.family.colour }}>
            <h3>{word.word}</h3>
            <p>{word.like}</p>
            <p><b>Something that might help:</b> {word.help}</p>
            {word.id === 'hopeless' && (
              <div className="fl-lines"><p><b>If you might hurt yourself, or don’t feel safe, please contact someone now:</b></p>
                <ul>{CRISIS_LINES.map(c => <li key={c.country}><b>{c.country}:</b> {c.line}</li>)}</ul></div>
            )}
            <p className="fl-say">“{word.say}”</p>
            <div className="sh-actions"><CopyButton label="Copy that to send" text={word.say} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
