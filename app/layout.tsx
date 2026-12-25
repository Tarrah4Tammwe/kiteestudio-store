import type { Metadata } from 'next';
import './globals.css';
import './depth.css';
import { CartProvider } from '@/lib/cartContext';
import { CalmBanner } from '@/components/CalmToggle';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import SignupPopup from '@/components/SignupPopup';
import GoogleTagManager from '@/components/GoogleTagManager';
import { Analytics } from '@vercel/analytics/next';
import VisitBeacon from '@/components/VisitBeacon';
import SaleBanner from '@/components/SaleBanner';
import { saleIsOn } from '@/lib/sale';

// Re-checks admin-managed settings (e.g. GTM ID under Settings → Ads & Tracking)
// at most once a minute, so changes made in the admin panel go live without
// a full redeploy.
export const revalidate = 60;

const DEFAULT_TITLE = 'KiTee Studio — Downloadable Apps, AuDHD Tools & Website Templates';
const DEFAULT_DESCRIPTION = 'Downloadable utility apps and premium website templates — AuDHD & neurodivergent tools, fitness trackers, business kits, life planners, and SiteFill™ website templates for coaches, authors, freelancers, and speakers. Buy once, own forever. No subscriptions.';

export const metadata: Metadata = {
  metadataBase: new URL('https://kiteestudio.com'),
  title: { template: '%s — KiTee Studio', default: DEFAULT_TITLE },
  description: DEFAULT_DESCRIPTION,
  keywords: ['AuDHD app', 'ADHD app', 'neurodivergent tools', 'offline app no subscription', 'downloadable website template', 'SiteFill website template', 'digital planner app', 'freelancer website template', 'business tools app'],
  alternates: { canonical: '/' },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    // No url here: pages that don't set their own would otherwise all claim
    // to be the home page when shared. Public pages use share() from lib/seo.
    siteName: 'KiTee Studio',
    type: 'website',
    images: [{ url: 'https://kiteestudio.com/images/brand/kitee-cover.jpg', width: 1200, height: 1200, alt: 'KiTee Studio logo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ['https://kiteestudio.com/images/brand/kitee-cover.jpg'],
  },
  other: {
    'p:domain_verify': 'aa93db1fd27e9dcb353c7a77ebcfb8c8',
  },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'KiTee Studio',
  url: 'https://kiteestudio.com',
  logo: 'https://kiteestudio.com/images/brand/kitee-cover.jpg',
  description: 'KiTee Studio makes downloadable, offline utility apps and website templates. AuDHD and neurodivergent tools, trackers and planners, plus custom websites and apps. Buy once, own forever. Built by a neurodivergent brain, for every brain.',
  slogan: 'Built by a neurodivergent brain, for every brain.',
  founder: { '@type': 'Person', name: 'Tarrah', sameAs: 'https://www.linkedin.com/in/tarrah-nhari' },
  email: 'hello@kiteestudio.com',
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: 'hello@kiteestudio.com', url: 'https://kiteestudio.com/contact' },
  sameAs: [
    'https://www.linkedin.com/in/tarrah-nhari',
    'https://kiteestudio.substack.com',
    'https://tiktok.com/@kiteestudio',
    'https://www.pinterest.com/KiTeeStudio/',
    'https://www.etsy.com/shop/KiTeeStudio',
  ],
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'KiTee Studio',
  url: 'https://kiteestudio.com',
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: 'https://kiteestudio.com/shop?q={search_term_string}' },
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const sale = saleIsOn();
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Applies the visitor's saved light/dark choice before the page paints. With no saved choice it follows the visitor's system setting, falling back to light. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('kt-theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}if(t==='light')document.documentElement.dataset.theme='light'}catch(e){document.documentElement.dataset.theme='light'}try{if(localStorage.getItem('kt-calm')==='on')document.documentElement.dataset.calm='on'}catch(e){}" }} />
      </head>
      <body className={sale ? 'has-sale' : undefined}>
        {sale && <SaleBanner />}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, '\\u003c') }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, '\\u003c') }}
        />
        <GoogleTagManager />
        <CartProvider>
          <Nav />
          <CalmBanner />
          <main>{children}</main>
          <Footer />
          <SignupPopup />
        </CartProvider>
        {/* Vercel Web Analytics: cookieless page views, served from our own domain. */}
        <Analytics />
        <VisitBeacon />
      </body>
    </html>
  );
}
