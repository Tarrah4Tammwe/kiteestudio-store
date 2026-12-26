'use client';
import { COMMITTEE, COMMITTEE_NAME } from '@/lib/committee';
import Link from 'next/link';
import SignupForm from './SignupForm';
import { WELCOME_PERCENT } from '@/lib/offers';

// Two short rows: who we are beside the sign-up, then five even columns of
// links. Keep the columns to five links at most so they stay level.
const COLUMNS: [string, [string, string][]][] = [
  ['Utility Apps', [
    ['/products/burnout-recovery-blueprint', 'Burnout Recovery Blueprint'],
    ['/products/post-diagnosis-rebuild-kit', 'Post-Diagnosis Rebuild Kit'],
    ['/products/gym-tracker', 'Gym Tracker'],
    ['/shop/apps', 'All Apps →'],
  ]],
  ['SiteFill™ Templates', [
    ['/products/life-coach-website-template', 'Life Coach'],
    ['/products/freelancer-website-template', 'Freelancer'],
    ['/products/author-website-template', 'Author'],
    ['/products/podcast-website-template', 'Podcast'],
    ['/shop/templates', 'All Templates →'],
  ]],
  ['Custom Work', [
    ['/custom', 'Custom websites & apps'],
    ['/custom/kickstart', 'Business Kickstart'],
    ['/services', 'SEO, copywriting & more'],
    ['/custom/referrals', 'Refer a client & earn'],
  ]],
  ['Explore', [
    ['/shop', 'Shop All'],
    ['/shelf', 'The Shelf (free tools)'],
    ['/adhd-burnout-tools', 'AuDHD & ADHD burnout tools'],
    ['/guides', 'Guides'],
    ['/spoons', 'Spoon ratings & Low Spoon Mode'],
  ]],
  ['KiTee Studio', [
    ['/', 'Studio'],
    ['/about', 'About KiTee Studio'],
    ['/contact', 'Contact'],
    ['/refunds', 'Refund Policy'],
  ]],
];

const SOCIALS = [
  ['LinkedIn', 'https://linkedin.com/in/tarrah-nhari'],
  ['Substack', 'https://kiteestudio.substack.com'],
  ['TikTok', 'https://tiktok.com/@kiteestudio'],
  ['Pinterest', 'https://www.pinterest.com/KiTeeStudio/'],
];

