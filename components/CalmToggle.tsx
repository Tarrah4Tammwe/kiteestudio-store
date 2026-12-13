'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

// Low Spoon Mode: a store-wide calm setting. It's set on <html data-calm="on">
// by a tiny script in the layout before the page paints (no flash), and
// remembered in localStorage. The CSS in globals.css does the calming.
const KEY = 'kt-calm';
const EVENT = 'kt-calm-change';

export function setCalm(on: boolean) {
  if (on) document.documentElement.dataset.calm = 'on';
  else delete document.documentElement.dataset.calm;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
  // Stop any demo video that's already playing.
  if (on) document.querySelectorAll('video').forEach(v => { try { v.pause(); } catch {} });
  window.dispatchEvent(new Event(EVENT));
}

function useCalm() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(document.documentElement.dataset.calm === 'on');
    read();
    window.addEventListener(EVENT, read);
    return () => window.removeEventListener(EVENT, read);
  }, []);
  return on;
}

function SpoonIcon() {
  return (
    <svg width="9" height="16" viewBox="0 0 10 22" fill="currentColor" aria-hidden="true">
      <ellipse cx="5" cy="5" rx="4" ry="4.6" /><rect x="4" y="9" width="2" height="12" rx="1" />
    </svg>
  );
}

export default function CalmToggle({ compact = false, iconOnly = false }: { compact?: boolean; iconOnly?: boolean }) {
  const on = useCalm();
  return (
    <button
      type="button"
      className="theme-toggle calm-toggle"
      aria-pressed={on}
      onClick={() => setCalm(!on)}
      title={on ? 'Low Spoon Mode is on: turn it off' : 'Low Spoon Mode: a calmer, simpler store'}
    >
      <SpoonIcon />
      {iconOnly
        ? <span className="sr-only">Low Spoon Mode {on ? '(on)' : '(off)'}</span>
        : <><span>{compact ? 'Low spoon' : 'Low Spoon Mode'}</span><span className="sr-only">{on ? '(on)' : '(off)'}</span></>}
    </button>
  );
}

export function CalmBanner() {
  return (
    <div className="calm-banner" role="status">
      <span><strong>Low Spoon Mode is on.</strong> <Link href="/spoons" className="calm-more" style={{ textDecoration: 'underline' }}>What changes?</Link></span>
      <button type="button" onClick={() => setCalm(false)}>Turn it off</button>
    </div>
  );
}
