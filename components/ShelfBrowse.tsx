'use client';
import { useEffect, useState } from 'react';
import type { Pick } from '@/lib/shelf';
import ShelfThing, { COLOURS, type OnShelf } from './ShelfArt';

export type ShelfRow = { id: string; name: string; line: string; items: OnShelf[]; picks: Pick[]; official?: { place: string; name: string; url: string }[] };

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
              {r.items.map((i, n) => (
                <ShelfThing key={i.id} item={i} n={n}>
                  <button type="button" className="sh-save" aria-pressed={saved.includes(i.id)} aria-label={`${saved.includes(i.id) ? 'Saved' : 'Save'}: ${i.name}`} onClick={() => toggle(i.id)}>{saved.includes(i.id) ? 'Saved' : 'Save'}</button>
                </ShelfThing>
              ))}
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
