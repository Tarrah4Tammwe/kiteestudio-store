import { COMMITTEE_NAME } from '@/lib/committee';
import type { Metadata } from 'next';
import { share } from '@/lib/seo';
import Link from 'next/link';
import { publishedGuides } from '@/lib/guides';
import '../guides/guides.css';

export const metadata: Metadata = {
  title: { absolute: 'About KiTee Studio: Tools Built by a Neurodivergent Brain, for Every Brain' },
  description: 'Meet Tarrah, the AuDHD founder behind KiTee Studio: offline apps, planners and website templates you buy once and keep forever. Why the studio exists and what it promises.',
  alternates: { canonical: 'https://kiteestudio.com/about' },
  ...share({ title: 'About KiTee Studio: Tools Built by a Neurodivergent Brain, for Every Brain', description: 'Meet Tarrah, the AuDHD founder behind KiTee Studio: offline apps, planners and website templates you buy once and keep forever. Why the studio exists and what it promises.', path: '/about', image: '/images/tarrah-nhari.jpg', imageAlt: 'Tarrah, founder of KiTee Studio' }),
};

const MAKES = [
  { b: 'Tools for neurodivergent life:', text: 'burnout recovery, unmasking, post-diagnosis rebuilding and low spoon days.', href: '/shop/apps' },
  { b: 'Everyday planners and trackers:', text: 'money, food, fitness and the whole of life in one place.', href: '/shop/planners' },
  { b: 'Kits for big life moments:', text: 'a new baby, a wedding, a new year.', href: '/shop/planners' },
  { b: 'Website templates and custom work', text: 'for authors, coaches, freelancers, service businesses and anyone starting something.', href: '/shop/templates' },
];

const PROMISES = [
  { b: 'Yours. Full stop.', text: 'You pay once and download the file. There’s no account to lose and no price rise in six months.' },
  { b: 'Offline, always.', text: 'The apps work with no Wi-Fi at all, and nothing you type is sent anywhere.' },
  { b: 'Built by this brain.', text: 'Every button is there because it fixes a real friction. If something annoyed me, I fixed it.' },
];

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    url: 'https://kiteestudio.com/about',
    name: 'About KiTee Studio',
    mainEntity: {
      '@type': 'Person',
      name: 'Tarrah',
      jobTitle: 'Founder, KiTee Studio',
      url: 'https://kiteestudio.com/about',
      worksFor: { '@type': 'Organization', name: 'KiTee Studio', url: 'https://kiteestudio.com' },
    },
  };
  const guides = publishedGuides().slice(0, 2);
  return (
    <article style={{ paddingTop: 'calc(var(--nav-h) + 56px)', paddingBottom: 96 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container">
        <div className="guide-wrap">
          <div className="eyebrow">About KiTee Studio</div>
          <h1 className="guide-h1">Hi, I’m Tarrah. <em style={{ color: 'var(--gold)' }}>I find the problem. Then I build the fix.</em></h1>
          <div className="guide-body">
            <p>After my AuDHD diagnosis, I went looking for tools that would actually help. I found PDFs, Notion templates and worksheets scattered across five apps and three subscriptions. Every one wanted an account, a login or a monthly fee. None of them worked on the days I needed them most.</p>
            <p>So I started building what I needed, and that turned into making small apps in a single file that work offline, keep your data on your own device, and are yours to keep. And I didn’t stop at products for AuDHD: there are everyday apps, planners, business tools, website templates, and custom creations made to your request. I truly just love creating stuff and putting the power back in people’s hands.</p>
            <p>I’m very tactile. I need to write things down, tick things off, and sometimes say them out loud. A PDF that just gives me information doesn’t help with the practical stuff, and I collected so many that they just gathered dust on my computer. Phone apps worked for a while, until the subscriptions added up. The biggest problem was how scattered everything was. Even the very specific things I needed never came in a format that worked for my brain. So I started playing around, and being ADHD, it became my hyperfixation. I’ve spent the past year teaching myself everything I can, and now I can’t stop creating.</p>

            <h2>Why KiTee?</h2>
            <p>People call me Tee. Words are my thing, and I love a play on words. The studio started with me wanting to make digital business “kits”, so: Kit, plus Tee. It also sounds like “kitty”, which is cute, because I love animals. Hence, KiTee Studio was born. (And yes, that’s why the people on my monthly email are the {COMMITTEE_NAME}.)</p>

            <h2>What KiTee Studio makes</h2>
            <ul>{MAKES.map(m => <li key={m.b}><strong>{m.b}</strong> {m.text} <Link href={m.href} style={{ color: 'var(--gold)' }}>Browse →</Link></li>)}</ul>

            <h2>What I promise</h2>
            <ul>{PROMISES.map(m => <li key={m.b}><strong>{m.b}</strong> {m.text}</li>)}</ul>

            <h2>A bit more about me</h2>
            <p>I’m a nomad, so I’m not really based anywhere. I’m all over the world, which is probably part of my neurodivergent brain too. Alongside KiTee Studio I’m a contractor, the founder of another company, and an artist. I’m sporty and arty in equal measure: I love working out, hiking, nature, reading, documentaries, research and cooking (another hyperfixation turned superpower). In my spare time I pet-sit, or as I prefer to call it, I’m an emotional support human.</p>

            {guides.length > 0 && (
              <>
                <h2>Read my guides</h2>
                <ul>{guides.map(g => <li key={g.slug}><Link href={`/guides/${g.slug}`} style={{ color: 'var(--cream)' }}>{g.title} →</Link></li>)}</ul>
              </>
            )}
          </div>
          <div className="guide-end" style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link href="/shop" className="btn btn-gold">Find your tool</Link>
            <Link href="/shelf" className="btn btn-outline">Free tools</Link>
            <Link href="/custom" className="btn btn-outline">Work with me</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
