import type { Metadata } from 'next';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getLiveProducts } from '@/lib/db';
import Image from 'next/image';
import { share } from '@/lib/seo';
import './tools.css';

export const revalidate = 3600;

const TITLE = 'AuDHD & ADHD Burnout Tools: Free Check and Printables';
const DESC = 'Tools for AuDHD and ADHD burnout, sorted by how bad today is: a free burnout check, free printables and ready-made messages, plus offline apps you buy once.';
const PATH = '/adhd-burnout-tools';
const URL = `https://kiteestudio.com${PATH}`;

export const metadata: Metadata = {
  title: { absolute: `${TITLE} — KiTee Studio` },
  description: DESC,
  alternates: { canonical: URL },
  ...share({ title: TITLE, description: DESC, path: PATH, image: '/freebies/burnout-stage-check-cover.jpg', imageAlt: 'ADHD burnout tools from KiTee Studio' }),
};

// Grouped by the state someone arrives in, so they only need to read one part.
const STATES: { id: string; jump: string; h: string; p: string; free: { href: string; name: string; line: string; art: string; go: string }[]; products: [string, string][] }[] = [
  {
    id: 'is-it-burnout', jump: 'Is this burnout?', h: 'If you’re not sure it’s burnout',
    p: 'Start here. It takes about two minutes and nothing you answer leaves your device.',
    free: [{ href: '/free/burnout-stage-check', name: 'Burnout Stage Check', line: 'A dozen questions about the last two weeks. See your stage, what to do first, and get a free Burnout Blueprint for it.', art: 'burnout-check', go: 'Take the free check' }],
    products: [],
  },
  {
    id: 'too-much', jump: 'Today is too much', h: 'If today is too much',
    p: 'No planning, no tracking. These are for taking things off you.',
    free: [
      { href: '/free/low-spoon-day-kit', name: 'Low Spoon Day Kit', line: 'A free printable: a spoon check, a grounding card and a bare minimum day plan.', art: 'low-spoon-kit', go: 'Get the free printable' },
      { href: '/shelf/say-it-for-me', name: 'Say It For Me', line: 'Words for the message you keep putting off. Pick a tone, copy it, send it.', art: 'say-it-for-me', go: 'Use it free' },
    ],
    products: [
      ['life-on-pause', 'Sorts what can wait and writes the messages for you.'],
      ['reduced-service', 'For when people still need you: the easy version of today.'],
      ['grounding-board', 'For coming back to your body when it all gets loud.'],
    ],
  },
  {
    id: 'recovering', jump: 'I’m trying to recover', h: 'If you’re trying to recover',
    p: 'Recovery is slow, and resting can be hard when your brain won’t sit still.',
    free: [{ href: '/shelf/proof-jar', name: 'Proof Jar', line: 'Save small wins, and get one back on a day when you feel you’ve done nothing.', art: 'proof-jar', go: 'Use it free' }],
    products: [
      ['burnout-recovery-blueprint', 'A small, dark app: turn the dial to how you feel, and get one thing to do.'],
      ['do-not-disturb', 'For resting when you can’t sit still long enough to rest.'],
      ['dopamine-menu', 'Good things to do, for when you can’t think of any.'],
    ],
  },
  {
    id: 'next-time', jump: 'Catch it earlier', h: 'If you want to catch it earlier next time',
    p: 'Burnout often builds while you’re busy not noticing. These help you see it coming.',
    free: [{ href: '/free/no-streak-habit-tracker', name: 'No-Streak Habit Tracker', line: 'A free printable with no dates, so a missed week doesn’t count against you.', art: 'habit-tracker', go: 'Get the free printable' }],
    products: [['social-battery-calculator', 'Check your charge before you say yes to another thing.']],
  },
];

