import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Sale',
  description: 'The terms that apply when you buy a KiTee Studio digital app or website template.',
  alternates: { canonical: 'https://kiteestudio.com/terms' },
};

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Policies" title="Terms of Sale" updated="12 December 2026">
      <p>These terms apply when you buy from kiteestudio.com. KiTee Studio is run by Tarrah Nhari in the United Kingdom. You can reach us through our <Link href="/contact">contact page</Link>.</p>

      <h2>What you are buying</h2>
      <p>Every product is a digital download: a file you open in your web browser. There is nothing posted to you, no account and no subscription. Each product page describes what is included.</p>

      <h2>Prices and payment</h2>
      <p>Prices are shown in pounds sterling (GBP) and are what you pay. Payment is handled securely by Stripe; we never see or store your card details. Your contract with us starts when payment goes through.</p>
      <p>Offers don’t combine: each order gets one offer (a sale price, a bundle saving or a discount code). If more than one could apply, we automatically give you the one that saves you the most.</p>

      <h2>Delivery</h2>
      <p>Straight after payment, we email a personal download link to the address you gave at checkout. The link works for 12 months and up to 10 downloads, so keep the email somewhere safe. If it does not arrive within an hour, check your spam folder, then message us through the <Link href="/contact">contact page</Link>.</p>

      <h2>Cancellations and refunds</h2>
      <p>At checkout you agree to get your download straight away, which ends your 14-day right to cancel once the link is sent. Your rights if a product is faulty or not as described are not affected. Full details are in our <Link href="/refunds">Refund Policy</Link>.</p>

      <h2>Your licence</h2>
      <ul>
        <li><strong>Apps:</strong> for your own personal or business use. You can install them on any of your own devices.</li>
        <li><strong>Website templates:</strong> you may use a template to build one website for yourself or your business. For a client site, buy one copy per client.</li>
        <li>You may not resell, share or give away the files, or pass them off as your own product.</li>
      </ul>
      <p>KiTee Studio keeps the copyright in all products.</p>

      <h2>Our responsibility to you</h2>
      <p>We are responsible for loss or damage you suffer that is a foreseeable result of us breaking these terms or failing to use reasonable care. We are not responsible for loss that was not foreseeable, or for business losses such as lost profit. Nothing here limits our liability where the law does not allow it, including for death or personal injury caused by our negligence, or for fraud.</p>
      <p>The apps are practical tools, not medical, financial or legal advice. Please speak to a qualified professional about your own situation.</p>

      <h2>Changes and law</h2>
      <p>We may update these terms from time to time; the version on this page when you buy is the one that applies to your order. These terms are governed by the law of England and Wales. If you live elsewhere in the UK, you can also bring a claim in your local courts.</p>
    </LegalPage>
  );
}
