import type { ReactNode } from 'react';
import Link from 'next/link';
import CustomEnquiryForm from './CustomEnquiryForm';
import LocalPrice from './LocalPrice';
import { priceText, type Service } from '@/lib/services';

// Shared pieces of the /services pages: the service cards, the two hero
// pictures, the booking form, the questions and the structured data.

const SITE = 'https://kiteestudio.com';

export function ServiceCard({ s, base }: { s: Service; base: string }) {
  return (
    <div id={s.id} className={`sv-card${s.points ? ' sv-card-full' : ''}`}>
      <h3>{s.name}</h3>
      <p>{s.blurb}</p>
      {s.points && <ul>{s.points.map(x => <li key={x}>{x}</li>)}</ul>}
      {s.time && <div className="sv-time">{s.time}</div>}
      <div className="sv-foot">
        <div className="sv-price">{priceText(s).replace('from', 'From')} <LocalPrice gbp={s.price} /></div>
        <a href={`${base}?add=${s.id}#book`} className="btn-outline" aria-label={`Book ${s.name}`}>Book this</a>
      </div>
    </div>
  );
}

export function BookSection({ open, services, title = 'Tell me what you need' }: { open: boolean; services: string[]; title?: string }) {
  return (
    <section id="book" className="sv-sec">
      <div className="container">
        <div className="sv-form">
          <h2>{title}</h2>
          <p>No commitment. I’ll look at your site and reply within 2 working days with a fixed quote, and you pay nothing until you say yes.</p>
          {open ? <CustomEnquiryForm services={services} /> : <p><strong>I’m fully booked right now.</strong> Please check back soon, or send a note through the <Link href="/contact">contact page</Link>.</p>}
        </div>
      </div>
    </section>
  );
}

export function Faqs({ faqs, children }: { faqs: [string, string][]; children?: ReactNode }) {
  return (
    <section className="sv-sec sv-line">
      <div className="container sv-faq">
        <h2>Good to know</h2>
        <div className="sv-faq-grid">{faqs.map(([q, a]) => <div key={q}><strong>{q}</strong><span>{a}</span></div>)}</div>
        {children}
      </div>
    </section>
  );
}

