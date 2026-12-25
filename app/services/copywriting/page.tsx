import type { Metadata } from 'next';
import Link from 'next/link';
import FounderStamp from '@/components/FounderStamp';
import ReferralBanner from '@/components/ReferralBanner';
import { BookSection, Faqs, ServiceCard, ServiceJsonLd, WordsArt, serviceCss } from '@/components/ServiceParts';
import { getSettings } from '@/lib/customOrders';
import { inGroup, service } from '@/lib/services';
import { share } from '@/lib/seo';

export const revalidate = 60;

const list = inGroup('words');
const polish = service('words-polish')!, write = service('words-write')!;
const DESCRIPTION = `Website copywriting for small businesses, in plain words that sound like you. Polish what you have from £${polish.price}, or have up to 5 pages written from £${write.price}.`;

export const metadata: Metadata = {
  title: 'Website copywriting for small businesses',
  description: DESCRIPTION,
  alternates: { canonical: 'https://kiteestudio.com/services/copywriting' },
  ...share({ title: 'You know what you do. I’ll help you say it.', description: DESCRIPTION, path: '/services/copywriting' }),
};

const FAQS: [string, string][] = [
  ['I don’t know what to say. Is that OK?', 'Yes, that’s the usual starting point. I send a few easy questions. Answer them in writing or ramble into a voice note, and I’ll find the good bits.'],
  ['Will it still sound like me?', 'That’s the aim. I work from how you talk, and you get 2 rounds of changes to fix anything that feels off.'],
  ['Do you put it on my website for me?', 'If I’m building your site, yes, it goes straight in. For a site somebody else built, you get the words laid out page by page, ready to paste. I can put them in for you too, just ask for it in your quote.'],
  ['Will it help me show up on Google?', 'Clear pages help, and Write it for me includes your page titles and search descriptions. For research into what people search for and the technical side, add SEO.'],
  ['I need more than 5 pages, or product descriptions.', 'Tell me roughly how many and I’ll send a fixed quote.'],
  ['Who owns the words?', 'You do, once you’ve paid. Use them anywhere you like.'],
];

export default async function CopywritingPage() {
  const s = await getSettings();
  return (
    <main className="sv">
      <ServiceJsonLd name="Website copywriting" type="Copywriting" path="/services/copywriting" description={DESCRIPTION} services={list} faqs={FAQS} />
      <section className="sv-hero">
        <div className="container sv-hero-grid">
          <div>
            <nav className="sv-crumbs" aria-label="Breadcrumb"><Link href="/services">Services</Link> <span aria-hidden="true">›</span> Copywriting</nav>
            <h1>You know what you do. <em>I’ll help you say it.</em></h1>
            <p>Writing about your own business is hard. You’re too close to it. I turn what’s in your head into website copy that’s clear, warm and sounds like a person.</p>
            <div className="sv-ctas">
              <a href="#options" className="btn-gold">See options and prices</a>
              <a href="#book" className="btn-outline">Tell me about your business</a>
            </div>
            <ReferralBanner />
          </div>
          <WordsArt />
        </div>
      </section>

      <section id="options" className="sv-sec">
        <div className="container">
          <div className="section-head"><div><h2>Two ways to do it</h2><p>For a site I’m building, one you already have, or one you haven’t started.</p></div></div>
          <div className="sv-cards sv-cards-2">{list.map(x => <ServiceCard key={x.id} s={x} base="/services/copywriting" />)}</div>
        </div>
      </section>

      <BookSection open={s.open} services={[...list.map(x => x.id), 'seo-full']} title="Tell me about your business" />
      <FounderStamp />
      <Faqs faqs={FAQS}>
        <p className="sv-more">Words sorted, but nobody’s finding them? See <Link href="/services/seo">SEO for small business websites</Link>, or <Link href="/services">everything else I can add</Link>.</p>
      </Faqs>
      <style>{serviceCss}</style>
    </main>
  );
}
