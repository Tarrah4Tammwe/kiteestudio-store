'use client';
import { useEffect, useState } from 'react';

// Partner links (kiteestudio.com/r/CODE -> /custom?ref=CODE). The code is
// checked, then remembered on this device for 60 days so the enquiry form
// and cost estimator can pass it on. The server checks it again.
export type StoredRef = { code: string; name: string; pct: number; at: number };
const KEY = 'kt-ref';
const DAYS = 60;
const listeners = new Set<(r: StoredRef | null) => void>();

export function readReferral(): StoredRef | null {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || 'null') as StoredRef | null;
    if (!r?.code || Date.now() - r.at > DAYS * 864e5) return null;
    return r;
  } catch { return null; }
}

export function useReferral() {
  const [r, setR] = useState<StoredRef | null>(null);
  useEffect(() => {
    setR(readReferral());
    listeners.add(setR);
    return () => { listeners.delete(setR); };
  }, []);
  return r;
}

export default function ReferralBanner() {
  const r = useReferral();
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('ref');
    if (!code) return;
    fetch(`/api/referral?code=${encodeURIComponent(code)}`).then(x => x.json()).then(d => {
      if (!d?.ok) return;
      const prev = readReferral();
      // Keep the first partner's date if the same link is opened again.
      const next: StoredRef = { code: d.code, name: d.name, pct: d.pct, at: prev && prev.code === d.code ? prev.at : Date.now() };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
      listeners.forEach(fn => fn(next));
    }).catch(() => {});
  }, []);
  if (!r) return null;
  return (
    <div className="ref-banner" role="status">
      <span aria-hidden="true">✦</span>
      <span><strong>{r.name} sent you, so you get {r.pct}% off</strong> your first project. It’s taken off your quote automatically.</span>
      <style>{`
        .ref-banner { display: flex; gap: 10px; align-items: flex-start; background: rgba(226,184,103,.14); border: 1px solid var(--gold, #B8893B); color: var(--cream); border-radius: 12px; padding: 12px 16px; font-size: 15px; line-height: 1.5; margin: 18px 0 0; max-width: 640px; }
        .ref-banner > span:first-child { color: var(--gold, #B8893B); }
      `}</style>
    </div>
  );
}
