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
  { id: 'website-cost', shelf: 'business', for: ['business'], name: 'What will my website cost?', line: 'An honest price range in five taps.', href: '/custom/estimate', face: ['Small site', 'Full shop', 'See my price'] },
  { id: 'say-what-you-do', shelf: 'business', for: ['business'], name: 'Say What You Do', line: 'Fill three blanks, get one clear line about your business.', href: '/shelf/say-what-you-do', face: ['I help…', 'to…', 'Make my line'] },
  { id: 'proof-jar', shelf: 'mindset', for: ['nd', 'everyday', 'moments', 'business'], name: 'Proof Jar', line: 'Save small wins. Get one back on a bad day.', href: '/shelf/proof-jar', face: ['I sent the email', 'I asked for help', 'Give me one'] },
];

export type Pick = {
  id: string; shelf: ShelfId; kind: 'book' | 'link';
  title: string; by: string;       // author, or what kind of site it is
  url: string;                     // https only; may be empty for a book
  note: string;                    // Tarrah's own words. Needed before it can go live.
  live: boolean;
};

/** A book or link, as it stands on a shelf. */
export const pickOnShelf = (p: Pick) => ({ id: p.id, name: p.title, by: p.by, kind: p.kind === 'book' ? 'Book' : 'Link', type: p.kind === 'book' ? `Tarrah’s pick · by ${p.by}` : `Tarrah’s pick · ${p.by}`, line: p.note, href: p.url || undefined, external: true });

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
