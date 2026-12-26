import type { Metadata } from 'next';
import Link from 'next/link';
import ProductFinder from '@/components/ProductFinder';
import { getLiveProducts } from '@/lib/db';
import { liveAreas } from '@/lib/productFinder';
import { getSettings } from '@/lib/customOrders';
import { kickstartPack } from '@/lib/kickstart';
import { BUNDLES } from '@/lib/bundles';
import { share } from '@/lib/seo';
import '../free/burnout-stage-check/check.css';
import './finder.css';

export const revalidate = 3600;

const TITLE = 'Help Me Choose: Find the Right Planner, App or Website Template';
const DESC = 'Not sure what you need? Answer a few questions about what’s going on and see the KiTee tools that fit, and why. Budget and business apps, planners, focus tools, burnout help and website templates.';
const URL = 'https://kiteestudio.com/help-me-choose';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} — KiTee Studio` },
  description: DESC,
  alternates: { canonical: URL },
  ...share({ title: 'Help me choose — KiTee Studio', description: DESC, path: '/help-me-choose' }),
};

const FAQ = [
  { q: 'How does it choose?', a: 'You say what’s going on, and it asks about that: what makes the debt hard to shift, say, or what happens when you try to start. Then it takes your energy, budget and the way you like to work into account, and only asks if the answer would change what fits. It only shows products you can buy and download today.' },
  { q: 'What if I’m only looking?', a: 'Tap “Just having a look?”. You’ll see lines like “I own a chair that’s really a wardrobe”. Tap the ones that are a bit true and see what we’d pick for you. You’ll also get something to try today that doesn’t cost anything.' },
  { q: 'How many questions are there?', a: 'Usually two to four. If you’ve got a few things going on, it asks about each one. You can skip to your matches at any point.' },
  { q: 'What should I type?', a: 'Whatever is on your mind. “I’m shattered and my kitchen is a mess” works as well as “budget planner under £20, no spreadsheets”. You can also say what you don’t want. If typing feels like too much, tap the situations that sound like you instead.' },
  { q: 'Is it only for neurodivergent people?', a: 'No. KiTee tools are built so they work for brains that find most tools hard, which makes them easier for everyone. The finder covers money, business, websites, health, planning and big events, as well as energy and focus.' },
  { q: 'Why only three?', a: 'Because too many choices is often the problem. Three is enough to compare, each one says when you’d pick it over the first, and you can swap any that aren’t for you.' },
  { q: 'Are my answers saved?', a: 'What you type is read on your own device. It’s never sent to us or saved. If nothing fits, you can choose to tell us what you were hoping to find, and we only get what you put in that box. The page address remembers what you tapped (not your words), so you can bookmark your result or send it to a friend.' },
  { q: 'What if none of them feel right?', a: 'Tap “Not this one” to see another, take off anything you said that isn’t helping, browse the shop by how you feel today, or email hello@kiteestudio.com and Tarrah will point you to the right tool.' },
];

export default async function HelpMeChoosePage() {
  const products = (await getLiveProducts()).filter(p => p.status === 'live');
  const live = new Set(products.map(p => p.slug));
  const areas = liveAreas(live);
  // Only what the cards and the matching need: keeps the page light.
  const slim = products.filter(p => p.price > 0).map(p => ({ ...p, description: '', features: [], gallery: undefined }));
  // Custom work prices are set in Admin, so read them rather than typing them here.
  const { tiers } = await getSettings();
  const tier = (id: string) => tiers.find(t => t.id === id)?.from;
  const bundles = BUNDLES.filter(b => b.slugs.every(s => live.has(s)));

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
          <p className="bc-lead">Tell us what&rsquo;s going on, answer a few questions about it, and see what fits and why. Nothing to sign up for, and what you type stays on your device.</p>

          <ProductFinder siteFrom={tier('site')} appFrom={tier('mini')} kickstart={{ plan: kickstartPack('plan')!.price, from: kickstartPack('essentials')!.price }} areas={areas} products={slim} bundles={bundles} />

          <h2 className="bc-h2">Questions people ask</h2>
          <div className="bc-faq">
            {FAQ.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </div>
    </section>
  );
}
