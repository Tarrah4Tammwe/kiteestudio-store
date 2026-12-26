'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Loop, pluck, record } from '@/components/room/sound';
import './snowed.css';

// The 3D cabin is Do Not Disturb's own, with only this one place in it (public/snowed-in/world.js).
type Seat = 'bed' | 'win' | 'lie';
type Wx = 'snow' | 'blizzard' | 'clear';
type World = {
  init: (c: HTMLCanvasElement) => boolean; size: () => void; show: (place: string, now?: boolean) => void; jump: () => void; play: () => void; pause: () => void;
  set: (o: Partial<{ hour: number; wx: Wx; lamp: number; cur: number; win: number; rad: number; stim: number; calm: boolean }>) => void;
  view: (s: Seat, now?: boolean) => void; turn: (x: number, y: number) => void; on: (what: string, a?: unknown, b?: unknown) => void; lost?: () => void;
};
declare global { interface Window { World?: World } }
const FILES = '/snowed-in';
const SEATS: [Seat, string][] = [['bed', 'In bed'], ['win', 'At the window'], ['lie', 'Look up']];
const SKIES: [Wx, string][] = [['snow', 'Snowing'], ['blizzard', 'Blizzard'], ['clear', 'Clear sky']];
const hourNow = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const fetchWorld = () => new Promise<World>((ok, no) => {
  if (window.World) return ok(window.World);
  const s = document.createElement('script'); s.src = `${FILES}/world.js`; s.onload = () => window.World ? ok(window.World) : no(new Error('no world')); s.onerror = () => { s.remove(); no(new Error('no world')); };
  document.head.append(s);
});

