'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { COMMITTEE } from '@/lib/committee';
import type { Room } from '@/lib/room';
import BookShelf from './BookShelf';
import type { OnShelf } from './ShelfArt';
import { keep, unkeep } from './keep';

export type ShelfRow = { id: string; name: string; line: string; items: OnShelf[]; /** Their own page, on a shelf put together for one kind of person. */ page?: string; official?: { place: string; name: string; url: string }[] };

const Bookend = dynamic(() => import('./room/Bookend'), { ssr: false });
const KEY = 'kt-shelf';
const onDevice = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } };
const saveOnDevice = (ids: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* private mode */ } };

// The bookcase. Everything is in the page from the start (search engines and
// people without JavaScript see it all); the filters, opening a book and keeping
// one are extras on top. What a member keeps goes in their drawer; anybody
// else's stays on this device, and moves into the drawer once they join.
// Animals are for members only: to a visitor, a pet here has no context. A member
// sees their own, once, at the end of the top shelf.
export default function ShelfBrowse({ rows, people }: { rows: ShelfRow[]; people: ShelfRow[] }) {
  const [show, setShow] = useState('all');
  const [saved, setSaved] = useState<string[]>([]);
  const [member, setMember] = useState(false);
  const [pet, setPet] = useState<Pick<Room, 'pet' | 'coats' | 'quilt'>>();
  const [msg, setMsg] = useState('');
  const end = useMemo(() => pet && <Bookend {...pet} />, [pet]);
  useEffect(() => {
    const here = onDevice(); setSaved(here);
    fetch('/api/shelf/me?kept=1').then(r => r.json()).then(async (r: { subscriber: boolean; kept?: string[]; pet?: Pick<Room, 'pet' | 'coats' | 'quilt'> }) => {
      if (r.subscriber) setPet(r.pet);
      if (!r.subscriber || !r.kept) return;
      setMember(true); setSaved([...new Set([...here, ...r.kept])]);
      if (here.length && (await keep(here))) saveOnDevice([]);
    }).catch(() => {});
  }, []);
  const toggle = async (id: string) => {
    const on = !saved.includes(id), was = saved, next = on ? [id, ...saved] : saved.filter(x => x !== id);
    setSaved(next); setMsg('');
    if (!member) saveOnDevice(next);
    else if (!(await (on ? keep([id]) : unkeep(id)))) { setSaved(was); setMsg('That didn’t save. Please try again in a minute.'); }
  };
  const visible = show === 'saved'
    ? rows.map(r => ({ ...r, items: r.items.filter(i => saved.includes(i.id)), official: undefined })).filter(r => r.items.length)
    : show === 'all' ? rows : [...rows, ...people].filter(r => r.id === show);
  const filters = [{ id: 'all', name: 'Everything' }, ...rows, { id: 'saved', name: member ? 'In my drawer' : 'Saved' }];
  const button = (i: OnShelf) => {
    const on = saved.includes(i.id), words = member ? (on ? 'In my drawer' : 'Keep it') : on ? 'Saved' : 'Save';
    return <button type="button" className="sh-save" aria-pressed={on} aria-label={`${words}: ${i.name}`} onClick={() => toggle(i.id)}>{on ? '✓ ' : ''}{words}</button>;
  };

  return (
    <>
      <div className="container sh-pick">
        <div className="sh-pills" role="group" aria-label="Choose a shelf">
          {filters.map(f => <button key={f.id} type="button" aria-pressed={show === f.id} onClick={() => setShow(f.id)}>{f.name}</button>)}
          {member && <Link href="/shelf/drawer" className="sh-todrawer">Go to my drawer</Link>}
        </div>
        <div className="sh-who-row" role="group" aria-labelledby="sh-who">
          <span id="sh-who">Or a shelf for you:</span>
          <div>{people.map(f => <button key={f.id} type="button" aria-pressed={show === f.id} onClick={() => setShow(show === f.id ? 'all' : f.id)}>{f.name}</button>)}</div>
        </div>
      </div>
      <div className="sh-case"><div className="container">
        <p className="sh-small" role="status">{msg}</p>
        {show === 'saved' && !visible.length && <p className="sh-empty">{member ? 'Nothing picked yet. Take a book out, tap Keep it, and it goes in your drawer.' : 'Nothing saved yet. Take a book out and tap Save, and you’ll find it here.'}</p>}
        {show === 'saved' && !member && <p className="sh-small sh-saved">Saved on this device only. <a href="#join">Join the {COMMITTEE}</a> and they move into your own drawer, on every device.</p>}
        {visible.map((r, n) => (
          <section key={r.id} className="sh-shelf" id={r.id}>
            <h2>{r.name}</h2>
            <p>{r.page ? <>“{r.line}” Everything free that fits. <Link href={r.page}>There’s a whole page for you, too</Link>.</> : r.line}</p>
            <BookShelf name={r.name} items={r.items} action={button} end={n ? undefined : end} />
            {r.official && (
              <>
                <h3 className="sh-h3">Official start-up pages</h3>
                <p className="sh-small">Where to register a business, straight from each government.</p>
                <div className="sh-links">
                  {r.official.map(o => <a key={o.url} href={o.url} target="_blank" rel="noopener noreferrer"><b>{o.place}</b>{o.name} ↗</a>)}
                </div>
              </>
            )}
          </section>
        ))}
      </div></div>
    </>
  );
}
