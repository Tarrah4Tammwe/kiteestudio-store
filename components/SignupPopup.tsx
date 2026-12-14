'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import SignupForm from './SignupForm';

// The gentle sign-up pop-up: 10% off the first order (freebie sign-ups get
// 15%, on their own pages). It waits until someone has had a proper look
// (20 seconds, or scrolled about halfway), shows once, and stays away for
// 30 days after it is closed. Never on checkout, Admin or sign-up pages.
const KEY = 'kt-signup-popup';
const QUIET_DAYS = 30;
const SKIP = /^\/(admin|cart|success|subscribe|unsubscribe|free|custom\/project)/;

export default function SignupPopup() {
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const shown = useRef(false);

  useEffect(() => {
    if (SKIP.test(path) || shown.current) return;
    try {
      const last = Number(localStorage.getItem(KEY) || 0);
      if (last && Date.now() - last < QUIET_DAYS * 86400_000) return;
    } catch { return; }
    const show = () => {
      // Low Spoon Mode: never interrupt with a pop-up.
      if (shown.current || document.documentElement.dataset.calm === 'on') return;
      shown.current = true; setOpen(true);
      try { localStorage.setItem(KEY, String(Date.now())); } catch { /* private mode */ }
    };
    const t = window.setTimeout(show, 20_000);
    const onScroll = () => {
      const h = document.documentElement;
      if (window.scrollY / Math.max(1, h.scrollHeight - window.innerHeight) > 0.5) show();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.clearTimeout(t); window.removeEventListener('scroll', onScroll); };
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;
  return (
    <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(10,4,14,0.6)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 16 }}>
      <div role="dialog" aria-modal="true" aria-labelledby="kt-pop-title" onClick={e => e.stopPropagation()}
        style={{ position: 'relative', width: '100%', maxWidth: 440, marginBottom: '6vh', background: 'var(--black-3, #160A1E)', border: '1px solid var(--gold)', padding: '34px 30px 28px', boxShadow: '0 20px 60px rgba(0,0,0,0.45)' }}>
        <button onClick={() => setOpen(false)} aria-label="Close" autoFocus
          style={{ position: 'absolute', top: 10, right: 12, background: 'none', border: 'none', color: 'var(--cream-dim)', fontSize: 24, cursor: 'pointer', lineHeight: 1 }}>×</button>
        <div className="eyebrow">A little welcome ✦</div>
        <h2 id="kt-pop-title" style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 36, color: 'var(--cream)', lineHeight: 1.1, margin: '10px 0 10px' }}>10% off your first order</h2>
        <p style={{ color: 'var(--cream-dim)', fontSize: 15, lineHeight: 1.65, marginBottom: 8 }}>Plus a few things only subscribers get:</p>
        <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', display: 'grid', gap: 6, color: 'var(--cream)', fontSize: 15 }}>
          {['A subscriber-only code every month', 'A free guide every month, picked for you', 'First look at new tools'].map(p =>
            <li key={p} style={{ display: 'flex', gap: 10 }}><span style={{ color: 'var(--gold)' }}>✦</span>{p}</li>)}
        </ul>
        <SignupForm source="popup" button="Send me my 10% code" compact ask />
      </div>
    </div>
  );
}
