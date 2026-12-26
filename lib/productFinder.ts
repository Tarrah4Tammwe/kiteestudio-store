// "Help me choose" (/help-me-choose): people say what's going on, or tap it,
// and see the products that fit best, each with one plain line on why.
//
// This file holds what KiTee knows: every situation people come with (a NEED,
// grouped into AREAS), the products that help with it in order, and why.
// The choosing itself (what someone typed, energy, budget, format, variety)
// is in lib/suggest.ts, which also runs every other suggestion in the shop.
// Only LIVE products are ever shown, and a new product that isn't listed here
// yet is matched from its own words, so nothing is left out.

import type { Product } from './products';

export type AreaId = 'money' | 'energy' | 'focus' | 'plan' | 'business' | 'online' | 'body' | 'event';
export type FormatId = 'app' | 'pen' | 'sheet' | 'any';
export type StyleId = 'calm' | 'playful' | 'cosy' | 'any';

export type Match = { slug: string; why: string };
/** custom: the best match is custom work (a site or app built for them); picks are the do-it-yourself options. */
export type Need = { id: string; label: string; picks: Match[]; custom?: 'website' | 'app' };
export type Area = { id: AreaId; label: string; hint: string; needQuestion: string; needs: Need[] };

export const AREA_QUESTION = 'What would you like help with most right now?';
export const FORMAT_QUESTION = 'How do you like to use your tools?';
export const STYLE_QUESTION = 'Which sounds more like you?';

export const FORMATS: { id: FormatId; label: string; hint: string }[] = [
  { id: 'app', label: 'On my laptop, tablet or phone', hint: 'An app you open and tap' },
  { id: 'pen', label: 'Writing with a pen on my tablet', hint: 'iPad, reMarkable, Boox' },
  { id: 'sheet', label: 'In a spreadsheet', hint: 'Excel or Google Sheets' },
  { id: 'any', label: 'I don’t mind', hint: 'Show me the best fit' },
];

export const STYLES: { id: StyleId; label: string; hint: string }[] = [
  { id: 'calm', label: 'Calm and simple', hint: 'Clear pages, nothing extra' },
  { id: 'playful', label: 'Playful, like a game', hint: 'Quests, streaks, progress bars' },
  { id: 'cosy', label: 'Pretty and cosy', hint: 'Something lovely to open' },
  { id: 'any', label: 'Whatever works best', hint: 'Skip this one' },
];

/** The feel of a product, where it clearly has one. Untagged = fits any style. */
const STYLE_OF: Record<string, Exclude<StyleId, 'any'>> = {
  'plate-quest': 'playful', 'gym-tracker': 'playful', 'the-executer': 'playful', 'decision-spinner': 'playful',
  'life-quest-game-master-planner': 'playful', 'quest-log-planner': 'playful', 'sidequest-planner': 'playful',
  'overthinkers-everything-planner': 'playful', 'debt-payoff-guide-tracker': 'playful', 'exam-revision-sprint-timer': 'playful',
  'dopamine-daily-dopamine-rush-planner': 'playful',
  'the-empress-full-life-planner': 'cosy', 'bramble-and-ink-wildwood-almanac': 'cosy', 'kindling-life-quest-ledger': 'cosy',
  'mists-focus-companion': 'cosy', 'aura-grounding-mixer': 'cosy', 'inkbound': 'cosy', 'luminafolio': 'cosy',
  'dog-eared-reading-log': 'cosy', 'ex-libris-reading-tracker': 'cosy', 'vision-board-journal': 'cosy', 'vision-board-builder': 'cosy',
  'audhd-life-os': 'calm', 'type-a-ultimate-dream-planner': 'calm', 'the-whole-picture': 'calm', 'simple-bookkeeping': 'calm',
  'budget-compass': 'cosy', 'feast-and-famine-income-tracker': 'cosy',
  'penny-post-budget-planner': 'cosy', 'coin-op-budget-game': 'playful', 'over-the-hump-income-tracker': 'cosy', 'cleared-for-landing-job-tracker': 'playful',
  'neurodivergent-budget-tracker': 'calm', 'mindful-money-manager': 'calm', 'audhd-daily-weekly-planner': 'calm',
  'dopamine-daily-regulated-planner': 'calm', 'timetrue': 'calm', 'grounding-board': 'calm', 'audhd-all-in-one-spreadsheet': 'calm',
};

