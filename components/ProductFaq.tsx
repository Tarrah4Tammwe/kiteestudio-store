import Link from 'next/link';
import type { Faq } from '@/lib/productFaq';

// Open cards rather than fold-out ones: nothing to tap, nothing hidden.
// No FAQ markup for search engines on purpose. The same answers repeat across
// products, and Google asks for repeated questions to be marked up only once.
export default function ProductFaq({ faqs }: { faqs: Faq[] }) {
  return (
    <section className="pfaq" aria-labelledby="pfaq-h">
      <div className="container">
        <h2 id="pfaq-h">Before you buy</h2>
        <ul className={`of-${faqs.length}`}>
          {faqs.map(f => (
            <li key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
              {f.link && <Link href={f.link.href}>{f.link.label}</Link>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