export function ServiceJsonLd({ name, type, path, description, services, faqs }: { name: string; type: string; path: string; description: string; services: Service[]; faqs: [string, string][] }) {
  const url = `${SITE}${path}`;
  const data = [
    {
      '@context': 'https://schema.org', '@type': 'Service', name, serviceType: type, url, description, areaServed: 'Worldwide',
      provider: { '@type': 'Organization', name: 'KiTee Studio', url: SITE },
      offers: services.map(s => ({ '@type': 'Offer', name: s.name, priceCurrency: 'GBP', price: s.price, ...(s.from && { priceSpecification: { '@type': 'PriceSpecification', minPrice: s.price, priceCurrency: 'GBP' } }) })),
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Services', item: `${SITE}/services` },
        ...(path === '/services' ? [] : [{ '@type': 'ListItem', position: 2, name, item: url }]),
      ],
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

// A page of search results with a magnifying glass over the client's business.
export function SearchArt() {
  return (
    <div className="sv-art" role="img" aria-label="A search for a dog groomer for nervous dogs, with a magnifying glass over a small business in the results">
      <div className="sv-browser" aria-hidden="true">
        <div className="sv-query"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B1A4A" strokeWidth="3" strokeLinecap="round"><circle cx="10" cy="10" r="7" /><path d="M15.5 15.5 22 22" /></svg>dog groomer for nervous dogs</div>
        <div className="sv-result"><i /><i /><i /></div>
        <div className="sv-result sv-result-you"><b>Gentle Paws Grooming</b><span>One dog at a time, no cages, no rush. Book a first visit online.</span></div>
        <div className="sv-result"><i /><i /><i /></div>
      </div>
      <svg className="sv-lens" viewBox="0 0 200 200" aria-hidden="true">
        <defs><linearGradient id="sv-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7E3A6" /><stop offset=".5" stopColor="#D4AF37" /><stop offset="1" stopColor="#8E6A1C" /></linearGradient></defs>
        <path d="M128 128 L178 178" stroke="#3C0A28" strokeWidth="26" strokeLinecap="round" /><path d="M126 124 L174 172" stroke="#8A2A60" strokeWidth="14" strokeLinecap="round" />
        <circle cx="82" cy="82" r="62" fill="#fff" fillOpacity=".12" stroke="url(#sv-gold)" strokeWidth="13" />
        <path d="M44 72 A42 42 0 0 1 76 42" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="7" strokeLinecap="round" />
      </svg>
    </div>
  );
}

// The same business, before and after somebody wrote it properly.
export function WordsArt() {
  return (
    <div className="sv-art sv-words" role="img" aria-label="Before: We leverage bespoke canine wellness solutions. After: I groom nervous dogs, one at a time.">
      <div className="sv-before" aria-hidden="true"><small>Before</small><s>We leverage bespoke, holistic canine wellness solutions.</s></div>
      <div className="sv-after" aria-hidden="true"><small>After</small>I groom nervous dogs, one at a time.</div>
    </div>
  );
}

export const serviceCss = `
.sv h1, .sv h2, .sv h3 { font-family: var(--font-display); color: var(--cream); text-wrap: balance; }
.sv-hero { padding: calc(var(--nav-h) + 48px) 0 60px; background: var(--hero-bg); border-bottom: 1px solid var(--border); }
.sv-hero-grid { display: flex; flex-wrap: wrap; gap: 40px 56px; align-items: center; }
.sv-hero-grid > div:first-child { flex: 1 1 460px; min-width: 0; }
.sv-crumbs { padding: 0 !important; font-size: 14px; color: var(--cream-muted); margin-bottom: 18px; }
.sv-crumbs a { color: var(--gold); }
.sv h1 { font-weight: 600; font-size: clamp(40px, 5.2vw, max(62px, 4vw)); line-height: 1.05; margin: 0 0 18px; }
.sv h1 em { color: var(--gold-pure); }
[data-theme="light"] .sv h1 em { color: var(--gold); }
.sv-hero p { color: var(--cream-dim); font-size: 18px; line-height: 1.6; max-width: 580px; }
.sv-ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
.sv h2 { font-weight: 600; font-size: clamp(30px, 4vw, 44px); line-height: 1.1; }
.sv-sec { padding: 72px 0; scroll-margin-top: calc(var(--nav-h) - 20px); }
.sv-sec + .sv-sec:not(.sv-line) { padding-top: 0; }
.sv-line { border-top: 1px solid var(--border); }
.sv-sec .section-head p { font-size: 16px; }
.sv-doors { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 22px; }
.sv-door { display: flex; flex-direction: column; border-radius: 26px; overflow: hidden; background: var(--card-bg); border: 1.5px solid var(--border-mid); box-shadow: var(--card-shadow); transition: transform .18s, border-color .18s; }
.sv-door:hover { transform: translateY(-4px); border-color: var(--gold); }
.sv-door-art { display: grid; place-items: center; min-height: 340px; padding: 34px 26px; background: var(--tint-bg); }
.sv-door-text { display: flex; flex-direction: column; gap: 8px; padding: 26px 28px 28px; }
.sv-door-text p { color: var(--cream-dim); font-size: 16px; line-height: 1.6; }
.sv-door-text b { color: var(--gold); font-size: 17px; margin-top: 4px; }
.sv-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 18px; }
.sv-cards-2 { grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); }
.sv-card { display: flex; flex-direction: column; gap: 10px; padding: 26px; border-radius: 20px; background: var(--card-bg); border: 1px solid var(--border-mid); box-shadow: var(--card-shadow); scroll-margin-top: calc(var(--nav-h) + 20px); }
.sv-cards-2 > .sv-card:last-child:nth-child(odd) { grid-column: 1 / -1; }
.sv-card:target, #seo-full { border-color: var(--gold); box-shadow: 0 0 0 2px var(--gold), var(--card-shadow); }
.sv-card h3 { font-weight: 700; font-size: 26px; line-height: 1.15; }
.sv-card-full h3 { font-size: 31px; }
.sv-card > p { color: var(--cream-dim); font-size: 16px; line-height: 1.55; }
.sv-card:not(.sv-card-full) > p { flex: 1; }
.sv ul { list-style: none; margin: 0; padding: 0; }
.sv-card ul { flex: 1; display: flex; flex-direction: column; gap: 9px; padding-top: 14px; border-top: 1px solid var(--border-mid); }
.sv-card li, .sv-list li { position: relative; padding-left: 25px; color: var(--cream-dim); font-size: 16px; line-height: 1.5; }
.sv-card li::before, .sv-list li::before { content: "✦"; position: absolute; left: 0; color: var(--gold); }
.sv-time { font-size: 14px; font-weight: 600; color: var(--cream); }
.sv-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-top: 6px; }
.sv-price { font-weight: 700; font-size: 21px; color: var(--gold-pure); }
[data-theme="light"] .sv-price { color: var(--gold); }
.sv-price .local-price { display: block; font-size: 14px; font-weight: 500; color: var(--cream-muted); }
.sv-band { background: var(--grain, none), var(--tint-bg); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 64px 0; }
.sv-three { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 26px 34px; margin-top: 8px; }
.sv-three > div { display: flex; flex-direction: column; gap: 6px; color: var(--cream-dim); font-size: 16px; line-height: 1.6; }
.sv-three strong { font-family: var(--font-display); font-weight: 700; font-size: 26px; line-height: 1.15; color: var(--cream); }
.sv-split { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 18px; }
.sv-list { padding: clamp(24px, 4vw, 38px); border-radius: 24px; border: 1px solid var(--border-mid); }
.sv-list h3 { font-weight: 700; font-size: 28px; }
.sv-list ul { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
.sv-list-gold { background: var(--card-bg); box-shadow: var(--card-shadow); border-color: var(--gold); }
.sv-form { max-width: 780px; margin: 0 auto; background: var(--card-bg); box-shadow: var(--card-shadow); border: 1px solid var(--border); border-radius: 24px; padding: clamp(24px, 4vw, 44px); }
.sv-form > p { color: var(--cream-dim); line-height: 1.6; margin: 8px 0 26px; }
.sv-faq { max-width: 960px; }
.sv-faq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 24px 36px; margin-top: 20px; }
.sv-faq-grid > div { display: flex; flex-direction: column; gap: 5px; color: var(--cream-dim); font-size: 16px; line-height: 1.6; }
.sv-faq-grid strong { color: var(--cream); }
.sv-more { margin-top: 30px; color: var(--cream-dim); font-size: 16px; line-height: 1.6; }
.sv-more a, .sv .section-head p a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; }
.sv-art { position: relative; width: 100%; max-width: 420px; margin: 0 auto; flex: 0 1 420px; }
.sv-browser { display: flex; flex-direction: column; gap: 12px; padding: 20px; border-radius: 22px; background: linear-gradient(175deg, #FFFBF1, #F6E6C2); box-shadow: inset 0 1px 0 #fff, 0 8px 0 #C9A04A, 0 30px 44px -14px rgba(40,5,30,.6); }
.sv-query { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-radius: 999px; background: #fff; border: 1.5px solid #C9A04A; color: #3C0A28; font-size: 16px; font-weight: 600; }
.sv-result { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; }
.sv-result i { display: block; height: 9px; border-radius: 9px; background: #3C0A28; opacity: .13; } .sv-result i:first-child { width: 52%; height: 12px; opacity: .2; } .sv-result i:last-child { width: 78%; }
.sv-result-you { gap: 4px; padding: 16px 84px 16px 18px; border-radius: 16px; background: linear-gradient(160deg, #8A2A60, #4D1035); box-shadow: 0 10px 20px -8px rgba(60,10,40,.6); }
.sv-result-you b { font-family: var(--font-display); font-weight: 700; font-size: 25px; line-height: 1.1; color: #FFF6E6; }
.sv-result-you span { color: rgba(255,246,230,.92); font-size: 14px; line-height: 1.45; }
.sv-lens { position: absolute; right: -22px; bottom: 6px; width: 150px; filter: drop-shadow(0 12px 14px rgba(40,5,30,.45)); }
.sv-words { display: flex; flex-direction: column; }
.sv-words small { display: block; font-family: var(--font-mono); font-weight: 500; font-size: 13px; letter-spacing: .1em; text-transform: uppercase; margin-bottom: 8px; }
.sv-before { width: 82%; padding: 20px 22px 44px; border-radius: 18px; background: #E9DFD3; color: #6A5A62; font-size: 17px; line-height: 1.5; transform: rotate(-2.5deg); box-shadow: 0 12px 22px -10px rgba(40,5,30,.5); }
.sv-before s { text-decoration-color: #A8324F; text-decoration-thickness: 2px; }
.sv-after { align-self: flex-end; width: 88%; margin-top: -26px; padding: 24px 26px 28px; border-radius: 20px; background: linear-gradient(175deg, #FFFBF1, #F6E6C2); color: #3C0A28; font-family: var(--font-display); font-weight: 700; font-size: 36px; line-height: 1.08; transform: rotate(1.5deg); box-shadow: inset 0 1px 0 #fff, 0 8px 0 #C9A04A, 0 30px 44px -14px rgba(40,5,30,.6); }
.sv-after small { color: #8A2A60; }
@media (max-width: 700px) {
  .sv-sec { padding: 52px 0; } .sv-band { padding: 48px 0; }
  .sv-lens { width: 124px; right: -8px; bottom: 14px; }
  .sv-result-you { padding-right: 70px; }
  .sv-after { font-size: 31px; }
  .sv-door-art { min-height: 0; padding: 30px 22px 38px; }
  .sv-ctas > a { width: 100%; justify-content: center; text-align: center; }
}
`;
