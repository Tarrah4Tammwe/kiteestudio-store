import type { Metadata } from 'next';
import ClientReview from '@/components/ClientReview';

export const metadata: Metadata = { title: 'Your review', robots: { index: false, follow: false } };

export default function ReviewPage() {
  return (
    <main style={{ padding: 'calc(var(--nav-h) + 40px) 0 80px' }}>
      <div className="container" style={{ maxWidth: 640 }}><ClientReview /></div>
    </main>
  );
}
