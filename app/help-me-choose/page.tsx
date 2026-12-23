import type { Metadata } from 'next';
import Link from 'next/link';
import ProductFinder from '@/components/ProductFinder';
import { getLiveProducts } from '@/lib/db';
import { liveAreas } from '@/lib/productFinder';
import { getSettings } from '@/lib/customOrders';
import { BUNDLES } from '@/lib/bundles';
import { share } from '@/lib/seo';
import '../free/burnout-stage-check/check.css';
import './finder.css';

export const revalidate = 3600;

const TITLE = 'Help Me Choose: Find the Right Planner, App or Website Template';
const DESC = 'Not sure what you need? Answer up to 4 quick questions and see your 3 best-matched KiTee tools, ranked, with why each one fits. Budget and business apps, planners, focus tools, website templates and custom work.';
const URL = 'https://kiteestudio.com/help-me-choose';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} — KiTee Studio` },
  description: DESC,
  alternates: { canonical: URL },
  ...share({ title: 'Help me choose — KiTee Studio', description: DESC, path: '/help-me-choose' }),
};

const FAQ = [
  { q: 'How does it choose?', a: 'Every product in the shop was matched by hand to the situations it really helps with. Your answers pick the situation, then how you like to use your tools and the feel you prefer move the best fits to the top. It only ever shows products you can buy and download today.' },
  { q: 'Is it only for neurodivergent people?', a: 'No. KiTee tools are built so they work for brains that find most tools hard, which makes them easier for everyone. The finder covers money, business, websites, health, planning and big events, as well as energy and focus.' },
  { q: 'Why only three?', a: 'Because too many choices is exactly the problem. Three is enough to compare, and the best match is marked so you can stop there if you want to.' },
  { q: 'Are my answers saved?', a: 'No. Your answers stay in your browser and are never sent to us. The page address remembers your result, so you can bookmark it or send it to a friend.' },
  { q: 'What if none of them feel right?', a: 'Start again with a different answer, browse the shop by how you feel today, or email hello@kiteestudio.com and Tarrah will point you to the right tool.' },
];

export default async function HelpMeChoosePage() {
  const products = (await getLiveProducts()).filter(p => p.status === 'live');
  const live = new Set(products.map(p => p.slug));
  const areas = liveAreas(live);
  const used = new Set(areas.flatMap(a => a.needs.flatMap(n => n.picks.map(p => p.slug))));
  // Only what the cards need: keeps the page light.
  const slim = products.filter(p => used.has(p.slug)).map(p => ({ ...p, description: '', features: [], gallery: undefined, seoDescription: undefined }));
  // Custom work prices are set in Admin, so read them rather than typing them here.
  const { tiers } = await getSettings();
  const tier = (id: string) => tiers.find(t => t.id === id)?.from;
  const bundles = BUNDLES.filter(b => b.slugs.every(s => used.has(s)));

  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'WebApplication',
      name: 'Help me choose: KiTee product finder', url: URL, description: DESC,
      applicationCategory: 'ShoppingApplication', operatingSystem: 'Any (web browser)',
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'GBP' },
      creator: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' },
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Shop', item: 'https://kiteestudio.com/shop' },
        { '@type': 'ListItem', position: 2, name: 'Help me choose', item: URL },
      ],
    },
  ];

  return (
    <section className="bc-page pf-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container">
        <div className="bc-wrap pf-wrap">
          <nav className="bc-crumbs" aria-label="Breadcrumb"><Link href="/shop">Shop</Link> <span aria-hidden="true">›</span> Help me choose</nav>
          <div className="eyebrow">Help me choose</div>
          <h1 className="bc-h1">Not sure what you need? Let&rsquo;s find it together.</h1>
          <p className="bc-lead">Answer up to 4 quick questions, one at a time. You&rsquo;ll see your 3 best matches, ranked, with one plain line on why each one fits. Nothing to sign up for, and your answers stay on your device.</p>

          <ProductFinder siteFrom={tier('site')} appFrom={tier('mini')} areas={areas} products={slim} bundles={bundles} />

          <h2 className="bc-h2">Questions people ask</h2>
          <div className="bc-faq">
            {FAQ.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </div>
    </section>
  );
}
