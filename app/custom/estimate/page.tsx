import { Quote, workCss } from '@/components/ClientWork';
import { getPublicShowcase } from '@/lib/showcase';
import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Link from 'next/link';
import CostEstimator from '@/components/CostEstimator';
import FounderStamp from '@/components/FounderStamp';
import ReferralBanner from '@/components/ReferralBanner';
import { getSettings } from '@/lib/customOrders';
import { launchOn, pounds } from '@/lib/estimate';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'What will my website cost? Free website cost calculator',
  description: 'Five quick taps and you get an honest price range for a small business website, online shop or app, with what’s included and no sign-up needed.',
  alternates: { canonical: 'https://kiteestudio.com/custom/estimate' },
  ...share({ title: 'What will my website cost?', description: 'Five quick taps, an honest price range straight away. Websites, shops and apps.', path: '/custom/estimate' }),
};

export default async function EstimatePage() {
  const [s, shown] = await Promise.all([getSettings(), getPublicShowcase()]);
  const review = shown.reviews[0];
  const t = Object.fromEntries(s.tiers.map(x => [x.id, x.from]));
  const faqs: [string, string][] = [
    ['How much does a small business website cost?', `With me, a small business website of up to 5 pages starts at ${pounds(t.site)}. A site with bookings, a blog or email sign-ups starts at ${pounds(t['site-plus'])}, and a full online shop at ${pounds(t.shop)}. Freelancers and small studios commonly charge from a few hundred to several thousand for a small business site, depending on size and what it needs to do.`],
    ['Do you work with clients outside the UK?', 'Yes, anywhere in the world. Everything happens online: calls, updates and your private project page. Prices are in pounds (GBP), and you’ll see roughly what that is in your own currency on this page. You can pay by card in most currencies.'],
    ['Is the estimate the final price?', 'No. It’s an honest range from your answers. Before any work starts you get a fixed quote that lists exactly what’s included, and nothing is added later without your OK.'],
    ['Are there monthly fees?', `Hosting and your domain are set up in your own name and paid directly to those companies. A care plan is optional: ${s.care.map(c => `${c.name} ${pounds(c.price)}`).join(', ')} a month.`],
    ['Do I own the website?', 'Yes. Once the final payment is in, the design and code are yours, and your hosting account is in your name, so you’re never locked in.'],
  ];
  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'What will my website cost?', url: 'https://kiteestudio.com/custom/estimate',
      applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: 0, priceCurrency: 'GBP' },
      provider: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' }, areaServed: 'Worldwide',
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Custom work', item: 'https://kiteestudio.com/custom' },
        { '@type': 'ListItem', position: 2, name: 'What will my website cost?', item: 'https://kiteestudio.com/custom/estimate' },
      ],
    },
  ];

  return (
    <main className="ce">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="ce-hero">
        <div className="container">
          <nav className="ce-crumbs" aria-label="Breadcrumb"><Link href="/custom">Custom work</Link> <span aria-hidden="true">›</span> Cost estimate</nav>
          <div className="eyebrow">Free, no sign-up</div>
          <h1>What will my website cost? <em>Five taps, an honest answer.</em></h1>
          <p>Tell me roughly what you need and your price range appears straight away, with what’s included. If it feels right, ask for an exact quote. If not, no harm done. Only have an idea so far? <Link href="/custom/kickstart">Start with Business Kickstart</Link>.</p>
          <ReferralBanner />
        </div>
      </section>

      <section className="ce-sec">
        <div className="container">
          <CostEstimator tiers={s.tiers} care={s.care} depositPct={s.depositPct} open={s.open} launch={launchOn()} />
          {review && <div style={{ maxWidth: 760, margin: '36px auto 0' }}><Quote r={review} link={review.slug} /><style>{workCss}</style></div>}
        </div>
      </section>

      <FounderStamp />

      <section className="ce-sec ce-faq-sec">
        <div className="container ce-faq">
          <h2>Good to know</h2>
          <div className="ce-faq-grid">
            {faqs.map(([q, a]) => <div key={q}><strong>{q}</strong><span>{a}</span></div>)}
          </div>
          <p className="ce-more">Prefer to explain it in your own words? <Link href="/custom#enquire">Tell me about your idea</Link>, or see <Link href="/custom">everything I make</Link>. Comparing prices? Read <Link href="/guides/how-much-does-a-website-cost">how much a website costs in 2027</Link>.</p>
        </div>
      </section>

      <style>{`
        .ce-hero { padding: calc(var(--nav-h) + 48px) 0 40px; background: var(--hero-bg); border-bottom: 1px solid var(--border); }
        .ce-crumbs { font-size: 14px; color: var(--cream-muted); margin-bottom: 18px; }
        .ce-crumbs a { color: var(--gold); }
        .ce-hero h1 { font-family: var(--font-display); font-weight: 600; font-size: clamp(36px, 5vw, max(56px, 3.8vw)); line-height: 1.08; color: var(--cream); margin: 14px 0 16px; max-width: 15.4em; }
        .ce-hero h1 em { color: var(--gold-pure); }
        [data-theme="light"] .ce-hero h1 em { color: var(--gold); }
        .ce-hero p { color: var(--cream-dim); font-size: 17px; line-height: 1.65; max-width: 640px; }
        .ce-hero p a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; }
        .ce-sec { padding: 56px 0; }
        .ce-faq-sec { border-top: 1px solid var(--border); }
        .ce-faq { max-width: 960px; }
        .ce-faq h2 { font-family: var(--font-display); font-weight: 600; font-size: clamp(30px, 4vw, 42px); color: var(--cream); }
        .ce-faq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 22px 36px; margin-top: 18px; }
        .ce-faq-grid > div { display: flex; flex-direction: column; gap: 4px; color: var(--cream-dim); line-height: 1.6; font-size: 15px; }
        .ce-faq-grid strong { color: var(--cream); }
        .ce-more { margin-top: 28px; color: var(--cream-dim); }
        .ce-more a { color: var(--gold); }
      `}</style>
    </main>
  );
}
