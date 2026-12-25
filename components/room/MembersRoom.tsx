'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { FINDS, LIGHTS, MINUTES, PETS, NAME_LINES, PET_LINES, findById, petOf, styleOf, tint, todaysFind, type Find, type Patch, type Room, type Rug, type Sky } from '@/lib/room';
import { waiting } from '@/lib/parcels';
import Scene, { FindArt, layout } from './Scene';
import { photo } from './gl';
import Glass from './Glass';
import Walls from './Walls';
import { PET_ART, PORTRAIT } from './Pets';
import Wool from './Wool';
import Blanket from './Blanket';
import Links from './Links';
import Pairs from './Pairs';
import Lanterns from './Lanterns';
import Steam from './Steam';
import BigRug from './BigRug';
import Jigsaw from './Jigsaw';
import Sand from './Sand';
import MusicBox from './MusicBox';
import Telescope from './Telescope';
import Decor from './Decor';
import Mixer from './Mixer';
import Parcel from './Parcel';
import Together from './Together';
import Wallpaper from './Wallpaper';
import { Speakers, pluck } from './sound';
import './room.css';

type Game = 'links' | 'pairs' | 'lanterns' | 'steam' | 'wool' | 'blanket' | 'jigsaw' | 'sand' | 'music' | 'stars' | 'rug';
/** The panels a link can open (see app/shelf/drawer/room/page.tsx). */
export type Door = 'parcel' | 'with-me' | 'wallpaper';
type Panel = Game | Door | 'games' | 'shelf' | 'pet' | 'mixer' | 'decor' | null;
const GAMES: { id: Game; title: string; line: string; art: ReactNode }[] = [
  { id: 'links', title: 'The missing link', line: 'Three little word puzzles, new every day', art: <><rect x="4" y="30" width="38" height="40" rx="9" fill="#FBF1DA" /><rect x="58" y="30" width="38" height="40" rx="9" fill="#FBF1DA" /><rect x="33" y="38" width="34" height="24" rx="12" fill="none" stroke="#E9B949" strokeWidth="9" /><path d="M14 44h12M14 56h10M74 44h12M76 56h10" stroke="#7A2A6B" strokeWidth="5" strokeLinecap="round" /></> },
  { id: 'pairs', title: 'Pairs', line: 'Turn over two that match, peek if you like', art: <><rect x="12" y="18" width="42" height="60" rx="7" fill="#2F6F73" transform="rotate(-9 33 48)" stroke="#F6DC8C" strokeWidth="3" /><rect x="46" y="20" width="42" height="60" rx="7" fill="#FBF1DA" transform="rotate(8 67 50)" /><path d="M68 62c-14-9-8-20 0-13 8-7 14 4 0 13z" fill="#B8325A" /></> },
  { id: 'lanterns', title: 'Sky lanterns', line: 'Write it down, let it go', art: <><path d="M34 14h32q14 24 0 58H34Q20 38 34 14z" fill="#F2784B" /><path d="M42 14q-8 28 0 58M58 14q8 28 0 58" stroke="#FFD08A" strokeWidth="3" fill="none" /><path d="M36 72h28" stroke="#7A3014" strokeWidth="5" strokeLinecap="round" /><path d="M50 76q7 8 0 16-7-8 0-16z" fill="#FFE08A" /></> },
  { id: 'steam', title: 'The steamed-up window', line: 'Draw with a finger, watch it drip', art: <><path d="M14 92V46a36 36 0 0 1 72 0v46z" fill="#BFD3DC" stroke="#C8973A" strokeWidth="6" /><path d="M50 74c-24-15-14-36 0-23 14-13 24 8 0 23z" fill="none" stroke="#3E7FA0" strokeWidth="6" strokeLinejoin="round" /><path d="M50 76v10" stroke="#3E7FA0" strokeWidth="4" strokeLinecap="round" /></> },
  { id: 'wool', title: 'Untangle the wool', line: 'Drag until nothing crosses', art: <><circle cx="50" cy="50" r="37" fill="#B8325A" /><path d="M18 38q32-26 64 0M14 54q36-28 72 0M20 70q30-24 60 0M36 16q-24 34 0 68M52 13q-20 36 2 74" stroke="#F3A6BC" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M78 76q14 6 16 16" stroke="#B8325A" strokeWidth="5" fill="none" strokeLinecap="round" /></> },
  { id: 'blanket', title: 'Make a blanket', line: 'Design one your pet will use', art: <>{['#B8325A', '#E9B949', '#2F6F73', '#FBF1DA', '#7A2A6B', '#D9703A', '#6FA38A', '#B8325A', '#2E3A6B'].map((c, i) => <rect key={i} x={12 + (i % 3) * 26} y={12 + Math.floor(i / 3) * 26} width="25" height="25" rx="3" fill={c} />)}</> },
  { id: 'jigsaw', title: 'Jigsaws', line: 'The views from the window, in pieces', art: <><path d="M8 40h20q-8-20 8-20t8 20h16v18q20-8 20 8t-20 8v18H44q8-18-8-18t-8 18H8z" fill="#3F8FA8" /><path d="M8 40h20q-8-20 8-20t8 20h16v8H8z" fill="#8FD0DE" /><path d="M66 12h26v26q-14 6-14-6-12 6-12-8z" fill="#E9B949" /></> },
  { id: 'sand', title: 'The sand garden', line: 'Rake it, put a stone down, smooth it over', art: <><rect x="6" y="20" width="88" height="62" rx="8" fill="#5A3018" /><rect x="13" y="27" width="74" height="48" rx="3" fill="#EBD3A0" /><path d="M13 36q18-6 37 0t37 0M13 46q14-5 24-1M13 57q14-4 26 1M13 67q18-6 37 0t37 0M72 45q8-3 15 1M74 57q6-3 13 0" stroke="#B8925A" strokeWidth="3" fill="none" /><ellipse cx="55" cy="51" rx="15" ry="11" fill="#5E5A66" /><path d="M46 46q6-5 14-2" stroke="#B4B0BC" strokeWidth="3" strokeLinecap="round" fill="none" /></> },
  { id: 'music', title: 'The music box', line: 'Put the pins in, wind it up', art: <><path d="M18 46L12 12h76l-6 34z" fill="#7A2A6B" /><path d="M62 18v18a6 5 0 1 1-4-5V23l-16 4v13a6 5 0 1 1-4-5V22z" fill="#F6DC8C" /><path d="M10 46h80v40H10z" fill="#9A4A30" /><path d="M18 54h64v24H18z" fill="none" stroke="#F6DC8C" strokeWidth="3" /><circle cx="50" cy="66" r="6" fill="#F6DC8C" /></> },
  { id: 'stars', title: 'The telescope', line: 'The real night sky, to wander round and join up', art: <><circle cx="50" cy="50" r="42" fill="#1B2358" /><path d="M22 58l18-20 16 12 22-22M56 50l4 24" stroke="#FFE9B5" strokeWidth="3" fill="none" />{[[22, 58, 5], [40, 38, 6], [56, 50, 5], [78, 28, 7], [60, 74, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#FFF6DC" />)}</> },
  { id: 'rug', title: 'The big rug', line: 'Made by all of us, a square a day', art: <><ellipse cx="50" cy="52" rx="46" ry="32" fill="#E9B949" /><ellipse cx="50" cy="52" rx="39" ry="26" fill="#A31F4F" /><path d="M50 27v50M12 52h76M31 30v44M69 30v44" stroke="#FBF1DA" strokeWidth="3" strokeDasharray="5 4" /></> },
];

const localDay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const skyNow = (): Sky => { const h = new Date().getHours(); return h >= 7 && h < 16 ? 'day' : h >= 5 && h < 20 ? 'dusk' : 'night'; };

function Sheet({ title, onClose, wide, side, full, back = 'Back to the room', children }: { title: string; onClose: () => void; wide?: boolean; side?: boolean; full?: boolean; back?: string; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current; d?.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={box} className={`rm-sheet${wide ? ' is-wide' : ''}${side ? ' is-side' : ''}${full ? ' is-full' : ''}`} aria-labelledby="rm-title" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === box.current) onClose(); }}>
      <div className="rm-in">
        <div className="rm-top"><h2 id="rm-title" tabIndex={-1} autoFocus>{title}</h2><button type="button" className="rm-btn" onClick={onClose}>{back}</button></div>
        {children}
      </div>
    </dialog>
  );
}

/** The members-only room. `save` keeps it, and says whether that worked. */
export default function MembersRoom({ initial, save, files, rug: firstRug, addSquare, member = '', saveMember, start }: {
  initial: Room; save: (r: Room) => Promise<boolean>;
  /** The folder the recordings and the photographs are in. */
  files: string;
  /** What to call the member, and how to change it. */
  member?: string; saveMember?: (name: string) => Promise<boolean>;
  /** What to open first, for someone who came in by one of those links. */
  start?: Door;
  rug: Rug | null; addSquare: (cell: number, p: Patch) => Promise<{ ok: boolean; rug: Rug | null }>;
}) {
  const [room, setRoom] = useState(initial);
  const [me, setMe] = useState(member);
  const [you, setYou] = useState(member);
  const [rug, setRug] = useState(firstRug);
  const [panel, setPanel] = useState<Panel>(null);
  const [size, setSize] = useState<[number, number]>([1600, 900]);
  const [natural, setNatural] = useState<Sky | null>(null);
  const [chosen, setChosen] = useState<Sky | null>(null);
  const [lamp, setLamp] = useState(true);
  const [sound, setSound] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [happy, setHappy] = useState(false);
  const [find, setFind] = useState<Find | null>(null);
  const [looking, setLooking] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const [lost, setLost] = useState(false);
  const [today, setToday] = useState('');
  const [parcel, setParcel] = useState<ReturnType<typeof waiting>[number] | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const speakers = useRef<Speakers | null>(null);
  const now = useRef(initial);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);
  const doze = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fresh = useRef(!Object.keys(initial.names).length && !initial.found);
  const spoken = useRef<string[]>([]);
  const lines = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sky = chosen ?? natural, pet = petOf(room.pet), named = room.names[room.pet], who = named || 'The Chair';

  // Saved a moment after the last change, so dragging a slider is one save.
  const keep = useCallback(() => { clearTimeout(saving.current); saving.current = undefined; void save(now.current).then(ok => setLost(!ok)); }, [save]);
  const change = useCallback((part: Partial<Room>) => {
    now.current = { ...now.current, ...part };
    setRoom(now.current);
    clearTimeout(saving.current); saving.current = setTimeout(keep, 500);
  }, [keep]);
  const say = useCallback((text: string, ms = 7000) => { setSaid(text); clearTimeout(lines.current); lines.current = setTimeout(() => setSaid(''), ms); }, []);

  useEffect(() => {
    setNatural(skyNow());
    setFind(todaysFind(initial, localDay()));
    speakers.current = new Speakers(files);
    setToday(localDay());
    const [next] = waiting(initial.opened, localDay());
    if (start && (start !== 'parcel' || next)) { setParcel(next ?? null); setPanel(start); }
    else if (fresh.current) setPanel('pet');
    else if (member) lines.current = setTimeout(() => say(`${initial.names[initial.pet] || 'The Chair'} recognises ${member}.`), 1200);
    const fit = new ResizeObserver(([e]) => setSize([e.contentRect.width, e.contentRect.height - 74]));
    if (frame.current) fit.observe(frame.current);
    const clock = setInterval(() => { setNatural(skyNow()); setToday(localDay()); }, 60000);
    const leave = () => { if (saving.current) keep(); };
    window.addEventListener('pagehide', leave);
    return () => { leave(); window.removeEventListener('pagehide', leave); clearInterval(clock); fit.disconnect(); speakers.current?.hush(); [calm, doze, lines].forEach(t => clearTimeout(t.current)); };
    // Runs once: the room is set up from what was saved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wake = useCallback(() => { setAsleep(false); clearTimeout(doze.current); doze.current = setTimeout(() => setAsleep(true), 25000); }, []);
  useEffect(() => { wake(); }, [wake, panel]);
  useEffect(() => { speakers.current?.mix(sound ? room.mix : {}); }, [room.mix, sound]);
  useEffect(() => { speakers.current?.pet(room.pet, sound && happy); }, [room.pet, sound, happy]);

  const strokeEnd = () => { clearTimeout(calm.current); calm.current = setTimeout(() => setHappy(false), 1400); };
  const stroke = () => {
    if (!happy) { setHappy(true); wake(); navigator.vibrate?.([12, 60, 12, 60, 12]); }
    strokeEnd();
  };
  const minutes = () => {
    const all = [...MINUTES, ...PET_LINES[room.pet], ...(me ? NAME_LINES.map(l => l(me)) : [])], left = all.filter(l => !spoken.current.includes(l));
    const line = left[Math.floor(Math.random() * left.length)];
    spoken.current = [...spoken.current, line].slice(-20);
    say(line);
  };
  const openFind = () => {
    if (!find) return;
    change({ things: [find.id, ...room.things], found: localDay() });
    if (sound) { pluck(2); setTimeout(() => pluck(4), 130); setTimeout(() => pluck(6), 260); }
    setLooking(find.id); setFind(null); setPanel('shelf');
  };
  const name = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const typed = String(new FormData(e.currentTarget).get('pet') || '').trim().slice(0, 24), names = { ...room.names };
    if (typed) names[room.pet] = typed; else delete names[room.pet];
    change({ names }); setPanel(null);
    const mine = you.trim();
    if (saveMember && mine !== me) { setMe(mine); saveMember(mine).then(ok => { if (!ok) { setMe(me); say('Your name didn’t save. Please try again in a minute.'); } }); }
    say(`${typed || 'The Chair'} has accepted the position${mine && mine !== me ? `, and is pleased to meet ${mine}` : '. By sitting on it'}.`);
  };
  // Keep what's typed for this pet before showing the next one.
  const form = useRef<HTMLFormElement>(null);
  const swap = (id: Room['pet']) => {
    const typed = String(form.current ? new FormData(form.current).get('pet') || '' : '').trim().slice(0, 24), names = { ...room.names };
    if (typed) names[room.pet] = typed;
    setHappy(false); change({ pet: id, names });
  };
  const shift = (by: number) => {
    const from = room.things.indexOf(looking!), to = from + by;
    if (to < 0 || to >= room.things.length) return;
    const things = [...room.things]; things.splice(to, 0, ...things.splice(from, 1)); change({ things });
  };
  const stitch = async (cell: number, p: Patch) => {
    const r = await addSquare(cell, p);
    if (r.rug) setRug(r.rug);
    return r.ok;
  };
  const seen = looking ? findById(looking) : null;
  const shelf = () => { setLooking(null); setPanel('shelf'); };
  // Someone who came straight in by a link hasn't met their pet yet.
  const close = () => { const meet = fresh.current && panel !== 'pet' && !Object.keys(room.names).length; fresh.current = false; setPanel(meet ? 'pet' : null); setLooking(null); };
  const wrapped = today ? waiting(room.opened, today) : [];
  const openParcel = () => { setParcel(wrapped[0] ?? null); if (wrapped[0]) setPanel('parcel'); };
  const unwrap = () => {
    if (!parcel || room.opened.includes(parcel.id)) return;
    change({ opened: [...room.opened, parcel.id], ...(parcel.gives === 'north' ? { view: 'north' as const } : parcel.gives === 'record' ? { mix: { ...room.mix, record: 6 } } : { lights: 1 }) });
    if (parcel.gives === 'record') setSound(true);
  };
  const playing = sound && !!room.mix.record;
  const needle = () => { const mix = { ...room.mix }; if (playing) delete mix.record; else { mix.record ||= 6; setSound(true); } change({ mix }); };
  const games = GAMES.filter(g => g.id !== 'rug' || rug);
  const plan = useMemo(() => layout(...size), [size]), colours = styleOf(room.style), [hue, sat] = tint(colours.wall[2]), [w, h] = plan.box, [x0, y0, x1, y1] = plan.glass, fit = `min(100cqw / ${w}, 100cqh / ${h})`;
  const title = GAMES.find(g => g.id === panel)?.title;

  return (
    <div className="rm" ref={frame} style={{ '--wall': colours.wall[2], '--hue': hue, '--sat': sat, '--boards': colours.floor[3], '--fabric': colours.fabric[2] } as CSSProperties}>
      {sky && <div className="rm-back">
        <Glass files={files} view={room.view} sky={sky} mix={room.mix} lamp={lamp} still={!!panel} style={{ width: `calc(${x1 - x0} * ${fit})`, height: `calc(${y1 - y0} * ${fit})`, left: `calc(50cqw + ${x0 - w / 2} * ${fit})`, bottom: `calc(${h - y1} * ${fit})` }} />
        <Walls files={files} plan={plan} style={room.style} view={room.view} sky={sky} lamp={lamp} />
      </div>}
      {sky && <Scene at={plan} member={me} picture={photo(files, room.view, sky, true)} room={room} rug={rug} sky={sky} lamp={lamp} asleep={asleep} happy={happy} find={find} parcel={wrapped.length > 0} playing={playing} on={{
        parcel: openParcel, lights: () => change({ lights: (room.lights + 1) % LIGHTS.length }), record: needle,
        wool: () => setPanel('wool'), blanket: () => setPanel('blanket'), window: () => setPanel('steam'), lanterns: () => setPanel('lanterns'), rug: () => setPanel(rug ? 'rug' : 'games'),
        stars: () => setPanel('stars'), music: () => setPanel('music'), sand: () => setPanel('sand'), jigsaw: () => setPanel('jigsaw'),
        shelf, find: openFind, lamp: () => setLamp(l => !l), sign: minutes, stroke, strokeEnd }} />}

      <p className={`rm-minutes${said ? ' is-up' : ''}`} role="status">{said}</p>

      <div className="rm-bar">
        {find && <button type="button" className="rm-btn is-main" onClick={openFind}>{who} brought you something</button>}
        {wrapped.length > 0 && <button type="button" className="rm-btn is-main" onClick={openParcel}>There’s a parcel for you</button>}
        <button type="button" className="rm-btn" onClick={() => setPanel('games')}>Games</button>
        <button type="button" className="rm-btn" onClick={() => setPanel('with-me')}>Do it with me</button>
        <button type="button" className="rm-btn" onClick={() => setPanel('mixer')}>Weather and sounds</button>
        <button type="button" className="rm-btn" onClick={() => setPanel('decor')}>Make it yours</button>
        <button type="button" className="rm-btn" onClick={shelf}>My shelf</button>
        <button type="button" className="rm-btn" onClick={() => setPanel('pet')}>My pet</button>
        <button type="button" className="rm-btn" aria-pressed={sound} onClick={() => setSound(s => !s)}>Sound {sound ? 'on' : 'off'}</button>
      </div>
      {lost && <p className="rm-lost" role="alert">That didn’t save. Check your connection, then change anything to try again.</p>}

      {panel === 'games' && <Sheet wide title="What do you fancy?" onClose={close}>
        <div className="rm-games">{games.map(g => <button key={g.id} type="button" onClick={() => setPanel(g.id)}><svg viewBox="0 0 100 100" aria-hidden="true">{g.art}</svg><span><strong>{g.title}</strong>{g.line}</span></button>)}</div>
      </Sheet>}
      {title && <Sheet wide full={panel === 'stars'} title={panel === 'blanket' ? `A blanket for ${named || 'the Chair'}` : title} onClose={close}>
        {panel === 'links' && <Links day={localDay()} sound={sound} />}
        {panel === 'pairs' && <Pairs sound={sound} />}
        {panel === 'lanterns' && <Lanterns sound={sound} />}
        {panel === 'steam' && <Steam files={files} view={room.view} sky={sky ?? 'day'} mix={room.mix} sound={sound} />}
        {panel === 'wool' && <Wool sound={sound} />}
        {panel === 'jigsaw' && <Jigsaw files={files} view={room.view} sky={sky ?? 'day'} sound={sound} />}
        {panel === 'sand' && <Sand sound={sound} />}
        {panel === 'music' && <MusicBox sound={sound} onSound={setSound} />}
        {panel === 'stars' && <Telescope files={files} sound={sound} lit={room.lit} own={room.own} onLit={id => change({ lit: [...new Set([...room.lit, id])] })} onOwn={own => change({ own })} />}
        {panel === 'rug' && rug && <BigRug rug={rug} sound={sound} onAdd={stitch} />}
        {panel === 'blanket' && <Blanket quilt={room.quilt} who={named || 'the Chair'} sound={sound} onGive={q => { change({ quilt: q }); setPanel(null); say(!q ? `${who} has returned the blanket. Slightly warm.` : room.pet === 'pig' ? 'A pig in a blanket. The Chair has heard that one, and approves.' : `${who} approves. That is the highest honour available.`); }} />}
      </Sheet>}
      {panel === 'mixer' && sky && <Sheet wide title="Weather and sounds" onClose={close}><Mixer files={files} room={room} sky={sky} natural={!chosen} sound={sound} onSky={setChosen} onChange={change} onSound={setSound} /></Sheet>}
      {panel === 'decor' && <Sheet side back="Done" title="Make it yours" onClose={close}><Decor style={room.style} onChange={style => change({ style })} /><div className="rm-row"><button type="button" className="rm-btn is-main" onClick={() => setPanel('wallpaper')}>Save it as a wallpaper</button></div></Sheet>}
      {panel === 'parcel' && parcel && <Sheet title="A parcel for you" onClose={close}><Parcel key={parcel.id} parcel={parcel} more={wrapped.filter(p => p.id !== parcel.id).length} sound={sound} onOpen={unwrap} onNext={openParcel} onClose={close} /></Sheet>}
      {panel === 'with-me' && sky && <Sheet full title="Do it with me" onClose={close}><Together files={files} room={room} sky={sky} sound={sound} member={me} onMix={mix => change({ mix })} onSound={setSound} onClose={close} /></Sheet>}
      {panel === 'wallpaper' && sky && <Sheet wide title="Take your room with you" onClose={close}><Wallpaper files={files} room={room} rug={rug} sky={sky} member={me} /></Sheet>}
      {panel === 'shelf' && <Sheet wide title="Your shelf" onClose={close}>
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
      {panel === 'pet' && <Sheet wide title={named ? 'Who’s in the chair?' : 'Every CommitTee needs a Chair'} onClose={close}>
        <p className="rm-how">{Object.keys(room.names).length ? 'Swap whenever you like. Everyone keeps their name and their spot.' : 'Pick whoever you’d like to come and see. You can swap any time.'}</p>
        <div className="rm-pets" role="group" aria-label="Pet">
          {PETS.map(p => <button key={p.id} type="button" aria-pressed={room.pet === p.id} onClick={() => swap(p.id)}><svg viewBox="-190 -372 380 392" aria-hidden="true"><g transform={PORTRAIT[p.id]}>{PET_ART[p.id]({ coat: room.coats[p.id] ?? p.coats[0][0], asleep: false, happy: false, quilt: null })}</g></svg><span>{room.names[p.id] || p.label}</span></button>)}
        </div>
        <form ref={form} onSubmit={name} className="rm-form" key={room.pet}>
          <h3>{pet.label}<small>{pet.home}</small></h3>
          <div className="rm-coats" role="group" aria-label="Colour">{pet.coats.map(([id, label, a, b]) => <button key={id} type="button" className="rm-btn" aria-pressed={(room.coats[room.pet] ?? pet.coats[0][0]) === id} onClick={() => change({ coats: { ...room.coats, [room.pet]: id } })}><i style={{ background: `linear-gradient(120deg, ${a} 55%, ${b} 0)` }} />{label}</button>)}</div>
          <div className="rm-send"><label>{saveMember ? `The ${pet.label.toLowerCase()}’s name` : 'Name'}<input name="pet" maxLength={24} defaultValue={named} autoComplete="off" placeholder="You can leave this empty" /></label>{saveMember && <label>And what should we call you?<input name="me" maxLength={30} value={you} onChange={e => setYou(e.target.value)} autoComplete="nickname" /></label>}<button type="submit" className="rm-btn is-main">{named ? 'Save' : 'Take a seat'}</button></div>
        </form>
      </Sheet>}
    </div>
  );
}
