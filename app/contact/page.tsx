import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Link from 'next/link';
import LegalPage from '@/components/LegalPage';
import SupportForm from '@/components/SupportForm';
import { CONTACT_EMAIL } from '@/lib/mail';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get help with a KiTee Studio order, download or product question.',
  alternates: { canonical: 'https://kiteestudio.com/contact' },
  ...share({ title: 'Contact — KiTee Studio', description: 'Get help with a KiTee Studio order, download or product question.', path: '/contact' }),
};

export default function ContactPage() {
  return (
    <LegalPage eyebrow="Help" title="Contact">
      <p>Send us a message below, or email <a href={`mailto:${CONTACT_EMAIL}`}><strong>{CONTACT_EMAIL}</strong></a>. A real person reads every one, and we reply within 2 working days.</p>
      <SupportForm />

      <h2>Help with an order</h2>
      <ul>
        <li><strong>Download email didn&apos;t arrive?</strong> Check your spam or promotions folder first. Still nothing? Send us a message with the email you used at checkout and we&apos;ll resend it.</li>
        <li><strong>File won&apos;t open?</strong> Tell us which product and which device or browser you&apos;re using.</li>
        <li><strong>Want a refund?</strong> See our <Link href="/refunds">Refund Policy</Link>, then send us a message.</li>
      </ul>

      <h2>Elsewhere</h2>
      <ul>
        <li><a href="https://kiteestudio.substack.com" target="_blank" rel="noopener noreferrer">Substack</a></li>
        <li><a href="https://tiktok.com/@kiteestudio" target="_blank" rel="noopener noreferrer">TikTok</a></li>
        <li><a href="https://www.pinterest.com/KiTeeStudio/" target="_blank" rel="noopener noreferrer">Pinterest</a></li>
        <li><a href="https://linkedin.com/in/tarrah-nhari" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
      </ul>
    </LegalPage>
  );
}
