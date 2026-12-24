import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Link from 'next/link';
import SpoonMeter from '@/components/SpoonMeter';
import CalmToggle from '@/components/CalmToggle';
import ProductCard from '@/components/ProductCard';
import { getLiveProducts } from '@/lib/db';
import { SPOON_LEVELS, SPOON_METHOD, spoonsFor, type Spoons } from '@/lib/spoons';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Spoon Ratings & Low Spoon Mode: Shopping That Respects Your Energy',
  description: 'Every KiTee Studio tool has a spoon rating, so you know how much energy it takes before you buy. Plus Low Spoon Mode: a calmer, simpler store for ADHD, autistic and tired brains.',
  alternates: { canonical: 'https://kiteestudio.com/spoons' },
  ...share({ title: 'Spoon Ratings & Low Spoon Mode: Shopping That Respects Your Energy — KiTee Studio', description: 'Every KiTee Studio tool has a spoon rating, so you know how much energy it takes before you buy. Plus Low Spoon Mode: a calmer, simpler store for ADHD, autistic and tired brains.', path: '/spoons' }),
};

const faq = [
  {
    q: 'What does “spoons” mean?',
    a: 'Spoon theory is a way of describing energy, first written by Christine Miserandino about living with chronic illness. You start each day with a limited number of spoons, and everything costs some. Lots of disabled, chronically ill, autistic and ADHD people use it to explain why some days a small task feels huge.',
  },
  {
    q: 'How do you decide a product’s rating?',
    a: 'By how much it asks of you before it starts helping: how long the first setup takes, how many decisions you need to make, and whether you can stop halfway and pick it up later.',
  },
  {
    q: 'What does Low Spoon Mode change?',
    a: 'Bigger text and more space, fewer things on each page, no pop-ups, no moving pictures or autoplaying videos, and no walls of suggestions. It remembers your choice on this device, and you can turn it off any time.',
  },
];

export default async function SpoonsPage() {
  const products = await getLiveProducts();
  const method = Object.keys(SPOON_METHOD)
    .map(slug => products.find(p => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .sort((a, b) => (a.status === 'live' ? 0 : 1) - (b.status === 'live' ? 0 : 1));
  const live = products.filter(p => p.status === 'live');
  const count = (n: Spoons) => live.filter(p => spoonsFor(p) <= n).length;
  const tiles: { href: string; title: string; line: string; n: number; meter: Spoons }[] = [
    { href: '/shop?spoons=1', title: 'Running on empty', line: 'Only tools you can open and use straight away.', n: count(1), meter: 1 },
    { href: '/shop?spoons=2', title: 'A little in the tank', line: 'Add tools with a short first setup.', n: count(2), meter: 2 },
    { href: '/shop', title: 'Ready for a proper sit-down', line: 'Everything, including the full systems.', n: live.length, meter: 3 },
  ];
  const listJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Tools built around spoon theory',
    itemListElement: method.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://kiteestudio.com/products/${p.slug}`, name: p.name })),
  };
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <section style={{ paddingTop: 'calc(var(--nav-h) + 64px)', paddingBottom: 96 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd).replace(/</g, '\\u003c') }} />
      <div className="container">
        <div className="eyebrow">Shopping that respects your energy</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'clamp(38px,5vw,64px)', color: 'var(--cream)', margin: '10px 0 14px', lineHeight: 1.05 }}>
          Spoon ratings and Low Spoon Mode
        </h1>
        <p style={{ color: 'var(--cream-dim)', fontSize: 17, lineHeight: 1.8, marginBottom: 40, maxWidth: 760 }}>
          Most shops are built to rush you. Ours is built for brains that get overwhelmed by shops. Every tool tells you up front how much energy it takes,
          and one switch makes the whole store calmer.
        </p>

        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 32, color: 'var(--cream)', marginBottom: 6 }}>How much energy have you got today?</h2>
        <p style={{ color: 'var(--cream-dim)', lineHeight: 1.8, marginBottom: 18 }}>Pick one. The shop shows what fits, and remembers your answer for the rest of today.</p>
        <div className="energy-tiles">
          {tiles.map(t => (
            <Link key={t.href} href={t.href} className="energy-tile">
              <SpoonMeter spoons={t.meter} />
              <strong>{t.title}</strong>
              <span>{t.line}</span>
              <em>{t.n} tools →</em>
            </Link>
          ))}
        </div>
      </div>

      {method.length > 0 && (
        <div className="container" style={{ marginBottom: 56 }}>
          <div style={{ maxWidth: 820 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 32, color: 'var(--cream)', marginBottom: 6 }}>Tools built around spoons</h2>
            <p style={{ color: 'var(--cream-dim)', lineHeight: 1.8, marginBottom: 14 }}>
              These don’t just have a spoon rating. Spoons are part of how they work, so they bend to the energy you’ve actually got.
            </p>
            <ul className="spoon-method-list">
              {method.map(p => <li key={p.slug}><strong>{p.name}:</strong> {SPOON_METHOD[p.slug]}.</li>)}
            </ul>
          </div>
          <div className="product-grid">
            {method.map(p => <ProductCard key={p.slug} product={p} />)}
          </div>
        </div>
      )}

      <div className="container"><div style={{ maxWidth: 820 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 32, color: 'var(--cream)', marginBottom: 18 }}>What the spoons mean</h2>
        <div style={{ display: 'grid', gap: 14, marginBottom: 48 }}>
          {([1, 2, 3] as Spoons[]).map(n => (
            <div key={n} className="spoon-box" style={{ maxWidth: 'none', marginBottom: 0 }}>
              <SpoonMeter spoons={n} />
              <div>
                <strong>{n} spoon{n > 1 ? 's' : ''}: {SPOON_LEVELS[n].label}</strong>
                <p>{SPOON_LEVELS[n].setup}. {SPOON_LEVELS[n].line}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 32, color: 'var(--cream)', marginBottom: 12 }}>Low Spoon Mode</h2>
        <p style={{ color: 'var(--cream-dim)', lineHeight: 1.8, marginBottom: 18 }}>
          Having a hard day? Switch it on and the store gets quieter: bigger text, fewer things to look at, nothing moving, nothing popping up.
          You’ll find the switch at the top of every page.
        </p>
        <div style={{ marginBottom: 48 }}><CalmToggle /></div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 32, color: 'var(--cream)', marginBottom: 18 }}>Questions</h2>
        {faq.map(f => (
          <div key={f.q} style={{ marginBottom: 22 }}>
            <h3 style={{ color: 'var(--cream)', fontSize: 17, marginBottom: 6 }}>{f.q}</h3>
            <p style={{ color: 'var(--cream-dim)', lineHeight: 1.8 }}>{f.a}</p>
          </div>
        ))}

        <p style={{ marginTop: 36, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/shop?spoons=1" className="btn-gold">Shop open-and-go tools</Link>
          <Link href="/shop" className="btn-outline">Browse everything</Link>
        </p>
      </div></div>
    </section>
  );
}
