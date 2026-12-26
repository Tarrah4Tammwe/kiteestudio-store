import { priceText, service } from './services';

// Business Kickstart: the client brings an idea, KiTee builds the business
// around it and hands it over. Prices and wording for /custom/kickstart live
// here. The £195 plan fee comes off a build, so keep that promise if it changes.
export type KickstartPack = { id: string; name: string; for: string; price: number; from: boolean; time: string; points: string[] };

export const KICKSTART_PACKS: KickstartPack[] = [
  {
    id: 'plan', name: 'The Plan', for: 'You have an idea, or three, and need to know what to do with it.', price: 195, from: false, time: 'About 1 week',
    points: ['We talk it through, on a call or in writing', 'A short written plan: what to sell, to whom, for how much', 'What to build first, and what to leave out', 'The £195 comes off your build if you go ahead'],
  },
  {
    id: 'essentials', name: 'Essentials', for: 'A service people book, like therapy, tutoring, cleaning or dog walking.', price: 895, from: true, time: 'Around 2 to 3 weeks',
    points: ['Name check, wordmark, colours and fonts', 'One-page website with an enquiry form', 'All the words written for you', 'Domain and business email set up', 'Set up on Google', 'A 30-day list for finding your first customers'],
  },
  {
    id: 'business', name: 'Business', for: 'You need bookings, more pages or a small first collection to sell.', price: 2450, from: true, time: 'Around 4 to 5 weeks',
    points: ['Everything in Essentials', 'Full logo and brand kit', 'Several pages, with bookings, quotes or a few products to buy', 'Your services and prices laid out clearly', 'Email sign-up and welcome email', 'Your first month of posts, written and designed'],
  },
  {
    id: 'shop', name: 'Shop', for: 'T-shirts, prints, handmade or digital goods, with a full shop of your own.', price: 5250, from: true, time: 'Around 8 weeks',
    points: ['Full logo and brand kit', 'Your own online shop and back office', 'First collection loaded, with pictures and words', 'Print partner connected, if you use one', 'Payments, delivery and policy pages', 'Google Merchant Center set up and submitted', 'A “taking a break” switch that pauses orders', 'Your first month of posts, written and designed'],
  },
];

// Prices come from the add-on services list, so both pages always agree.
const at = (id: string) => priceText(service(id)!);
export const KICKSTART_EXTRAS: { name: string; price: string }[] = [
  { name: 'Name shortlist, with domain and basic trade mark search', price: at('names') },
  { name: 'Logo and brand kit', price: at('logo') },
  { name: 'Words for your site', price: at('words-polish') },
  { name: 'Picture pack, sourced and edited to match your brand', price: at('pictures') },
  { name: 'Google setup: Search Console, sitemap and Business Profile', price: at('google-setup') },
  { name: 'Google Merchant Center, for shops', price: at('shopping') },
  { name: 'First month of posts, written and designed', price: at('posts') },
  { name: 'Sign-up form and welcome email', price: at('welcome-email') },
];

export const kickstartPack = (id: string | null | undefined) => KICKSTART_PACKS.find(p => p.id === id);

// January offer on Kickstart, for any service business (cleaning is the worked example). It's the
// Essentials package at its normal price with extras included, never a price
// cut. It shows while launchOn() (lib/estimate.ts) is true and bookings are open.
export const CLEAN_START = {
  id: 'clean-start', name: 'The Clean Start', pack: 'essentials',
  extras: ['A quote form made for your service, so customers send you the details you need to price the job', 'A matching price list, ready to send', 'Your first month of care (hosting kept running, updates, backups and small changes)'],
};
export const CLEAN_START_URL = '/custom/kickstart/cleaning-business';
