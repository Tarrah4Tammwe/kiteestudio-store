// The Shelf (/shelf): free tools, guides, books and links, on three shelves.
// Safe for the browser. Books and links live in Admin › Shelf (lib/shelfStore.ts).

import type { ReasonId } from './interestOptions';

export type ShelfId = 'life' | 'business' | 'mindset';

export const SHELVES: { id: ShelfId; name: string; line: string; guideGroups: string[]; freebies: string[] }[] = [
  { id: 'life', name: 'AuDHD life', line: 'Autistic, ADHD or both: for the days it all feels like a lot, and the days you want to understand yourself.', guideGroups: ['nd'], freebies: ['low-spoon-day-kit'] },
  { id: 'business', name: 'Starting a business', line: 'From “I have an idea” to something real, one step at a time.', guideGroups: ['business'], freebies: ['website-launch-checklist'] },
  { id: 'mindset', name: 'Doing it anyway', line: 'Mindset, for brains that have heard “just try harder” enough.', guideGroups: ['everyday', 'moments'], freebies: ['no-streak-habit-tracker'] },
];
export const isShelf = (v: unknown): v is ShelfId => SHELVES.some(s => s.id === v);

export type ShelfTool = { id: string; shelf: ShelfId; for: ReasonId[]; name: string; line: string; href: string; cover?: string; face?: [string, string, string] };
// Each tool leads to a product, and none is a cut-down copy of one we sell.
export const TOOLS: ShelfTool[] = [
  { id: 'burnout-stage-check', shelf: 'life', for: ['nd'], name: 'Burnout Stage Check', line: 'See which stage of burnout you’re in, in 2 minutes.', href: '/free/burnout-stage-check', cover: '/freebies/burnout-stage-check-cover.jpg' },
  { id: 'say-it-for-me', shelf: 'life', for: ['nd', 'everyday', 'moments'], name: 'Say It For Me', line: 'Pick a hard message and a tone, then copy the words.', href: '/shelf/say-it-for-me', face: ['Ask for a change at work', 'Reply after weeks', 'Write it'] },
  { id: 'feelings-wheel', shelf: 'life', for: ['nd', 'everyday', 'moments'], name: 'Feels Like', line: 'A feelings wheel you can start from your body, for when you can’t find the word.', href: '/shelf/feelings-wheel', face: ['Tight chest', 'Hot ears', 'Find my word'] },
  { id: 'website-cost', shelf: 'business', for: ['business'], name: 'What will my website cost?', line: 'An honest price range in five taps.', href: '/custom/estimate', face: ['Small site', 'Full shop', 'See my price'] },
  { id: 'say-what-you-do', shelf: 'business', for: ['business'], name: 'Say What You Do', line: 'Fill three blanks, get one clear line about your business.', href: '/shelf/say-what-you-do', face: ['I help…', 'to…', 'Make my line'] },
  { id: 'proof-jar', shelf: 'mindset', for: ['nd', 'everyday', 'moments', 'business'], name: 'Proof Jar', line: 'Save small wins. Get one back on a bad day.', href: '/shelf/proof-jar', face: ['I sent the email', 'I asked for help', 'Give me one'] },
  // One for each kind of person the shop serves: lib/people.ts and lib/peopleTools.ts.
  { id: 'terms-of-me', shelf: 'life', for: ['nd'], name: 'Terms and Conditions (of Me)', line: 'Tick what’s true and get a card that tells people how you work.', href: '/shelf/for/late-diagnosed', face: ['Text before you ring', 'Say it plainly', 'Write my terms'] },
  { id: 'blurb-builder', shelf: 'business', for: ['business'], name: 'Blurb Builder', line: 'A few questions in, a blurb for the back of your book out.', href: '/shelf/for/authors', face: ['All they want is…', 'Then it goes wrong', 'Build my blurb'] },
  { id: 'out-loud', shelf: 'business', for: ['business'], name: 'Out Loud', line: 'How long your script takes to say, plus an introduction for the host.', href: '/shelf/for/speakers', face: ['1,240 words', 'About 9 minutes', 'Time my talk'] },
  { id: 'check-in-maker', shelf: 'business', for: ['business'], name: 'Check-In Maker', line: 'Tick a few questions, get a client check-in worth answering.', href: '/shelf/for/coaches', face: ['How was the week?', 'What got in the way?', 'Make my check-in'] },
  { id: 'client-email', shelf: 'business', for: ['business'], name: 'The Awkward Client Email', line: 'Late invoices, extra work and price rises, already written.', href: '/shelf/for/freelancers', face: ['It’s weeks late', 'Firm, but friendly', 'Write it'] },
  { id: 'describe-it', shelf: 'business', for: ['business'], name: 'Describe It For Me', line: 'A title, a description and a post for the thing you make.', href: '/shelf/for/makers', face: ['Stoneware mug', 'Made by hand', 'Describe it'] },
  { id: 'one-idea', shelf: 'business', for: ['business'], name: 'One Idea, One Week', line: 'Type one idea, get six posts and an email.', href: '/shelf/for/creators', face: ['One good idea', 'Monday to Sunday', 'Fill my week'] },
  { id: 'before-you-quote', shelf: 'business', for: ['business'], name: 'First Things First', line: 'What to ask a new client before you give them a price or a date.', href: '/shelf/for/service-businesses', face: ['What do you need?', 'When by?', 'Make my message'] },
  { id: 'wedding-message', shelf: 'life', for: ['moments'], name: 'The Awkward Wedding Message', line: 'No children, no plus-ones, late replies: kind words for all of it.', href: '/shelf/for/weddings', face: ['Adults only', 'Kind and clear', 'Write it'] },
  { id: 'weekends-left', shelf: 'mindset', for: ['moments'], name: 'Weekends Left', line: 'Your due date in, one job per weekend out, with rest built in.', href: '/shelf/for/parents-to-be', face: ['14 weekends', '4 kept clear', 'Count mine'] },
  { id: 'work-back', shelf: 'mindset', for: ['nd', 'everyday'], name: 'Work Back From the Exam', line: 'Exam date and topics in, a revision plan with days off out.', href: '/shelf/for/students', face: ['Worst one first', 'Days off included', 'Plan it'] },
  { id: 'money-words', shelf: 'life', for: ['everyday', 'nd'], name: 'Money, in Words', line: 'Ask for more time, a refund, or the money you’re owed, without ringing anyone.', href: '/shelf/for/money', face: ['Need more time', 'You owe me', 'Write it'] },
];

