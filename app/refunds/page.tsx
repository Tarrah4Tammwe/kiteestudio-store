import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: 'How refunds work for KiTee Studio digital downloads, including your rights if a file is faulty or never arrives.',
  alternates: { canonical: 'https://kiteestudio.com/refunds' },
};

export default function RefundsPage() {
  return (
    <LegalPage eyebrow="Policies" title="Refund Policy" updated="12 December 2026">
      <p>Everything in the KiTee Studio shop is a digital download. This page explains when you can get your money back, in plain English.</p>

      <h2>Your 14-day right to cancel</h2>
      <p>UK law normally gives you 14 days to cancel an online purchase. For digital downloads, that right ends once the download is made available to you, but only if you agreed to that first. At checkout we ask you to tick a box confirming you want instant access and understand you lose the right to cancel. Because your download link is emailed straight after payment, the 14-day cancellation period does not apply once it has been sent.</p>

      <h2>When you will always get a refund or fix</h2>
      <p>None of this affects your legal rights under the Consumer Rights Act 2015. Your download must be as described, of satisfactory quality and fit for purpose. If it is not, we will:</p>
      <ul>
        <li>fix it or send you a working replacement; and if we can&apos;t,</li>
        <li>give you a full or partial refund.</li>
      </ul>
      <p>You will also get a full refund if:</p>
      <ul>
        <li>your file never arrives and we can&apos;t deliver it within 3 days of you telling us;</li>
        <li>you were charged twice for the same order; or</li>
        <li>you bought something that was not actually available.</li>
      </ul>

      <h2>How to ask</h2>
      <p>Email <a href="mailto:hello@kiteestudio.com">hello@kiteestudio.com</a> with your order email address and what went wrong. We reply within 2 working days. Refunds go back to the card you paid with and usually show within 5 to 10 working days.</p>

      <p>See also our <Link href="/terms">Terms of Sale</Link>.</p>
    </LegalPage>
  );
}
