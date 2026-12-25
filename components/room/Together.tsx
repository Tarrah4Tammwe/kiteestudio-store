'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { petOf, styleOf, type Mix, type Room, type Sky } from '@/lib/room';
import Glass from './Glass';
import { PET_ART, PORTRAIT } from './Pets';
import { pluck } from './sound';

type Bit = { text: string; done: boolean };
type Wax = 'none' | 'tea' | 'short' | 'tall';
type Job = { what: string; bits: Bit[]; wax: Wax; lit: number };
const WAX: [Wax, string, string, number][] = [['tea', 'A tea light', 'ten minutes or so', 10], ['short', 'A short one', 'about half an hour', 30], ['tall', 'A tall one', 'most of an hour', 55], ['none', 'No candle', 'just company', 0]];
const KEY = 'kt-with-me', MOST = 12;
const TRY = ['Reply to that one email', 'The washing up', 'Page one of the form', 'The pile on the chair', 'That phone call', 'Ten lines of the essay', 'The invoice'];
const HI = ['Right. Laptop open, face on.', 'Good. We’re doing it.', 'Settled in. Off we go.', 'Here for the whole thing.'];
const LINES = [
  'Still here. Still typing nonsense.', 'I’ve written “dear sir” eleven times. You’re doing better than me.', 'Wandered off? Same. Come back when you’re ready.', 'Drink of water? I’m having one.',
  'It’s allowed to be a bit rubbish. Rubbish and done is lovely.', 'I’ve sent an email to myself. I look forward to hearing from me.', 'You don’t have to finish. You only have to do the next bit.', 'My spreadsheet is mostly drawings.',
  'Shoulders down. Mine have been round my ears.', 'If it’s got too big, add a smaller bit.', 'I have a meeting with a biscuit later.', 'Good company, this.', 'I pressed a key and something beeped. Ignoring it.', 'Need the loo? The work will keep.',
];
const DONE = [(w: string) => `Done, and ${w} saw the whole thing.`, (w: string) => `That’s that. ${w} would like it in the minutes.`, (w: string) => `Finished. ${w} has shut the laptop with some ceremony.`, (w: string) => `All done. ${w} says well done, in so many words.`];
const STOP = [(w: string) => `That’ll do for now. ${w} has shut the laptop too.`, (w: string) => `Stopping counts as an ending. ${w} fancied a break anyway.`, (w: string) => `Enough for today. The bits you did stay done, and ${w} can vouch for them.`, (w: string) => `Left it there. ${w} will sit down with you again any time.`];
const any = <T,>(list: T[], not?: T) => { const l = list.filter(x => x !== not); return l[Math.floor(Math.random() * l.length)]; };

