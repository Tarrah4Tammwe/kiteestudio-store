import Link from 'next/link';
import Star from './Star';

// The way in to /help-me-choose, for visitors who don't know what they need yet.
export default function FinderBand() {
  return (
    <section className="finder-band" aria-labelledby="finder-h">
      <div className="container">
        <div className="finder-cta">
          <div>
            <h2 id="finder-h"><Star className="sparkle" />Not sure what you need?</h2>
            <p>Answer up to 4 quick questions and we&rsquo;ll show you your 3 best matches, with why each one fits.</p>
          </div>
          <Link href="/help-me-choose" className="btn-gold">Help me choose</Link>
        </div>
      </div>
    </section>
  );
}
