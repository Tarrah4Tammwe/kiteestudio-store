import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Link from 'next/link';
import ReferralApplyForm from '@/components/ReferralApplyForm';
import FounderStamp from '@/components/FounderStamp';
import LocalPrice from '@/components/LocalPrice';
import { getSettings } from '@/lib/customOrders';
import { KICKSTART_PACKS } from '@/lib/kickstart';
import { CLIENT_PCT, CREDIT_MULTIPLIER, LINK_DAYS, PARTNER_AFTER, PARTNER_PCT, REFUND_DAYS, REWARD_PCT } from '@/lib/referrals';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Refer a client, earn 10%: referral partners',
  description: `Know someone who needs a website or app, or wants to start a business? Send them to KiTee Studio. They get ${CLIENT_PCT}% off, and you earn ${REWARD_PCT}% of their project, rising to ${PARTNER_PCT}% as a KiTee Partner.`,
  alternates: { canonical: 'https://kiteestudio.com/custom/referrals' },
  ...share({ title: 'Refer a client to KiTee Studio and earn 10%', description: `They get ${CLIENT_PCT}% off their website, app or Business Kickstart. You earn ${REWARD_PCT}% once it’s paid.`, path: '/custom/referrals' }),
};

const pounds = (n: number) => `£${Math.round(n).toLocaleString('en-GB')}`;
const CREDIT_PCT = REWARD_PCT * CREDIT_MULTIPLIER;

