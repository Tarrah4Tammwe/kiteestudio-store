import type { Metadata } from 'next';
import Link from 'next/link';
import BurnoutCheck, { type CheckProduct } from '@/components/BurnoutCheck';
import { getLiveProducts } from '@/lib/db';
import { STAGES, STAGE_ORDER } from '@/lib/burnoutCheck';
import { share } from '@/lib/seo';
import { getBundle } from '@/lib/bundles';
import './check.css';

export const revalidate = 3600;

const TITLE = 'Burnout Stage Check: Free Autistic & ADHD Burnout Quiz';
const DESC = 'Am I burnt out? Take the free 2-minute burnout check made for autistic, ADHD and AuDHD adults. See your stage instantly and get a free one-page recovery plan.';
const URL = 'https://kiteestudio.com/free/burnout-stage-check';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} — KiTee Studio` },
  description: DESC,
  alternates: { canonical: URL },
  ...share({ title: TITLE, description: DESC, path: '/free/burnout-stage-check', image: '/freebies/burnout-stage-check-cover.jpg', imageAlt: 'Burnout Stage Check by KiTee Studio' }),
};

const FAQ = [
  { q: 'What is autistic or ADHD burnout?', a: 'It’s a state of deep exhaustion that builds when the demands on you, plus the effort of masking, add up to more than you have for too long. Skills you usually manage start to slip, your senses get louder, and rest doesn’t seem to touch it.' },
  { q: 'How do I know if I’m burnt out?', a: 'Common signs are waking up tired, everyday jobs feeling like climbing a hill, sensory overload coming faster, brain fog, hiding away from people, and basic care slipping. This check asks about each of these and tells you which stage you seem to be in.' },
  { q: 'Is this a diagnosis?', a: 'No. It’s a self-reflection tool, made from lived experience, to help you notice where you are and what might help. If burnout is affecting your health, work or safety, please talk to your doctor.' },
  { q: 'Are my answers saved?', a: 'No. Your answers stay in your browser and are never sent to us. If you ask for your free plan, we only save your email and which stage’s plan you asked for.' },
];

export default async function BurnoutStageCheckPage() {
  const live = await getLiveProducts();
  const wanted = new Set(STAGE_ORDER.flatMap(id => STAGES[id].products));
  const products: CheckProduct[] = live
    .filter(p => wanted.has(p.slug) && p.status === 'live')
    .map(p => ({ slug: p.slug, name: p.name, image: p.image, price: p.price, tagline: p.tagline }));

  // Burnt out recommends two tools: offer them as the 25% bundle when both are live.
  const bundle = getBundle('burnout-recovery-pair');
  const pairProducts = bundle?.slugs.map(s => live.find(p => p.slug === s && p.status === 'live' && p.price > 0));
  const pair = bundle && pairProducts && pairProducts.every(Boolean) ? { bundle, products: pairProducts as NonNullable<(typeof pairProducts)[number]>[] } : undefined;

  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'WebApplication',
      name: 'Burnout Stage Check', url: URL, description: DESC,
      applicationCategory: 'HealthApplication', operatingSystem: 'Any (web browser)',
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'GBP' },
      creator: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' },
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'The Shelf', item: 'https://kiteestudio.com/shelf' },
        { '@type': 'ListItem', position: 2, name: 'Burnout Stage Check', item: URL },
      ],
    },
  ];

  return (
    <section className="bc-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container">
        <div className="bc-wrap">
          <nav className="bc-crumbs" aria-label="Breadcrumb"><Link href="/shelf">The Shelf</Link> <span aria-hidden="true">›</span> Burnout Stage Check</nav>
          <div className="eyebrow">Free self-check</div>
          <h1 className="bc-h1">Am I burnt out? Take the Burnout Stage Check</h1>
          <p className="bc-lead">A free, private 2-minute check made for autistic, ADHD and AuDHD adults, by a founder who has been through burnout many times. Find out which stage you’re in right now, and what helps most at that stage.</p>

          <BurnoutCheck products={products} pair={pair} />

          <h2 className="bc-h2">The five stages</h2>
          <div className="bc-stages">
            {STAGE_ORDER.map(id => (
              <div key={id} className="bc-st">
                <div className="nm">{STAGES[id].name}</div>
                <p>{STAGES[id].says}</p>
              </div>
            ))}
          </div>

          <h2 className="bc-h2">Questions people ask</h2>
          <div className="bc-faq">
            {FAQ.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
          <p className="bc-more">More help: <Link href="/adhd-burnout-tools">AuDHD &amp; ADHD burnout tools</Link> and our guide to <Link href="/guides/adhd-burnout">ADHD burnout</Link>.</p>
        </div>
      </div>
    </section>
  );
}
