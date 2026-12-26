'use client';
import { useEffect, useId, useState } from 'react';
import CopyButton from './CopyButton';
import type { Blanks, Field, Messages, Spread, Tab, Ticks } from '@/lib/peopleTools';

type Said = Record<string, string>;
const tidy = (s: string) => s.trim().replace(/[.!\s]+$/, '');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Puts what someone typed into the wording. The rules are at the top of lib/peopleTools.ts. */
function fill(text: string, said: Said, fields: Field[]) {
  const val = (id: string) => tidy(said[id] || '');
  const eg = (id: string) => { const f = fields.find(x => x.id === id); return f && !f.opt ? f.ph : ''; };
  return text
    .replace('{hi}', val('name') ? `Hi ${val('name')},` : 'Hi,')
    .replace(/\[\[([\s\S]*?)\]\]/g, (_, part: string) => ([...part.matchAll(/\{(\w+)/g)].every(m => val(m[1]) || eg(m[1])) ? part : ''))
    .replace(/\{(\w+)(~?)(\^?)(?:\|([^}]*))?\}/g, (_, id: string, a: string, up: string, or?: string) => {
      let v = val(id) || or || eg(id);
      if (a) { v = v.replace(/^(an?|the)\s+/i, ''); v = `${/^[aeiou]/i.test(v) ? 'an' : 'a'} ${v}`; }
      return up ? cap(v) : v;
    });
}

function Boxes({ fields, said, set }: { fields: Field[]; said: Said; set: (s: Said) => void }) {
  return <>{fields.map(f => (
    <label key={f.id}>{f.label}<input value={said[f.id] || ''} maxLength={160} placeholder={f.ph} onChange={e => set({ ...said, [f.id]: e.target.value })} /></label>
  ))}</>;
}
const Private = () => <span className="sh-small">Nothing you type leaves your device.</span>;

function Out({ title, versions }: { title?: string; versions: string[] }) {
  const [n, setN] = useState(0);
  const text = versions[n % versions.length];
  return (
    <div className="pt-out">
      {title && <h3>{title}</h3>}
      <div className="sh-out" aria-live="polite">{text}</div>
      <div className="sh-actions"><CopyButton text={text} />{versions.length > 1 && <button type="button" className="sh-text" onClick={() => setN(n + 1)}>Say it another way</button>}</div>
    </div>
  );
}

function BlanksTool({ t }: { t: Blanks }) {
  const [said, set] = useState<Said>({});
  const need = t.fields.filter(f => !f.opt), left = need.filter(f => !said[f.id]?.trim()).length;
  return (
    <div className="pt">
      <div className="sh-form">
        <Boxes fields={t.fields} said={said} set={set} />
        <p className="sh-small">{left === need.length ? 'What you can see now is an example. Start typing and it becomes yours.' : left ? 'Anything you haven’t filled in yet still shows our example.' : 'All yours. Change anything you like once you’ve copied it.'}</p>
        <Private />
      </div>
      <div className="pt-side">{t.outs.map(o => <Out key={o.t} title={o.t} versions={o.x.map(x => fill(x, said, t.fields))} />)}</div>
    </div>
  );
}

function MessagesTool({ t }: { t: Messages }) {
  const [id, setId] = useState(t.list[0].id);
  const [tone, setTone] = useState<'warm' | 'direct'>('warm');
  const [said, set] = useState<Said>({});
  const m = t.list.find(x => x.id === id)!;
  const text = fill(`${m[tone]}[[\n\n{me}]]`, said, t.fields);
  return (
    <div className="pt">
      <div className="sh-form">
        <label>{t.ask}
          <select value={id} onChange={e => setId(e.target.value)}>
            {[...new Set(t.list.map(x => x.group))].map(g => <optgroup key={g} label={g}>{t.list.filter(x => x.group === g).map(x => <option key={x.id} value={x.id}>{x.label}</option>)}</optgroup>)}
          </select>
        </label>
        <label>How should it sound?
          <select value={tone} onChange={e => setTone(e.target.value as 'warm' | 'direct')}><option value="warm">Warm</option><option value="direct">Short and direct</option></select>
        </label>
        <Boxes fields={t.fields} said={said} set={set} />
        <Private />
      </div>
      <div className="pt-side"><Out title={m.label} versions={[text]} /></div>
    </div>
  );
}

