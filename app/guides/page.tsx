import { COMMITTEE_NAME } from '@/lib/committee';
import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Link from 'next/link';
import { publishedGuides, GROUP_LABELS, formatGuideDate } from '@/lib/guides';
import SignupForm from '@/components/SignupForm';
import { WELCOME_PERCENT } from '@/lib/offers';
import { READER_PERCENT } from '@/lib/readerOffer';
import './guides.css';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Guides: Practical Help for Neurodivergent Life, Planning and Work',
  description: 'Plain-English guides from KiTee Studio on AuDHD, burnout, low spoon days, planning and running a small business, written from lived experience by a neurodivergent founder.',
  alternates: { canonical: 'https://kiteestudio.com/guides' },
  ...share({ title: 'Guides: Practical Help for Neurodivergent Life, Planning and Work — KiTee Studio', description: 'Plain-English guides from KiTee Studio on AuDHD, burnout, low spoon days, planning and running a small business, written from lived experience by a neurodivergent founder.', path: '/guides' }),
};

export default function GuidesPage() {
  const guides = publishedGuides();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'KiTee Studio Guides',
    url: 'https://kiteestudio.com/guides',
    hasPart: guides.map(g => ({ '@type': 'Article', headline: g.title, url: `https://kiteestudio.com/guides/${g.slug}`, datePublished: g.published })),
  };
  return (
    <section style={{ paddingTop: 'calc(var(--nav-h) + 64px)', paddingBottom: 96 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container">
        <div className="eyebrow">Guides</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'clamp(38px,5vw,64px)', color: 'var(--cream)', margin: '10px 0 14px' }}>Guides for real life</h1>
        <p style={{ color: 'var(--cream-dim)', maxWidth: 600, marginBottom: 44 }}>Practical, plain-English help for neurodivergent life, everyday planning, big moments and small business. Written from lived experience, with a new guide every week. Each guide ends with the tool that helps most, and guide readers get {READER_PERCENT}% off it.</p>
        <div className="guide-list">
          {guides.map(g => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="guide-card">
              <div className="grp">{GROUP_LABELS[g.group]}</div>
              <div className="ttl">{g.title}</div>
              <div className="dsc">{g.description}</div>
              <div className="mt">{formatGuideDate(g.published)} · {g.minutes} min read</div>
            </Link>
          ))}
        </div>
        <div className="guide-end guide-signup">
          <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 30, color: 'var(--cream)', margin: '0 0 8px' }}>Get the next guide by email</h2>
          <p style={{ color: 'var(--cream-dim)', margin: '0 0 18px' }}>Join the {COMMITTEE_NAME} and you’ll get a guide that fits you each month, a room of your own with a pet in charge, new tools before anyone else, and {WELCOME_PERCENT}% off your first order.</p>
          </div>
          <SignupForm source="guides" />
        </div>
      </div>
    </section>
  );
}