/** A candle that's shorter the longer it's been lit. `left` goes from 1 to 0. */
function Candle({ wax, left, still = false }: { wax: Wax; left: number; still?: boolean }) {
  if (wax === 'none') return null;
  const tea = wax === 'tea', w = tea ? 36 : 25, full = tea ? 20 : wax === 'short' ? 84 : 150, h = Math.max(tea ? 7 : 10, full * left), out = left <= 0;
  return (
    <g>
      {!out && <circle cy={-h - 40} r="150" fill="url(#tg-glow)" />}
      {tea ? <path d="M-42-26h84l-5 26h-74z" fill="#C9D3DB" /> : <><ellipse cy="-3" rx="58" ry="11" fill="#8F6110" /><ellipse cy="-7" rx="56" ry="10" fill="url(#tg-brass)" /></>}
      <g transform={`translate(0 ${tea ? -5 : -9})`}>
        <path d={`M${-w}-${h}V-3q${w} 9 ${w * 2} 0V-${h}q-${w * 0.5} 5-${w} 1t-${w}-1z`} fill="url(#tg-wax)" />
        {!tea && <path d={`M${-w + 2}-${h}q0 ${h * 0.4} 5 ${h * 0.42}t5-${h * 0.3}M${w - 12}-${h}q2 ${h * 0.3} 6 ${h * 0.3}t4-${h * 0.3}`} fill="#FFF7E2" />}
        <ellipse cy={-h} rx={w} ry={w * 0.22} fill={out ? '#EADCB8' : '#FFF3C9'} /><path d={`M0-${h - 1}v-11`} stroke="#3A2418" strokeWidth="3" strokeLinecap="round" />
        {out ? <path d={`M0-${h + 14}q-8-14 2-24t0-26`} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
          : <g transform={`translate(0 ${-h - 10})`}><g className={still ? undefined : 'rm-flick2'}><path d="M0-50Q18-20 12-6 8 6 0 6T-12-6Q-16-20 0-50z" fill="#FFB43C" /><path d="M0-34q10 18 6 27-2 7-6 7t-6-7q-4-9 6-27z" fill="#FFF2C2" /><path d="M-4 1q4 5 8 0" stroke="#5B8FD8" strokeWidth="3" fill="none" strokeOpacity=".7" /></g></g>}
      </g>
    </g>
  );
}
const Defs = () => <defs>
  <radialGradient id="tg-glow"><stop stopColor="#FFDE94" stopOpacity=".6" /><stop offset=".4" stopColor="#FFB95A" stopOpacity=".2" /><stop offset="1" stopColor="#FFB95A" stopOpacity="0" /></radialGradient>
  <linearGradient id="tg-wax" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#E8D5A8" /><stop offset=".35" stopColor="#FFFAEA" /><stop offset="1" stopColor="#D9BF88" /></linearGradient>
  <linearGradient id="tg-brass" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#8F6110" /><stop offset=".4" stopColor="#FFF0B8" /><stop offset="1" stopColor="#A87418" /></linearGradient>
  <linearGradient id="tg-lid" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#EDEAF2" /><stop offset=".5" stopColor="#BDB6C9" /><stop offset="1" stopColor="#8D869B" /></linearGradient>
  <linearGradient id="tg-mug" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#B8325A" /><stop offset=".4" stopColor="#E56C8E" /><stop offset="1" stopColor="#8E2146" /></linearGradient>
  <radialGradient id="tg-sh"><stop stopColor="#0A0208" stopOpacity=".6" /><stop offset="1" stopColor="#0A0208" stopOpacity="0" /></radialGradient>
</defs>;