export default function SnowedIn({ name, full }: { name: string; full?: string }) {
  const [state, setState] = useState<'door' | 'going' | 'in' | 'plain'>('door');
  const [seat, setSeat] = useState<Seat>('bed');
  const [wx, setWx] = useState<Wx>('snow');
  const [night, setNight] = useState(false);
  const [lamp, setLamp] = useState(true);
  const [curtains, setCurtains] = useState(0);
  const [pane, setPane] = useState(0);
  const [music, setMusic] = useState(false);
  const [sound, setSound] = useState(true);
  const [clear, setClear] = useState(false);
  const [hint, setHint] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const loops = useRef<{ stove: Loop; wind: Loop; howl: Loop; radio: Loop } | null>(null);
  const inside = state === 'in' || state === 'plain';

  useEffect(() => {
    document.documentElement.classList.add('sn-on');
    return () => { document.documentElement.classList.remove('sn-on'); world.current?.pause(); if (loops.current) Object.values(loops.current).forEach(l => l.to(0, 0.1)); };
  }, []);
  useEffect(() => { world.current?.set({ lamp: lamp ? 1 : 0, cur: curtains, win: pane, rad: music ? 1 : 0, wx }); }, [lamp, curtains, pane, music, wx]);
  useEffect(() => { world.current?.view(seat); }, [seat]);
  useEffect(() => {
    const set = () => world.current?.set({ hour: night ? 22.5 : hourNow() });
    set(); const t = setInterval(set, 60000); return () => clearInterval(t);
  }, [night]);
  useEffect(() => {
    if (!inside) return;
    loops.current ??= { stove: new Loop(`${FILES}/stove.mp3`), wind: new Loop(`${FILES}/wind.mp3`), howl: new Loop(`${FILES}/howl.mp3`), radio: new Loop(record) };
    const { stove, wind, howl, radio } = loops.current, open = pane / 2, shut = 1 - curtains * 0.35;
    stove.to(sound ? 0.75 : 0, 1.5); wind.to(!sound || wx === 'blizzard' ? 0 : (wx === 'clear' ? 0.07 : 0.16) * shut + open * 0.35, 1.5); howl.to(sound && wx === 'blizzard' ? 0.4 * shut + open * 0.45 : 0, 1.5);
    radio.to(sound && music ? 0.45 : 0, 1.2);
  }, [inside, sound, wx, pane, curtains, music]);
  useEffect(() => { if (!hint) return; const t = setTimeout(() => setHint(''), 6500); return () => clearTimeout(t); }, [hint]);

  const goIn = async (withSound: boolean) => {
    setSound(withSound); setState('going');
    try {
      const w = await fetchWorld(), el = canvas.current!;
      if (!w.init(el)) throw new Error('no 3D');
      world.current = w;
      w.on = (what, a, b) => {
        if (what === 'lamp') setLamp(l => !l);
        else if (what === 'curtain') setCurtains(c => c > 0.5 ? 0 : 1);
        else if (what === 'window') setPane(p => p > 0.1 ? 0 : 1);
        else if (what === 'pulled') (a === 'cur' ? setCurtains : setPane)(Number(b));
        else if (what === 'radio') { setMusic(m => !m); setSound(true); }
        else if (what === 'bell') { pluck(7); setHint('Nobody’s coming. That’s rather the point.'); }
        else if (what === 'phone') setHint('The line’s down. Tragic.');
        else if (what === 'none') setClear(false);
      };
      w.lost = () => setState('plain');
      w.set({ hour: hourNow(), wx: 'snow', lamp: 1, cur: 0, win: 0, stim: 1, calm: matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.calm === 'on' });
      w.show('snow', true); w.jump(); w.play();
      setState('in'); setHint('Drag to look round. The lamp, the radio, the curtains and the window all work.');
    } catch { setState('plain'); }
    canvas.current?.focus();
  };
  const keys = (e: KeyboardEvent) => {
    const by = ({ ArrowLeft: [0.9, 0], ArrowRight: [-0.9, 0], ArrowUp: [0, 0.6], ArrowDown: [0, -0.6] } as Record<string, [number, number]>)[e.key];
    if (by) { e.preventDefault(); world.current?.turn(...by); }
    if (e.key === 'Escape' || e.key === 'Enter') setClear(false);
  };
  const press = (on: boolean) => ({ type: 'button' as const, className: 'sn-btn', 'aria-pressed': on });

  return (
    <div className={`sn${inside ? ' is-in' : ''}${clear ? ' is-clear' : ''}`}>
      <h1 className="sr-only">Snowed in</h1>
      {/* eslint-disable-next-line @next/next/no-img-element -- one fixed picture, already the right size */}
      <img src={`${FILES}/cabin.jpg`} alt="" />
      <canvas ref={canvas} tabIndex={inside ? 0 : -1} onKeyDown={keys} role="img" aria-label="A log cabin at the end of a snowed-up track, with a stove going, a tartan blanket and snow falling past the window. Arrow keys look round." />
      {!inside && (
        <div className="sn-door">
          <h2>Snowed in</h2>
          <p>Nobody can get up the road{name ? `, ${name}` : ''}. What a shame.</p>
          <p className="sn-how">The stove’s lit, there’s a bed, and the snow isn’t stopping. Stay as long as you like.</p>
          <div className="sn-row"><button type="button" className="sn-btn is-main" disabled={state === 'going'} onClick={() => goIn(true)}>{state === 'going' ? 'Kicking the snow off…' : 'Go in'}</button><button type="button" className="sn-btn" disabled={state === 'going'} onClick={() => goIn(false)}>Go in without sound</button></div>
          <Link href="/shelf/drawer" className="sn-back">Back to your drawer</Link>
        </div>
      )}
      {inside && !clear && (
        <div className="sn-bar">
          {state === 'in' && <>
            <div role="group" aria-label="Where you are">{SEATS.map(([id, label]) => <button key={id} {...press(seat === id)} onClick={() => setSeat(id)}>{label}</button>)}</div>
            <div role="group" aria-label="Weather">{SKIES.map(([id, label]) => <button key={id} {...press(wx === id)} onClick={() => setWx(id)}>{label}</button>)}<button {...press(night)} onClick={() => setNight(n => !n)}>Night</button></div>
          </>}
          <div role="group" aria-label="In the cabin">
            {state === 'in' && <><button {...press(lamp)} onClick={() => setLamp(l => !l)}>Lamp</button><button {...press(curtains > 0.5)} onClick={() => setCurtains(c => c > 0.5 ? 0 : 1)}>Curtains</button><button {...press(music)} onClick={() => { setMusic(m => !m); setSound(true); }}>Radio</button></>}
            <button {...press(sound)} onClick={() => setSound(s => !s)}>Sound</button>
          </div>
          <div>{state === 'in' && <button type="button" className="sn-btn" onClick={() => { setClear(true); setHint('Tap the wall to bring the buttons back.'); canvas.current?.focus(); }}>Clear the screen</button>}<Link href="/shelf/drawer" className="sn-btn">Leave</Link></div>
          {full && <p>There are more places like this in <Link href={full}>Do Not Disturb</Link>.</p>}
        </div>
      )}
      <p className={`sn-hint${hint || state === 'plain' ? ' is-up' : ''}`} role="status">{state === 'plain' ? 'The moving cabin won’t run on this browser, so here’s the view and the stove.' : hint}</p>
    </div>
  );
}