export default function Footer() {
  return (
    <footer className="ft">
      <div className="container">
        <div className="ft-top">
          <div className="ft-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/brand/kitee-header-gold.png" alt="KiTee Studio" width={110} height={64} />
            <div>
              <p>Downloadable utility apps and premium website templates. No subscriptions. Buy once — yours forever.</p>
              <p className="ft-line">Built by a neurodivergent brain. For every brain.</p>
            </div>
          </div>
          <div className="ft-join">
            <div className="ft-join-text">
              <strong>Join the {COMMITTEE_NAME}</strong>
              <p>{WELCOME_PERCENT}% off your first order, a {COMMITTEE}-only code every month, new tools a week early, and a free guide picked for you.</p>
            </div>
            <SignupForm source="footer" button="Save me a seat" compact row />
          </div>
        </div>

        <nav className="ft-cols" aria-label="Footer">
          {COLUMNS.map(([title, links]) => (
            <div key={title}>
              <div className="ft-h">{title}</div>
              {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
            </div>
          ))}
        </nav>

        <div className="ft-end">
          <span>© {new Date().getFullYear()} KiTee Studio. All rights reserved. <Link href="/terms">Terms of Sale</Link> <Link href="/privacy">Privacy Policy</Link></span>
          <span className="ft-social">{SOCIALS.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}</span>
          <span>Digital downloads, delivered by email. · <a href="mailto:hello@kiteestudio.com">hello@kiteestudio.com</a></span>
        </div>
      </div>
      <style>{`
        /* Deep plum in both themes, so the page ends on something solid. */
        .ft { --cream: #FFF6E6; --cream-dim: rgba(255,246,230,.86); --gold: #F2CF86; --border-mid: rgba(242,207,134,.5); --black-2: rgba(20,3,14,.45);
          --btn-bg: linear-gradient(180deg, #FBE6AE 0%, #E2B94F 55%, #C4942B 100%); --btn-bg-hover: linear-gradient(180deg, #FFF0C6 0%, #EBC766 55%, #CFA03A 100%); --btn-text: #3C0A28; --btn-shadow: inset 0 1px 0 rgba(255,255,255,.7), 0 3px 0 #8E6A1C;
          color: var(--cream-dim); padding: 34px 0 22px; border-top: 4px solid #D8B04A;
          background: radial-gradient(50% 90% at 10% 0%, rgba(255,255,255,.12), transparent 65%), radial-gradient(45% 100% at 92% 100%, rgba(212,175,55,.18), transparent 70%), linear-gradient(175deg, #7A2256 0%, #521239 50%, #330822 100%);
          box-shadow: inset 0 12px 24px -12px rgba(0,0,0,.45); }
        html:not([data-theme="light"]) .ft { background: radial-gradient(50% 90% at 10% 0%, rgba(255,255,255,.06), transparent 65%), radial-gradient(45% 100% at 92% 100%, rgba(212,175,55,.12), transparent 70%), linear-gradient(175deg, #45103A 0%, #2A0A28 55%, #1A0618 100%); }
        .ft a { color: var(--cream-dim); transition: color .2s; }
        .ft a:hover { color: var(--gold); }
        .ft-top { display: grid; grid-template-columns: 2fr 3fr; gap: 32px 40px; align-items: center; }
        .ft-brand { display: flex; align-items: center; gap: 22px; }
        .ft-brand img { flex: none; height: 64px; width: auto; filter: brightness(1.3); }
        .ft p { font-size: 15px; line-height: 1.55; margin: 0; }
        .ft .ft-line { margin-top: 6px; color: var(--gold); font-weight: 600; }
        .ft-join { display: grid; grid-template-columns: 1fr 1.15fr; gap: 14px 30px; align-items: center; padding: 18px 24px; border-radius: 22px; border: 1.5px solid rgba(242,207,134,.55);
          background: linear-gradient(170deg, rgba(255,255,255,.15), rgba(255,255,255,.04)); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 5px 0 rgba(20,3,14,.5), 0 18px 26px -14px rgba(0,0,0,.6); }
        .ft-join strong { display: block; font-family: var(--font-display); font-weight: 700; font-size: 25px; line-height: 1.1; color: var(--cream); margin-bottom: 4px; }
        .signup-row { grid-template-columns: 1fr auto; align-items: end; }
        .signup-row > label:nth-of-type(2), .signup-row > p { grid-column: 1 / -1; grid-row: 2; }
        .signup-row > p { grid-row: 3; }
        .signup-row .btn-gold { grid-row: 1; grid-column: 2; min-height: 44px; border-radius: 10px; font-size: 12px !important; }
        .signup-row input[type=email] { border-radius: 10px; min-height: 44px; font-size: 16px !important; }
        .signup-row label { font-size: 13px !important; }
        .ft-cols { display: grid; grid-template-columns: repeat(5, auto); justify-content: space-between; gap: 24px 28px; margin: 28px 0 22px; }
        .ft-cols > div { display: flex; flex-direction: column; gap: 7px; }
        .ft-cols a { font-size: 15px; line-height: 1.4; }
        .ft-h { font-family: var(--font-display); font-weight: 700; font-size: 20px; line-height: 1.2; color: var(--gold); margin-bottom: 2px; }
        .ft-end { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; padding-top: 16px; border-top: 1px solid rgba(242,207,134,.3); font-size: 13px; }
        .ft-end span a { text-decoration: underline; text-underline-offset: 3px; margin-left: 6px; }
        .ft-end .ft-social { display: flex; flex-wrap: wrap; gap: 8px; }
        .ft-end .ft-social a { margin: 0; padding: 6px 14px; border-radius: 999px; font-weight: 600; text-decoration: none; color: var(--gold); border: 1px solid rgba(242,207,134,.5); background: linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.02)); }
        @media (max-width: 1250px) { .ft-top { grid-template-columns: 1fr; } }
        @media (max-width: 900px) { .ft-cols { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 700px) {
          .ft-join { grid-template-columns: 1fr; padding: 18px; }
          .ft-cols { grid-template-columns: 1fr 1fr; gap: 24px 18px; }
          .ft-cols > div:last-child { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: 7px 18px; }
          .ft-cols > div:last-child .ft-h { grid-column: 1 / -1; }
          .ft-cols a { padding: 4px 0; }
          .ft-end { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 420px) { .ft-brand { align-items: flex-start; gap: 16px; } .ft-brand img { height: 48px; } }
      `}</style>
    </footer>
  );
}