function TicksTool({ t }: { t: Ticks }) {
  const [on, setOn] = useState(t.start);
  const [said, set] = useState<Said>({});
  const lines = t.groups.flatMap(g => g.ticks).filter(([label]) => on.includes(label)).map(([, line], i) => (t.numbered ? `${i + 1}. ${line}` : line));
  const versions = t.open.map((o, i) => fill([o, lines.join(t.numbered ? '\n' : '\n\n'), t.close[i % t.close.length]].join('\n\n'), said, t.fields));
  return (
    <div className="pt">
      <div className="sh-form">
        <div className="pt-tickgrid">{t.groups.map(g => (
          <fieldset key={g.name} className="pt-ticks"><legend>{g.name}</legend>
            {g.ticks.map(([label]) => (
              <label key={label}><input type="checkbox" checked={on.includes(label)} onChange={() => setOn(on.includes(label) ? on.filter(x => x !== label) : [...on, label])} />{label}</label>
            ))}
          </fieldset>
        ))}</div>
        {t.most && <p className="sh-small">{t.most}</p>}
        <Boxes fields={t.fields} said={said} set={set} />
        <Private />
      </div>
      <div className="pt-side is-stuck">{lines.length ? <Out versions={versions} /> : <p className="sh-lead">Tick something and it appears here.</p>}</div>
    </div>
  );
}

// ─── Working back from a date ────────────────────────────────────────────────
const DAY = 864e5;
const noon = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

/** One thing on each day (or weekend) before the date, with some left free and the end kept clear. */
function spread(t: Spread, today: Date, end: Date, items: string[]) {
  const step = t.by === 'weekend' ? 7 : 1, all: Date[] = [];
  for (let d = plus(today, t.by === 'weekend' ? 6 - today.getDay() : 0); d < end; d = plus(d, step)) all.push(d);
  const clear = Math.min(t.clear, Math.max(0, all.length - items.length)), use = all.slice(0, all.length - clear);
  const jobs = t.twice ? [...items, ...items.map(i => `${t.again} ${i}`)] : items;
  const kept = use.filter((_, i) => i % t.rest !== t.rest - 1), days = kept.length >= jobs.length ? kept : use;
  const rows = new Map<Date, string[]>();
  if (days.length) jobs.forEach((j, i) => { const d = days[Math.floor((i * days.length) / jobs.length)]; rows.set(d, [...(rows.get(d) || []), j]); });
  return { all, clear, rows: [...rows].map(([date, what], i, r) => ({ date, what, off: Math.round((date.getTime() - (i ? r[i - 1][0].getTime() : use[0].getTime())) / DAY / step) - (i ? 1 : 0) })) };
}

function SpreadTool({ t }: { t: Spread }) {
  const [today, setToday] = useState<Date | null>(null);
  const [date, setDate] = useState('');
  const [text, setText] = useState('');
  useEffect(() => setToday(noon(new Date())), []);
  const typed = text.split('\n').map(tidy).filter(Boolean).slice(0, 60), items = typed.length ? typed : t.example;
  const end = today && (date ? noon(new Date(`${date}T12:00`)) : plus(today, t.by === 'weekend' ? 17 * 7 : 24));
  const plan = today && end && end > today ? spread(t, today, end, items) : null;
  const unit = (n: number) => `${n} ${t.by}${n === 1 ? '' : 's'}`;
  const show = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const copy = plan ? [...plan.rows.map(r => `${show(r.date)}: ${r.what.join(' + ')}`), ...(plan.clear ? [t.last] : [])].join('\n') : '';
  return (
    <div className="pt">
      <div className="sh-form">
        <label>{t.date}<input type="date" value={date} min={today ? iso(plus(today, 1)) : undefined} onChange={e => setDate(e.target.value)} /></label>
        <label>{t.list}<textarea rows={9} value={text} placeholder={t.example.join('\n')} onChange={e => setText(e.target.value)} /></label>
        {(!date || !typed.length) && <p className="sh-small">{!date && !typed.length ? 'This is an example until you put yours in.' : date ? 'The jobs are examples until you type yours.' : 'The date is an example until you pick yours.'}</p>}
        <Private />
      </div>
      <div className="pt-side" aria-live="polite">
        {plan && plan.all.length > 0 && (
          <>
            <p className="pt-big">{date ? 'You’ve got ' : ''}<strong>{unit(plan.all.length)}</strong>{date ? '.' : ' to go, in this example.'}</p>
            <ol className="pt-plan">
              {plan.rows.map(r => (
                <li key={r.date.getTime()}>
                  {r.off > 0 && <p className="pt-off">{r.off === 1 ? t.free : `${unit(r.off)} off`}</p>}
                  <b>{show(r.date)}</b><span>{r.what.map(w => <span key={w}>{w}</span>)}</span>
                </li>
              ))}
              {plan.clear > 0 && <li><p className="pt-off">{t.last}</p></li>}
            </ol>
            <div className="sh-actions"><CopyButton text={copy} /></div>
          </>
        )}
        {date && !plan && <p className="sh-lead">That date has been and gone. Pick one that’s still to come.</p>}
        {plan && !plan.all.length && <p className="sh-lead">That’s so soon there isn’t a whole {t.by} left. Do the one thing that matters most, and then rest.</p>}
      </div>
    </div>
  );
}

