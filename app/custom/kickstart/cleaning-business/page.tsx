import type { Metadata } from 'next';
import Link from 'next/link';
import CleanStartOffer from '@/components/CleanStartOffer';
import CustomEnquiryForm from '@/components/CustomEnquiryForm';
import FounderStamp from '@/components/FounderStamp';
import { kickstartCss } from '@/components/kickstartCss';
import LocalPrice from '@/components/LocalPrice';
import { Medal, type MedalIcon } from '@/components/Medal';
import ReferralBanner from '@/components/ReferralBanner';
import { getSettings } from '@/lib/customOrders';
import { launchOn } from '@/lib/estimate';
import { CLEAN_START_URL, kickstartPack } from '@/lib/kickstart';
import { share } from '@/lib/seo';

export const revalidate = 60;

const URL = `https://kiteestudio.com${CLEAN_START_URL}`;
const DESCRIPTION = 'Starting a cleaning business? I set it up for you: name check, logo wordmark, website with a quote form, business email and Google. You own all of it.';

export const metadata: Metadata = {
  title: 'Start a cleaning business: website and set-up, done for you',
  description: DESCRIPTION,
  alternates: { canonical: URL },
  ...share({ title: 'Start your cleaning business. I’ll set it all up.', description: DESCRIPTION, path: CLEAN_START_URL }),
};

const GET: [MedalIcon, string, string][] = [
  ['spark', 'A name and a look', 'I check your name is free to use online, then make your wordmark, colours and fonts, ready for a van, a tabard or a flyer.'],
  ['site', 'A website that sells the clean', 'One page with what you clean, where you work and why people can trust you with their keys. I write every word.'],
  ['phone', 'A way to ask for a quote', 'A simple form that works on any phone, so people can reach you while you’re out on a job.'],
  ['search', 'Set up on Google', 'Your site is submitted to Google and your Business Profile is ready for you to verify.'],
  ['words', 'A proper business email', 'Your own domain and an address like hello@yourname, instead of a personal inbox.'],
  ['map', 'A 30-day plan for first customers', 'Who to tell, what to say and what to do each week, with the messages already written.'],
];

const YOURS = ['Register the business where you live', 'Get insurance before your first job (public liability is the usual one)', 'Buy your kit and products', 'Set your prices, with my help if you want it', 'Do the cleaning, and ask happy customers for a review'];

const ALSO = ['Therapy and counselling', 'Dog walking and pet sitting', 'Gardening', 'Mobile beauty and nails', 'Fitness and Pilates', 'Tutoring', 'Handyman jobs', 'Mobile car valeting', 'Celebration cakes'];

