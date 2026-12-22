'use client';
import { useEffect } from 'react';

// Counts one visit per browser session for Admin's "Organic growth" panel:
// the landing page and where the visitor came from. No cookies, no IDs.
export default function VisitBeacon() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem('kt-visit')) return;
      sessionStorage.setItem('kt-visit', '1');
      const q = new URLSearchParams(location.search);
      const body = JSON.stringify({ path: location.pathname, ref: document.referrer, utm: q.get('utm_source') || '' });
      if (!navigator.sendBeacon?.('/api/hit', new Blob([body], { type: 'application/json' }))) {
        fetch('/api/hit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      }
    } catch { /* private mode: skip */ }
  }, []);
  return null;
}
