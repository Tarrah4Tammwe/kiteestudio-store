import { getLiveProducts } from '@/lib/db';
import { COLLECTIONS, DEPARTMENTS, categoryHref, inCollection, sectionLabel } from '@/lib/catalog';
import { KICKSTART_PACKS } from '@/lib/kickstart';
import { CLIENT_PCT, REWARD_PCT } from '@/lib/referrals';
import { service } from '@/lib/services';
import { publishedGuides } from '@/lib/guides';

// llms.txt (https://llmstxt.org): a plain-text guide to the studio for AI
// assistants and answer engines. Built from the live catalogue so it never
// falls behind the shop — new products, prices and statuses appear within
// an hour, with no hand-editing.
export const revalidate = 3600;

const BASE = 'https://kiteestudio.com';
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

// The one-off plan, or the cheapest full build.
const packPrice = (plan: boolean) => Math.min(...KICKSTART_PACKS.filter(k => (k.id === 'plan') === plan).map(k => k.price)).toLocaleString('en-GB');

const INTRO = `# KiTee Studio

> KiTee Studio is a digital products studio, based in the UK and selling
> worldwide, that builds downloadable utility apps and website templates. Every product is a single
> self-contained file: buy once, download, and own it forever. No
> subscriptions, no accounts, no hosting required. Built by a neurodivergent
> brain, for every brain: tools designed for AuDHD and neurodivergent adults
> sit alongside trackers, planners and business kits for coaches,
> freelancers, authors, podcasters, personal trainers and makers.

## About

- Founder: Tarrah, an AuDHD founder and builder (story: https://kiteestudio.com/about).
- Positioning: practical, low-overwhelm tools that solve one real problem
  well, not bloated all-in-one platforms.
- Utility apps are offline HTML files: open them in any browser, on any
  device, with no internet connection and no login. Your data stays on
  your device.
- Website templates ship with SiteFill™, a built-in visual editor: fill in
  your own words and images in the browser and download a finished,
  ready-to-publish site. No code and no page-builder account.
- Custom work: websites, online shops and apps made to order, with fixed
  quotes (https://kiteestudio.com/custom). Free cost estimator:
  https://kiteestudio.com/custom/estimate
- Business Kickstart: for people who only have an idea. KiTee Studio builds the
  whole business around it (plan, name, look, words, website or online shop,
  Google setup, launch plan) and hands it over, owned by the client. No shop
  platform subscription. Plan £${packPrice(true)}, builds from £${packPrice(false)}. Worldwide:
  https://kiteestudio.com/custom/kickstart
  For any service business people book (therapy, tutoring, beauty, cleaning, dog
  walking and more). A worked example, starting a cleaning business:
  https://kiteestudio.com/custom/kickstart/cleaning-business
- Add-on services for any existing website, whoever built it, booked one at a
  time: SEO for Google, Bing and AI search (check £${service('seo-check')!.price}, full SEO from £${service('seo-full')!.price}:
  https://kiteestudio.com/services/seo), website copywriting (from £${service('words-polish')!.price}:
  https://kiteestudio.com/services/copywriting), logos, pictures, booking,
  payments and more: https://kiteestudio.com/services
- Referral partners: refer a client for custom work or Business
  Kickstart and earn ${REWARD_PCT}% (they get ${CLIENT_PCT}%
  off): https://kiteestudio.com/custom/referrals (short link: https://kiteestudio.com/partners)
`;

const FACTS = `## Key facts

- One-time purchases. No subscriptions, ever.
- Prices are in GBP, with an approximate price in the visitor's own currency. Sold worldwide.
- Instant digital download after purchase. Nothing is shipped.
- Refund policy: ${BASE}/refunds
- Contact and support: ${BASE}/contact
- Full catalogue: ${BASE}/shop and ${BASE}/sitemap.xml
`;

export async function GET() {
  const live = (await getLiveProducts()).filter(p => p.status === 'live');

  const sections = DEPARTMENTS.map(d => {
    const items = live.filter(d.has);
    if (items.length === 0) return '';
    const lines = items.map(p => {
      const price = p.price > 0 ? ` (£${p.price.toFixed(2)})` : '';
      return `- [${p.name}](${BASE}/products/${p.slug})${price}: ${oneLine(p.seoDescription || p.tagline)} Category: ${sectionLabel(p)} (${BASE}${categoryHref(p)}).`;
    });
    return `## ${d.label}\n\n${oneLine(d.description)}\n\n${lines.join('\n')}\n`;
  }).filter(Boolean);

  const collections = COLLECTIONS
    .filter(c => inCollection(c, live).length > 0)
    .map(c => `- [${c.label}](${BASE}/shop/collections/${c.id}): ${c.line}`);

  const body = [
    INTRO,
    ...sections,
    `## Guides\n\nPlain-English guides written from lived experience: ${BASE}/guides\n\n${publishedGuides().map(g => `- [${g.title}](${BASE}/guides/${g.slug}): ${oneLine(g.description)}`).join('\n')}\n`,
    `## Free tools\n\n- [Help me choose](${BASE}/help-me-choose): a product finder for people who don't know what they need. Describe what's going on in your own words (or tap a situation: money, energy, focus, planning, business, website, health, events) with a budget if you like, and see up to 3 live products that fit, each with why, and when to pick one over another.\n- [AuDHD and ADHD burnout tools](${BASE}/adhd-burnout-tools): tools for AuDHD and ADHD burnout, free and buy-once, sorted by how bad today is.\n- [Burnout Stage Check](${BASE}/free/burnout-stage-check): a free 2-minute self-check for autistic, ADHD and AuDHD burnout. 12 questions, an instant stage (Steady, Running low, Pushing through, Burnt out or Recovering), three things to do first for whatever is wearing you out, and a free printable Burnout Blueprint by email. Answers stay in the browser.\n- [Website cost estimator](${BASE}/custom/estimate): a free price range for a custom website, shop or app in 5 taps.\n- [Feels Like, a feelings wheel](${BASE}/shelf/feelings-wheel): a free interactive feelings wheel that can start from body signs (tight chest, hot ears) and gives the word, what it is like and a sentence to send. 48 words, including body needs such as hungry or in pain. Free printable PDF, no sign-up.\n- [Say It For Me](${BASE}/shelf/say-it-for-me): free ready-to-send messages for hard conversations (asking for changes at work, replying late, cancelling plans, saying no), warm or direct.\n- [Say What You Do](${BASE}/shelf/say-what-you-do): fill three blanks, get a one-line description of a business and a short bio.\n- [Proof Jar](${BASE}/shelf/proof-jar): save small wins and get one back on a bad day. Stays in the browser.\n- All free tools, printables, guides, books and links: ${BASE}/shelf\n`,
    collections.length ? `## Collections (shop by how today feels)\n\n${collections.join('\n')}\n` : '',
    FACTS,
  ].filter(Boolean).join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
