import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Link from 'next/link';
import CustomEnquiryForm from '@/components/CustomEnquiryForm';
import { getSettings } from '@/lib/customOrders';
import LocalPrice from '@/components/LocalPrice';
import FounderStamp from '@/components/FounderStamp';
import ReferralBanner from '@/components/ReferralBanner';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Custom websites and apps',
  description: 'Custom websites, business apps and personal apps, made around how you actually work. Fixed quotes, plain-English updates, and you own what I make.',
  alternates: { canonical: 'https://kiteestudio.com/custom' },
  ...share({ title: 'Custom websites and apps — KiTee Studio', description: 'Custom websites, business apps and personal apps, made around how you actually work. Fixed quotes, plain-English updates, and you own what I make.', path: '/custom' }),
};

const Star = ({ size = 22, color = 'var(--gold)' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><polygon fill={color} points="12,0 13.8,7.8 20.5,3.5 16.2,10.2 24,12 16.2,13.8 20.5,20.5 13.8,16.2 12,24 10.2,16.2 3.5,20.5 7.8,13.8 0,12 7.8,10.2 3.5,3.5 10.2,7.8" /></svg>
);

const pounds = (n: number) => `£${n.toLocaleString('en-GB')}`;

export default async function CustomWorkPage() {
  const s = await getSettings();
  const steps = [
    ['Tell me the idea', 'Fill in the short form below. Rough is fine. I reply within 2 working days.'],
    ['Get a clear quote', 'A fixed price, exactly what’s included and a date. No surprises later.'],
    [s.depositPct >= 100 ? 'Pay to start' : 'Pay a deposit to start', s.depositPct >= 100 ? 'Pay securely by card through Stripe to book your spot.' : `${s.depositPct}% books your spot. Pay securely by card through Stripe.`],
    ['Review, then it’s yours', 'Updates as I build, 2 rounds of changes, then the final payment and handover.'],
  ];
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Service',
    name: 'Custom websites and apps', provider: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' },
    areaServed: 'Worldwide',
    offers: s.tiers.map(t => ({ '@type': 'Offer', name: t.name, priceCurrency: 'GBP', price: t.from, priceSpecification: { '@type': 'PriceSpecification', minPrice: t.from, priceCurrency: 'GBP' } })),
  };

  return (
    <main className="cw">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="cw-hero">
        <div className="container cw-hero-grid">
          <div>
            <div className="eyebrow">Custom work</div>
            <h1>Your idea, built properly. <em>Websites and apps made around how you actually work.</em></h1>
            <p>If nothing in the shop quite fits, I’ll make it for you. A website for your business, an app that runs part of it, or a personal tool that finally works the way your brain does. Plain-English updates, no jargon, and you own what I make. I work with clients anywhere in the world, all online.</p>
            <div className="cw-ctas">
              <a href="#enquire" className="btn-gold">Tell me what you need</a>
              <Link href="/custom/estimate" className="btn-outline">What will it cost? Find out in 5 taps</Link>
            </div>
            <ReferralBanner />
          </div>
          <div className="cw-arch">
            <div className="cw-arch-inner">
              <Star size={54} color="var(--gold-pure)" />
              <div className="cw-arch-title">{s.open ? 'Now booking' : 'Booking is paused'}</div>
              <div className="cw-arch-text">{s.open ? 'I keep bookings limited each month, so every project gets real attention.' : 'Leave your details below and I’ll be in touch when a spot opens.'}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="cw-sec">
        <div className="container">
          <div className="section-head"><div><h2>What I can make for you</h2><p>Starting prices. Your quote is fixed before any work starts. Want a range for your idea? <Link href="/custom/estimate">Try the cost estimator</Link>, or read <Link href="/guides/how-much-does-a-website-cost">what a website really costs</Link>.</p></div></div>
          <div className="cw-tiers">
            {s.tiers.map(t => (
              <div key={t.id} className="cw-tier">
                <h3>{t.name}</h3>
                <p>{t.blurb}</p>
                <div className="cw-price">From {pounds(t.from)} <LocalPrice gbp={t.from} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="cw-how">
        <div className="container">
          <div className="section-head"><h2>How it works</h2></div>
          <ol className="cw-steps">
            {steps.map(([title, text], i) => (
              <li key={title}><span className="cw-num">{i + 1}</span><strong>{title}</strong><span>{text}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="cw-sec">
        <div className="container">
          <div className="section-head"><div><h2>Care plans, if you want one</h2><p>Optional. Monthly, cancel any time. I keep things running so you don’t have to think about it.</p></div></div>
          <div className="cw-tiers cw-care">
            {s.care.map(c => (
              <div key={c.id} className="cw-tier">
                <h3>{c.name}</h3>
                <p>{c.blurb}</p>
                <div className="cw-price">{pounds(c.price)} a month <LocalPrice gbp={c.price} /></div>
              </div>
            ))}
          </div>
          <p className="cw-small">Your hosting account and domain are set up in your own name, so you’re never locked in. Hosting and domain fees are paid directly to those companies.</p>
        </div>
      </section>

      <FounderStamp />

      <section id="enquire" className="cw-sec">
        <div className="container">
          <div className="cw-form-card">
            <h2>Tell me what you need</h2>
            <p>Takes about 3 minutes. No commitment, and your details stay private.</p>
            {s.open ? <CustomEnquiryForm /> : <p><strong>I’m fully booked right now.</strong> Please check back soon, or send a note through the <Link href="/contact">contact page</Link>.</p>}
          </div>
        </div>
      </section>

      <section className="cw-sec">
        <div className="container cw-faq">
          <h2>Good to know</h2>
          <div className="cw-faq-grid">
            <div><strong>Do I own it?</strong><span>Yes. Once the final payment is in, the code and design are yours.</span></div>
            <div><strong>What if I’m not techy?</strong><span>That’s who I build for. Every project comes with a plain-English guide.</span></div>
            <div><strong>What’s included in the price?</strong><span>Everything listed in your quote, plus 2 rounds of changes. Anything extra is quoted first, never added by surprise.</span></div>
            <div><strong>Do you pay for referrals?</strong><span>Yes. Know someone who needs a website or app? Send them my way: they get 5% off, and you earn 10% once their project is paid. <Link href="/custom/referrals">How referrals work</Link>.</span></div>
            <div><strong>Can I change my mind?</strong><span>Yes. Cancel before work starts and you get a full refund. Once work has started, the deposit covers the time already spent.</span></div>
          </div>
        </div>
      </section>

      <style>{`
        .cw-sec { padding: 72px 0; }
        @media (max-width: 700px) { .cw-sec { padding: 52px 0; } }
        .cw-hero { padding: calc(var(--nav-h) + 64px) 0 56px; background: var(--hero-bg); border-bottom: 1px solid var(--border); }
        .cw-hero-grid { display: flex; flex-wrap: wrap; gap: 48px; align-items: center; }
        .cw-hero-grid > div:first-child { flex: 1 1 480px; min-width: 0; }
        .cw-hero h1 { font-family: var(--font-display); font-weight: 400; font-size: clamp(38px, 5vw, 60px); line-height: 1.06; color: var(--cream); margin: 14px 0 18px; }
        .cw-hero h1 em { color: var(--gold-pure); }
        [data-theme="light"] .cw-hero h1 em { color: var(--gold); }
        .cw-hero p { color: var(--cream-dim); font-size: 17px; line-height: 1.65; max-width: 580px; }
        .cw-ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
        .cw-arch { flex: 0 1 340px; margin: 0 auto; padding: 12px; border: 1px solid var(--gold); border-radius: 999px 999px 22px 22px; }
        .cw-arch-inner { min-height: 380px; border-radius: 999px 999px 14px 14px; background: var(--tint-bg); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 12px; padding: 36px 30px; text-align: center; }
        .cw-arch-title { font-family: var(--font-display); font-size: 30px; color: var(--cream); }
        .cw-arch-text { color: var(--cream-dim); font-size: 15px; line-height: 1.55; }
        .cw-tiers { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
        .cw-care { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
        .cw-tier { background: var(--card-bg); box-shadow: var(--card-shadow); border: 1px solid var(--border); border-radius: 120px 120px 16px 16px; padding: 58px 24px 24px; display: flex; flex-direction: column; gap: 10px; }
        .cw-care .cw-tier { border-radius: 16px; padding-top: 24px; }
        .cw-tier h3 { font-family: var(--font-display); font-size: 25px; font-weight: 600; color: var(--cream); line-height: 1.15; }
        .cw-tier p { color: var(--cream-dim); font-size: 15px; line-height: 1.6; flex: 1; }
        .cw-price { font-weight: 700; color: var(--gold-pure); }
        [data-theme="light"] .cw-price { color: var(--gold); }
        .cw-how { background: var(--grain, none), var(--tint-bg); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 64px 0; }
        .cw-steps { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 26px; }
        .cw-steps li { display: flex; flex-direction: column; gap: 6px; color: var(--cream-dim); line-height: 1.55; }
        .cw-steps strong { color: var(--cream); font-size: 17px; }
        .cw-num { font-family: var(--font-display); font-size: 44px; color: var(--gold-pure); line-height: 1; }
        [data-theme="light"] .cw-num { color: var(--gold); }
        .cw-sec .section-head a { color: var(--gold); }
        .cw-small { color: var(--cream-muted); font-size: 14px; margin-top: 18px; }
        .cw-form-card { max-width: 780px; margin: 0 auto; background: var(--card-bg); box-shadow: var(--card-shadow); border: 1px solid var(--border); border-radius: 24px; padding: clamp(24px, 4vw, 44px); }
        .cw-form-card h2, .cw-faq h2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(30px, 4vw, 42px); color: var(--cream); }
        .cw-form-card > p { color: var(--cream-dim); margin: 6px 0 26px; }
        .cw-faq { max-width: 960px; }
        .cw-faq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 22px 36px; margin-top: 18px; }
        .cw-faq-grid > div { display: flex; flex-direction: column; gap: 4px; color: var(--cream-dim); line-height: 1.6; font-size: 15px; }
        .cw-faq-grid strong { color: var(--cream); }
      `}</style>
    </main>
  );
}
