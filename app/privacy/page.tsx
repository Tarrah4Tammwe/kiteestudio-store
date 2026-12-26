import { COMMITTEE } from '@/lib/committee';
import type { Metadata } from 'next';
import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What personal data KiTee Studio collects when you shop, why, who we share it with and your rights.',
  alternates: { canonical: 'https://kiteestudio.com/privacy' },
};

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Policies" title="Privacy Policy" updated="25 December 2026">
      <p>This explains what personal data KiTee Studio collects, why, and what you can do about it. KiTee Studio (run by Tarrah Nhari, UK) is the data controller. Questions: use our <a href="/contact">contact page</a>.</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>When you buy:</strong> your name, email address and what you bought. Stripe collects your card and billing details on our behalf; we never see your full card number.</li>
        <li><strong>When you ask about custom work:</strong> your name, email address, the details of your project and any files you choose to upload. We use these to reply, quote and do the work.</li>
        <li><strong>When a client leaves a review:</strong> their words, the name or description they choose, and what they agreed we can show. Nothing is published without that agreement, and it can be changed or withdrawn at any time from their private link.</li>
        <li><strong>When you sign up for a freebie or our monthly email:</strong> your email address, what you’d like to be called if you tell us, which freebie or form you used, what brings you here if you choose to tell us (so your drawer, our suggestions and your emails fit you; if you don’t say, we go by the freebies you asked for, and we leave out things you’ve already bought), the date, the words you agreed to, and the one-off welcome and monthly codes we gave you. We also note which guides we’ve sent you, so you don’t get one twice. If you vote in the {COMMITTEE} drawer, we keep your pick. If you use your room there, we keep your pets’ names, your shelf, your blanket, your room’s colours and your sound settings, so they’re the same on every device. Squares you add to the shared rug are seen by other members, without your name. What you write on a lantern never leaves your screen. Opening the drawer from your email link saves one cookie so it stays open on that device. You only join the list after you click the confirm link we email you.</li>
        <li><strong>When you tell us what you wish existed (on The Shelf, or on Help me choose when nothing fits):</strong> what you picked or wrote, and your email address if you choose to leave it. We only use that address to tell you if we make it.</li>
        <li><strong>When you email us:</strong> your email address and whatever you choose to tell us.</li>
        <li><strong>Visit counts:</strong> we count each visit anonymously (the page you arrived on and the kind of site that sent you, such as a search engine). No cookies are used and nothing that identifies you is stored, only daily totals.</li>
        <li><strong>When you browse:</strong> if analytics or advertising tags are switched on, cookies and similar technology record things like pages viewed, your device type and whether a visit led to a purchase.</li>
      </ul>
      <p>The apps themselves run in your browser and store what you type on your own device. We cannot see it.</p>

      <h2>Why we use it</h2>
      <ul>
        <li>To take payment, deliver your download and help if something goes wrong (to carry out our contract with you).</li>
        <li>To keep order records for tax and accounting (a legal obligation).</li>
        <li>To send you the freebie you asked for and, if you agreed, our monthly email and short extras when something new comes out (with your consent). Every email has a one-click unsubscribe link, and you can unsubscribe any time.</li>
        <li>To understand which pages and ads work, so we can improve the shop (with your consent where the law requires it).</li>
      </ul>
      <p>We don&apos;t sell your data, and we only send marketing emails if you have signed up for them.</p>

      <h2>Who we share it with</h2>
      <ul>
        <li><strong>Stripe</strong> — payment processing.</li>
        <li><strong>Supabase</strong> — secure storage of order records and download files.</li>
        <li><strong>Resend</strong> — sending your download email, freebies and our monthly email.</li>
        <li><strong>Vercel</strong> — hosting this website.</li>
        <li><strong>Google and Meta</strong> — analytics and ad measurement, only if those tags are active.</li>
      </ul>
      <p>Some of these companies process data outside the UK. Where they do, they use legal safeguards such as the UK International Data Transfer Addendum.</p>

      <h2>How long we keep it</h2>
      <p>Order records are kept for 6 years to meet UK tax rules. Emails with us are kept for as long as needed to help you, and then deleted. If you unsubscribe from our emails, we keep a short note that you unsubscribed so we never email you again by mistake; ask us and we&apos;ll delete it completely.</p>

      <h2>Your rights</h2>
      <p>You can ask to see, correct or delete your data, object to how we use it, or withdraw consent at any time. Email us and we&apos;ll respond within one month. If you&apos;re unhappy with how we handle your data, you can complain to the Information Commissioner&apos;s Office at <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">ico.org.uk</a>.</p>
    </LegalPage>
  );
}
