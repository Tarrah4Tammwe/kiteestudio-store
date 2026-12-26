import type { Metadata } from 'next';
import Link from 'next/link';
import CustomEnquiryForm from '@/components/CustomEnquiryForm';
import FounderStamp from '@/components/FounderStamp';
import LocalPrice from '@/components/LocalPrice';
import ReferralBanner from '@/components/ReferralBanner';
import { getSettings } from '@/lib/customOrders';
import { Dome, Medal } from '@/components/Medal';
import CleanStartOffer from '@/components/CleanStartOffer';
import { kickstartCss } from '@/components/kickstartCss';
import { launchOn } from '@/lib/estimate';
import { CLEAN_START_URL, KICKSTART_EXTRAS, KICKSTART_PACKS } from '@/lib/kickstart';
import { share } from '@/lib/seo';

export const revalidate = 60;

const URL = 'https://kiteestudio.com/custom/kickstart';
const DESCRIPTION = 'You bring the idea. I build the business around it: name, look, words, website or shop, Google setup and launch plan. Then I hand it over and you own it.';

export const metadata: Metadata = {
  title: 'Done-for-you business setup from just an idea',
  description: DESCRIPTION,
  alternates: { canonical: URL },
  ...share({ title: 'You bring the idea. I’ll build the business around it.', description: DESCRIPTION, path: '/custom/kickstart' }),
};

const pounds = (n: number) => `£${n.toLocaleString('en-GB')}`;

const YOURS = [
  ['No platform rent', 'You pay for the shop to be built, then it’s yours. There’s no shop platform charging you every month.'],
  ['It’s in your name', 'The website, domain and accounts all belong to you, so you’re never locked in.'],
  ['Life can happen', 'Busy, tired or off on another idea for a few months? No platform fee stacks up while you’re away.'],
];

const YOU = ['Tell me the idea', 'Pick between two options, one decision at a time', 'Prove who you are to Google, Stripe or your bank', 'Register the business and sort tax and insurance', 'Open the doors and look after your customers'];
const ME = ['Turn the idea into a clear plan', 'Create the look and write the words', 'Build the site or shop and test it', 'Set up payments, email and Google', 'Show you how to run it, on video and in a plain-English guide'];

const STEPS = [
  ['Send the messy version', 'A few lines or a photo of a scribble is plenty. I reply within 2 working days.'],
  ['Get one clear quote', 'A fixed price, what’s included, what isn’t, and a date.'],
  ['Make small decisions', 'One at a time, two options each, with my recommendation. One private page shows what’s done and what’s next.'],
  ['Get the keys', 'I hand over a business that’s ready to open, with everything in your name.'],
];

