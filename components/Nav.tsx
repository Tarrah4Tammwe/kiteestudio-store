'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cartContext';
import { useState, useEffect } from 'react';
import ThemeToggle from './ThemeToggle';
import CalmToggle from './CalmToggle';
import SearchBox from './SearchBox';

export default function Nav() {
  const { count } = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => { setOpen(false); setSearching(false); }, [pathname]);

  const navLinks = [
    { href: '/shop', label: 'Shop' },
    { href: '/shop/apps', label: 'Apps' },
    { href: '/shop/planners', label: 'Planners' },
    { href: '/shop/templates', label: 'Website Templates' },
    { href: '/shop/press-kits', label: 'Press Kits' },
    { href: '/custom', label: '✦ Custom work' },
    { href: '/guides', label: 'Guides' },
    { href: '/shelf', label: 'The Shelf' },
    { href: '/about', label: 'About' },
  ];
  const isActive = (href: string) =>
    href === '/shop' ? pathname === '/shop' : !href.includes('#') && pathname.startsWith(href);

  return (
    <>
      <nav className="site-nav" style={{
        position: 'fixed', top: 'var(--sale-h, 0px)', left: 0, right: 0,
        height: 'calc(var(--nav-h) - var(--sale-h, 0px))', zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 28px',
        background: scrolled ? 'var(--nav-bg-solid)' : 'var(--nav-bg)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-mid)',
        transition: 'background 0.3s',
      }}>
        {/* Logo */}
        <Link href="/" aria-label="KiTee Studio home" style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/kitee-header-gold.png" alt="KiTee Studio" width={82} height={48} className="logo-on-dark" style={{ height: '50px', width: 'auto' }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/kitee-header-plum.png" alt="" aria-hidden="true" width={82} height={48} className="logo-on-light" style={{ height: '50px', width: 'auto' }} />
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap' }} className="nav-desktop">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} style={{
              fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '14px', letterSpacing: '0.07em',
              textTransform: 'uppercase',
              color: isActive(l.href) ? 'var(--gold)' : 'var(--cream-dim)',
              transition: 'color 0.2s',
            }}>
              {l.label}
            </Link>
          ))}

          <Link href="/cart" style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '14px', letterSpacing: '0.07em',
            textTransform: 'uppercase', color: pathname === '/cart' ? 'var(--gold)' : 'var(--cream-dim)',
            transition: 'color 0.2s',
          }}>
            Cart
            {count > 0 && (
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '17px', height: '17px', borderRadius: '50%', background: 'var(--gold)', color: 'var(--on-gold)', fontSize: '9px', fontWeight: 700 }}>{count}</span>
            )}
          </Link>

          <button type="button" className="nav-search-btn" onClick={() => { setOpen(false); setSearching(s => !s); }} aria-label={searching ? 'Close search' : 'Search the shop'} aria-expanded={searching}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">{searching ? <path d="M5 5l14 14M19 5L5 19" /> : <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>}</svg>
          </button>
          <CalmToggle compact />
          <ThemeToggle />
        </div>

        {/* Mobile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className="nav-mobile">
          <button type="button" className="nav-search-btn" onClick={() => { setOpen(false); setSearching(s => !s); }} aria-label={searching ? 'Close search' : 'Search the shop'} aria-expanded={searching}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">{searching ? <path d="M5 5l14 14M19 5L5 19" /> : <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>}</svg>
          </button>
          <CalmToggle iconOnly />
          <ThemeToggle />
          <Link href="/cart" style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--cream-dim)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            Cart {count > 0 && <span style={{ background: 'var(--gold)', color: 'var(--black)', width: '15px', height: '15px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', fontWeight: 700 }}>{count}</span>}
          </Link>
          <button onClick={() => { setSearching(false); setOpen(o => !o); }} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '5px', padding: '12px 4px' }}>
            {[0,1,2].map(i => <span key={i} style={{ display: 'block', width: '20px', height: '1px', background: 'var(--gold)', transition: 'all 0.2s', transform: open ? (i===0?'rotate(45deg) translateY(6px)':i===1?'scaleX(0)':'rotate(-45deg) translateY(-6px)'):'none' }} />)}
          </button>
        </div>
      </nav>

      {searching && (
        <div className="nav-search" onKeyDown={e => { if (e.key === 'Escape') setSearching(false); }}>
          <SearchBox id="nav-q" autoFocus />
        </div>
      )}

      {/* Mobile menu */}
      {open && (
        <div style={{ position: 'fixed', top: 'var(--nav-h)', inset: '0', background: 'var(--black-2)', zIndex: 99, display: 'flex', flexDirection: 'column', padding: '48px 20px', borderTop: '1px solid var(--border)' }}>
          {[...navLinks, { href: '/cart', label: 'Cart' }].map(l => (
            <Link key={l.href} href={l.href} style={{ fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 600, color: 'var(--cream)', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
              {l.label}
            </Link>
          ))}
          <div style={{ marginTop: 28 }}><CalmToggle /></div>
        </div>
      )}

      <style>{`
        .nav-desktop { display: flex !important; }
        .nav-mobile  { display: none !important; }
        @media (max-width: 1279px) {
          .nav-desktop { display: none !important; }
          .nav-mobile  { display: flex !important; }
          nav.site-nav { padding: 0 20px !important; }
        }
        /* Phones: the light/dark button is its icon only, to make room for search */
        @media (max-width: 480px) {
          .nav-mobile { gap: 6px !important; }
          .nav-mobile .theme-toggle { font-size: 0; padding: 0 10px; }
        }
        /* Small laptops: a little tighter, so everything fits beside the logo */
        @media (min-width: 1280px) and (max-width: 1439px) {
          .nav-desktop { gap: 11px !important; }
          .nav-desktop a { letter-spacing: .02em !important; font-size: 13.5px !important; }
        }
        /* Line the menu up with the page once there is room for it */
        @media (min-width: 1440px) {
          nav.site-nav { padding: 0 max(var(--page-pad), calc((100vw - var(--max-w)) / 2 + var(--page-pad))) !important; }
        }
        @media (min-width: 1700px) { .nav-desktop { gap: 22px !important; } }
      `}</style>
    </>
  );
}