export default async function CleaningBusinessPage() {
  const s = await getSettings();
  const offer = s.open && launchOn();
  const pack = kickstartPack('essentials')!;
  const price = `£${pack.price.toLocaleString('en-GB')}`;
  const faqs: [string, string][] = [
    ['What do I need to start a cleaning business?', 'Less than most businesses: basic kit, insurance, a price list, and a way for people to find you and ask for a quote. Rules on registering and tax depend on where you live, so check your government’s website. I take care of the name, website, email and Google side.'],
    ['How much does it cost to set up?', `Kickstart Essentials starts from ${price}, and your quote is fixed before any work begins. You also pay for your domain name once a year, and for hosting if your site needs a paid plan. I list every running cost first.`],
    ['I already have customers. Is this still for me?', 'Yes. If you’ve been working from word of mouth or a Facebook page, this gives you somewhere proper to send people. We use whatever you already have.'],
    ['Can customers book and pay online?', 'They can. Online booking and payments are part of the Business package, or can be added later. Many cleaners start with a quote form, because every home is different.'],
    ['Will I be top of Google?', 'Nobody can honestly promise that. I set everything up so Google can find and understand your business. Reviews and time do the rest.'],
    ['Do you work outside the UK?', 'Yes, anywhere in the world, all online.'],
  ];
  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'Service', name: 'Cleaning business set-up', serviceType: 'Done-for-you business setup', url: URL, description: DESCRIPTION,
      provider: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' }, areaServed: 'Worldwide',
      offers: { '@type': 'Offer', name: 'Kickstart Essentials', priceCurrency: 'GBP', price: pack.price, priceSpecification: { '@type': 'PriceSpecification', minPrice: pack.price, priceCurrency: 'GBP' } },
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Custom work', item: 'https://kiteestudio.com/custom' },
        { '@type': 'ListItem', position: 2, name: 'Business Kickstart', item: 'https://kiteestudio.com/custom/kickstart' },
        { '@type': 'ListItem', position: 3, name: 'Cleaning business', item: URL },
      ],
    },
  ];

  return (
    <main className="ks">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="ks-hero">
        <div className="container ks-hero-grid cb-hero">
          <div>
            <nav className="ks-crumbs" aria-label="Breadcrumb"><Link href="/custom">Custom work</Link> <span aria-hidden="true">›</span> <Link href="/custom/kickstart">Business Kickstart</Link> <span aria-hidden="true">›</span> Cleaning</nav>
            <h1>Start your cleaning business. <em>I’ll set it all up.</em></h1>
            <p>You know how to make a place shine. The name, the website, the words and the Google bits are what keep it stuck as an idea. I do those, then hand you a business that’s ready for its first customer, and it’s all yours.</p>
            <p className="ks-small">Different kind of business? <a href="#any-service">It works for any service</a>.</p>
            {!offer && <p className="cb-price"><strong>From {price}</strong> <LocalPrice gbp={pack.price} /> · {pack.time.toLowerCase()}</p>}
            <div className="ks-ctas">
              <a href="#enquire" className="btn-gold">Tell me your idea</a>
              <a href="#get" className="btn-outline">See what you get</a>
            </div>
            <ReferralBanner />
          </div>
          {offer && <CleanStartOffer base={CLEAN_START_URL} />}
          <PhoneSite />
        </div>
      </section>

      <section id="get" className="ks-sec">
        <div className="container">
          <div className="section-head"><div><h2>What you get</h2><p>Kickstart Essentials, from {price}. {pack.time} once your first decisions are made.</p></div></div>
          <div className="ks-three cb-get">
            {GET.map(([i, t, d]) => <div key={t}><Medal i={i} /><strong>{t}</strong><span>{d}</span></div>)}
          </div>
          <p className="ks-small">Want online booking, more pages or a full logo and brand kit? Look at <Link href="/custom/kickstart#packages">all the Kickstart packages</Link>.</p>
        </div>
      </section>

      <section className="ks-sec cb-top0">
        <div className="container ks-split">
          <div className="ks-list ks-list-me"><h2>The jobs only you can do</h2><ul>{YOURS.map(x => <li key={x}>{x}</li>)}</ul></div>
          <div className="ks-list" id="any-service"><h2>Not cleaning?</h2><p className="cb-also">The same set-up works for any service people book you for{offer ? ', and so does the January offer' : ''}.</p><ul>{ALSO.map(x => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </section>

      <FounderStamp />

      <section id="enquire" className="ks-sec">
        <div className="container">
          <div className="ks-form-card">
            <h2>Tell me about your business</h2>
            <p>A few lines is plenty. No commitment, and your details stay private.</p>
            {s.open ? <CustomEnquiryForm kickstart /> : <p><strong>I’m fully booked right now.</strong> Please check back soon, or send a note through the <Link href="/contact">contact page</Link>.</p>}
          </div>
        </div>
      </section>

      <section className="ks-sec ks-faq-sec">
        <div className="container ks-faq">
          <h2>Starting a cleaning business: good to know</h2>
          <div className="ks-faq-grid">{faqs.map(([q, a]) => <div key={q}><strong>{q}</strong><span>{a}</span></div>)}</div>
        </div>
      </section>

      <style>{kickstartCss + css}</style>
    </main>
  );
}

// The hero picture: what a customer sees on their phone. A made-up business.
function PhoneSite() {
  return (
    <figure className="cb-fig">
      <div className="cb-phone" role="img" aria-label="An example cleaning business website on a phone, with a form asking about the home and how often to clean">
        <div className="cb-screen" aria-hidden="true">
          <div className="cb-bar"><b>Your Name Here</b><i>Menu</i></div>
          <div className="cb-top">
            <svg viewBox="0 0 120 96" width="118"><path d="M44 40h26l5 50a4 4 0 0 1-4 4H43a4 4 0 0 1-4-4z" fill="#FFF" stroke="#0F5F58" strokeWidth="3" /><path d="M42 60h30l2.6 30a3 3 0 0 1-3 3H42.500a3 3 0 0 1-3-3z" fill="#7ED3C6" /><path d="M48 40V26h18v14M46 26V14h30l8 8-8 4z" fill="#F2B84B" stroke="#0F5F58" strokeWidth="3" strokeLinejoin="round" /><path d="M50 26c0 8-4 9-8 11" fill="none" stroke="#0F5F58" strokeWidth="3" strokeLinecap="round" /><g fill="#F2B84B"><path d="M100 12l2.500 7.500 7.500 2.500-7.500 2.500-2.500 7.500-2.500-7.500-7.500-2.500 7.500-2.500z" /><path d="M20 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" /><path d="M100 50l1.800 5 5 1.800-5 1.800-1.800 5-1.800-5-5-1.800 5-1.800z" /></g></svg>
            <strong>Come home to clean.</strong>
            <span>Friendly, insured home cleaning in your area.</span>
          </div>
          <div className="cb-form">
            <b>Get your quote</b>
            <span>Bedrooms</span>
            <div><i>1</i><i className="on">2</i><i>3</i><i>4+</i></div>
            <span>How often?</span>
            <div><i className="on">Weekly</i><i>Fortnightly</i><i>One-off</i></div>
            <span>Any extras?</span>
            <div><i className="on">Oven</i><i>Windows</i><i>Ironing</i></div>
            <em>Ask for my price</em>
          </div>
        </div>
      </div>
      <figcaption>An example. Yours has your name, your colours and your words.</figcaption>
    </figure>
  );
}

const css = `
.cb-price strong { color: var(--cream); font-size: 20px; }
.ks .cb-price { margin-top: 12px; }
.cb-hero .ks-offer { margin: 0; }
.cb-hero .cb-fig { width: 340px; max-width: 100%; margin: 0 auto; }
/* Text, offer, phone: stacked on phones, offer under the text on laptops, three across on big screens. */
@media (min-width: 900px) {
  .cb-hero { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 30px 48px; }
  .cb-hero > div:first-child { align-self: end; }
  .cb-hero .ks-offer { grid-column: 1; align-self: start; }
  .cb-hero .cb-fig { grid-column: 2; grid-row: 1 / span 2; }
}
@media (min-width: 1500px) {
  .cb-hero { grid-template-columns: minmax(0, 1fr) 420px 380px; gap: 72px; }
  .cb-hero > div:first-child { align-self: center; }
  .cb-hero .ks-offer { grid-column: 2; align-self: center; }
  .cb-hero .cb-fig { grid-column: 3; grid-row: 1; }
}
.cb-fig figcaption { text-align: center; color: var(--cream-dim); font-size: 14px; margin-top: 18px; }
.cb-phone { padding: 11px; border-radius: 46px; background: linear-gradient(145deg, #4A4350, #17121A 45%, #3A3340); box-shadow: inset 0 0 0 2px rgba(255,255,255,.18), 0 30px 44px -14px rgba(60,10,40,.5); transform: rotate(2deg); }
.cb-screen { border-radius: 36px; overflow: hidden; background: #F3FBF9; color: #123F3B; font-size: 14px; line-height: 1.4; }
.cb-bar { display: flex; justify-content: space-between; align-items: center; padding: 20px 20px 12px; background: #fff; }
.cb-bar b { font-family: var(--font-display); font-weight: 700; font-size: 22px; color: #0F5F58; }
.cb-screen i { font-style: normal; }
.cb-top { display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; padding: 18px 20px 20px; background: linear-gradient(170deg, #CDEFE8, #8ED8CB); }
.cb-top strong { font-family: var(--font-display); font-weight: 700; font-size: 30px; line-height: 1.05; }
.cb-top span { font-size: 15px; }
.cb-form { display: flex; flex-direction: column; gap: 8px; padding: 18px 20px 24px; }
.cb-form > b { font-size: 18px; }
.cb-form > span { font-weight: 600; margin-top: 2px; }
.cb-form > div { display: flex; flex-wrap: wrap; gap: 7px; }
.cb-form div i { padding: 6px 12px; border-radius: 999px; background: #fff; border: 1.5px solid #A9D9D0; font-weight: 500; }
.cb-form div i.on { background: #0F5F58; border-color: #0F5F58; color: #fff; }
.cb-form em { font-style: normal; text-align: center; font-weight: 700; font-size: 16px; padding: 12px; margin-top: 8px; border-radius: 14px; background: #F2B84B; color: #3A2500; box-shadow: 0 3px 0 #C48B22; }
.ks .cb-get { margin-top: 0; grid-template-columns: repeat(3, minmax(0, 1fr)); }
@media (max-width: 1000px) { .ks .cb-get { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) { .ks .cb-get { grid-template-columns: 1fr; } }
.cb-top0 { padding-top: 0; }
.cb-also { color: var(--cream-dim); font-size: 16px; line-height: 1.6; margin-top: 12px; }
@media (max-width: 700px) { .cb-hero .cb-fig { width: 310px; } .cb-hero .ks-offer { margin: 0 auto; } .ks .ks-sec.cb-top0 { padding-top: 0; } .cb-phone { transform: none; } }
`;
