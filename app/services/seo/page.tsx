import type { Metadata } from 'next';
import Link from 'next/link';
import FounderStamp from '@/components/FounderStamp';
import ReferralBanner from '@/components/ReferralBanner';
import { BookSection, Faqs, SearchArt, ServiceCard, ServiceJsonLd, serviceCss } from '@/components/ServiceParts';
import { getSettings } from '@/lib/customOrders';
import { inGroup, service } from '@/lib/services';
import { share } from '@/lib/seo';

export const revalidate = 60;

const list = inGroup('found');
const check = service('seo-check')!, full = service('seo-full')!, month = service('seo-month')!;
const DESCRIPTION = `One-off SEO for small business websites, with clear prices. Get set up on Google, Bing and AI search. SEO check £${check.price}, full SEO from £${full.price}. No contract.`;

export const metadata: Metadata = {
  title: 'SEO for small business websites, one-off and no contract',
  description: DESCRIPTION,
  alternates: { canonical: 'https://kiteestudio.com/services/seo' },
  ...share({ title: 'Your website is live. Now let’s get it found.', description: DESCRIPTION, path: '/services/seo' }),
};

const FAQS: [string, string][] = [
  ['Can you get me to number one on Google?', 'Nobody can promise that, so be careful of anyone who does. Google decides the order. I make sure it can find your pages, understand them and match them to the right searches.'],
  ['How long until I see a difference?', 'The work takes about 2 weeks. Search engines then need time to visit and judge the changes, usually a few months, and longer if your site is brand new or your market is crowded.'],
  ['What about ChatGPT and other AI search?', 'AI search leans on the same things: pages it’s allowed to read, clear answers and real information about you. I check all of that as part of Full SEO. There’s no secret trick, and nobody can promise you a mention.'],
  ['Does my website need this if you built it?', 'It already has the basics, listed above. Full SEO is the extra work of researching what your customers search for and shaping your pages around it.'],
  ['Will you work on a site you didn’t build?', 'Yes. I’ll need a login or an invite, which you can remove when I’m done. If your website builder limits what can be changed, I’ll tell you before you pay.'],
  ['Do I have to pay every month?', `No. The check, the setup and Full SEO are one-off. If you want more after that, you can book a month for £${month.price}, one at a time.`],
  ['My site has more than 5 pages. What then?', 'Tell me roughly how many and I’ll send a fixed quote. Often it makes sense to start with the 5 pages that matter most.'],
  ['Do you run ads or buy links?', 'No. This is all about people finding you in the normal results. Bought links can get a site penalised, so I don’t touch them.'],
];

export default async function SeoPage() {
  const s = await getSettings();
  return (
    <main className="sv">
      <ServiceJsonLd name="SEO for small business websites" type="Search engine optimisation" path="/services/seo" description={DESCRIPTION} services={list} faqs={FAQS} />
      <section className="sv-hero">
        <div className="container sv-hero-grid">
          <div>
            <nav className="sv-crumbs" aria-label="Breadcrumb"><Link href="/services">Services</Link> <span aria-hidden="true">›</span> SEO</nav>
            <h1>Your website is live. <em>Now let’s get it found.</em></h1>
            <p>Having a website and being found are two separate jobs. SEO is the second one: helping Google, Bing and AI search understand what you do, so you can show up when somebody is looking for it.</p>
            <div className="sv-ctas">
              <a href="#options" className="btn-gold">See options and prices</a>
              <a href={`/services/seo?add=${check.id}#book`} className="btn-outline">Start with a £{check.price} check</a>
            </div>
            <ReferralBanner />
          </div>
          <SearchArt />
        </div>
      </section>

      <section id="options" className="sv-sec">
        <div className="container">
          <div className="section-head"><div><h2>Pick where to start</h2><p>Not sure? Book the check. If you go on to Full SEO, the £{check.price} comes off.</p></div></div>
          <div className="sv-cards sv-cards-2">{list.map(x => <ServiceCard key={x.id} s={x} base="/services/seo" />)}</div>
        </div>
      </section>

      <section id="included" className="sv-sec">
        <div className="container">
          <div className="section-head"><div><h2>Did I build your website?</h2><p>Then the basics are already done. Here’s what you have, and what Full SEO adds.</p></div></div>
          <div className="sv-split">
            <div className="sv-list">
              <h3>In every website I build</h3>
              <ul><li>A title and description on every page</li><li>A sitemap search engines can read</li><li>Pages that load fast and work on phones</li><li>Nothing blocking Google from visiting</li></ul>
            </div>
            <div className="sv-list sv-list-gold">
              <h3>What Full SEO adds</h3>
              <ul><li>Research into what your customers really search for</li><li>Every page reworked around those searches</li><li>Labels that spell out your services, area and prices to search engines</li><li>Google and Bing set up in your name, with your pages put forward</li><li>A report a month later, showing what’s being picked up</li></ul>
            </div>
          </div>
        </div>
      </section>

      <BookSection open={s.open} services={list.map(x => x.id)} title="Let’s look at your site" />
      <FounderStamp />
      <Faqs faqs={FAQS}>
        <p className="sv-more">Is it the words that need work? See <Link href="/services/copywriting">website copywriting</Link>, or <Link href="/services">everything else I can add</Link>.</p>
      </Faqs>
      <style>{serviceCss}</style>
    </main>
  );
}
