import Link from 'next/link';
import type { PublicReview, PublicWork } from '@/lib/showcase';

// Finished projects and client reviews, only ever the ones the client agreed
// to and Tarrah switched on. With none, this renders nothing at all.
export function Quote({ r, link }: { r: PublicReview; link?: string | null }) {
  return (
    <figure className="wk-quote">
      <blockquote>“{r.words}”</blockquote>
      <figcaption><strong>{r.who}</strong>{link ? <Link href={`/custom/work/${link}`}>See what I built →</Link> : null}</figcaption>
    </figure>
  );
}

export default function ClientWork({ work, reviews }: { work: PublicWork[]; reviews: (PublicReview & { slug: string | null })[] }) {
  // Reviews already shown beside their project aren't repeated underneath.
  const beside = new Set(work.filter(w => w.review).map(w => w.slug));
  const rest = reviews.filter(r => !r.slug || !beside.has(r.slug));
  if (!work.length && !rest.length) return null;
  return (
    <section className="wk" aria-labelledby="wk-title">
      <div className="container">
        <div className="section-head"><h2 id="wk-title">{work.length ? 'Work I’ve built' : 'What clients say'}</h2></div>
        {work.map(w => (
          <article key={w.slug} className={`wk-item${w.images[0] ? '' : ' wk-plain'}`}>
            {w.images[0] && <Link href={`/custom/work/${w.slug}`} className="wk-pic"><img src={w.images[0]} alt={`${w.title}: a screen from the finished project`} loading="lazy" /></Link>}
            <div>
              <h3>{w.title}</h3>
              <p>{w.summary}</p>
              {w.review && <Quote r={w.review} />}
              <Link href={`/custom/work/${w.slug}`} className="wk-more">See how it turned out <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        ))}
        {rest.length > 0 && <div className="wk-quotes">{rest.map((r, i) => <Quote key={i} r={r} link={r.slug} />)}</div>}
      </div>
      <style>{workCss}</style>
    </section>
  );
}

export const workCss = `
.wk { padding: 0 0 72px; }
.wk-item { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); gap: 32px; align-items: center; margin-bottom: 28px; padding: clamp(18px, 3vw, 32px); border-radius: 24px; background: var(--card-bg); border: 1px solid var(--border-mid); box-shadow: var(--card-shadow); }
.wk-plain { grid-template-columns: minmax(0, 1fr); }
.wk-plain > div { max-width: 760px; }
.wk-pic img { display: block; width: 100%; height: auto; border-radius: 14px; border: 1px solid var(--border); }
.wk-item h3 { font-family: var(--font-display); font-weight: 700; font-size: clamp(28px, 3vw, 38px); color: var(--cream); line-height: 1.12; margin: 0 0 8px; }
.wk-item p { color: var(--cream-dim); font-size: 16px; line-height: 1.6; white-space: pre-line; }
.wk-more { display: inline-block; margin-top: 16px; font-weight: 700; color: var(--gold); }
.wk-quote { margin: 20px 0 0; }
.wk-quote blockquote { margin: 0; font-family: var(--font-display); font-weight: 600; font-size: 23px; line-height: 1.4; color: var(--cream); white-space: pre-line; overflow-wrap: anywhere; }
.wk-quote figcaption { margin-top: 10px; display: flex; flex-wrap: wrap; gap: 6px 18px; color: var(--cream-dim); font-size: 15px; }
.wk-quote figcaption a { color: var(--gold); }
.wk-quotes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(360px, 100%), 1fr)); gap: 18px; }
.wk-quotes .wk-quote { margin: 0; padding: 26px; border-radius: 20px; background: var(--card-bg); border: 1px solid var(--border-mid); box-shadow: var(--card-shadow); }
@media (max-width: 800px) { .wk { padding-bottom: 52px; } .wk-item { grid-template-columns: minmax(0, 1fr); gap: 18px; } }
`;