/** Do It With Me: their own pet gets on with some work beside them. */
export default function Together({ files, room, sky, sound, member, onMix, onSound, onClose }: { files: string; room: Room; sky: Sky; sound: boolean; member: string; onMix: (m: Mix) => void; onSound: (on: boolean) => void; onClose: () => void }) {
  const [job, setJob] = useState<Job | null>(null);
  const [end, setEnd] = useState<'done' | 'stop' | null>(null);
  const [wax, setWax] = useState<Wax>('short');
  const [left, setLeft] = useState(1);
  const [says, setSays] = useState('');
  const [hint] = useState(() => any(TRY));
  const last = useRef('');
  const pet = petOf(room.pet), name = room.names[room.pet], who = name || 'the Chair', Who = name || 'The Chair', mins = WAX.find(w => w[0] === job?.wax)?.[3] ?? 0;
  const say = (line: string) => { last.current = line; setSays(line); };
  const save = (j: Job | null) => { setJob(j); try { if (j) sessionStorage.setItem(KEY, JSON.stringify(j)); else sessionStorage.removeItem(KEY); } catch { /* it just won't survive a refresh */ } };

  useEffect(() => { try { const was = JSON.parse(sessionStorage.getItem(KEY) || 'null') as Job | null; if (was?.what && Array.isArray(was.bits)) setJob(was); } catch { /* start fresh */ } }, []);
  // The candle, by the clock, so it's right after the screen has been off.
  useEffect(() => {
    if (!job || end || !mins) return;
    const tick = () => setLeft(Math.max(0, 1 - (Date.now() - job.lit) / (mins * 60000)));
    tick(); const t = setInterval(tick, 5000); return () => clearInterval(t);
  }, [job, end, mins]);
  useEffect(() => { if (job && !end && mins && left === 0) say('The candle’s gone out. Carry on or stop here, both are good.'); }, [left, job, end, mins]);
  // A word now and then, and otherwise nothing.
  const busy = !!job && !end;
  useEffect(() => {
    if (!busy) return;
    say(any(HI));
    const t = setInterval(() => say(any(LINES, last.current)), 270000);
    // Keep the screen on, where the browser allows it.
    let lock: { release: () => Promise<void> } | undefined;
    const hold = () => { if (!document.hidden) navigator.wakeLock?.request('screen').then(l => { lock = l; }, () => {}); };
    hold(); document.addEventListener('visibilitychange', hold);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', hold); void lock?.release().catch(() => {}); };
  }, [busy]);
  useEffect(() => { if (!says) return; const t = setTimeout(() => setSays(''), 14000); return () => clearTimeout(t); }, [says]);

  const start = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), what = String(f.get('what') || '').trim().slice(0, 120), first = String(f.get('first') || '').trim().slice(0, 120);
    setLeft(1); setEnd(null); save({ what: what || 'A bit of everything', bits: first ? [{ text: first, done: false }] : [], wax, lit: Date.now() });
  };
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const box = e.currentTarget, text = String(new FormData(box).get('bit') || '').trim().slice(0, 120);
    if (text && job) save({ ...job, bits: [...job.bits, { text, done: false }] });
    box.reset();
  };
  const tick = (i: number) => { if (!job) return; const on = !job.bits[i].done; save({ ...job, bits: job.bits.map((b, n) => n === i ? { ...b, done: on } : b) }); if (on) { if (sound) pluck(i + 2); say(any(['Lovely. Next.', 'One down.', 'Saw that. Nice.', 'And that’s that bit.', 'Ticked. I ticked one too.'], last.current)); } };
  const finish = (how: 'done' | 'stop') => { setEnd(how); say(any(how === 'done' ? DONE : STOP)(Who)); if (sound && how === 'done') [0, 2, 4, 7].forEach((n, i) => setTimeout(() => pluck(n), i * 130)); };
  const again = () => { save(null); setEnd(null); setSays(''); };
  const hear = (id: keyof Mix) => { const mix = { ...room.mix }; if (sound && mix[id]) delete mix[id]; else mix[id] ||= 5; onMix(mix); onSound(true); };
  const did = job?.bits.filter(b => b.done) ?? [], colours = styleOf(room.style);

  return (
    <div className="rm-with" style={{ '--desk': colours.floor[3], '--desk-dark': colours.floor[2] } as React.CSSProperties}>
      <Glass files={files} view={room.view} sky={sky} mix={room.mix} lamp />
      <div className="tg-frame" aria-hidden="true" />
      <div className="tg-scene">
        <p className={`tg-says${says ? ' is-up' : ''}`} role="status">{says}</p>
        <svg viewBox="0 0 900 560" preserveAspectRatio="xMidYMax meet" role="img" aria-label={`${Who} is at the desk with you, ${end ? 'laptop shut' : 'working away on a very small laptop'}.`}>
          <Defs />
          <g transform="translate(450 452) scale(1.18)"><g className={busy ? 'tg-type' : undefined}><g transform={PORTRAIT[room.pet]}>{PET_ART[room.pet]({ coat: room.coats[room.pet] ?? pet.coats[0][0], asleep: false, happy: end === 'done', quilt: room.quilt })}</g></g></g>
        </svg>
        <div className="tg-desk" aria-hidden="true" />
        <svg viewBox="0 0 900 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <ellipse cx="450" cy="492" rx="230" ry="20" fill="url(#tg-sh)" />
          {end ? <g transform="translate(450 484)"><path d="M-150-12h300l14 14q0 6-8 6h-312q-8 0-8-6z" fill="url(#tg-lid)" /><path d="M-150-12h300l3 4h-306z" fill="#fff" fillOpacity=".6" /></g>
            : <g transform="translate(450 484)"><path d="M-138-150q0-12 12-12h252q12 0 12 12V0h-276z" fill="url(#tg-lid)" /><path d="M-138-150q0-12 12-12h252q12 0 12 12v4q0-12-12-12h-252q-12 0-12 12z" fill="#fff" fillOpacity=".7" />
              <g fill="#7A2A6B" transform="translate(0 -78)"><path d="M0-6c14 0 26 14 26 25 0 9-9 11-26 7-17 4-26 2-26-7 0-11 12-25 26-25z" /><ellipse cx="-24" cy="-12" rx="8" ry="11" transform="rotate(-24 -24 -12)" /><ellipse cx="-9" cy="-25" rx="8" ry="12" /><ellipse cx="9" cy="-25" rx="8" ry="12" /><ellipse cx="24" cy="-12" rx="8" ry="11" transform="rotate(24 24 -12)" /></g>
              <path d="M-164 0h328l-8 9h-312z" fill="#A49DB2" /></g>}
          <g transform="translate(196 500)"><ellipse cx="6" cy="2" rx="62" ry="12" fill="url(#tg-sh)" /><path d="M34-62q38-4 34 22t-42 20" fill="none" stroke="#B8325A" strokeWidth="11" /><path d="M-38-78h76l-5 72q-2 8-12 8h-42q-10 0-12-8z" fill="url(#tg-mug)" /><ellipse cy="-78" rx="38" ry="9" fill="#F6C6D4" /><ellipse cy="-76" rx="32" ry="6.500" fill="#5A2E18" /><path className="tg-steam" d="M-10-92q-12-14 0-28t0-28M12-92q-12-14 0-28t0-28" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="6" strokeLinecap="round" /></g>
          <g transform="translate(716 506)"><ellipse cx="4" cy="0" rx="76" ry="13" fill="url(#tg-sh)" /><Candle wax={job?.wax ?? wax} left={job ? left : 1} /></g>
        </svg>
      </div>

      <div className="tg-card">
        {!job && <form onSubmit={start}>
          <h3>What are we doing{member ? `, ${member}` : ''}?</h3>
          <p className="rm-how">You bring the thing you’ve been putting off. {Who} brings a laptop and sits with you while you do it.</p>
          <label>The thing<input name="what" maxLength={120} autoComplete="off" placeholder={hint} /></label>
          <label>The tiniest first bit <small>Finding the pen counts</small><input name="first" maxLength={120} autoComplete="off" placeholder="You can leave this empty" /></label>
          <p className="rm-lab" id="tg-wax">Light a candle to work by</p>
          <div className="tg-waxes" role="group" aria-labelledby="tg-wax">{WAX.map(([id, label, long]) => <button key={id} type="button" aria-pressed={wax === id} onClick={() => setWax(id)}><svg viewBox="-60 -236 120 246" aria-hidden="true">{id === 'none' ? <g transform="translate(-4 -4) scale(.8)"><path d="M-38-78h76l-5 72q-2 8-12 8h-42q-10 0-12-8z" fill="#B8325A" /><ellipse cy="-78" rx="38" ry="9" fill="#F6C6D4" /></g> : <Candle wax={id} left={1} still />}</svg><b>{label}</b><span>{long}</span></button>)}</div>
          <button type="submit" className="rm-btn is-main">Sit down together</button>
        </form>}
        {busy && job && <>
          <h3>{job.what}</h3>
          <ul className="tg-bits">{job.bits.map((b, i) => <li key={i}><label className={b.done ? 'is-done' : ''}><input type="checkbox" checked={b.done} onChange={() => tick(i)} /><span>{b.text}</span></label></li>)}</ul>
          {job.bits.length < MOST && <form onSubmit={add} className="tg-add"><input name="bit" maxLength={120} autoComplete="off" aria-label={job.bits.length ? 'The next bit' : 'The first small bit'} placeholder={job.bits.length ? 'The next bit' : 'The first small bit'} /><button type="submit" className="rm-btn">Add</button></form>}
          <div className="rm-row tg-hear" role="group" aria-label="Sounds">{([['rain', 'Rain'], ['fire', 'Fire'], ...(room.opened.includes('2027-02') ? [['record', 'Records']] : [['birds', 'Birds']])] as [keyof Mix, string][]).map(([id, label]) => <button key={id} type="button" className="rm-btn" aria-pressed={sound && !!room.mix[id]} onClick={() => hear(id)}>{label}</button>)}</div>
          <div className="rm-row"><button type="button" className="rm-btn is-main" onClick={() => finish('done')}>Done it</button><button type="button" className="rm-btn is-main" onClick={() => finish('stop')}>Stop here</button></div>
        </>}
        {end && <>
          <h3>{end === 'done' ? 'Look at that' : 'Good place to stop'}</h3>
          <p className="rm-how">{did.length ? `Between you and ${who}, that’s:` : `You sat down with it, which is the hard part. ${Who} says so too.`}</p>
          {did.length > 0 && <ul className="tg-did">{did.map((b, i) => <li key={i}>{b.text}</li>)}</ul>}
          <div className="rm-row"><button type="button" className="rm-btn is-main" onClick={() => { save(null); onClose(); }}>Back to the room</button><button type="button" className="rm-btn" onClick={again}>Do something else</button>{end === 'stop' && <button type="button" className="rm-btn" onClick={() => setEnd(null)}>Actually, keep going</button>}</div>
        </>}
      </div>
    </div>
  );
}
