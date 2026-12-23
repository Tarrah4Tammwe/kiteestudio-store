import Link from 'next/link';
import Star from './Star';

// The way in to /help-me-choose, for visitors who don't know what they need yet.
// A slim pill that sits with the mood pills above it; the whole pill is the link.
export default function FinderBand() {
  return (
    <section className="finder-band" aria-labelledby="finder-h">
      <div className="container">
        <Link href="/help-me-choose" className="finder-pill">
          <span className="finder-star"><Star /></span>
          <span className="finder-copy">
            <h2 id="finder-h">Not sure what you need?</h2>
            <span className="finder-sub">Up to 4 quick questions, then your 3 best matches.</span>
          </span>
          <span className="finder-go"><span className="finder-go-text">Help me choose</span> <span aria-hidden="true">→</span></span>
        </Link>
      </div>
    </section>
  );
}