export default async function KickstartPage() {
  const s = await getSettings();
  const offer = s.open && launchOn();
  const faqs: [string, string][] = [
    ['Is this like Shopify?', 'Think Shopify, but you own it outright. You get a proper online shop with products, payments and a back office. The difference is that it’s built for you and belongs to you, so there’s no shop platform to pay every month.'],
    ['What will I still have to pay for?', 'Your domain name once a year, website hosting, and a small card fee when somebody buys. If you sell printed items, you pay the printer for each order. I list every running cost in your quote before you pay anything. Care plans are optional.'],
    ['What if I don’t have a name, a logo or photos?', 'That’s what Kickstart is for. I can create all of it. If you already have some of it, we use what you’ve got and you only pay for the rest.'],
    ['I have too many ideas. Can you help me choose?', `Yes, start with The Plan. For ${pounds(KICKSTART_PACKS[0].price)} we choose one idea and work out what to build first. If you go ahead with a build, that comes off the price.`],
    ['What if I go quiet halfway through?', 'It happens, and it’s fine. We agree at the start how pausing works, so a hard month doesn’t end your project.'],
    ['Do you promise sales or a spot on Google?', 'No, and be careful of anyone who does. I set everything up properly and give you a launch plan. Google decides what it shows, and sales depend on what happens after you open.'],
    ['Do you work outside the UK?', 'Yes, anywhere in the world, all online. Prices are in pounds, with a rough price in your own currency beside them.'],
  ];
  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'Service', name: 'Business Kickstart', serviceType: 'Done-for-you business setup', url: URL, description: DESCRIPTION,
      provider: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' }, areaServed: 'Worldwide',
      offers: KICKSTART_PACKS.map(p => ({ '@type': 'Offer', name: `Kickstart ${p.name}`, priceCurrency: 'GBP', price: p.price, ...(p.from && { priceSpecification: { '@type': 'PriceSpecification', minPrice: p.price, priceCurrency: 'GBP' } }) })),
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Custom work', item: 'https://kiteestudio.com/custom' },
        { '@type': 'ListItem', position: 2, name: 'Business Kickstart', item: URL },
      ],
    },
  ];

  return (
    <main className="ks">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="ks-hero">
        <div className="container ks-hero-grid">
          <div>
            <nav className="ks-crumbs" aria-label="Breadcrumb"><Link href="/custom">Custom work</Link> <span aria-hidden="true">›</span> Business Kickstart</nav>
            <h1>You bring the idea. <em>I’ll build the business around it.</em></h1>
            <p>You can see the t-shirts, the treatment room, the dog walks, the little shop. It’s the hundred jobs in between that stop you. I do those: the name, the look, the words, the website or shop, the Google setup and the launch plan. Then I hand you the keys.</p>
            <div className="ks-ctas">
              <a href="#enquire" className="btn-gold">Tell me your idea</a>
              <a href="#packages" className="btn-outline">See what you get</a>
            </div>
            <ReferralBanner />
          </div>
          <div className="ks-art-col">
            <Shopfront />
            {offer && <CleanStartOffer more />}
          </div>
        </div>
      </section>

      <section className="ks-sec">
        <div className="container">
          <div className="ks-own">
            <h2>Think Shopify, but you own it outright.</h2>
            <p className="ks-lead">A real shop with products, payments and a back office, without renting it from a platform.</p>
            <div className="ks-three">
              {YOURS.map(([t, d], i) => <div key={t}><Medal i={(['key', 'shop', 'coin'] as const)[i] ?? 'star'} /><strong>{t}</strong><span>{d}</span></div>)}
            </div>
          </div>
        </div>
      </section>

      <section id="packages" className="ks-sec ks-packs-sec">
        <div className="container">
          <div className="section-head"><div><h2>Pick your starting point</h2><p>Not sure? Start with The Plan. Your quote is fixed before any work begins.</p></div></div>
          <div className="ks-packs">
            {KICKSTART_PACKS.map((p, i) => (
              <div key={p.id} className="ks-pack">
                <Dome i={(['map', 'site', 'shop', 'rocket'] as const)[i] ?? 'star'} />
                <h3>{p.name}</h3>
                <p>{p.for}</p>
                <div className="ks-price">{p.from ? 'From ' : ''}{pounds(p.price)} <LocalPrice gbp={p.price} /></div>
                <ul>{p.points.map(x => <li key={x}>{x}</li>)}</ul>
                <div className="ks-time">{p.time}</div>
                <a href={`/custom/kickstart?pack=${p.id}#enquire`} className="btn-outline" aria-label={`Start with ${p.name}`}>Start here</a>
              </div>
            ))}
          </div>
          <p className="ks-small">Timings start once your first decisions are made, and your quote gives you a date. Your domain, hosting, card fees and printing are paid directly to those companies, and I list them in your quote.</p>
          <p className="ks-small">Offering a service of any kind? Here’s one worked example: <Link href={CLEAN_START_URL}>everything I set up for a new cleaning business</Link>.</p>
        </div>
      </section>

      <section className="ks-how">
        <div className="container">
          <div className="section-head"><div><h2>Made for brains that start things</h2><p>I’m an AuDHD founder, so I built this around the bit where good ideas usually get stuck.</p></div></div>
          <ol className="ks-steps">
            {STEPS.map(([t, d], i) => <li key={t}><span className="ks-num" aria-hidden="true">{i + 1}</span><strong>{t}</strong><span>{d}</span></li>)}
          </ol>
        </div>
      </section>

      <section className="ks-sec">
        <div className="container ks-split">
          <div className="ks-list ks-list-me"><h2>What I do</h2><ul>{ME.map(x => <li key={x}>{x}</li>)}</ul></div>
          <div className="ks-list"><h2>What you do</h2><ul>{YOU.map(x => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </section>

      <section className="ks-sec ks-extras-sec">
        <div className="container ks-extras">
          <div>
            <h2>Already have some of it?</h2>
            <p>Then only pay for the missing pieces. Tell me what you’ve got and I’ll quote for the rest. Already trading? See <Link href="/services">everything I can add to a business you’re running</Link>.</p>
            <p>Know exactly what you want built? <Link href="/custom">Custom work</Link> is the better place, and the <Link href="/custom/estimate">cost estimator</Link> gives you a price in 5 taps.</p>
          </div>
          <ul>{KICKSTART_EXTRAS.map(x => <li key={x.name}><span>{x.name}</span><strong>{x.price}</strong></li>)}</ul>
        </div>
      </section>

      <FounderStamp />

      <section id="enquire" className="ks-sec">
        <div className="container">
          <div className="ks-form-card">
            <h2>Tell me your idea</h2>
            <p>The messy version is perfect. No commitment, and your details stay private.</p>
            {s.open ? <CustomEnquiryForm kickstart /> : <p><strong>I’m fully booked right now.</strong> Please check back soon, or send a note through the <Link href="/contact">contact page</Link>.</p>}
          </div>
        </div>
      </section>

      <section className="ks-sec ks-faq-sec">
        <div className="container ks-faq">
          <h2>Good to know</h2>
          <div className="ks-faq-grid">{faqs.map(([q, a]) => <div key={q}><strong>{q}</strong><span>{a}</span></div>)}</div>
          <p className="ks-small">Shopify is a trade mark of Shopify Inc. KiTee Studio isn’t connected to or endorsed by Shopify.</p>
        </div>
      </section>

      <style>{kickstartCss}</style>
    </main>
  );
}

// The hero picture: a scribbled idea on a note, and the shop it turned into.
function Shopfront() {
  const shirt = 'M-26,-22 L-10,-30 Q0,-20 10,-30 L26,-22 L38,-4 L25,5 L21,-1 L21,36 L-21,36 L-21,-1 L-25,5 L-38,-4 Z';
  return (
    <div className="ks-art">
      <svg viewBox="0 0 460 470" role="img" aria-label="A handwritten note saying “I want to sell my t-shirts”, next to the finished shop with its lights on and an open sign">
        <defs>
          <linearGradient id="ks-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A2A60" /><stop offset="1" stopColor="#3C0A28" /></linearGradient>
          <linearGradient id="ks-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7E3A6" /><stop offset=".5" stopColor="#D4AF37" /><stop offset="1" stopColor="#9A7420" /></linearGradient>
          <radialGradient id="ks-glow" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#FFF3CF" /><stop offset="1" stopColor="#F0C877" /></radialGradient>
        </defs>
        <ellipse cx="236" cy="446" rx="196" ry="14" fill="#3C0A28" opacity=".28" />
        {/* building */}
        <path d="M56 440 V190 A174 174 0 0 1 404 190 V440 Z" fill="url(#ks-wall)" stroke="url(#ks-gold)" strokeWidth="8" />
        <path d="M86 176 A146 146 0 0 1 200 48" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="10" strokeLinecap="round" />
        <polygon fill="#F2CF86" transform="translate(212 58) scale(1.5)" points="12,0 13.8,7.8 20.5,3.5 16.2,10.2 24,12 16.2,13.8 20.5,20.5 13.8,16.2 12,24 10.2,16.2 3.5,20.5 7.8,13.8 0,12 7.8,10.2 3.5,3.5 10.2,7.8" />
        <text x="230" y="140" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize="36" fill="#FFF6E6">Your Name Here</text>
        {/* window */}
        <rect x="84" y="206" width="186" height="188" rx="8" fill="url(#ks-glow)" stroke="url(#ks-gold)" strokeWidth="5" />
        <path d="M98 262 H256" stroke="#6B1A4A" strokeWidth="4" strokeLinecap="round" />
        {[[134, '#6B1A4A', '#F2CF86'], [220, '#FFFBF1', '#8A2A60']].map(([x, c, star]) => (
          <g key={String(x)} transform={`translate(${x} 306)`}>
            <path d="M0 -44 V-30 M-14 -26 L0 -34 L14 -26" fill="none" stroke="#6B1A4A" strokeWidth="2.5" />
            <path d={shirt} fill={String(c)} stroke="#3C0A28" strokeWidth="2" strokeLinejoin="round" />
            <polygon fill={String(star)} transform="translate(-10 -4) scale(.84)" points="12,0 13.8,7.8 20.5,3.5 16.2,10.2 24,12 16.2,13.8 20.5,20.5 13.8,16.2 12,24 10.2,16.2 3.5,20.5 7.8,13.8 0,12 7.8,10.2 3.5,3.5 10.2,7.8" />
          </g>
        ))}
        <rect x="98" y="362" width="158" height="12" rx="4" fill="#C9A04A" />
        {/* door */}
        <path d="M292 440 V206 H378 V440 Z" fill="#5A1440" stroke="url(#ks-gold)" strokeWidth="5" />
        <rect x="306" y="250" width="58" height="104" rx="6" fill="url(#ks-glow)" />
        <circle cx="306" cy="386" r="6" fill="#F2CF86" />
        <g transform="rotate(-5 335 300)"><rect x="308" y="284" width="54" height="30" rx="6" fill="#FFFBF1" stroke="#6B1A4A" strokeWidth="2" /><text x="335" y="304" textAnchor="middle" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="15" letterSpacing="1" fill="#6B1A4A">OPEN</text></g>
        {/* awning */}
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${66 + i * 41} 168 h41 v34 a20.5 16 0 0 1 -41 0 Z`} fill={i % 2 ? '#FFF6E6' : '#D4AF37'} stroke="#3C0A28" strokeOpacity=".25" />)}
      </svg>
      <div className="ks-note" aria-hidden="true">I want to sell my t-shirts…</div>
    </div>
  );
}
