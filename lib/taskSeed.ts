import type { TaskInput } from './tasks';

// The open tasks on 15 Dec 2026, loaded into Admin once (the first time the
// task list is opened). After that, Claude adds and updates tasks through
// /api/agent/tasks, so this file is never read again.
const PROJECT = 'https://claude.ai/code/project/chan_01XuYZQXv4CxxN2zypYx1ZUV';

export const SEED_TASKS: TaskInput[] = [
  {
    id: 'pinterest-csv', area: 'marketing', from: 'Head of Marketing', due: '2026-12-15', dueTime: '6pm',
    title: 'Upload the Pinterest pins file',
    why: 'Your first 26 pins are scheduled to start going out at 7pm today. Pinterest is the cheapest way to get new people to the shop.',
    steps: ['Check the boards exist in Pinterest', 'In Pinterest: Create › Create Pins in bulk', 'Upload kitee-pins-bulk-upload.csv (in the project files, pinterest folder)'],
    link: 'https://www.pinterest.com/', linkLabel: 'Open Pinterest', chat: PROJECT,
  },
  {
    id: 'test-signup', area: 'marketing', from: 'Head of Marketing', due: '2026-12-16',
    title: 'Do one test sign-up on the free page',
    why: 'Makes sure new subscribers really get their freebie and welcome code by email. If it fails, every new sign-up is lost.',
    steps: ['Open the free page and sign up with your own email', 'Check your inbox (and spam) for the emails', 'Tick Done and say if anything looked wrong'],
    link: '/free', linkLabel: 'Open the free page',
  },
  {
    id: 'device-samples', area: 'products', kind: 'review', from: 'Products', due: '2026-12-16',
    title: 'Look at the new device samples',
    why: 'They show each product on the screen people really use it on. Once you OK them, 42 new product pages can go live.',
    link: PROJECT, linkLabel: 'Open the samples',
  },
  {
    id: 'merchant-products', area: 'marketing', from: 'Coordinator', due: '2026-12-18',
    title: 'Screenshot your products in Google Merchant Center',
    why: 'Tells us which products Google approved for free Shopping listings and which need fixing.',
    steps: ['Open Merchant Center', 'Go to Products › All products', 'Screenshot the approved / limited / not approved numbers and send it to Claude'],
    link: 'https://merchants.google.com/', linkLabel: 'Open Merchant Center',
  },
  {
    id: 'burnout-questions', area: 'products', kind: 'review', from: 'Products', due: '2026-12-18',
    title: 'Read the Burnout Stage Check questions',
    why: 'This free quiz brings people to the shop. The questions need your lived-experience eye before it goes live.',
    link: 'https://claude.ai/artifact/M5HksbBhGEkmXy7jYR7pvg', linkLabel: 'Read the questions',
  },
  {
    id: 'batch3-fixes', area: 'products', from: 'Products', due: '2026-12-18',
    title: 'Decide on the product fixes from batch 3',
    why: 'A few products have problems buyers would notice: Life Quest and Kindling need internet, the invitations clip on small phones and say "Tarrah" as the host, and the coach template has a stock photo and made-up "As seen in" logos.',
    link: PROJECT, linkLabel: 'Open the list',
  },
  {
    id: 'apply-prices', area: 'shop', from: 'Coordinator', due: '2026-12-18',
    title: 'Press Apply on the new prices',
    why: 'The per-product prices you approved are ready but not live yet. One click puts them in the shop.',
    steps: ['Open Products', 'Press Apply on the "New prices ready" box'],
    link: '#/products', linkLabel: 'Open Products',
  },
  {
    id: 'spoon-ratings', area: 'products', kind: 'review', from: 'Products', due: '2026-12-20',
    title: 'Check the spoon ratings',
    why: 'Every product shows how much energy it takes. They are drafts, so they need your judgement before people rely on them.',
    link: '/spoons', linkLabel: 'See the ratings',
  },
  {
    id: 'voice-notes', area: 'custom', from: 'Head of Marketing', due: '2026-12-29',
    title: 'Record 2 short voice notes for custom-work posts',
    why: 'Your own voice makes the January custom-work posts feel real. Goal: at least 2 custom clients in January.',
    link: 'https://claude.ai/artifact/JxCNKS3X7PBY2LskcUY3Yx', linkLabel: 'Open the prompts',
  },
  {
    id: 'warm-list', area: 'custom', from: 'Head of Marketing', due: '2027-01-02',
    title: 'Write your warm list of 40 people',
    why: 'People who already know you are the fastest route to your first custom clients in January.',
    link: PROJECT, linkLabel: 'Open the January plan',
  },
  {
    id: 'monthly-data', area: 'marketing', from: 'Head of Marketing', due: '2027-01-02',
    title: 'Send this month’s data screenshots',
    why: 'Claude can’t see Pinterest or Search Console. Two screenshots a month show what’s working.',
    steps: ['Pinterest Analytics › Overview: screenshot', 'Search Console › Performance: screenshot', 'Send both to Claude'],
    link: 'https://search.google.com/search-console', linkLabel: 'Open Search Console',
  },
  {
    id: 'custom-outreach', area: 'custom', from: 'Head of Marketing', due: '2027-01-09',
    title: 'Send 8 custom-work messages a day (5–9 Jan)',
    why: 'Five days of steady messages to your warm list. Goal: at least 2 custom clients in January.',
    link: PROJECT, linkLabel: 'Open the January plan',
  },
];
