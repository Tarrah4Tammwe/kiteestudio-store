// Free downloads that bring people in. Each one lives at /free/<id>, is sent
// by email after the person confirms, and points to one paid product or
// collection. Freebies are made separately: never a cut-down copy of a paid
// app, so the paid product stays the full tool.

import type { ReasonId } from './interestOptions';
import { STAGES, STAGE_ORDER, planId } from './burnoutCheck';

export type Freebie = {
  id: string;
  title: string;
  for: ReasonId[];          // whose drawer it goes to the front of
  short: string;            // one line for cards and emails
  description: string[];    // paragraphs on the landing page
  includes: string[];
  file: string;             // public path to the download
  cover: string;            // public path to a preview image
  next: { label: string; href: string; line: string };
  seoTitle: string;
  seoDescription: string;
  hidden?: boolean;         // sent by email only (e.g. a Burnout Stage Check plan): no page of its own, not listed
};

export const FREEBIES: Freebie[] = [
  {
    id: 'low-spoon-day-kit',
    title: 'Low Spoon Day Kit',
    for: ['nd'],
    short: 'A free printable for the days when everything feels like a lot.',
    description: [
      'Some days you wake up with fewer spoons than the day needs. This kit is for those days.',
      'Three gentle printable pages: check how much energy you actually have, come back to your body when it all gets loud, and plan a bare minimum day that still counts. Print it, or open it on your phone or tablet.',
    ],
    includes: [
      'Spoon check: a quick way to see what you have to spend today',
      'Grounding card: five small steps for when it gets too loud',
      'Bare minimum day plan: what truly matters, and what can wait',
    ],
    file: '/freebies/low-spoon-day-kit.pdf',
    cover: '/freebies/low-spoon-day-kit-cover.jpg',
    next: { label: 'Explore Low Spoon Days', href: '/shop/collections/low-spoon-days', line: 'Gentle tools for when everything feels like a lot.' },
    seoTitle: 'Free Low Spoon Day Kit: Printable Spoon Check and Grounding Card',
    seoDescription: 'A free printable for low spoon days: a spoon check, a grounding card and a bare minimum day plan. Made by a neurodivergent founder for autistic and ADHD brains.',
  },
  {
    id: 'website-launch-checklist',
    title: 'Website Launch Checklist',
    for: ['business'],
    short: 'Every page, word and setting to check before your website goes live.',
    description: [
      'Launching a website for your coaching, writing or creative business? This is the list of everything to check first, so nothing embarrassing slips through.',
      'Three printable pages: the pages your site needs, the words and settings that get you found on Google, and a launch week plan to test it and tell people. Tick it off as you go.',
    ],
    includes: [
      'The pages: what goes on Home, About, Services and Contact',
      'The words and settings: SEO basics, domain, email and analytics',
      'Launch week: how to test like a stranger, then tell people',
    ],
    file: '/freebies/website-launch-checklist.pdf',
    cover: '/freebies/website-launch-checklist-cover.jpg',
    next: { label: 'See the SiteFill templates', href: '/shop/templates', line: 'Ready-made websites for coaches, authors and creatives, or have KiTee Studio build yours.' },
    seoTitle: 'Free Website Launch Checklist for Coaches and Creatives (Printable)',
    seoDescription: 'A free printable website launch checklist for coaches, authors and small businesses: the pages you need, SEO basics, and a launch week plan.',
  },
  {
    id: 'no-streak-habit-tracker',
    title: 'No-Streak Habit Tracker',
    for: ['nd', 'everyday'],
    short: 'A free printable habit tracker with no dates, so there’s nothing to miss.',
    description: [
      'Most habit trackers work until the first missed day. Then there’s a gap in the row, and it’s easier to stop than to look at it. This one has no dates and no streak to break.',
      'Give each habit three sizes: one for a hard day, one for a normal day and one for a good day. Did it, at any size? Colour a star. Come back after two weeks away and every star you earned is still there.',
    ],
    includes: [
      'One page with room for four habits, each with 24 stars to colour',
      'A hard-day, normal-day and good-day size for every habit',
      'A short how-to page with a filled-in example',
      'Fits both A4 and US Letter paper',
    ],
    file: '/freebies/no-streak-habit-tracker.pdf',
    cover: '/freebies/no-streak-habit-tracker-cover.jpg',
    next: { label: 'Explore Gamify Your Life', href: '/shop/collections/gamify-your-life', line: 'Planners that turn everyday jobs into quests, with no guilt for the days you skip.' },
    seoTitle: 'Free Printable Habit Tracker With No Streaks, for AuDHD and ADHD',
    seoDescription: 'A free printable habit tracker with no dates and no streaks to break. Pick a hard-day, normal-day and good-day size for each habit, then colour a star.',
  },
];

// One emailed plan for each Burnout Stage Check result. Hidden: people get
// them from the check at /free/burnout-stage-check, not from a page of their own.
for (const id of STAGE_ORDER) {
  const st = STAGES[id];
  const next = st.products[0]
    ? { label: 'See the Burnout Recovery Blueprint', href: `/products/${st.products[0]}`, line: 'Want the whole recovery plan in one place, with energy tracking and a daily check-in?' }
    : { label: 'Get the Low Spoon Day Kit', href: '/free/low-spoon-day-kit', line: 'Keep your energy steady with a free spoon check for the harder days.' };
  FREEBIES.push({
    id: planId(id),
    title: `Burnout Plan: ${st.name}`,
    for: ['nd'],
    short: `A one-page plan for the “${st.name}” stage of burnout.`,
    description: [], includes: [],
    file: `/freebies/${planId(id)}.pdf`,
    cover: '/freebies/burnout-stage-check-cover.jpg',
    next,
    seoTitle: '', seoDescription: '',
    hidden: true,
  });
}

/** Freebies with a page of their own, listed on /free and in the sitemap. */
export const LISTED_FREEBIES = FREEBIES.filter(f => !f.hidden);

export const getFreebie = (id: string) => FREEBIES.find(f => f.id === id);