export function formatOf(p: Pick<Product, 'productType' | 'category'>): Exclude<FormatId, 'any'> | 'web' {
  if (p.productType === 'template') return 'web';
  if (p.productType === 'planner') return p.category === 'spreadsheets' ? 'sheet' : p.category === 'invitations' ? 'web' : 'pen';
  return 'app';
}
export const styleOf = (slug: string) => STYLE_OF[slug];

export const AREAS: Area[] = [
  {
    id: 'money', label: 'My money', hint: 'Budgeting, debt, bills',
    needQuestion: 'What’s going on with your money?',
    needs: [
      { id: 'debt', label: 'I want to pay off debt', picks: [
        { slug: 'debt-payoff-guide-tracker', why: 'It shows the date you’ll be debt-free and makes every payment feel like a win.' },
        { slug: 'the-whole-picture', why: 'Every bill and balance in one view, so you can see what you can put towards the debt.' },
        { slug: 'neurodivergent-budget-tracker', why: 'One safe-to-spend number, so paying off debt doesn’t mean doing sums every day.' },
        { slug: 'mindful-money-manager', why: 'It helps you spot the spending habits that keep pulling you back into debt.' },
      ] },
      { id: 'overview', label: 'I don’t know where my money goes', picks: [
        { slug: 'budget-compass', why: 'One number for what you can spend today, and a map of where the rest went.' },
        { slug: 'penny-post-budget-planner', why: 'Your money sorted into labelled places that match your bank, to the penny.' },
        { slug: 'coin-op-budget-game', why: 'For anyone who gets bored of budgets: today’s money as coins, bills as monsters.' },
        { slug: 'the-whole-picture', why: 'Your spending, bills and budget finally sit in one view, so nothing sneaks up on you.' },
        { slug: 'mindful-money-manager', why: 'It gently shows your spending patterns, with no guilt and no lectures.' },
        { slug: 'neurodivergent-budget-tracker', why: 'It turns all the numbers into one safe-to-spend figure you can actually remember.' },
        { slug: 'debt-payoff-guide-tracker', why: 'If debt is part of the picture, this turns it into a plan with an end date.' },
      ] },
      { id: 'calm', label: 'Money makes me anxious and I avoid it', picks: [
        { slug: 'budget-compass', why: 'Made for people who stop looking. Come back after weeks, type your balance, carry on.' },
        { slug: 'penny-post-budget-planner', why: 'If not knowing is the worst part: every date until payday, and what’s left after it.' },
        { slug: 'over-the-hump-income-tracker', why: 'For freelancers: the date your money lasts until, and a real answer to each worry.' },
        { slug: 'neurodivergent-budget-tracker', why: 'Made for the days money feels loud: one number to check, nothing else.' },
        { slug: 'mindful-money-manager', why: 'Kind, simple check-ins that help you face money a little at a time.' },
        { slug: 'the-whole-picture', why: 'Seeing everything in one calm view takes away the fear of the unknown.' },
      ] },
      { id: 'uneven', label: 'My income goes up and down', picks: [
        { slug: 'feast-and-famine-income-tracker', why: 'Turns every job into weeks you’re covered for, with the tax taken off first.' },
        { slug: 'over-the-hump-income-tracker', why: 'If the gaps scare you: a real date, a plan for a dry patch, and proof that they end.' },
        { slug: 'cleared-for-landing-job-tracker', why: 'If you lose track of jobs: each one stays in sight until it’s paid.' },
        { slug: 'budget-compass', why: 'For the day to day: what you can spend until the next money comes in.' },
        { slug: 'multi-income-profit-tracker', why: 'If it comes from a few places, see what each one really earns you.' },
        { slug: 'pricing-calculator', why: 'Prices that cover the thin months too.' },
      ] },
      { id: 'season', label: 'Christmas and gift spending', picks: [
        { slug: 'holiday-planner-bundle', why: 'The app does the gift maths and the PDF planner holds the rest of the season.' },
        { slug: 'holiday-budget-gift-planner', why: 'Every gift, card and food shop in one file, with the totals done for you.' },
        { slug: 'the-whole-picture', why: 'Keep the rest of your money steady while the season tries to eat it.' },
      ] },
      { id: 'side', label: 'Money from my business or side hustles', picks: [
        { slug: 'feast-and-famine-income-tracker', why: 'For income that comes in lumps: see how many weeks each job buys you.' },
        { slug: 'cleared-for-landing-job-tracker', why: 'For lots of jobs at once: what to do now, what to invoice and who’s late.' },
        { slug: 'over-the-hump-income-tracker', why: 'If work worries keep you up: how long you’re all right for, as a date.' },
        { slug: 'multi-income-profit-tracker', why: 'See what you actually kept from each income stream, not just what came in.' },
        { slug: 'simple-bookkeeping', why: 'Income, expenses and where you stand, without learning accounting software.' },
        { slug: 'pricing-calculator', why: 'Check your prices really cover your time and costs.' },
      ] },
    ],
  },
  {
    id: 'energy', label: 'My energy', hint: 'Burnout, overwhelm, recharging',
    needQuestion: 'Which of these sounds like you?',
    needs: [
      { id: 'burnout', label: 'I’m burnt out, or close to it', picks: [
        { slug: 'life-on-pause', why: 'For the days you can’t. It sorts what can wait and writes the messages for you.' },
        { slug: 'reduced-service', why: 'If people still need you: the easiest version of today, with the rest cancelled.' },
        { slug: 'do-not-disturb', why: 'If you can’t just rest: 13 3D places to go, from a cat asleep on your bed to the bottom of the sea.' },
        { slug: 'burnout-recovery-blueprint', why: 'It tracks where your energy goes and builds a recovery plan sized for how you feel.' },
        { slug: 'post-diagnosis-rebuild-kit', why: 'Once you have a little energy back, it helps you rebuild days that fit your brain.' },
        { slug: 'aura-grounding-mixer', why: 'Calming sound you can put on when everything feels like too much.' },
        { slug: 'dopamine-daily-burnout-recovery-planner', why: 'A gentle undated planner for slow recovery days.' },
        { slug: 'dopamine-daily-low-spoon-day-planner', why: 'A pen-and-tablet planner that asks for very little on low days.' },
      ] },
      { id: 'overwhelm', label: 'I get overwhelmed and need to calm down', picks: [
        { slug: 'grounding-board', why: 'Quick, guided steps to come back to your body when overwhelm hits.' },
        { slug: 'do-not-disturb', why: 'A sensory room on your screen, with one button that turns the light, sound and movement down.' },
        { slug: 'aura-grounding-mixer', why: 'Mix your own calming soundscape to turn the world down a bit.' },
        { slug: 'heat-shutdown-shield', why: 'Helps you catch overload early, before it turns into a shutdown.' },
        { slug: 'social-battery-calculator', why: 'Check your charge before you say yes to one more thing.' },
      ] },
      { id: 'restless', label: 'I’m restless, bored or can’t settle', picks: [
        { slug: 'fidget-tin', why: 'Fifteen fidgets with proper sounds, for hands that need something to do.' },
        { slug: 'dopamine-menu', why: '146 good things to do, for when you can’t think of any.' },
        { slug: 'rabbit-hole', why: 'A way into the thing you love, and a nudge to come back out.' },
        { slug: 'do-not-disturb', why: 'Rest with things to do in it, for brains that find resting boring.' },
      ] },
      { id: 'social', label: 'People and plans drain me fast', picks: [
        { slug: 'social-battery-calculator', why: 'Know how much charge you have before you agree to plans.' },
        { slug: 'unmasking-roadmap', why: 'Find where you mask the most, and build safer ways to show up.' },
        { slug: 'audhd-relationships-playbook', why: 'Make connection easier with a neurodivergent brain, yours or theirs.' },
      ] },
      { id: 'diagnosis', label: 'I’ve recently been diagnosed (or think I might be)', picks: [
        { slug: 'post-diagnosis-rebuild-kit', why: 'Made for the months after a late diagnosis: process it, then rebuild around it.' },
        { slug: 'unmasking-roadmap', why: 'A gentle, step-by-step way to take the mask off at your own pace.' },
        { slug: 'audhd-relationships-playbook', why: 'Helps you explain your needs and adjust relationships after diagnosis.' },
        { slug: 'burnout-recovery-blueprint', why: 'Many people are diagnosed in burnout; this helps you recover properly.' },
      ] },
      { id: 'heat', label: 'Heat and hot days wipe me out', picks: [
        { slug: 'heat-wave-survival-trilogy', why: 'Three small apps for the three hardest heat moments: fog, overload and sleep.' },
        { slug: 'heat-shutdown-shield', why: 'Catches heat overload before it becomes a shutdown.' },
        { slug: 'heat-fog-survival-kit', why: 'Gives you permission, and a plan, to pause when heat fogs your brain.' },
        { slug: 'heat-sleep-reset', why: 'Helps you wind down when the heat won’t let you switch off.' },
      ] },
    ],
  },
  {
    id: 'focus', label: 'Getting things done', hint: 'Starting, focus, time',
    needQuestion: 'What gets in the way most?',
    needs: [
      { id: 'start', label: 'Starting things', picks: [
        { slug: 'the-executer', why: 'Breaks through task paralysis in seconds by giving you one tiny first step.' },
        { slug: 'body-double-focus-guardian', why: 'Virtual company that makes it easier to start the tasks you can’t start alone.' },
        { slug: 'decision-spinner', why: 'When you’re stuck choosing what to do first, let it choose for you.' },
        { slug: 'mists-focus-companion', why: 'A cosy timer with a friend who works alongside you.' },
      ] },
      { id: 'stay', label: 'Staying focused', picks: [
        { slug: 'body-double-focus-guardian', why: 'A body double keeps you on task, the way working next to someone does.' },
        { slug: 'aura-grounding-mixer', why: 'Steady background sound that blocks out distractions.' },
        { slug: 'mists-focus-companion', why: 'A gentle focus timer with company, so the time feels shorter.' },
        { slug: 'writers-block-focus-timer', why: 'Short, kind focus sprints for writing and deep work.' },
      ] },
      { id: 'time', label: 'Time slips away from me', picks: [
        { slug: 'timetrue', why: 'Adds the buffer time your brain really needs, so plans stop running late.' },
        { slug: 'the-executer', why: 'Turns a big blur of tasks into one clear next step.' },
        { slug: 'audhd-week-reset-system', why: 'Gets your week back on track when time has run away.' },
      ] },
      { id: 'reset', label: 'My week has got away from me', picks: [
        { slug: 'audhd-week-reset-system', why: 'A step-by-step reset for when the week has fallen apart.' },
        { slug: 'audhd-daily-weekly-planner', why: 'A low-demand planner for keeping the next week steadier.' },
        { slug: 'the-executer', why: 'Clears the backlog one tiny step at a time.' },
      ] },
      { id: 'study', label: 'Studying or writing', picks: [
        { slug: 'exam-revision-sprint-timer', why: 'Short revision sprints with structure built in.' },
        { slug: 'writers-block-focus-timer', why: 'A focus timer made for the blank page.' },
        { slug: 'body-double-focus-guardian', why: 'Someone to work alongside when it’s hard to begin.' },
      ] },
    ],
  },
  {
    id: 'plan', label: 'Planning my life', hint: 'New year, goals, routines',
    needQuestion: 'What would you most like to plan?',
    needs: [
      { id: 'newyear', label: 'A fresh start for the new year', picks: [
        { slug: 'audhd-life-os', why: 'One planner for your whole life that runs on capacity, not willpower, so it lasts past January.' },
        { slug: 'twelve-week-revival-planner', why: 'Twelve weeks is long enough to change things and short enough to stay with.' },
        { slug: 'vision-board-builder', why: 'Turn what you want from the year into a board you’ll actually look at.' },
        { slug: 'the-whole-picture', why: 'Start the year knowing exactly where your money stands.' },
      ] },
      { id: 'whole', label: 'My whole life, in one place', picks: [
        { slug: 'audhd-life-os', why: 'Every part of life in one planner, built for brains that run on capacity.' },
        { slug: 'overthinkers-everything-planner', why: 'Thirteen life areas in one playful system, so thoughts have somewhere to land.' },
        { slug: 'type-a-ultimate-dream-planner', why: 'Thirteen life areas in one calm, tidy system.' },
        { slug: 'the-empress-full-life-planner', why: 'A complete life planner in a beautiful, jewel-toned app.' },
        { slug: 'bramble-and-ink-wildwood-almanac', why: 'The full life planner, in a cosy fairycore world.' },
        { slug: 'audhd-all-in-one-spreadsheet', why: 'Your whole life in one spreadsheet, starting from one calm page.' },
      ] },
      { id: 'goals', label: 'My goals and the life I want', picks: [
        { slug: 'vision-board-builder', why: 'Pin photos and words into a vision board you’ll want to open.' },
        { slug: 'vision-board-journal', why: 'A vision board journal you write in with your pen.' },
        { slug: 'sidequest-planner', why: 'Turns becoming who you want to be into gentle quests.' },
        { slug: 'type-a-ultimate-dream-planner', why: 'Goals broken down across every part of life, in one place.' },
      ] },
      { id: 'game', label: 'I want life to feel like a game', picks: [
        { slug: 'life-quest-game-master-planner', why: 'Your whole life run like an RPG campaign, with quests to pick up.' },
        { slug: 'quest-log-planner', why: 'Your week played as a pixel-art quest.' },
        { slug: 'kindling-life-quest-ledger', why: 'A literary quest ledger, for people who love an old book.' },
        { slug: 'sidequest-planner', why: 'Small side quests that add up to who you want to be.' },
      ] },
      { id: 'daily', label: 'A simple daily routine', picks: [
        { slug: 'audhd-daily-weekly-planner', why: 'Low-demand daily and weekly pages for dual-wired days.' },
        { slug: 'audhd-week-reset-system', why: 'A routine that bends instead of breaking when the week gets messy.' },
        { slug: 'audhd-life-os', why: 'Daily plans sized to the energy you actually have.' },
        { slug: 'dopamine-daily-regulated-planner', why: 'A steady undated planner for ordinary days.' },
        { slug: 'dopamine-daily-hyperfocus-mode-planner', why: 'Undated pen-and-tablet pages for deep focus days.' },
        { slug: 'dopamine-daily-dopamine-rush-planner', why: 'Undated pen-and-tablet pages for your high-energy days.' },
        { slug: 'dopamine-daily-dark-mode-brain-planner', why: 'Undated pen-and-tablet pages for night owls.' },
      ] },
      { id: 'class', label: 'My classes, as a teacher', picks: [
        { slug: 'teacher-planner', why: 'Classes, lessons and marking in one calm dashboard.' },
        { slug: 'audhd-daily-weekly-planner', why: 'Low-demand daily and weekly pages for everything outside school.' },
        { slug: 'audhd-week-reset-system', why: 'A way back in when a school week has run away with you.' },
      ] },
      { id: 'home', label: 'My home and the cleaning', picks: [
        { slug: 'gentle-home-reset', why: 'One small cleaning job at a time, matched to the energy you have.' },
        { slug: 'home-maintenance-tracker', why: 'Every repair, appliance and landlord chat, in one place.' },
      ] },
      { id: 'reading', label: 'The books I read', picks: [
        { slug: 'dog-eared-reading-log', why: 'A cosy log for every book you own, are reading or loved.' },
        { slug: 'ex-libris-reading-tracker', why: 'A reading tracker that feels like an old library.' },
      ] },
      { id: 'journal', label: 'Somewhere to write, doodle and think', picks: [
        { slug: 'inkbound', why: 'A luxe notebook and sketch pad for your tablet.' },
        { slug: 'luminafolio', why: 'An artisan journal with a 3D cover and nine drawing tools.' },
        { slug: 'vision-board-journal', why: 'Prompts and photo pages, for when a blank page is too blank.' },
        { slug: 'haven-journal', why: 'If you’re writing about your health, this keeps it private and in order.' },
      ] },
    ],
  },
  {
    id: 'business', label: 'My business', hint: 'Starting, clients, admin',
    needQuestion: 'Where are you with your business?',
    needs: [
      { id: 'idea', label: 'I have an idea', picks: [
        { slug: 'business-idea-validator', why: 'Check the idea holds up before you spend a penny building it.' },
        { slug: 'business-launch-checklist', why: 'Once it holds up, every step to launch, in order.' },
        { slug: 'pricing-calculator', why: 'Work out a price that covers your costs from day one.' },
      ] },
      { id: 'launch', label: 'I’m about to launch', picks: [
        { slug: 'business-launch-checklist', why: 'Everything you actually need before you open your doors, in order.' },
        { slug: 'freelance-business-starter', why: 'The admin side of working for yourself, set up properly.' },
        { slug: 'pricing-calculator', why: 'Launch with prices that pay you properly.' },
      ] },
      { id: 'clients', label: 'Keeping on top of clients and projects', picks: [
        { slug: 'clientflow-tracker', why: 'Every client, project and invoice on one offline board.' },
        { slug: 'client-onboarding-kit', why: 'Welcome every new client the same, good way, without winging it.' },
        { slug: 'clientflow-tandem', why: 'Clientflow plus a focus room to body-double through the list.' },
        { slug: 'cleaning-starter-kit', why: 'If you run a cleaning business: quotes, jobs and clients in one place.' },
      ] },
      { id: 'money', label: 'Pricing and bookkeeping', picks: [
        { slug: 'pricing-calculator', why: 'Price your work so it really covers what it costs you.' },
        { slug: 'simple-bookkeeping', why: 'Income, expenses and where you stand, without the dread.' },
        { slug: 'multi-income-profit-tracker', why: 'See what each income stream actually earns you.' },
      ] },
      { id: 'content', label: 'Content and social media', picks: [
        { slug: 'content-calendar-generator', why: 'Turn a few content themes into a real posting plan.' },
        { slug: 'postplanned', why: 'Plan, queue and track posts without paying for a scheduler.' },
        { slug: 'content-creator-planner', why: 'A one-person content studio you write in with your pen.' },
      ] },
      { id: 'built-app', label: 'I need a tool made for how my business works', custom: 'app', picks: [
        { slug: 'clientflow-tracker', why: 'Ready today: clients, projects and invoices on one board.' },
        { slug: 'simple-bookkeeping', why: 'Ready today: income, expenses and where you stand.' },
      ] },
      { id: 'systems', label: 'I want it to run without me', picks: [
        { slug: 'small-business-sop-tracker', why: 'Write each process once, so the business can run without you.' },
        { slug: 'client-onboarding-kit', why: 'One repeatable process for every new client.' },
        { slug: 'business-life-planner-2026-2027', why: 'Two years of business and life planning, all linked.' },
      ] },
    ],
  },
  {
    id: 'online', label: 'Getting my work online', hint: 'A website or press kit',
    needQuestion: 'What do you do?',
    needs: [
      { id: 'coach', label: 'I’m a coach', picks: [
        { slug: 'life-coach-website-template', why: 'A coaching site built to turn visitors into booked calls.' },
        { slug: 'coach-bold-editorial-website-template', why: 'A bolder, editorial coaching site, if you want to stand out.' },
        { slug: 'client-onboarding-kit', why: 'Once the calls are booked, welcome every client properly.' },
      ] },
      { id: 'author', label: 'I’m an author and need a website', picks: [
        { slug: 'author-website-template', why: 'A home for your books, newsletter and readers.' },
        { slug: 'author-premium-template', why: 'The complete author site, with more pages for series and press.' },
        { slug: 'author-website-velvetheat-template', why: 'A darker, moodier author site for spicier stories.' },
        { slug: 'author-whimsy-website-template', why: 'A playful, colourful site for children’s and fantasy authors.' },
      ] },
      { id: 'booklaunch', label: 'I’m launching a book', picks: [
        { slug: 'author-launch-kit', why: 'Track your launch and royalties in one place.' },
        { slug: 'author-launch-kit-midnight-romantasy', why: 'Your whole launch in dark plum and gold, made for romantasy.' },
        { slug: 'author-launch-kit-cosy-paper', why: 'Your whole launch in a cosy paper notebook, made for cosy mysteries.' },
        { slug: 'author-launch-kit-bold-booktok', why: 'Your whole launch in hot pink and lime, made for BookTok authors.' },
        { slug: 'author-press-kit-warm-paper-template', why: 'One page to send to book bloggers, podcasts and shops.' },
      ] },
      { id: 'authorpress', label: 'I’m an author and need a press kit', picks: [
        { slug: 'author-press-kit-modern-minimal-template', why: 'Clean and simple, so it suits almost any genre.' },
        { slug: 'author-press-kit-zine-collage-template', why: 'Cut-and-paste collage, for books with a loud personality.' },
        { slug: 'author-press-kit-velvetheat', why: 'For the books people whisper about.' },
        { slug: 'author-press-kit-warm-paper-template', why: 'Warm paper textures, lovely for cosy and historical books.' },
        { slug: 'author-press-kit-midnight-plum-template', why: 'Rich dark plum, made for romantasy and gothic.' },
        { slug: 'author-press-kit-forest-ink-template', why: 'Deep greens and ink, for fantasy and nature writing.' },
        { slug: 'author-press-kit-editorial-noir-template', why: 'Stark black and white, for thrillers and literary fiction.' },
        { slug: 'author-press-kit-noir-blush-template', why: 'Moody with a soft side, for dark romance.' },
        { slug: 'author-press-kit-fullbleed-editorial-template', why: 'Big magazine pages, if you have photos worth showing off.' },
      ] },
      { id: 'speaker', label: 'I’m a speaker', picks: [
        { slug: 'speaker-full-kit-bundle', why: 'Website and press kit together, so you look booked and ready.' },
        { slug: 'speaker-website-template', why: 'A polished black and gold site that puts your showreel first.' },
        { slug: 'speaker-codeblock-website-template', why: 'A speaker page you paste into the website builder you already use.' },
        { slug: 'speaker-maximalist-website-template', why: 'A loud, joyful speaker site that’s hard to forget.' },
        { slug: 'speaker-disruptor-website-template', why: 'A dark, high-contrast site for speakers who break the rules.' },
      ] },
      { id: 'speakerpress', label: 'I need a speaker press kit', picks: [
        { slug: 'speaker-press-kit-template', why: 'One page with everything an event organiser needs to say yes.' },
        { slug: 'speaker-media-kit-one-sheet-bio', why: 'A media kit, one-sheet and bio set.' },
        { slug: 'speaker-press-kit-bold-authority-template', why: 'Big, confident type for keynotes and conferences.' },
        { slug: 'speaker-press-kit-warm-grounded-template', why: 'Warm and human, for wellbeing and community talks.' },
        { slug: 'speaker-press-kit-clean-corporate-template', why: 'Tidy and professional, for corporate bookers.' },
        { slug: 'speaker-press-kit-brutalist-poster-template', why: 'Poster-loud, for speakers nobody forgets.' },
        { slug: 'speaker-press-kit-split-portrait-template', why: 'Your photo takes half the page, so they know who they’re booking.' },
        { slug: 'speaker-full-kit-bundle', why: 'Website and press kit together, if you need both.' },
      ] },
      { id: 'fitness', label: 'I’m a personal trainer', picks: [
        { slug: 'personal-trainer-website-template', why: 'Show your programmes, prices and results in one place.' },
        { slug: 'personal-trainer-premium-template', why: 'The full package, with more room for programmes and stories.' },
        { slug: 'gym-tracker', why: 'A simple lift tracker you can share with clients.' },
      ] },
      { id: 'podcast', label: 'I have a podcast', picks: [
        { slug: 'podcast-website-template', why: 'Episodes, guests and sponsors, all on your own site.' },
        { slug: 'content-calendar-generator', why: 'Plan episodes and clips around a few clear themes.' },
        { slug: 'postplanned', why: 'Plan and track the posts that promote each episode.' },
      ] },
      { id: 'stream', label: 'I stream', picks: [
        { slug: 'cosy-pastel-stream-overlay-pack', why: 'Soft pastel widgets for VTubers and cosy study streams.' },
        { slug: 'cyberpunk-stream-overlay-pack', why: 'A neon timer, task list and focus banner for your stream.' },
        { slug: 'stargazer-stream-overlay-pack', why: 'A starry timer, task log and banner for late-night streams.' },
        { slug: 'groovy-60s-stream-overlay-pack', why: 'A psychedelic 60s timer, task list and banner.' },
        { slug: 'gothic-horror-stream-overlay-pack', why: 'A candlelit timer, quest ledger and banner for darker streams.' },
      ] },
      { id: 'freelancer', label: 'I’m a freelancer', picks: [
        { slug: 'freelancer-website-template', why: 'A portfolio site that wins work while you’re busy working.' },
        { slug: 'freelance-business-starter', why: 'The admin side of freelancing, sorted.' },
        { slug: 'clientflow-tracker', why: 'Keep every client and invoice on one board.' },
      ] },
      { id: 'va', label: 'I’m a virtual assistant', picks: [
        { slug: 'virtual-assistant-website-template', why: 'A site that shows exactly what you take off someone’s plate.' },
        { slug: 'client-onboarding-kit', why: 'Welcome every new client the same, good way.' },
        { slug: 'clientflow-tracker', why: 'Every client and task on one board.' },
      ] },
      { id: 'shop', label: 'I sell things I make', picks: [
        { slug: 'shop-website-template', why: 'A simple, beautiful storefront for makers and small brands.' },
        { slug: 'pricing-calculator', why: 'Price your products so they really pay you.' },
        { slug: 'simple-bookkeeping', why: 'Keep your shop’s numbers tidy.' },
      ] },
      { id: 'built-site', label: 'I’d rather someone built it for me', custom: 'website', picks: [
        { slug: 'life-coach-website-template', why: 'Want to do it yourself after all? A ready site you fill in and publish.' },
        { slug: 'shop-website-template', why: 'Want to do it yourself after all? A ready storefront you fill in.' },
      ] },
    ],
  },
  {
    id: 'body', label: 'Health and fitness', hint: 'Training, food, symptoms',
    needQuestion: 'What would you like to keep track of?',
    needs: [
      { id: 'gym', label: 'My training', picks: [
        { slug: 'gym-tracker', why: 'Log lifts and see progress, with no subscription.' },
        { slug: 'fuel-log', why: 'Track meals and macros to match your training.' },
        { slug: 'plate-quest', why: 'Turns eating well into a game, which helps on low-motivation days.' },
      ] },
      { id: 'food', label: 'Eating well', picks: [
        { slug: 'fuel-log', why: 'Track every meal against your calorie and macro goals.' },
        { slug: 'plate-quest', why: 'Makes eating well a game you actually want to play.' },
        { slug: 'gym-tracker', why: 'If you train too, log your lifts alongside.' },
      ] },
      { id: 'health', label: 'Symptoms and appointments', picks: [
        { slug: 'haven-journal', why: 'A private place for symptoms, treatment and the days between appointments.' },
        { slug: 'burnout-recovery-blueprint', why: 'Track your energy across the week and pace yourself.' },
      ] },
    ],
  },
  {
    id: 'event', label: 'Something coming up', hint: 'Wedding, holidays, a baby',
    needQuestion: 'What’s coming up?',
    needs: [
      { id: 'wedding', label: 'A wedding', picks: [
        { slug: 'wedding-budget-vendor-tracker', why: 'See where the wedding money is going and who you still owe.' },
        { slug: 'wedding-week-planner', why: 'Every task, timing and person for the week itself.' },
        { slug: 'bridal-party-coordinator', why: 'Who is doing what, wearing what and saying what.' },
        { slug: 'honeymoon-thank-you-wrap-up', why: 'Plan the honeymoon and finish the last thank-you card.' },
      ] },
      { id: 'hen', label: 'A hen do or bridal shower', picks: [
        { slug: 'hen-shower-planner', why: 'Guest list, schedule, activities and budget, sorted.' },
        { slug: 'bridal-party-coordinator', why: 'Keep the whole bridal party on the same page.' },
      ] },
      { id: 'holidays', label: 'The holiday season', picks: [
        { slug: 'holiday-planner-bundle', why: 'The app does the maths and the PDF planner holds everything else.' },
        { slug: 'holiday-budget-gift-planner', why: 'Gifts, food and plans in one file, totals done for you.' },
        { slug: 'holiday-planner-pdf', why: 'A 14-page holiday planner you write on with your stylus.' },
        { slug: 'merry-modern-party-invitation', why: 'A modern Christmas party invite you edit in your browser.' },
      ] },
      { id: 'party', label: 'A party', picks: [
        { slug: 'merry-modern-party-invitation', why: 'A clean, modern invite you edit in your browser.' },
        { slug: 'cozy-cabin-party-invitation', why: 'A warm, rustic invite for a cosy get-together.' },
        { slug: 'wicked-soiree-party-invitation', why: 'A gothic, grown-up invite for Halloween.' },
        { slug: 'boo-crew-party-invitation', why: 'A fun Halloween invite for kids.' },
        { slug: 'silent-night-party-invitation', why: 'An elegant, candlelit Christmas invite.' },
        { slug: 'harvest-haunt-party-invitation', why: 'A rustic invite for an autumn party.' },
      ] },
      { id: 'baby', label: 'A baby on the way', picks: [
        { slug: 'bump-to-birth-planner', why: 'Your pregnancy, week by week, in one calm place.' },
        { slug: 'baby-prep-budget-planner', why: 'Everything to sort before baby arrives, with the budget done for you.' },
      ] },
    ],
  },
];

/** Areas and needs that have at least one live product, with dead picks removed. */
export function liveAreas(live: Set<string>): Area[] {
  return AREAS.map(a => ({
    ...a,
    needs: a.needs.map(n => ({ ...n, picks: n.picks.filter(p => live.has(p.slug)) })).filter(n => n.picks.length > 0),
  })).filter(a => a.needs.length > 0);
}