export default async function ReferralsPage() {
  const s = await getSettings();
  const projects = [
    ...KICKSTART_PACKS.filter(p => p.id !== 'plan').map(p => ({ name: `Business Kickstart: ${p.name}`, from: p.price })),
    ...['site', 'site-plus', 'shop'].flatMap(id => s.tiers.filter(t => t.id === id)),
  ];
  const examples = projects.map(t => {
    const pays = t.from * (100 - CLIENT_PCT) / 100;
    return { name: t.name, price: t.from, save: t.from - pays, earn: pays * REWARD_PCT / 100, partner: pays * PARTNER_PCT / 100 };
  });
  const faqs: [string, string][] = [
    ['What counts as a referral?', 'The big projects: websites, online shops, apps, add-on services such as SEO, and Business Kickstart, where I build a whole business from someone’s idea. The ready-made tools and templates in the shop aren’t part of it.'],
    ['What if they start with the Kickstart Plan?', `Your referral carries on. You earn on the Plan, and on the build if they go ahead, and they get their ${CLIENT_PCT}% on both. The two together count as one referral.`],
    ['Can they use a seasonal offer too?', `It’s one offer per project. If they choose a seasonal offer, it takes the place of their ${CLIENT_PCT}%. You still earn your full reward.`],
    ['Do I need to be a client?', 'No. Anyone can refer: past clients, friends, and people whose work puts them in front of business owners, such as bookkeepers, accountants, virtual assistants, coaches and therapists.'],
    ['When do I get paid?', `Once the person you referred has paid for their project in full and the ${REFUND_DAYS}-day refund window has passed. Cash goes by bank transfer. Or take ${CREDIT_PCT}% as credit towards your own website, app or care plan.`],
    ['How do people use my link?', `They click it and I remember it on their device for ${LINK_DAYS} days, so they can come back later. They can also mention your code when they get in touch.`],
    ['What should I say when I share it?', 'Be honest that you get a thank-you if they book, for example “I get a referral reward if you go ahead”. Advertising rules in the UK, US and most countries ask for this, and people trust it more.'],
    ['Is there a limit?', `No limit on how many people you refer. After ${PARTNER_AFTER} successful referrals you become a KiTee Partner and earn ${PARTNER_PCT}% on every referral after that. I keep bookings limited, so I only take on projects I’m right for, and a referral isn’t a promise of a booking.`],
    ['Do you work worldwide?', 'Yes. I work with clients anywhere, all online, so you can refer anyone, wherever they are. Rewards are worked out in the currency the project is priced in, and paid in yours where possible.'],
  ];
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Custom work', item: 'https://kiteestudio.com/custom' },
      { '@type': 'ListItem', position: 2, name: 'Referral partners', item: 'https://kiteestudio.com/custom/referrals' },
    ] },
  ];

  return (
    <main className="rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="rp-hero">
        <div className="container">
          <div className="rp-crumbs"><Link href="/custom">Custom work</Link> › Referral partners</div>
          <h1>Know someone who needs a website, or has a business idea? <em>Send them my way and earn {REWARD_PCT}%.</em></h1>
          <p>They get {CLIENT_PCT}% off a website, an app or a <Link href="/custom/kickstart">Business Kickstart</Link>, where I build the whole business around their idea. You get {REWARD_PCT}% of what they pay, as cash or credit. No selling and no admin: just share your link.</p>
          <div className="rp-ctas"><a href="#apply" className="btn-gold">Get my referral link</a><a href="#how" className="btn-outline">How it works</a></div>
        </div>
      </section>

      <section id="how" className="rp-sec">
        <div className="container">
          <h2>How it works</h2>
          <ol className="rp-steps">
            <li><span>1</span><strong>Get your link</strong>Apply below. I read every application and email your personal link within 2 working days.</li>
            <li><span>2</span><strong>Share it</strong>With a friend, a client or your group. They get {CLIENT_PCT}% off their first project, and the link is remembered for {LINK_DAYS} days.</li>
            <li><span>3</span><strong>Get paid</strong>Once they’ve paid in full and {REFUND_DAYS} days have passed, you get {REWARD_PCT}% in cash, or {CREDIT_PCT}% as credit with me.</li>
            <li><span>4</span><strong>Become a KiTee Partner</strong>After {PARTNER_AFTER} successful referrals, you earn {PARTNER_PCT}% on every one after that.</li>
          </ol>
        </div>
      </section>

      <section className="rp-sec rp-alt">
        <div className="container">
          <h2>What one referral is worth</h2>
          <p className="rp-lead">Based on my starting prices. Bigger projects mean bigger rewards.</p>
          <div className="rp-table" role="table">
            <div role="row" className="rp-th"><span role="columnheader">Project</span><span role="columnheader">They save</span><span role="columnheader">You earn</span><span role="columnheader">As a KiTee Partner</span></div>
            {examples.map(x => (
              <div role="row" key={x.name}>
                <span role="cell"><strong>{x.name}</strong><small>from {pounds(x.price)}</small></span>
                <span role="cell">{pounds(x.save)}</span>
                <span role="cell"><strong>{pounds(x.earn)}</strong> <LocalPrice gbp={Math.round(x.earn)} /></span>
                <span role="cell">{pounds(x.partner)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rp-sec">
        <div className="container">
          <h2>Who makes a great partner</h2>
          <ul className="rp-who">
            <li><strong>Past clients</strong>People see your website and ask who made it.</li>
            <li><strong>Bookkeepers, accountants and VAs</strong>Every new small business asks you who can build their website or get them set up.</li>
            <li><strong>Coaches, therapists and practitioners</strong>You know others in your field who need bookings and enquiries online.</li>
            <li><strong>Community and group organisers</strong>Your members ask for recommendations, or have a business idea they can’t get started on.</li>
          </ul>
        </div>
      </section>

      <FounderStamp />

      <section id="apply" className="rp-sec">
        <div className="container">
          <div className="rp-card">
            <h2>Get your referral link</h2>
            <p>Free, no commitment, and you can stop any time.</p>
            <ReferralApplyForm />
          </div>
        </div>
      </section>

      <section className="rp-sec rp-alt">
        <div className="container rp-faq">
          <h2>Partner terms, in plain English</h2>
          <div className="rp-faq-grid">{faqs.map(([q, a]) => <div key={q}><strong>{q}</strong><span>{a}</span></div>)}</div>
          <p className="rp-small">The small print: rewards are a percentage of what the referred client actually pays (after their {CLIENT_PCT}% discount, excluding any tax and care plans). The programme covers custom work, services and Business Kickstart, not products from the shop. The discount is for a client’s first project only (a Kickstart Plan and the build that follows count as one) and can’t be combined with another offer. You can’t refer yourself or your own business. If a project is refunded, no reward is due. I may pause a link that’s used in spam or misleading ways. Rewards are your own income for tax purposes. KiTee Studio is based in the UK.</p>
        </div>
      </section>

      <style>{`
        .rp-hero { padding: calc(var(--nav-h) + 48px) 0 52px; background: var(--hero-bg); border-bottom: 1px solid var(--border); }
        .rp-crumbs { font-size: 14px; color: var(--cream-muted); margin-bottom: 18px; }
        .rp-crumbs a { color: var(--gold); }
        .rp-hero h1 { font-family: var(--font-display); font-weight: 600; font-size: clamp(36px, 5vw, max(56px, 3.8vw)); line-height: 1.08; color: var(--cream); margin: 0 0 16px; max-width: 16em; }
        .rp-hero h1 em { color: var(--gold-pure); }
        [data-theme="light"] .rp-hero h1 em { color: var(--gold); }
        .rp-hero p { color: var(--cream-dim); font-size: 18px; line-height: 1.6; max-width: 680px; }
        .rp-hero p a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; }
        .rp-ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
        .rp-sec { padding: 64px 0; }
        .rp-alt { background: var(--surface, transparent); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
        .rp h2 { font-family: var(--font-display); font-weight: 600; font-size: clamp(30px, 4vw, 42px); color: var(--cream); margin: 0 0 18px; }
        .rp-lead { color: var(--cream-dim); margin: -6px 0 20px; }
        .rp-steps { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; }
        .rp-steps li { display: flex; flex-direction: column; gap: 6px; color: var(--cream-dim); line-height: 1.55; border: 1px solid var(--border); border-radius: 16px; padding: 20px; }
        .rp-steps li span { width: 34px; height: 34px; border-radius: 50%; background: var(--gold); color: #fff; display: grid; place-items: center; font-weight: 700; }
        .rp-steps strong, .rp-who strong { color: var(--cream); font-size: 17px; }
        .rp-table { display: flex; flex-direction: column; border: 1px solid var(--border); border-radius: 16px; overflow: hidden; max-width: 900px; }
        .rp-table > div { display: grid; grid-template-columns: 2fr 1fr 1.3fr 1.3fr; gap: 12px; padding: 14px 18px; border-top: 1px solid var(--border); color: var(--cream-dim); align-items: center; }
        .rp-table > div:first-child { border-top: 0; }
        .rp-th { font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: var(--cream-muted) !important; }
        .rp-table strong { color: var(--cream); }
        .rp-table small { display: block; color: var(--cream-muted); }
        @media (max-width: 640px) { .rp-table > div { grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, 1fr)); gap: 8px; padding: 12px 10px; font-size: 14px; } .rp-table .rp-th { font-size: 12px; letter-spacing: 0; } }
        .rp-who { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; }
        .rp-who li { display: flex; flex-direction: column; gap: 6px; color: var(--cream-dim); line-height: 1.55; }
        .rp-card { border: 1px solid var(--border-mid); border-radius: 22px; padding: clamp(22px, 4vw, 40px); max-width: 760px; margin: 0 auto; position: relative; }
        .rp-card > p { color: var(--cream-dim); margin: -8px 0 22px; }
        .rp-faq { max-width: 960px; }
        .rp-faq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 22px 36px; }
        .rp-faq-grid > div { display: flex; flex-direction: column; gap: 4px; color: var(--cream-dim); line-height: 1.6; font-size: 15px; }
        .rp-faq-grid strong { color: var(--cream); }
        .rp-small { margin-top: 28px; font-size: 13px; color: var(--cream-muted); line-height: 1.6; }
      `}</style>
    </main>
  );
}