// ─── How long is my script? ──────────────────────────────────────────────────
const PACES = [['Slow and clear', 110], ['An ordinary talk', 140], ['Chatty, like a podcast', 165]] as const;
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const clock = (min: number) => { const s = Math.round(min * 60); return s < 60 ? `${s} seconds` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} sec` : ''}`; };

function MinutesTool() {
  const [text, setText] = useState('');
  const [pace, setPace] = useState(1);
  const [slot, setSlot] = useState('');
  const id = useId(), n = words(text), wpm = PACES[pace][1], mins = Number(slot) || 0, room = Math.round(mins * wpm);
  // The last whole sentence that fits.
  let fits = ''; for (const s of text.match(/[^.!?]+[.!?]*\s*/g) || []) { if (words(fits + s) > room) break; fits += s; }
  const lastFit = (fits.trim().match(/[^.!?]+[.!?]*$/) || [''])[0].trim();
  return (
    <div className="pt">
      <div className="sh-form">
        <label htmlFor={id}>Paste your script</label>
        <textarea id={id} rows={13} value={text} onChange={e => setText(e.target.value)} placeholder="Good morning. I nearly didn’t come today…" />
        <Private />
      </div>
      <div className="pt-side">
        <fieldset className="pt-ticks is-row"><legend>How do you talk?</legend>
          {PACES.map(([label], i) => <label key={label}><input type="radio" name={`${id}-pace`} checked={pace === i} onChange={() => setPace(i)} />{label}</label>)}
        </fieldset>
        <div className="sh-form" style={{ marginTop: 18 }}><label>How many minutes have you been given? (optional)<input type="number" min={1} max={240} inputMode="numeric" value={slot} onChange={e => setSlot(e.target.value)} placeholder="10" /></label></div>
        <div aria-live="polite">
          <p className="pt-big">{n ? <><strong>{clock(n / wpm)}</strong> for {n.toLocaleString('en-GB')} words.</> : mins ? <><strong>{room.toLocaleString('en-GB')} words</strong> fit in {mins} minute{mins === 1 ? '' : 's'}.</> : <><strong>{wpm} words</strong> a minute.</>}</p>
          {!!n && !!mins && (n > room
            ? <div className="sh-out">You’re about {(n - room).toLocaleString('en-GB')} words over. {lastFit ? <>Time runs out just after: “{lastFit.length > 160 ? `…${lastFit.slice(-160)}` : lastFit}”</> : 'Try cutting the opening. It’s nearly always the opening.'}</div>
            : <div className="sh-out">{room - n < wpm / 3 ? 'That fits. Don’t add anything.' : `You’ve got room for about ${(room - n).toLocaleString('en-GB')} more words, or some lovely long pauses.`}</div>)}
          {!!n && <p className="sh-small" style={{ marginTop: 14 }}>Leave a little spare for laughs, coughs and slides that won’t change.</p>}
        </div>
      </div>
    </div>
  );
}

/** The free tool on a "made for you" page. More than one part? They sit behind tabs. */
export default function PeopleTool({ tabs }: { tabs: Tab[] }) {
  const [at, setAt] = useState(tabs[0].id);
  const { tool, id } = tabs.find(t => t.id === at)!;
  return (
    <div className="sh-panel pt-panel">
      {tabs.length > 1 && <div className="pt-tabs" role="group" aria-label="Choose one">{tabs.map(t => <button key={t.id} type="button" aria-pressed={t.id === at} onClick={() => setAt(t.id)}>{t.label}</button>)}</div>}
      {tool.kind === 'blanks' ? <BlanksTool key={id} t={tool} /> : tool.kind === 'messages' ? <MessagesTool key={id} t={tool} /> : tool.kind === 'ticks' ? <TicksTool key={id} t={tool} /> : tool.kind === 'spread' ? <SpreadTool key={id} t={tool} /> : <MinutesTool key={id} />}
    </div>
  );
}
