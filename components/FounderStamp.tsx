import fs from 'fs';
import path from 'path';
import Image from 'next/image';
import Link from 'next/link';

// A small "who you're dealing with" stamp for the custom work pages: Tarrah's
// photo, full name and LinkedIn, plus the facts that protect a client. Drop
// the photo at public/images/tarrah-nhari.jpg; until then it shows initials.
const PHOTO = '/images/tarrah-nhari.jpg';
const hasPhoto = () => { try { return fs.existsSync(path.join(process.cwd(), 'public', PHOTO)); } catch { return false; } };

export default function FounderStamp() {
  const photo = hasPhoto();
  return (
    <section className="fs-wrap" aria-label="Who you’ll work with">
      <div className="container">
        <div className="fs">
          <div className="fs-face">
            {photo ? <Image src={PHOTO} alt="Tarrah Nhari, founder of KiTee Studio" width={88} height={88} /> : <span aria-hidden="true">TN</span>}
          </div>
          <div className="fs-text">
            <strong>Hi, I’m Tarrah Nhari, founder of KiTee Studio.</strong>
            <span>I lead every project myself, from the first call to handover. I built this shop, its back office and checkout too, so you can see the work before you book.</span>
            <span className="fs-links">
              <a href="https://linkedin.com/in/tarrah-nhari" target="_blank" rel="noopener noreferrer">Find me on LinkedIn ↗</a>
              <Link href="/about">My story</Link>
            </span>
          </div>
          <ul className="fs-facts">
            <li>Secure card payments by Stripe</li>
            <li>Clear deposit and cancellation terms before you pay</li>
            <li>A fixed quote, agreed in writing, before anything starts</li>
            <li>Hosted in your own accounts. You own it all.</li>
          </ul>
        </div>
      </div>
      <style>{`
        .fs-wrap { padding: 8px 0 64px; }
        .fs { max-width: 960px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 20px 28px; align-items: center; padding: 22px 26px; border: 1px solid var(--border); border-radius: 20px; background: var(--card-bg); box-shadow: var(--card-shadow); }
        .fs-face { flex: 0 0 88px; width: 88px; height: 88px; border-radius: 50%; overflow: hidden; border: 2px solid var(--gold); display: grid; place-items: center; background: var(--tint-bg); }
        .fs-face img { width: 100%; height: 100%; object-fit: cover; }
        .fs-face span { font-family: var(--font-display); font-weight: 600; font-size: 30px; color: var(--cream); }
        .fs-text { flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 6px; color: var(--cream-dim); font-size: 15px; line-height: 1.6; }
        .fs-text strong { color: var(--cream); font-size: 16px; }
        .fs-links { display: flex; flex-wrap: wrap; gap: 16px; }
        .fs-links a { color: var(--gold); font-weight: 600; }
        .fs-facts { flex: 1 1 260px; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; font-size: 15px; color: var(--cream-dim); }
        .fs-facts li { position: relative; padding-left: 32px; line-height: 1.5; min-height: 22px; }
        .fs-facts li::before { content: '✓'; position: absolute; left: 0; top: 0; width: 21px; height: 21px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 700; color: #fff; background: radial-gradient(circle at 34% 26%, #7CCFC4, #2F9C90 45%, #0F5F58); box-shadow: inset 0 1px 1px rgba(255,255,255,.5), 0 2px 4px rgba(15,95,88,.4); }
      `}</style>
    </section>
  );
}
