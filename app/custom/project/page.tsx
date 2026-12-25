import type { Metadata } from 'next';
import CustomProject from '@/components/CustomProject';

export const metadata: Metadata = {
  title: 'Your project',
  robots: { index: false, follow: false },
};

export default function ProjectPage() {
  return (
    <main style={{ padding: 'calc(var(--nav-h) + 48px) 0 80px' }}>
      <div className="container narrow" style={{ maxWidth: 820 }}>
        <CustomProject />
      </div>
    </main>
  );
}
