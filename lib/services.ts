import { CONTENT, EXTRAS, type Content, type ExtraId } from './estimate';

// Add-on services: things a client can book on their own, before, during or
// after a website build, for a site KiTee made or one somebody else made.
// This is the one place their prices and wording live. /services, /services/seo,
// /services/copywriting and the Business Kickstart extras all read from here,
// and the build extras take their price from the cost estimator, so the same
// job never shows two prices.
//
// Direct links to send a client:
//   /services/seo, /services/copywriting    a page of their own
//   /services#<id>                          one service on the full list
//   /services?add=<id>#book                 the booking form, already filled in
export type ServiceGroup = 'found' | 'words' | 'look' | 'launch' | 'build';
export type Service = {
  id: string; group: ServiceGroup; name: string; price: number; from: boolean;
  blurb: string; points?: string[]; time?: string;
};

const extra = (id: ExtraId) => EXTRAS.find(e => e.id === id)!.price;
const words = (id: Content) => CONTENT.find(c => c.id === id)!.price;

export const SERVICES: Service[] = [
  // Get found
  {
    id: 'seo-check', group: 'found', name: 'Website SEO check', price: 195, from: false, time: 'Within 5 working days',
    blurb: 'You’re not sure what’s wrong, or if anything is.',
    points: ['I go through your site the way a search engine does', 'What’s stopping people finding you, in plain English', 'A short list of fixes, most useful first', 'Do them yourself, or the £195 comes off Full SEO'],
  },
  {
    id: 'google-setup', group: 'found', name: 'Google and Bing setup', price: 195, from: false, time: 'Within 5 working days',
    blurb: 'Your site is live, but the search engines haven’t been told.',
    points: ['Google Search Console and Bing Webmaster Tools, in your name', 'Your sitemap sent to both', 'Your main pages put forward for indexing', 'Google Business Profile, if your business qualifies for one'],
  },
  {
    id: 'seo-full', group: 'found', name: 'Full SEO', price: 595, from: true, time: 'About 2 weeks, then a check a month later',
    blurb: 'You want each page to show up for what you actually do. For sites of up to 5 pages.',
    points: ['The SEO check, and the Google and Bing setup', 'Research into the words your customers type', 'Titles, headings and wording improved on every page', 'Behind-the-scenes labels that tell search engines who you are and what you offer', 'Slow pages, broken links and picture descriptions fixed', 'A check that AI search tools can read your site', 'A plain-English report a month later'],
  },
  {
    id: 'seo-month', group: 'found', name: 'A month of SEO', price: 295, from: false, time: 'One month at a time, no contract',
    blurb: 'The basics are done and you want to keep building.',
    points: ['One new page or guide, written around a real search', 'Your Search Console numbers checked and explained', 'Small fixes to the pages that are nearly there', 'What I’d do next, so you can book again or carry on yourself'],
  },
  {
    id: 'shopping', group: 'found', name: 'Google Shopping setup', price: 250, from: false,
    blurb: 'For online shops: your products sent to Google through Merchant Center, with delivery and returns filled in.',
  },
  // Words
  {
    id: 'words-polish', group: 'words', name: 'Polish my words', price: words('polish'), from: true, time: 'About 1 week',
    blurb: 'You’ve written something. It’s too long, too stiff or doesn’t sound like you.',
    points: ['Up to 5 pages tidied and shaped', 'Clear headings, so people find what they need', 'Still in your voice, with the waffle gone', '2 rounds of changes'],
  },
  {
    id: 'words-write', group: 'words', name: 'Write it for me', price: words('write'), from: true, time: 'About 2 weeks',
    blurb: 'The page is blank and it’s been blank for a while.',
    points: ['Up to 5 pages written from scratch', 'You answer a few questions, typed or as a voice note', 'Page titles and search descriptions included', '2 rounds of changes'],
  },
  // Look
  { id: 'names', group: 'look', name: 'Business name shortlist', price: 150, from: false, blurb: 'Names that fit, with a domain check and a basic trade mark search on each.' },
  { id: 'logo', group: 'look', name: 'Logo and brand kit', price: 350, from: false, blurb: 'A logo, colours and fonts that go together, with the files you need for web and print.' },
  { id: 'pictures', group: 'look', name: 'Picture pack', price: 195, from: false, blurb: 'Pictures sourced and edited to match your brand, ready to use on your site.' },
  // Launch
  { id: 'welcome-email', group: 'launch', name: 'Sign-up form and welcome email', price: 195, from: false, blurb: 'Visitors can join your list, and a friendly first email goes out by itself.' },
  { id: 'posts', group: 'launch', name: 'A month of posts', price: 295, from: false, blurb: 'Your first month of social posts, written and designed. You just press publish.' },
  // Build
  { id: 'booking', group: 'build', name: 'Online booking', price: extra('booking'), from: true, blurb: 'Clients pick a time on your site, without the back-and-forth messages.' },
  { id: 'blog', group: 'build', name: 'A blog', price: extra('blog'), from: true, blurb: 'Somewhere to answer the questions customers keep asking.' },
  { id: 'payments', group: 'build', name: 'Take payments', price: extra('payments'), from: true, blurb: 'Card payments on your site, paid straight to you.' },
  { id: 'logins', group: 'build', name: 'Client logins', price: extra('logins'), from: true, blurb: 'A private area where each client sees their own things.' },
  { id: 'ai-assist', group: 'build', name: 'AI assistant that knows your business', price: extra('ai-assist'), from: true, blurb: 'Answers visitors’ questions from your own content. Runs on your own AI account.' },
];

export const SERVICE_GROUPS: { id: ServiceGroup; title: string; line: string; href?: string; more?: string }[] = [
  { id: 'found', title: 'Get found', line: 'Google, Bing and AI search.', href: '/services/seo', more: 'All about SEO' },
  { id: 'words', title: 'Get the words right', line: 'Copywriting for your website.', href: '/services/copywriting', more: 'All about copywriting' },
  { id: 'look', title: 'Look the part', line: 'A name, a logo and pictures.' },
  { id: 'launch', title: 'Tell people', line: 'Emails and posts to get you going.' },
  { id: 'build', title: 'Add a working part', line: 'New features for the site you already have.' },
];

export const service = (id: string | null | undefined) => SERVICES.find(s => s.id === id);
export const inGroup = (g: ServiceGroup) => SERVICES.filter(s => s.group === g);
export const priceText = (s: Service) => `${s.from ? 'from ' : ''}£${s.price.toLocaleString('en-GB')}`;
/** The enquiry kind saved with every service booking (Admin › Custom orders). */
export const SERVICE_KIND = 'Add-on service';