const FAQ = [
  { q: 'What helps with ADHD burnout?', a: 'Taking demands away comes first, before any new system. Then make food, water, washing and sleep as easy as you can, rest in ways that actually refill you, and add things back one at a time.' },
  { q: 'Are these tools for ADHD, autism or both?', a: 'Both, and either. They’re built by an AuDHD (autistic and ADHD) founder, for that kind of brain first. You don’t need a diagnosis to use them.' },
  { q: 'Are the free tools really free?', a: 'Yes. The online tools need no sign-up. The printables are sent to your email.' },
  { q: 'Is this medical advice?', a: 'No. These are practical tools made from lived experience. If burnout is affecting your health, work or safety, please talk to your doctor.' },
];

export default async function AdhdBurnoutToolsPage() {
  const live = (await getLiveProducts()).filter(p => p.status === 'live');
  const states = STATES.map(s => ({ ...s, items: s.products.flatMap(([slug, why]) => { const p = live.find(x => x.slug === slug); return p ? [{ p, why }] : []; }) }));
  const links = states.flatMap(s => [...s.free.map(f => ({ name: f.name, url: `https://kiteestudio.com${f.href}` })), ...s.items.map(({ p }) => ({ name: p.name, url: `https://kiteestudio.com/products/${p.slug}` }))]);
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: TITLE, url: URL, description: DESC,
      mainEntity: { '@type': 'ItemList', itemListElement: links.map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: l.name, url: l.url })) } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'KiTee Studio', item: 'https://kiteestudio.com' },
      { '@type': 'ListItem', position: 2, name: 'AuDHD and ADHD burnout tools', item: URL },
    ] },
  ];

  const freeCard = (f: (typeof STATES)[number]['free'][number]) => (
    <div key={f.href} className="abt-fw">
      <Link href={f.href} className="abt-card">
        <span className="art"><Image src={`/free-tools/${f.art}.jpg`} alt={`${f.name}: what it looks like`} fill sizes="(max-width:700px) 92vw, 420px" /></span>
        <span className="txt">
          <span className="tag">Free</span>
          <span className="nm">{f.name}</span>
          <span className="ln">{f.line}</span>
          <span className="go">{f.go} →</span>
        </span>
      </Link>
    </div>
  );
  const panel = (s: (typeof states)[number]) => (
    <section key={s.id} id={s.id} className={`abt-panel p-${s.id}`} aria-labelledby={`${s.id}-h`}>
      <h2 id={`${s.id}-h`}>{s.h}</h2>
      <p className="abt-intro">{s.p}</p>
      <div className="abt-grid">
        {s.free.map(freeCard)}
        {s.items.map(({ p, why }) => <ProductCard key={p.slug} product={p} note={{ tag: 'Buy once', why }} />)}
      </div>
    </section>
  );
  const [check, tooMuch, recovering, nextTime] = states;

  return (
    <section className="abt">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container">
        <div className="abt-hero">
          <header>
            <div className="eyebrow">For AuDHD and ADHD brains</div>
            <h1>AuDHD &amp; ADHD burnout tools</h1>
            <p>Pick the line that sounds like today. You only need to read that part.</p>
            <nav className="abt-jump" aria-label="How is today?">
              {states.map(s => <a key={s.id} href={`#${s.id}`} className={`p-${s.id}`}>{s.jump}</a>)}
            </nav>
          </header>
          <div id={check.id} className="abt-start">
            <h2>{check.h}</h2>
            <p>{check.p}</p>
            {check.free.map(freeCard)}
          </div>
        </div>

        {panel(tooMuch)}
        <div className="abt-pair">
          {panel(recovering)}
          {panel(nextTime)}
        </div>

        <div className="abt-read">
          <h2>Read first, if that’s easier</h2>
          <ul>
            <li><Link href="/guides/adhd-burnout">ADHD burnout: signs, the crash cycle and what helps</Link></li>
            <li><Link href="/guides/autistic-adhd-burnout-recovery">AuDHD burnout: how to recover without burning out again</Link></li>
          </ul>
          <h2>Questions people ask</h2>
          {FAQ.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </div>
    </section>
  );
}
