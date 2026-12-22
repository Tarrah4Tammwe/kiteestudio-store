'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// The "smart store" memory. When someone picks how much energy they have, we
// remember it on this device for the rest of the day (energy changes daily,
// so it asks fresh tomorrow). On any other shop page we then offer one tap to
// see only what fits. We never filter silently: the shopper stays in charge.
const KEY = 'kt-spoons-today';
const today = () => new Date().toISOString().slice(0, 10);

export function rememberSpoons(v: number) {
  try {
    if (v) localStorage.setItem(KEY, JSON.stringify({ v, d: today() }));
    else localStorage.removeItem(KEY);
  } catch { /* private mode: nothing to remember */ }
}

export function recallSpoons(): number {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    return raw && raw.d === today() && (raw.v === 1 || raw.v === 2) ? raw.v : 0;
  } catch { return 0; }
}

export default function EnergyMemory({ current, basePath, query, sort }: { current: number; basePath: string; query?: string; sort?: string }) {
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    // Whatever this page shows is now today's choice.
    if (current) rememberSpoons(current);
    setSaved(current ? 0 : recallSpoons());
    // Clicking the energy buttons (including "Any") updates the memory.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('[data-spoons]') as HTMLElement | null;
      if (a) rememberSpoons(Number(a.dataset.spoons) || 0);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [current]);

  if (!saved) return null;
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (sort && sort !== 'featured') params.set('sort', sort);
  params.set('spoons', String(saved));
  return (
    <div className="energy-memory" role="status">
      <span>Earlier today you said you had {saved === 1 ? '1 spoon' : 'up to 2 spoons'}.</span>
      <Link href={`${basePath}?${params}`} scroll={false} className="energy-memory-go" data-spoons={saved}>
        Show only what fits →
      </Link>
      <button type="button" className="energy-memory-x" onClick={() => { rememberSpoons(0); setSaved(0); }}>Not today</button>
    </div>
  );
}