/** What a link's book is bound in: the website's own colours and logo. */
export type Site = { from: string; to: string; dark: boolean /* dark ink, for a light cover */; logo: string };

export type Pick = {
  id: string; shelf: ShelfId; kind: 'book' | 'link';
  title: string; by: string;       // author, or what kind of site it is
  url: string;                     // https only; may be empty for a book
  note: string;                    // Tarrah's own words. Needed before it can go live.
  live: boolean;
  picture?: string;                // a book's real cover, or a link's logo (https)
  site?: Site;                     // worked out for links as they go on the shelf, never saved
  people?: string[];               // also on these people’s pages (lib/people.ts)
  ad?: boolean;                    // an earning link: always labelled “Ad” before anyone taps it
};

/** A book or link, as it stands on a shelf. */
export const pickOnShelf = (p: Pick) => ({ id: p.id, name: p.title, by: p.by, kind: p.kind === 'book' ? 'Book' : 'Link', type: p.kind === 'book' ? `Tarrah’s pick · by ${p.by}` : `Tarrah’s pick · ${p.by}`, line: p.note, href: p.url || undefined, external: true, picture: p.kind === 'book' ? p.picture : undefined, site: p.site, ad: p.ad });

// Official pages, listed as facts rather than as recommendations.
export const OFFICIAL_STARTS = [
  { place: 'UK', name: 'GOV.UK', url: 'https://www.gov.uk/set-up-business' },
  { place: 'US', name: 'Small Business Administration', url: 'https://www.sba.gov/business-guide/launch-your-business' },
  { place: 'Canada', name: 'Canada.ca', url: 'https://www.canada.ca/en/services/business/start.html' },
  { place: 'Australia', name: 'business.gov.au', url: 'https://business.gov.au/guide/starting' },
  { place: 'New Zealand', name: 'business.govt.nz', url: 'https://www.business.govt.nz/' },
];

// Gaps in the shop we're asking about. Keep old ids so earlier answers still count.
export const WISH_CHOICES = [
  { id: 'pt-website', label: 'A bold new personal trainer website' },
  { id: 'sound-tools', label: 'More sound tools for focus and calm' },
  { id: 'shift-planner', label: 'A planner for people with changing shifts' },
  { id: 'side-hustle', label: 'Something for running a side hustle' },
];

// ─── The subscriber drawer (/shelf/drawer) ───────────────────────────────────
export type DrawerItem = {
  id: string; title: string; line: string;
  month: string;                   // "January 2027"
  file?: string;                   // private storage path, handed out as a short-lived link
  url?: string;                    // or a page to open instead
  for?: ReasonId[];                // who sees it first; nobody picked = everyone
  live: boolean;
};
export type Vote = { id: string; question: string; options: { id: string; label: string }[]; open: boolean };
