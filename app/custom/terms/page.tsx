import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import LegalPage from '@/components/LegalPage';
import { TERMS_DATE, TERMS_VERSION, TRADER } from '@/lib/clientTerms';

export const metadata: Metadata = {
  title: 'Client Agreement for Custom Websites and Apps',
  description: 'The plain-English agreement for KiTee Studio custom websites, shops and apps: you own your work once paid, it runs on your own accounts, with clear deposit and refund stages. For clients worldwide.',
  alternates: { canonical: 'https://kiteestudio.com/custom/terms' },
};

const who = [TRADER.legalName, TRADER.address, TRADER.companyNumber].filter(Boolean).join(', ');

export default function ClientTermsPage() {
  return (
    <LegalPage eyebrow="Custom work" title="Client Agreement" updated={`${TERMS_DATE} (version ${TERMS_VERSION})`}>
      <p><strong>In short:</strong> you own your site or app once it’s paid for in full. It runs on your own accounts, in your name. Your deposit is refunded in clear stages, and the booking fee is the only part that’s never refunded. Our liability is capped at what you paid us. Support after the first 30 days comes through an optional care plan. These terms work for clients anywhere in the world. The few UK-specific points are there because KiTee Studio is based in the UK, and each one says why.</p>
      <p>Ready to start? <Link href="/custom">See what we build</Link> or <Link href="/custom/estimate">get an instant estimate</Link>.</p>

      <h2>1. Who this agreement is between</h2>
      <p>This agreement is between <strong>{who}</strong> (“KiTee”, “we”, “us”) and the person or business named on the quote (“you”). It applies to every website, app, shop or other custom work we agree to do for you. Each project also has its own quote on your private project page, which is your Statement of Work (“SOW”). If the SOW and this agreement disagree, the SOW wins for that project. You agree to this agreement when you tick the acceptance box on your quote page and pay your deposit.</p>

      <h2>2. What we will do</h2>
      <ul>
        <li>We will build what the SOW describes, with reasonable care and skill, to the standard of a professional web studio.</li>
        <li>Anything not listed in the SOW is not included. If you want something more, we will quote for it first (section 6).</li>
        <li>We use modern tools, including AI-assisted coding tools. Every piece of work is planned, reviewed, tested and delivered by us, and we stay fully responsible for it.</li>
      </ul>

      <h2>3. What you will do</h2>
      <ul>
        <li>Give us the content (words, photos, logos, product details), logins and decisions we ask for, by the dates in the SOW, unless the SOW says we are creating it for you (section 3a).</li>
        <li>Set up and pay for your own accounts (section 7) and invite us as a collaborator.</li>
        <li>Reply to questions and review work within 5 working days.</li>
        <li>Make sure you have the right to use everything you give us, and that your business, products and content are legal.</li>
      </ul>
      <p>If you are late with any of these, the timeline moves back by at least the same amount. If you pause a project for more than 30 days, we may close it under the cancellation rules in section 4.</p>

      <h2>3a. If we create content, branding or launch setup for you</h2>
      <p>You do not need to arrive with everything ready. Some clients bring a finished brand and just need it built. Others bring only an idea. If you choose it, we can also provide any of these, listed and priced on your SOW:</p>
      <ul>
        <li>business name ideas, logo, colours and overall look</li>
        <li>website and product wording</li>
        <li>images: stock photos, graphics or AI-generated pictures</li>
        <li>launch setup, such as getting listed on Google and Google Merchant Center, and a go-to-market plan</li>
      </ul>
      <p>How this works:</p>
      <ul>
        <li>You approve names, designs and wording before they go live. You check that facts, prices and claims about your business are true and legal.</li>
        <li>We do not check or promise that a name or logo is free to use or can be trademarked. Search the trademark register in the countries you sell in before you spend money on it.</li>
        <li>Stock images, fonts and similar items keep their own licences. AI-generated images and text may not be protected by copyright.</li>
        <li>Once you have paid in full, what we made for you is yours, as in section 9.</li>
        <li>Launch and marketing help has no guaranteed result. We cannot promise search rankings, sales, traffic, or that Google or any other platform will approve your listing or account.</li>
      </ul>

      <h2>4. Price, deposit, cancellation and refunds</h2>
      <ul>
        <li><strong>Currency and tax:</strong> the price is in the currency shown on your SOW (for example GBP, USD, CAD, AUD or NZD), and you pay in that currency. {TRADER.vatRegistered ? 'UK VAT is added where it applies.' : 'We are not VAT registered, so we add no VAT.'} Prices do not include any sales tax, GST or similar tax your country charges on services bought from abroad; that is yours to handle.</li>
        <li><strong>Deposit:</strong> the deposit shown on your SOW (usually 50%) books your project. Work does not start until it is paid.</li>
        <li><strong>Booking fee:</strong> 10% of the price (at least £150, or the same in your currency) is a non-refundable booking fee. It reserves your place in our schedule and pays for planning your project. The only exception is the 14-day right for individuals in section 17.</li>
        <li><strong>Final payment:</strong> the balance is due when we tell you the work is ready, before it goes live or is handed over. Larger projects may be split into stages on the SOW.</li>
        <li><strong>Late payment:</strong> invoices are due within 7 days. If a business client pays late, we may charge interest at 8% a year above the Bank of England base rate (the UK legal rate for late business payments, used because KiTee is a UK business), or the highest rate your local law allows if that is lower, plus reasonable recovery costs. We may pause work until payment is made.</li>
        <li><strong>Third-party costs</strong> (hosting, domain, AI usage, apps, plugins, fonts, stock photos, email services, payment fees) are paid by you, directly to the provider, unless the SOW says otherwise.</li>
      </ul>
      <p>If you cancel, refunds follow milestones you can see on your project page, so there is never any doubt about where we are:</p>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
        <thead><tr><th style={th}>If you cancel</th><th style={th}>What you get back</th></tr></thead>
        <tbody>
          <tr><td style={td}>Before the kickoff call</td><td style={td}>Your deposit, minus the booking fee</td></tr>
          <tr><td style={td}>After the kickoff call, before you approve the design</td><td style={td}>Half of your deposit, minus the booking fee</td></tr>
          <tr><td style={td}>After you approve the design</td><td style={td}>No refund; the deposit covers the design and the start of the build</td></tr>
          <tr><td style={td}>After we share the build for your review</td><td style={td}>No refund, and the balance is due for the work completed</td></tr>
          <tr><td style={td}>If we cancel, or cannot deliver</td><td style={td}>Everything you paid for work not yet delivered</td></tr>
        </tbody>
      </table>
      <p>The kickoff call date is on your SOW. If you go silent for 30 days without telling us, we treat the project as cancelled by you at the milestone reached.</p>

      <h2>5. Rush work</h2>
      <p>If you want your project sooner than our normal timeline, the SOW shows a rush fee and the rush delivery date. The rush fee pays for us moving other work and working longer hours, and it is non-refundable once work starts. A rush date depends on you meeting the dates in section 3; if you are late, we still work as fast as we can, but the rush date no longer applies.</p>

      <h2>6. Changes and revisions</h2>
      <ul>
        <li>Your price includes 2 rounds of changes at the design stage and 2 at the build stage, unless the SOW says otherwise. A round is one list of changes sent together.</li>
        <li>Extra rounds, new features or new pages are quoted before we do them{TRADER.hourlyRate ? `, at ${TRADER.hourlyRate} an hour or a fixed price` : ''}.</li>
        <li>A change that alters the scope may also move the delivery date. We will tell you before we start.</li>
      </ul>

      <h2>7. Your accounts and hosting</h2>
      <ul>
        <li><strong>Everything lives in your name.</strong> Your hosting (for example Vercel), domain, database (for example Supabase), payment provider (for example Stripe), email, AI provider and any other services are set up in your own accounts and paid by you.</li>
        <li>You invite us as a collaborator. We never ask for, or keep, your banking or card details.</li>
        <li>At handover we give you a checklist of every account, how to use it, and what it costs each month.</li>
        <li>After handover (or when a care plan ends), you remove our access. We are not responsible for anything done in your accounts after that.</li>
        <li>Those providers have their own terms, which you accept with them directly. They can change prices, features or rules at any time. We are not responsible for their service, outages, price changes, security incidents, or for them closing or suspending your account.</li>
      </ul>

      <h2>8. Delivery, testing and the free fix period</h2>
      <ul>
        <li>When the work is ready, you have 5 working days to test it and tell us about anything that does not match the SOW. We fix those things at no cost.</li>
        <li>The work is accepted when you confirm, when those 5 days pass without a report, or when it goes live, whichever comes first.</li>
        <li>For 30 days after acceptance, we fix bugs in our work for free. A bug means our work not doing what the SOW says. It does not include new features, changes in taste, content updates, or problems caused by someone else changing the code, settings or accounts.</li>
        <li>After the 30 days, help comes through a care plan or a separate quote.</li>
      </ul>

      <h2>9. Who owns what</h2>
      <ul>
        <li><strong>You own your work once you have paid in full.</strong> When the final payment clears, we transfer to you all rights we hold in the designs, code and content we made for your project.</li>
        <li>Until then we own that work, and you may not use it publicly. If a payment stays unpaid after reminders, we may take down or disconnect work we built.</li>
        <li><strong>Your materials stay yours:</strong> your logo, words, photos and data. You let us use them only to do the project.</li>
        <li><strong>Our own tools stay ours.</strong> We keep our reusable code, templates and know-how, and you get a permanent, worldwide, royalty-free licence to use them as part of your project.</li>
        <li>Open-source and third-party parts stay under their own licences. We only use ones that allow commercial use.</li>
        <li><strong>You choose whether we show your project.</strong> We only show the finished work, your name or logo, or anything you say about us, once you have agreed on your private review page or in writing. You can be shown without your name or not at all, and you can change your choice at any time. We never share your private data.</li>
      </ul>

      <h2>10. Security</h2>
      <p>We build with strong, current security practice: secure logins, secrets kept out of code, payments handled by providers like Stripe, and access limited to what is needed. No website or app can be made completely safe, so we do not promise that yours will never be attacked or have data stolen. Once handed over, keeping your accounts secure is your responsibility: strong passwords, two-step login, who you give access to, and keeping things updated. A care plan can cover updates and monitoring.</p>

      <h2>10a. AI features</h2>
      <p>This applies if your project includes AI features, such as a chat assistant or automated answers built on a provider like Anthropic (Claude), OpenAI (ChatGPT) or Google (Gemini).</p>
      <ul>
        <li><strong>Your account, your keys, your bill.</strong> The AI provider account and its API keys are in your name and paid by you, based on usage. We help you set spending limits.</li>
        <li><strong>AI can be wrong.</strong> AI answers can be inaccurate, incomplete or unexpected, even when built well. We design sensible instructions, limits and safety checks, but we do not promise what the AI will say, and we are not liable for its outputs or decisions made using them. Check important outputs, and tell your users when they are talking to AI.</li>
        <li><strong>The provider can change things.</strong> Providers can change models, prices, rules or features, or have outages. We are not responsible for those changes; work they need is covered by your care plan time or quoted separately.</li>
        <li><strong>Your data, your choices.</strong> You decide what data goes to the AI provider and must make sure that is allowed by your privacy notice and the law where you operate. We send only the data a feature needs, and advise against sending sensitive data (such as health, financial or children’s data) unless you have checked it is allowed. Where personal data is involved, sign your provider’s data processing agreement.</li>
        <li>Prompts, settings and code we write for your AI features become yours on full payment. Rights in what the AI generates follow the provider’s terms and the law.</li>
      </ul>

      <h2>11. Your legal duties as the owner</h2>
      <p>Your site or app is your business. You are responsible for its content, products and prices, and for following the laws that apply to it in every country where you sell or have users, such as privacy laws (for example GDPR in the UK and EU, the CCPA in California, the Privacy Act in Australia), cookie rules, consumer law, accessibility duties and rules for your industry. Any privacy, cookie or terms pages we add are templates, not legal advice.</p>

      <h2>12. Personal data</h2>
      <p>If we handle personal data for you, you are the controller and we are your processor. We only use it to do the work, keep it secure and confidential, share it only with the tools needed for the job (the providers in your own accounts and our build tools), help you with data requests, tell you without undue delay about any breach we find, and delete or return it within 30 days after the project or care plan ends. Where a provider stores data outside your country, we rely on its approved transfer safeguards.</p>

      <h2>13. Confidentiality</h2>
      <p>We both keep each other’s confidential information private and only use it for the project, unless it is already public or the law requires it to be shared.</p>

      <h2>14. Limits on liability</h2>
      <ul>
        <li>Nothing in this agreement limits liability for death or personal injury caused by negligence, for fraud, or for anything else the law does not allow us to limit. If you are an individual, you keep every right your own country’s consumer law gives you that a contract cannot remove (in the UK, for example, the Consumer Rights Act 2015).</li>
        <li>We are not liable for loss of profit, revenue, sales or business opportunities; loss or corruption of data; downtime; or any indirect or knock-on loss.</li>
        <li>We are not liable for anything caused by third-party services and their outages or changes; content or materials you provide; changes made by anyone other than us; what an AI feature says or does; your failure to follow our advice or keep your accounts secure; or your failure to pay for your accounts.</li>
        <li><strong>Our total liability</strong> for everything connected with a project is limited to the total fees you paid us for that project. For a care plan, it is limited to the fees paid in the 12 months before the claim.</li>
        <li>Keep your own backups and, if your business depends on its website, your own business insurance.</li>
      </ul>

      <h2>15. Ending the agreement</h2>
      <p>Either of us can end a project by written notice if the other seriously breaks this agreement and does not fix it within 14 days of being asked. If you end a project, the table in section 4 decides what is refunded or owed. If we end a project for reasons not caused by you, we refund any money paid for work we have not done, and hand over the work done so far once it is paid for. Sections 9 to 14 continue after a project ends.</p>

      <h2>16. Things outside our control</h2>
      <p>Neither of us is responsible for delays or failures caused by things outside our reasonable control, such as serious illness, internet or provider outages, or natural events. We will tell you as soon as possible and agree a new date.</p>

      <h2>17. Cancellation rights for individuals</h2>
      <p>If you are buying as an individual and not for a business, you can cancel within 14 days of accepting. This comes from UK law, where KiTee is based, and we give the same 14 days to individual clients wherever they live. If you cancel within those 14 days before the kickoff call, you get everything back, including the booking fee. If you asked us to start within those 14 days and then cancel, you pay for the work done up to the point you told us, and the rest is refunded. Businesses do not have this right; section 4 covers their cancellations.</p>

      <h2>18. Complaints and disputes</h2>
      <p>If something is wrong, message us through your project page first. We will reply within 3 working days and try to fix it. If we cannot agree, we will try an online mediator before going to court, so neither of us has to travel.</p>

      <h2>19. General</h2>
      <ul>
        <li>This agreement, the SOW and (if you have one) the Care Plan terms below are the whole agreement between us for the project.</li>
        <li>Changes to this agreement only apply to new projects or care plans, unless we both agree in writing. The version you accepted is saved on your project page.</li>
        <li>We may use trusted freelancers on parts of the work; we stay responsible for their work.</li>
        <li>Neither of us can pass this agreement to someone else without the other’s written consent, except that we may pass it to a company we set up to run KiTee Studio.</li>
        <li>This agreement is governed by the law of England and Wales, because that is where KiTee Studio is based, and one law for every client keeps things clear. Disputes go to the courts of England and Wales. If you are an individual, you keep the protections of your own country’s consumer law and can bring a claim in your local courts where that law allows.</li>
      </ul>

      <h2 id="care-plans">Care Plan terms</h2>
      <p>Care plans are optional monthly support after handover, covered by this agreement (including the limits in section 14). Prices are on the <Link href="/custom">Custom work page</Link> and your SOW, in your currency.</p>
      <ul>
        <li><strong>Billing:</strong> monthly in advance, starting the day after handover (or after any free month included in an offer).</li>
        <li><strong>Changes:</strong> included time is for small changes to the existing site: text, images, prices, small layout tweaks, fixes. Unused time does not roll over. New pages or features are quoted separately, with {TRADER.careDiscount} off for care plan clients.</li>
        <li><strong>Reply times</strong> are in our working hours: Monday to Friday, 9am to 5pm UK time (where we are based), not counting UK bank holidays. They are when we reply and start, not when a fix is finished.</li>
        <li><strong>Uptime checks and backups:</strong> we check your site is online and keep regular backups where your hosting allows. We act quickly if something goes down, but cannot promise it will always be online, and backups are a safety net, not a guarantee that no data will ever be lost.</li>
        <li><strong>Updates:</strong> we keep software packages and security patches up to date. If a provider forces a big change that needs more than your included time, we quote first.</li>
        <li><strong>Access:</strong> while you have a plan, you keep us invited to your accounts. If you remove our access, we cannot do the work, and that month’s fee is still due.</li>
        <li><strong>Price changes:</strong> 30 days’ notice.</li>
        <li><strong>Cancelling:</strong> any time, with 30 days’ notice, from your project page. No minimum term.</li>
        <li><strong>Not included:</strong> content writing, marketing, ads, paid tools, or fixing problems caused by someone else changing the code or settings.</li>
      </ul>

      <p>Questions about this agreement? Ask on your project page or through our <Link href="/contact">contact page</Link> before you accept.</p>
    </LegalPage>
  );
}

const th: CSSProperties = { textAlign: 'left', padding: '10px 12px', borderBottom: '1px solid var(--border-mid)', color: 'var(--cream)', fontWeight: 600 };
const td: CSSProperties = { padding: '10px 12px', borderBottom: '1px solid var(--border)', verticalAlign: 'top' };
