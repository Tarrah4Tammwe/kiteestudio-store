'use client';
import type { CSSProperties } from 'react';
import { FROM_PARCEL, MOODS, SOUNDS, VIEWS, type Mix, type Room, type Sky } from '@/lib/room';
import { photo } from './gl';

/** What's outside the window, and what you can hear. */
export default function Mixer({ files, room, sky, natural, sound, onSky, onChange, onSound }: { files: string; room: Room; sky: Sky; natural: boolean; sound: boolean; onSky: (s: Sky | null) => void; onChange: (part: Partial<Room>) => void; onSound: (on: boolean) => void }) {
  const mine = (id: string) => !FROM_PARCEL[id] || room.opened.includes(FROM_PARCEL[id]);
  const same = (m: Mix) => SOUNDS.every(([id]) => (m[id] ?? 0) === (room.mix[id] ?? 0));
  const set = (id: keyof Mix, v: number) => { const mix = { ...room.mix }; if (v) mix[id] = v; else delete mix[id]; onChange({ mix }); if (v) onSound(true); };
  return (
    <div>
      <p className="rm-lab">All in one</p>
      <div className="rm-group">
        {MOODS.map(m => <button key={m.label} type="button" className="rm-btn" aria-pressed={sound && room.view === m.view && same(m.mix)} onClick={() => { onChange({ view: m.view, mix: m.mix }); onSound(true); }}>{m.label}</button>)}
        <button type="button" className="rm-btn" onClick={() => onChange({ mix: {} })}>Silence</button>
      </div>
      <p className="rm-lab">Outside</p>
      <div className="rm-views" role="group" aria-label="Outside">
        {VIEWS.filter(([id]) => mine(id)).map(([id, label]) => <button key={id} type="button" aria-pressed={room.view === id} onClick={() => onChange({ view: id })}>{/* eslint-disable-next-line @next/next/no-img-element -- already small */}<img src={photo(files, id, sky, true)} alt="" /><span>{label}</span></button>)}
      </div>
      <div className="rm-row" role="group" aria-label="Time of day">
        <button type="button" className="rm-btn" aria-pressed={natural} onClick={() => onSky(null)}>Same as outside</button>
        {(['day', 'dusk', 'night'] as const).map(s => <button key={s} type="button" className="rm-btn" aria-pressed={!natural && sky === s} onClick={() => onSky(s)}>{{ day: 'Daytime', dusk: 'Dusk', night: 'Night' }[s]}</button>)}
      </div>
      <p className="rm-lab">Mix your own</p>
      <div className="rm-mix">
        {SOUNDS.filter(([id]) => mine(id)).map(([id, label]) => <label key={id}><span>{label}</span><input type="range" min={0} max={10} value={room.mix[id] ?? 0} style={{ '--v': `${(room.mix[id] ?? 0) * 10}%` } as CSSProperties} onChange={e => set(id, Number(e.target.value))} /></label>)}
      </div>
    </div>
  );
}
