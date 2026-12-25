'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { COATS, FINDS, MINUTES, findById, todaysFind, type Find, type Room } from '@/lib/room';
import Scene, { FindArt, type Sky } from './Scene';
import Wool from './Wool';
import Blanket from './Blanket';
import { Loop, pluck, type Clips } from './sound';
import './room.css';

type Panel = 'wool' | 'blanket' | 'shelf' | 'cat' | null;

const localDay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const skyNow = (): Sky => { const h = new Date().getHours(); return h >= 7 && h < 16 ? 'day' : h >= 5 && h < 20 ? 'dusk' : 'night'; };

function Sheet({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current; d?.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={box} className={`rm-sheet${wide ? ' is-wide' : ''}`} aria-labelledby="rm-title" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === box.current) onClose(); }}>
      <div className="rm-in">
        <div className="rm-top"><h2 id="rm-title" tabIndex={-1} autoFocus>{title}</h2><button type="button" className="rm-btn" onClick={onClose}>Back to the room</button></div>
        {children}
      </div>
    </dialog>
  );
}

/** The members-only room. `save` keeps it, and says whether that worked. */
export default function MembersRoom({ initial, save, clips }: { initial: Room; save: (r: Room) => Promise<boolean>; clips: Clips }) {
  const [room, setRoom] = useState(initial);
  const [panel, setPanel] = useState<Panel>(null);
  const [tall, setTall] = useState(false);
  const [sky, setSky] = useState<Sky | null>(null);
  const [lamp, setLamp] = useState(true);
  const [rain, setRain] = useState(false);
  const [sound, setSound] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [happy, setHappy] = useState(false);
  const [find, setFind] = useState<Find | null>(null);
  const [looking, setLooking] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const [lost, setLost] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const loops = useRef<{ purr: Loop; rain: Loop } | null>(null);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);
  const doze = useRef<ReturnType<typeof setTimeout>>(undefined);
  const spoken = useRef<number[]>([]);
  const lines = useRef<ReturnType<typeof setTimeout>>(undefined);

  const change = useCallback((part: Partial<Room>) => {
    setRoom(r => { const next = { ...r, ...part }; void save(next).then(ok => setLost(!ok)); return next; });
  }, [save]);
  const say = useCallback((text: string, ms = 7000) => { setSaid(text); clearTimeout(lines.current); lines.current = setTimeout(() => setSaid(''), ms); }, []);

  useEffect(() => {
    setSky(skyNow());
    setFind(todaysFind(initial, localDay()));
    loops.current = { purr: new Loop(clips.purr), rain: new Loop(clips.rain) };
    if (!initial.cat) setPanel('cat');
    const fit = new ResizeObserver(([e]) => setTall(e.contentRect.width / e.contentRect.height < 1.08));
    if (frame.current) fit.observe(frame.current);
    return () => { fit.disconnect(); loops.current?.purr.to(0, 0.1); loops.current?.rain.to(0, 0.1); [calm, doze, lines].forEach(t => clearTimeout(t.current)); };
    // Runs once: the room is set up from what was saved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wake = useCallback(() => { setAsleep(false); clearTimeout(doze.current); doze.current = setTimeout(() => setAsleep(true), 25000); }, []);
  useEffect(() => { wake(); }, [wake, panel]);
  useEffect(() => { loops.current?.rain.to(rain && sound ? 0.55 : 0, 1.6); }, [rain, sound]);
  useEffect(() => { if (!sound) loops.current?.purr.to(0, 0.2); }, [sound]);

  const strokeEnd = () => { clearTimeout(calm.current); calm.current = setTimeout(() => { setHappy(false); loops.current?.purr.to(0, 2.4); }, 1400); };
  const stroke = () => {
    if (!happy) { setHappy(true); wake(); navigator.vibrate?.([12, 60, 12, 60, 12]); if (sound) loops.current?.purr.to(0.9, 0.8); }
    strokeEnd();
  };
  const minutes = () => {
    const left = MINUTES.map((_, i) => i).filter(i => !spoken.current.includes(i));
    const i = left[Math.floor(Math.random() * left.length)];
    spoken.current = [...spoken.current, i].slice(-(MINUTES.length - 6));
    say(MINUTES[i]);
  };
  const openFind = () => {
    if (!find) return;
    change({ things: [find.id, ...room.things], found: localDay() });
    if (sound) { pluck(2); setTimeout(() => pluck(4), 130); setTimeout(() => pluck(6), 260); }
    setLooking(find.id); setFind(null); setPanel('shelf');
  };
  const name = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cat = String(new FormData(e.currentTarget).get('cat') || '').trim().slice(0, 24);
    change({ cat }); setPanel(null);
    say(cat ? `${cat} has accepted the position. By sitting on it.` : 'The Chair has accepted the position. By sitting on it.');
  };
  const shift = (by: number) => {
    const from = room.things.indexOf(looking!), to = from + by;
    if (to < 0 || to >= room.things.length) return;
    const things = [...room.things]; things.splice(to, 0, ...things.splice(from, 1)); change({ things });
  };
  const seen = looking ? findById(looking) : null, who = room.cat || 'The Chair';

  return (
    <div className="rm" ref={frame}>
      {sky && <Scene tall={tall} room={room} sky={sky} rain={rain} lamp={lamp} asleep={asleep} happy={happy} find={find}
        onWool={() => setPanel('wool')} onBlanket={() => setPanel('blanket')} onShelf={() => { setLooking(null); setPanel('shelf'); }} onFind={openFind}
        onLamp={() => setLamp(l => !l)} onRain={() => setRain(r => !r)} onSign={minutes} onStroke={stroke} onStrokeEnd={strokeEnd} />}

      <p className={`rm-minutes${said ? ' is-up' : ''}`} role="status">{said}</p>

      <div className="rm-bar">
        {find && <button type="button" className="rm-btn is-main" onClick={openFind}>{who} brought you something</button>}
        <button type="button" className="rm-btn" onClick={() => setPanel('wool')}>Untangle wool</button>
        <button type="button" className="rm-btn" onClick={() => setPanel('blanket')}>Make a blanket</button>
        <button type="button" className="rm-btn" onClick={() => { setLooking(null); setPanel('shelf'); }}>My shelf</button>
        <button type="button" className="rm-btn" onClick={() => setPanel('cat')}>The cat</button>
        <button type="button" className="rm-btn" aria-pressed={rain} onClick={() => setRain(r => !r)}>Rain</button>
        <button type="button" className="rm-btn" aria-pressed={sound} onClick={() => setSound(s => !s)}>Sound {sound ? 'on' : 'off'}</button>
      </div>
      {lost && <p className="rm-lost" role="alert">That didn’t save. Check your connection, then change anything to try again.</p>}

      {panel === 'wool' && <Sheet wide title="Untangle the wool" onClose={() => setPanel(null)}><Wool sound={sound} /></Sheet>}
      {panel === 'blanket' && <Sheet wide title={`A blanket for ${room.cat || 'the Chair'}`} onClose={() => setPanel(null)}>
        <Blanket quilt={room.quilt} sound={sound} onGive={q => { change({ quilt: q }); setPanel(null); say(q ? `${who} approves. That is the highest honour available.` : `${who} has returned the blanket. Slightly furry.`); }} />
      </Sheet>}
      {panel === 'shelf' && <Sheet wide title="Your shelf" onClose={() => { setPanel(null); setLooking(null); }}>
        {seen && (
          <div className="rm-find">
            <svg viewBox="-6 -4 112 112" aria-hidden="true"><FindArt find={seen} uid="b" /></svg>
            <div><h3>{seen.name}</h3><p>{seen.line}</p>
              {room.things.length > 1 && <div className="rm-row"><button type="button" className="rm-btn" disabled={room.things[0] === seen.id} onClick={() => shift(-1)}>Move it left</button><button type="button" className="rm-btn" disabled={room.things.at(-1) === seen.id} onClick={() => shift(1)}>Move it right</button></div>}
            </div>
          </div>
        )}
        <p className="rm-how">{room.things.length === FINDS.length ? `Everything ${who} has found so far lives here. The search continues.` : room.things.length ? `${who} brings you one small thing on any day you visit. Come when you like, nothing is ever missed.` : `Nothing here yet. ${who} will bring you one small thing on any day you visit.`}</p>
        <div className="rm-ledge">
          {room.things.map(id => { const f = findById(id)!; return <button key={id} type="button" aria-label={f.name} aria-pressed={looking === id} onClick={() => setLooking(id)}><svg viewBox="-6 -4 112 104" aria-hidden="true"><FindArt find={f} uid="l" /></svg></button>; })}
        </div>
      </Sheet>}
      {panel === 'cat' && <Sheet title={room.cat ? 'The cat' : 'Every CommitTee needs a chair'} onClose={() => setPanel(null)}>
        <form onSubmit={name} className="rm-form">
          <p className="rm-how">{room.cat ? 'Change your mind any time. The cat does.' : 'This one has already sat down. Who are they?'}</p>
          <div className="rm-coats" role="group" aria-label="Coat">{COATS.map(c => <button key={c.id} type="button" className="rm-btn" aria-pressed={room.coat === c.id} onClick={() => change({ coat: c.id })}><i data-coat={c.id} />{c.label}</button>)}</div>
          <label>Name<input name="cat" maxLength={24} defaultValue={room.cat} autoComplete="off" placeholder="You can leave this empty" /></label>
          <button type="submit" className="rm-btn is-main">{room.cat ? 'Save' : 'Take a seat'}</button>
        </form>
      </Sheet>}
    </div>
  );
}
