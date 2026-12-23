import type { Metadata } from 'next';
import Link from 'next/link';
import FounderStamp from '@/components/FounderStamp';
import ReferralBanner from '@/components/ReferralBanner';
import { BookSection, Faqs, SearchArt, ServiceCard, ServiceJsonLd, WordsArt, serviceCss } from '@/components/ServiceParts';
import { getSettings } from '@/lib/customOrders';
import { SERVICES, SERVICE_GROUPS, inGroup, service } from '@/lib/services';
import { share } from '@/lib/seo';

export const revalidate = 60;

const DESCRIPTION = 'Book just the part you need: SEO, website copywriting, a logo, online booking, payments and more. Clear prices, for any website, whoever built it.';

export const metadata: Metadata = {
  title: 'Website services: SEO, copywriting and add-ons',
  description: DESCRIPTION,
  alternates: { canonical: 'https://kiteestudio.com/services' },
  ...share({ title: 'Got a website? Add just the part it’s missing.', description: DESCRIPTION, path: '/services' }),
};

const FAQS: [string, string][] = [
  ['You didn’t build my website. Can you still help?', 'Yes. Send me the address and tell me what it’s built with, if you know. If your website builder limits what I can do, I’ll tell you before you pay.'],
  ['Do I have to book a whole project?', 'No. Everything here can be booked on its own, and you can come back for the next piece when you’re ready.'],
  ['I’m already having a site built with you. Can I add something?', 'Yes, at any point. I’ll add it to your quote before the build starts, or quote it separately once we’re under way or finished.'],
  ['Is the price fixed?', 'A plain price is the price. “From” means it depends on the size of your site. Either way you get a fixed quote first, and nothing is added without your OK.'],
  ['How do I pay?', 'By card through Stripe, once you’ve said yes to your quote. Prices are in pounds, with a rough price in your own currency beside them.'],
  ['Do you work outside the UK?', 'Yes, anywhere in the world, all online.'],
];

export default async function ServicesPage() {
  const s = await getSettings();
  return (
    <main className="sv">
      <ServiceJsonLd name="Website services" type="Website services" path="/services" description={DESCRIPTION} services={SERVICES} faqs={FAQS} />
      <section className="sv-hero">
        <div className="container">
          <h1>Got a website? <em>Add just the part it’s missing.</em></h1>
          <p>You don’t need a whole new site to fix one thing. Pick what you need, see the price, and book it on its own. It doesn’t matter who built your website.</p>
          <div className="sv-ctas">
            <a href="#book" className="btn-gold">Tell me what you need</a>
            <a href="#look" className="btn-outline">See everything I can add</a>
          </div>
          <ReferralBanner />
        </div>
      </section>

      <section className="sv-sec">
        <div className="container sv-doors">
          <Link href="/services/seo" className="sv-door">
            <div className="sv-door-art"><SearchArt /></div>
            <div className="sv-door-text"><h2>Get found</h2><p>SEO for Google, Bing and AI search. Start with a check, or have the whole thing done for you.</p><b>From £{service('seo-check')!.price} <span aria-hidden="true">→</span></b></div>
          </Link>
          <Link href="/services/copywriting" className="sv-door">
            <div className="sv-door-art"><WordsArt /></div>
            <div className="sv-door-text"><h2>Get the words right</h2><p>Website copywriting. I’ll polish what you’ve got, or write it from a few answers and a voice note.</p><b>From £{service('words-polish')!.price} <span aria-hidden="true">→</span></b></div>
          </Link>
        </div>
      </section>

      {SERVICE_GROUPS.filter(g => !g.href).map(g => (
        <section key={g.id} id={g.id} className="sv-sec">
          <div className="container">
            <div className="section-head"><div><h2>{g.title}</h2><p>{g.line}</p></div></div>
            <div className="sv-cards">{inGroup(g.id).map(x => <ServiceCard key={x.id} s={x} base="/services" />)}</div>
          </div>
        </section>
      ))}

      <section className="sv-band">
        <div className="container">
          <div className="section-head"><h2>Before, during or after</h2></div>
          <div className="sv-three">
            <div><strong>Before</strong><span>Sort your name, logo or words first, so your build has everything it needs.</span></div>
            <div><strong>During</strong><span>Having a site built with me? Add any of these to your quote.</span></div>
            <div><strong>After</strong><span>Site finished last month, or five years ago? Book one thing and leave the rest alone.</span></div>
          </div>
        </div>
      </section>

      <BookSection open={s.open} services={SERVICES.map(x => x.id)} />
      <FounderStamp />
      <Faqs faqs={FAQS}>
        <p className="sv-more">Need the website too? See <Link href="/custom">custom websites and apps</Link>, or get a price in 5 taps with the <Link href="/custom/estimate">cost estimator</Link>. Only have an idea? <Link href="/custom/kickstart">Start with Business Kickstart</Link>.</p>
      </Faqs>
      <style>{serviceCss}</style>
    </main>
  );
}
