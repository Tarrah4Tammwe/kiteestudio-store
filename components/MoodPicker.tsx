import Link from 'next/link';
import { COLLECTIONS } from '@/lib/catalog';
import type { Product } from '@/lib/products';

// Big, at-a-glance "how are you today?" picker. Built for low-energy visits:
// one feeling per tile, a clear icon, one tap to the right collection.
const ICONS: Record<string, JSX.Element> = {
  // A spoon with a low battery: low spoon days
  'low-spoon-days': (
    <svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="17" cy="14" rx="6" ry="8" /><path d="M17 22v19" /><rect x="27" y="17" width="14" height="22" rx="3" /><path d="M32 14h4" /><path d="M30 34h8" /></svg>
  ),
  // A thought cloud with an arrow out: get it out of my head
  'get-it-out-of-my-head': (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 30a8 8 0 0 1-1-15.9A10 10 0 0 1 32 11a8 8 0 0 1 3 15.4" /><path d="M24 22v18" /><path d="M18 34l6 6 6-6" /></svg>
  ),
  // A trophy: gamify your life
  'gamify-your-life': (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 8h18v9a9 9 0 0 1-18 0V8Z" /><path d="M15 12H9a6 6 0 0 0 6 7M33 12h6a6 6 0 0 1-6 7" /><path d="M24 26v7M17 40h14M20 33h8v7h-8z" /></svg>
  ),
  // A briefcase: run the business
  'run-the-business': (
    <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="15" width="34" height="24" rx="4" /><path d="M18 15v-4a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4M7 25h34M22 25v4h4v-4" /></svg>
  ),
};

export default function MoodPicker({ products }: { products: Product[] }) {
  const known = new Set(products.map(p => p.slug));
  return (
    <section className="mood-section" aria-labelledby="mood-h">
      <div className="container">
        <div className="mood-head">
          <h2 id="mood-h">How are you today?</h2>
          <p>Tap the one that fits. We&rsquo;ll show you what helps.</p>
        </div>
        <div className="mood-grid">
          {COLLECTIONS.map(c => {
            const n = c.slugs.filter(s => known.has(s)).length;
            return (
              <Link key={c.id} href={`/shop/collections/${c.id}`} className={`mood-tile mood-${c.id}`}>
                <span className="mood-icon">{ICONS[c.id]}</span>
                <span className="mood-feel">{c.feel}</span>
                <span className="mood-name">{c.label}</span>
                <span className="mood-go">{n} tools <span aria-hidden="true">→</span></span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
