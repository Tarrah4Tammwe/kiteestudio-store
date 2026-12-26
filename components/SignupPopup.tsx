'use client';
import { COMMITTEE_NAME, PERKS } from '@/lib/committee';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import SignupForm from './SignupForm';
import { WELCOME_PERCENT } from '@/lib/offers';

// The gentle sign-up pop-up: 10% off the first order (freebie sign-ups get
// 15%, on their own pages). It waits until someone has had a proper look
// (20 seconds, or scrolled about halfway), shows once, and stays away for
// 30 days after it is closed. Never on checkout, Admin or sign-up pages.
const KEY = 'kt-signup-popup';
const QUIET_DAYS = 30;
const SKIP = /^\/(admin|cart|success|subscribe|unsubscribe|free|shelf|custom|services|help-me-choose)/; // custom work clients aren't shopping for a product discount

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
    // Stop the page behind from scrolling while the pop-up is open.
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;
  return (
    <div className="kt-pop-backdrop" onClick={() => setOpen(false)}>
      <div className="kt-pop" role="dialog" aria-modal="true" aria-labelledby="kt-pop-title" onClick={e => e.stopPropagation()}>
        {/* The close button sits outside the scrolling area, so it never scrolls away. */}
        <button className="kt-pop-close" onClick={() => setOpen(false)} aria-label="Close" autoFocus>×</button>
        <div className="kt-pop-body">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="kt-pop-pic" src="/room/join/cat-wide.webp" width={880} height={330} alt="" />
          <h2 id="kt-pop-title" className="kt-pop-title">{WELCOME_PERCENT}% off, and a room of your own</h2>
          <p className="kt-pop-lead">Join the {COMMITTEE_NAME}, free. You get:</p>
          <ul className="kt-pop-perks">
            {['Your own room, with a pet and soothing games', 'Free tools and guides that fit you', PERKS.early].map(p =>
              <li key={p}><span aria-hidden="true">✦</span>{p}</li>)}
          </ul>
          <SignupForm source="popup" button={`Send me my ${WELCOME_PERCENT}% code`} compact ask wide />
        </div>
      </div>
      <style>{`
        .kt-pop-backdrop {
          position: fixed; inset: 0; z-index: 300; background: rgba(10,4,14,0.6);
          display: flex; align-items: center; justify-content: center;
          padding: max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom));
        }
        .kt-pop {
          position: relative; width: 100%; max-width: 440px;
          max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px);
          display: flex; flex-direction: column;
          background: var(--black-3, #160A1E); border: 1px solid var(--gold); border-radius: 22px; overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.45);
        }
        .kt-pop-body { overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding: 34px 30px 28px; }
        .kt-pop-close {
          position: absolute; top: 6px; right: 6px; z-index: 1; width: 44px; height: 44px;
          display: grid; place-items: center; border-radius: 50%;
          background: var(--black-3, #160A1E); border: none; color: var(--cream-dim);
          font-size: 26px; line-height: 1; cursor: pointer;
        }
        .kt-pop-close:hover { color: var(--cream); }
        .kt-pop-title { font-family: var(--font-display); font-weight: 600; font-size: 36px; color: var(--cream); line-height: 1.1; margin: 0 0 10px; }
        .kt-pop-pic { display: block; width: calc(100% + 60px); max-width: none; height: auto; margin: -34px -30px 20px; }
        .kt-pop-lead { color: var(--cream-dim); font-size: 15px; line-height: 1.6; margin: 0 0 8px; }
        .kt-pop-perks { list-style: none; padding: 0; margin: 0 0 16px; display: grid; gap: 6px; color: var(--cream); font-size: 15px; }
        .kt-pop-perks li { display: flex; gap: 10px; }
        .kt-pop-perks span { color: var(--gold); }
        @media (max-width: 560px) {
          .kt-pop-body { padding: 26px 20px 20px; }
          .kt-pop-pic { width: calc(100% + 40px); height: 104px; object-fit: cover; margin: -26px -20px 12px; }
          .kt-pop-title { font-size: 28px; margin: 0 0 6px; }
          .kt-pop-lead, .kt-pop-perks { font-size: 14px; }
          .kt-pop-perks { gap: 4px; margin-bottom: 14px; }
          .kt-pop .interest-chips { display: grid !important; grid-template-columns: 1fr 1fr; gap: 6px !important; }
          .kt-pop .interest-chip { padding: 7px 8px !important; font-size: 12.5px !important; line-height: 1.25; }
        }
      `}</style>
    </div>
  );
}
