'use client';
import { useEffect, useState } from 'react';

type Theme = 'dark' | 'light';

// The theme is set on <html data-theme> by a tiny script in the layout before
// the page paints (so there is no flash), and remembered in localStorage.
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('kt-theme', next); } catch {}
    setTheme(next);
  };

  const toLight = theme !== 'light';
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={toLight ? 'Switch to light mode' : 'Switch to dark mode'}>
      {toLight ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
      )}
      <span>{toLight ? 'Light' : 'Dark'}</span>
    </button>
  );
}
