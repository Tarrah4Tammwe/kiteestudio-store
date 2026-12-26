import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Link from 'next/link';
import CustomEnquiryForm from '@/components/CustomEnquiryForm';
import { getSettings } from '@/lib/customOrders';
import LocalPrice from '@/components/LocalPrice';
import FounderStamp from '@/components/FounderStamp';
import { Dome, Medal, type MedalIcon } from '@/components/Medal';
import ClientWork from '@/components/ClientWork';
import { getPublicShowcase } from '@/lib/showcase';
import ReferralBanner from '@/components/ReferralBanner';
import { launchOn } from '@/lib/estimate';
import { CLEAN_START } from '@/lib/kickstart';
import { CLIENT_PCT, REWARD_PCT } from '@/lib/referrals';
import { service } from '@/lib/services';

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

const TIER_ICON: Record<string, MedalIcon> = { mini: 'phone', site: 'site', 'site-plus': 'business', app: 'app', shop: 'shop', ai: 'spark', essentials: 'heart', growth: 'grow', 'shop-care': 'shop' };

const pounds = (n: number) => `£${n.toLocaleString('en-GB')}`;

export default async function CustomWorkPage() {
  const [s, shown] = await Promise.all([getSettings(), getPublicShowcase()]);
  const launch = s.open && launchOn();
  const siteFrom = s.tiers.find(t => t.id === 'site')?.from;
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
          <div className="cw-arch-wrap">
          <div className="cw-arch">
            <div className="cw-arch-inner">
              <Star size={58} />
              <div className="cw-arch-title">{s.open ? 'Now booking' : 'Booking is paused'}</div>
              <div className="cw-arch-text">{s.open ? 'I keep bookings limited each month, so every project gets real attention.' : 'Leave your details below and I’ll be in touch when a spot opens.'}</div>
            </div>
          </div>
            {launch && (
              <div id="new-year-launch" className="cw-offer">
                <div className="cw-offer-tag">January offer · limited spots</div>
                <div className="cw-offer-title">New Year Launch</div>
                <p>Your small business website, up to 5 pages{siteFrom ? <>, from <strong>{pounds(siteFrom)}</strong></> : null}. Once I have your words and photos, I build it in <strong>10 focused working days</strong>. Your <strong>first month of care is included</strong> (hosting, updates, backups and small changes). Book by 31 January.</p>
                <a href="/custom?offer=new-year-launch#enquire" className="cw-offer-btn">Claim this offer <span aria-hidden="true">→</span></a>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="cw-sec">
        <div className="container">
          <div className="section-head"><div><h2>What I can make for you</h2><p>Starting prices. Your quote is fixed before any work starts. Want a range for your idea? <Link href="/custom/estimate">Try the cost estimator</Link>, or read <Link href="/guides/how-much-does-a-website-cost">what a website really costs</Link>.</p></div></div>
          <div className="cw-tiers">
            {s.tiers.map(t => (
              <div key={t.id} className="cw-tier">
                <Dome i={TIER_ICON[t.id] ?? 'spark'} />
                <h3>{t.name}</h3>
                <p>{t.blurb}</p>
                <div className="cw-price">From {pounds(t.from)} <LocalPrice gbp={t.from} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ClientWork work={shown.work} reviews={shown.reviews} />

      {/* For visitors who already have a site and want one thing done to it. */}
      <section className="cw-have" aria-labelledby="have-title">
        <div className="container">
          <div className="section-head"><div><h2 id="have-title">Already have a website?</h2><p>Book just the part you need. It doesn’t matter who built it.</p></div><Link href="/services" className="more">All services →</Link></div>
          <div className="cw-have-grid">
            {[['/services/seo', 'Get found', 'SEO for Google, Bing and AI search', 'seo-check', 'search'], ['/services/copywriting', 'Get the words right', 'Copy polished, or written for you', 'words-polish', 'words'], ['/services#build', 'Add a working part', 'Booking, payments, a blog, client logins', 'blog', 'plus']].map(([href, t, d, id, icon]) => (
              <Link key={href} href={href} className="cw-have-card"><Medal i={icon as MedalIcon} /><strong>{t}</strong><span>{d}</span><b>From £{service(id)!.price} <span aria-hidden="true">→</span></b></Link>
            ))}
          </div>
        </div>
      </section>

      {/* For visitors who don't know what they want built yet, only what they want to do. */}
      <section className="cw-kick" aria-labelledby="kick-title">
        <div className="container">
          <div className="cw-kick-card">
            <div>
              <div className="eyebrow">Business Kickstart</div>
              <h2 id="kick-title">Only have an idea? <em>That’s enough.</em></h2>
              <p>No name, no logo, no photos, no clue where to start? You bring the idea and I’ll build the business around it, then hand you the keys. Think Shopify, but you own it outright.</p>
              {launch && <p className="cw-kick-jan"><strong>January offer:</strong> starting something people book you for, like therapy, tutoring, cleaning or dog walking? <Link href={`/custom/kickstart#${CLEAN_START.id}`}>See {CLEAN_START.name}</Link>, with extras included until 31 January.</p>}
            </div>
            <Link href="/custom/kickstart" className="btn-gold">See Business Kickstart</Link>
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
                <Medal i={TIER_ICON[c.id] ?? 'heart'} />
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
            <div><strong>Do you pay for referrals?</strong><span>Yes. Know someone who needs a website or app, or wants to start a business? Send them my way: they get {CLIENT_PCT}% off, and you earn {REWARD_PCT}% once their project is paid. <Link href="/custom/referrals">How referrals work</Link>.</span></div>
            <div><strong>Can I change my mind?</strong><span>Yes. Cancel before our kickoff call and you get your deposit back, minus a small booking fee (10% of the price) that reserves your place. After that, refunds follow clear stages. It’s all in the <Link href="/custom/terms">Client Agreement</Link>.</span></div>
          </div>
        </div>
      </section>

      {/* For visitors who aren't buying: the way in to the referral programme. */}
      <section className="cw-refer" aria-labelledby="refer-title">
        <div className="container">
          <div className="cw-refer-card">
            <div className="eyebrow">Refer &amp; earn</div>
            <h2 id="refer-title">Not after a project yourself?</h2>
            <p>You might know someone who needs a website, or has a business idea they can’t get off the ground. Send them my way: they get {CLIENT_PCT}% off, and you earn {REWARD_PCT}% once their project is paid.</p>
            <Link href="/custom/referrals" className="btn-gold">Refer someone</Link>
          </div>
        </div>
      </section>

      <style>{`
        .cw-have { padding: 0 0 72px; }
        .cw-have-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
        .cw-have-card { display: flex; flex-direction: column; gap: 6px; padding: 24px; border-radius: 18px; background: var(--card-bg); border: 1px solid var(--border-mid); box-shadow: var(--card-shadow); transition: transform .15s, border-color .15s; }
        .cw-have-card:hover { transform: translateY(-3px); border-color: var(--gold); }
        .cw-have-card strong { font-family: var(--font-display); font-weight: 700; font-size: 27px; line-height: 1.15; color: var(--cream); }
        .cw-have-card > span { color: var(--cream-dim); font-size: 16px; line-height: 1.5; }
        .cw-have-card b { margin-top: 8px; color: var(--gold); }
        @media (max-width: 700px) { .cw-have { padding-bottom: 52px; } }
        .cw-kick { padding: 0 0 72px; }
        .cw-kick-card { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 24px 40px; padding: clamp(26px, 4vw, 44px); border-radius: 24px; background: var(--tint-bg); border: 1.5px solid var(--gold); box-shadow: var(--card-shadow); }
        .cw-kick-card > div { flex: 1 1 420px; min-width: 0; }
        .cw-kick h2 { font-family: var(--font-display); font-weight: 600; font-size: clamp(30px, 4vw, 44px); line-height: 1.1; color: var(--cream); margin: 10px 0 10px; }
        .cw-kick h2 em { color: var(--gold-pure); }
        [data-theme="light"] .cw-kick h2 em { color: var(--gold); }
        .cw-kick p { color: var(--cream-dim); font-size: 16px; line-height: 1.6; max-width: 620px; }
        .cw-kick .cw-kick-jan { margin-top: 12px; }
        .cw-kick-jan strong { color: var(--cream); }
        .cw-kick-jan a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; }
        @media (max-width: 700px) { .cw-kick { padding-bottom: 52px; } .cw-kick-card > div { flex-basis: 100%; } }
        .cw-refer { padding: 0 0 72px; }
        .cw-refer-card { max-width: 780px; margin: 0 auto; text-align: center; padding: clamp(28px, 4vw, 44px); border-radius: 160px 160px 24px 24px; background: var(--tint-bg); border: 1px solid var(--border); box-shadow: var(--card-shadow); }
        .cw-refer .eyebrow { justify-content: center; }
        .cw-refer h2 { font-family: var(--font-display); font-weight: 600; font-size: clamp(28px, 4vw, 38px); line-height: 1.15; color: var(--cream); margin: 10px 0 8px; }
        .cw-refer p { color: var(--cream-dim); font-size: 16px; line-height: 1.6; max-width: 480px; margin: 0 auto 20px; }
        @media (max-width: 700px) { .cw-refer { padding-bottom: 52px; } .cw-refer-card { border-radius: 90px 90px 22px 22px; padding-top: 40px; } }
        .cw-sec { padding: 72px 0; }
        @media (max-width: 700px) { .cw-sec { padding: 52px 0; } }
        .cw-hero { padding: calc(var(--nav-h) + 64px) 0 56px; background: var(--hero-bg); border-bottom: 1px solid var(--border); }
        .cw-hero-grid { display: flex; flex-wrap: wrap; gap: 48px; align-items: center; }
        .cw-hero-grid > div:first-child { flex: 1 1 480px; min-width: 0; }
        .cw-hero h1 { font-family: var(--font-display); font-weight: 600; font-size: clamp(38px, 5vw, max(60px, 4vw)); line-height: 1.06; color: var(--cream); margin: 14px 0 18px; }
        .cw-hero h1 em { color: var(--gold-pure); }
        [data-theme="light"] .cw-hero h1 em { color: var(--gold); }
        .cw-hero p { color: var(--cream-dim); font-size: 17px; line-height: 1.65; max-width: 580px; }
        .cw-ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
        /* The arch is the hero shape, so it reads as a real, sculpted object:
           gold rim, a deep plum body with side shading, a glossy dome, an
           extruded back face for depth and a soft floor shadow. */
        .cw-arch-wrap { flex: 0 1 360px; margin: 0 auto; display: flex; flex-direction: column; }
        .cw-arch { position: relative; margin: 0 10px 28px; padding: 10px; isolation: isolate;
          border-radius: 999px 999px 26px 26px;
          background: linear-gradient(135deg, #F7E3A6 0%, #D4AF37 28%, #8E6A1C 62%, #E9C76E 100%);
          box-shadow: inset 0 2px 1px rgba(255,255,255,.65), inset 0 -2px 2px rgba(80,50,0,.45),
            14px 18px 0 -2px #5A1440, 14px 18px 0 0 rgba(0,0,0,.08),
            0 40px 60px -24px rgba(60,10,40,.55), 0 70px 90px -50px rgba(212,175,55,.45);
          transform: perspective(1200px) rotateY(-6deg);
        }
        .cw-arch::after { content: ""; position: absolute; left: 8%; right: -4%; bottom: -34px; height: 26px; z-index: -1;
          background: radial-gradient(closest-side, rgba(60,10,40,.45), transparent); filter: blur(4px); }
        .cw-arch-inner { position: relative; overflow: hidden; min-height: 400px; border-radius: 999px 999px 18px 18px;
          background:
            radial-gradient(120% 70% at 30% 0%, rgba(255,255,255,.22), transparent 55%),
            radial-gradient(60% 50% at 50% 42%, rgba(212,175,55,.32), transparent 70%),
            linear-gradient(90deg, rgba(255,255,255,.10) 0%, transparent 30%, transparent 70%, rgba(0,0,0,.28) 100%),
            linear-gradient(175deg, #9B2F6E 0%, #6B1A4A 45%, #3C0A28 100%);
          box-shadow: inset 0 14px 28px rgba(0,0,0,.35), inset 0 -10px 24px rgba(0,0,0,.30), inset 0 0 0 1px rgba(255,255,255,.12);
          display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 12px; padding: 40px 30px 34px; text-align: center; }
        .cw-arch-inner::before { content: ""; position: absolute; top: 10px; left: 14%; width: 46%; height: 34%; border-radius: 999px 999px 0 0;
          background: linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,0)); transform: rotate(-8deg); pointer-events: none; }
        .cw-arch-inner svg { overflow: visible; filter: drop-shadow(0 0 14px rgba(242,207,134,.75)) drop-shadow(0 4px 6px rgba(0,0,0,.35)); }
        .cw-arch-inner svg polygon { fill: #F2CF86; }
        .cw-arch-title { font-family: var(--font-display); font-weight: 700; font-size: 34px; color: #FFF6E6; text-shadow: 0 2px 6px rgba(0,0,0,.35); }
        .cw-arch-text { color: rgba(255,246,230,.92); font-size: 16.5px; line-height: 1.55; font-weight: 500; }
        /* January offer plaque, hung from the arch */
        .cw-offer { position: relative; z-index: 2; margin: -44px 18px 0; padding: 16px 18px 18px; border-radius: 18px; text-align: center;
          background: linear-gradient(180deg, #FFFBF1, #F6E6C2); color: #3C0A28; border: 1.5px solid #C9A04A;
          box-shadow: inset 0 1px 0 #fff, 0 5px 0 #C9A04A, 0 22px 34px -14px rgba(60,10,40,.55); }
        .cw-offer-tag { display: inline-block; font-family: var(--font-mono); font-weight: 500; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: #6B1A4A; padding: 4px 10px; border-radius: 999px; }
        .cw-offer-title { font-family: var(--font-display); font-weight: 700; font-size: 28px; line-height: 1.1; margin: 8px 0 6px; }
        .cw-offer p { font-size: 15px; line-height: 1.5; color: #4A2A3A; margin: 0 0 12px; }
        .cw-offer p strong { color: #3C0A28; }
        .cw-offer-btn { display: inline-flex; align-items: center; gap: 6px; padding: 11px 18px; border-radius: 999px; font-weight: 700; font-size: 15px; color: #FFF6E6;
          background: linear-gradient(180deg, #8A2A60, #5A1440); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 4px 0 #3C0A28, 0 10px 18px -8px rgba(60,10,40,.6); transition: transform .15s; }
        .cw-offer-btn:hover { transform: translateY(-2px); }
        .cw-offer-btn:active { transform: translateY(2px); }
        @media (max-width: 700px) { .cw-arch { transform: none; } .cw-arch-wrap { flex-basis: 320px; } .cw-offer { margin: -44px 6px 0; padding: 14px 14px 16px; } .cw-arch-inner { min-height: 330px; } }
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
        .cw-num { font-family: var(--font-display); font-weight: 600; font-size: 44px; color: var(--gold-pure); line-height: 1; }
        [data-theme="light"] .cw-num { color: var(--gold); }
        .cw-sec .section-head a { color: var(--gold); }
        .cw-small { color: var(--cream-muted); font-size: 14px; margin-top: 18px; }
        .cw-form-card { max-width: 780px; margin: 0 auto; background: var(--card-bg); box-shadow: var(--card-shadow); border: 1px solid var(--border); border-radius: 24px; padding: clamp(24px, 4vw, 44px); }
        .cw-form-card h2, .cw-faq h2 { font-family: var(--font-display); font-weight: 600; font-size: clamp(30px, 4vw, 42px); color: var(--cream); }
        .cw-form-card > p { color: var(--cream-dim); margin: 6px 0 26px; }
        .cw-faq { max-width: 960px; }
        .cw-faq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 22px 36px; margin-top: 18px; }
        .cw-faq-grid > div { display: flex; flex-direction: column; gap: 4px; color: var(--cream-dim); line-height: 1.6; font-size: 15px; }
        .cw-faq-grid strong { color: var(--cream); }
      `}</style>
    </main>
  );
}
