'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Pick } from '@/lib/shelf';

export type ShelfItem = { id: string; name: string; type: string; line: string; href?: string; cover?: string; face?: [string, string, string]; by?: string; external?: boolean };
export type ShelfRow = { id: string; name: string; line: string; items: ShelfItem[]; picks: Pick[]; official?: { place: string; name: string; url: string }[] };

const COLOURS = ['#6B1A4A', '#1E3A6E', '#8A4B12', '#2F5D50', '#A3472F', '#4D1035'];
const KEY = 'kt-shelf';

// The bookcase. Everything is in the page from the start (search engines and
// people without JavaScript see it all); the filters, "Save" and tapping a
// book spine are extras on top. Saved things stay on this device.
export default function ShelfBrowse({ rows }: { rows: ShelfRow[] }) {
  const [show, setShow] = useState('all');
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) setSaved(v); } catch { /* private mode */ } }, []);
  const toggle = (id: string) => {
    const next = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  };
  const known = saved.filter(id => rows.some(r => r.items.some(i => i.id === id)));
  const visible = show === 'saved'
    ? rows.map(r => ({ ...r, items: r.items.filter(i => saved.includes(i.id)), picks: [], official: undefined })).filter(r => r.items.length)
    : rows.filter(r => show === 'all' || r.id === show);
  const filters = [{ id: 'all', name: 'Everything' }, ...rows, { id: 'saved', name: `Saved (${known.length})` }];

  return (
    <>
      <div className="container sh-pills" role="group" aria-label="Choose a shelf">
        {filters.map(f => <button key={f.id} type="button" aria-pressed={show === f.id} onClick={() => setShow(f.id)}>{f.name}</button>)}
      </div>
      <div className="sh-case"><div className="container">
        {show === 'saved' && !visible.length && <p className="sh-empty">Nothing saved yet. Tap Save under anything you want to find again. It stays on this device.</p>}
        {visible.map(r => (
          <section key={r.id} className="sh-shelf" id={r.id}>
            <h2>{r.name}</h2>
            <p>{r.line}</p>
            <div className="sh-row" tabIndex={0} role="group" aria-label={r.name}>
              {r.items.map((i, n) => {
                const art = i.cover
                  ? <Image className="sh-cover" src={i.cover} alt="" width={162} height={216} />
                  : i.face
                    ? <span className="sh-tab"><span><strong>{i.name}</strong><em>{i.face[0]}</em><em>{i.face[1]}</em><u>{i.face[2]}</u></span></span>
                    : <span className="sh-book" style={{ background: `linear-gradient(90deg,rgba(0,0,0,.35) 0 5px,rgba(255,255,255,.14) 7px 11px,transparent 14px),${COLOURS[n % COLOURS.length]}`, height: 196 + (n % 3) * 10 }}>{i.name}<i>{i.by || 'KiTee Studio'}</i></span>;
                const stage = { className: 'sh-stage', 'aria-hidden': true, tabIndex: -1 } as const;
                return (
                  <div key={i.id} className="sh-item">
                    {!i.href ? <span {...stage}>{art}</span> : i.external ? <a {...stage} href={i.href} target="_blank" rel="noopener noreferrer">{art}</a> : <Link {...stage} href={i.href}>{art}</Link>}
                    <div className="sh-ledge" />
                    <div className="sh-cap">
                      <span className="sh-type">{i.type}</span>
                      <h3>{!i.href ? i.name : i.external ? <a href={i.href} target="_blank" rel="noopener noreferrer">{i.name}</a> : <Link href={i.href}>{i.name}</Link>}</h3>
                      <p>{i.line}</p>
                      <button type="button" className="sh-save" aria-pressed={saved.includes(i.id)} aria-label={`${saved.includes(i.id) ? 'Saved' : 'Save'}: ${i.name}`} onClick={() => toggle(i.id)}>{saved.includes(i.id) ? 'Saved' : 'Save'}</button>
                    </div>
                  </div>
                );
              })}
            </div>
            {r.picks.length > 0 && <Picks picks={r.picks} shelf={r.id} />}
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

// Book spines and link cards. Tap one to read why it's there.
function Picks({ picks, shelf }: { picks: Pick[]; shelf: string }) {
  const [open, setOpen] = useState(picks[0].id);
  return (
    <>
      <h3 className="sh-h3">Tarrah’s books and links</h3>
      <div className="sh-row sh-spines" role="group" aria-label="Books and links">
        {picks.map((p, n) => (
          <button key={p.id} type="button" className={p.kind === 'book' ? 'sh-spine' : 'sh-card'} aria-expanded={open === p.id} aria-controls={`${shelf}-${p.id}`} onClick={() => setOpen(p.id)}
            style={p.kind === 'book' ? { backgroundColor: COLOURS[(n + 2) % COLOURS.length], height: 196 + (n * 17) % 46 } : undefined}>
            {p.kind === 'book' ? p.title : <><b>{p.title}</b>{p.by}</>}
          </button>
        ))}
      </div>
      <div className="sh-ledge" />
      {picks.map(p => (
        <div key={p.id} id={`${shelf}-${p.id}`} className="sh-why" hidden={open !== p.id}>
          <h4>{p.title}</h4><p className="sh-small">{p.by}</p><p>{p.note}</p>
          {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer">{p.kind === 'book' ? 'See the book' : 'Open it'} ↗</a>}
        </div>
      ))}
    </>
  );
}
