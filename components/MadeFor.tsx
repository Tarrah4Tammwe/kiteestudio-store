import Link from 'next/link';
import { PEOPLE, personPath } from '@/lib/people';

/** A door for each kind of person the shop serves, with what they'd say on it. */
export default function MadeFor({ not, title, line }: { not?: string; title: string; line?: string }) {
  return (
    <section className={`container mf${not ? ' is-small' : ''}`} aria-label={title}>
      <h2>{title}</h2>
      {line && <p className="sh-lead">{line}</p>}
      <ul>
        {PEOPLE.filter(p => p.id !== not).map(p => (
          <li key={p.id}><Link href={personPath(p.id)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/shelf/for/${p.id}-s.webp`} alt="" width={600} height={400} loading="lazy" />
            <span><strong>{p.name}</strong><em>{p.says}</em></span>
          </Link></li>
        ))}
        {!not && <li><a href="#wish" className="mf-wish"><span><strong>None of these?</strong><em>Tell us who you are, and what you wish existed</em></span></a></li>}
      </ul>
    </section>
  );
}
