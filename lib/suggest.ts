// The one place that decides what to suggest, everywhere in the shop:
//   recommend()  Help me choose: what someone told us -> their best matches
//   suggestFor() "You might also like" on a product page
//   goesWith()   "Goes with your order" in the cart
//
// It knows what each product is FOR (the needs in lib/productFinder.ts), the
// JOB it does (so nobody with a budget app in their cart is offered another
// budget app), its series, format, feel, energy and price. Every suggestion
// carries the reason it was picked. A new product that nobody has added to
// those lists yet is read from its own words, so it joins in by itself.

import type { Product } from './products';
import { AREAS, formatOf, styleOf } from './productFinder';
import { needsIn, plain, type RealFormat, type RealStyle } from './hear';
import { spoonsFor } from './spoons';
import { seriesOf } from './series';
import { insideOf, type PartId } from './inside';
import { answerById, leaning } from './finderQuestions';

// ─── What each product is ───────────────────────────────────────────────────

/** What it's for in a word. Two products with the same job are "one or the other". */
const JOBS: Record<string, string[]> = {
  'bad-day': ['life-on-pause', 'reduced-service', 'do-not-disturb', 'dopamine-daily-low-spoon-day-planner', 'dopamine-daily-burnout-recovery-planner'],
  recover: ['burnout-recovery-blueprint'],
  rebuild: ['post-diagnosis-rebuild-kit'],
  unmask: ['unmasking-roadmap'],
  relate: ['audhd-relationships-playbook'],
  battery: ['social-battery-calculator'],
  soothe: ['grounding-board', 'aura-grounding-mixer'],
  heat: ['heat-wave-survival-trilogy', 'heat-fog-survival-kit', 'heat-shutdown-shield', 'heat-sleep-reset'],
  fidget: ['fidget-tin'], ideas: ['dopamine-menu'], hyperfocus: ['rabbit-hole'],
  begin: ['the-executer', 'decision-spinner'],
  focus: ['body-double-focus-guardian', 'mists-focus-companion', 'dopamine-daily-hyperfocus-mode-planner'], study: ['exam-revision-sprint-timer'], write: ['writers-block-focus-timer'],
  time: ['timetrue'],
  week: ['audhd-week-reset-system', 'audhd-daily-weekly-planner', 'dopamine-daily-regulated-planner', 'dopamine-daily-dopamine-rush-planner', 'dopamine-daily-dark-mode-brain-planner', 'twelve-week-revival-planner'],
  'life-planner': ['audhd-life-os', 'overthinkers-everything-planner', 'type-a-ultimate-dream-planner', 'the-empress-full-life-planner', 'bramble-and-ink-wildwood-almanac', 'audhd-all-in-one-spreadsheet', 'life-quest-game-master-planner'],
  quest: ['quest-log-planner', 'sidequest-planner', 'kindling-life-quest-ledger'],
  vision: ['vision-board-builder', 'vision-board-journal'],
  notebook: ['inkbound', 'luminafolio'], books: ['dog-eared-reading-log', 'ex-libris-reading-tracker'],
  teach: ['teacher-planner'],
  budget: ['the-whole-picture', 'neurodivergent-budget-tracker', 'mindful-money-manager', 'budget-compass', 'penny-post-budget-planner', 'coin-op-budget-game'], debt: ['debt-payoff-guide-tracker'],
  clean: ['gentle-home-reset', 'beat-the-kettle', 'the-house-manual'], repairs: ['home-maintenance-tracker'],
  lift: ['gym-tracker'], eat: ['fuel-log', 'plate-quest', 'whats-for-dinner'], symptoms: ['haven-journal'],
  'wedding-money': ['wedding-budget-vendor-tracker'], 'wedding-week': ['wedding-week-planner'], bridesmaids: ['bridal-party-coordinator'], hen: ['hen-shower-planner'], honeymoon: ['honeymoon-thank-you-wrap-up'],
  pregnancy: ['bump-to-birth-planner'], 'baby-prep': ['baby-prep-budget-planner'],
  'holiday-plan': ['holiday-budget-gift-planner', 'holiday-planner-pdf', 'holiday-planner-bundle'],
  validate: ['business-idea-validator'], checklist: ['business-launch-checklist'], price: ['pricing-calculator'],
  books2: ['simple-bookkeeping', 'multi-income-profit-tracker'], 'uneven-pay': ['feast-and-famine-income-tracker', 'over-the-hump-income-tracker', 'cleared-for-landing-job-tracker'], onboard: ['client-onboarding-kit'], projects: ['clientflow-tracker', 'clientflow-tandem'],
  'freelance-admin': ['freelance-business-starter'], 'cleaning-co': ['cleaning-starter-kit'], processes: ['small-business-sop-tracker'],
  posts: ['content-calendar-generator', 'postplanned', 'content-creator-planner'], 'biz-year': ['business-life-planner-2026-2027'],
  'book-launch': ['author-launch-kit', 'author-launch-kit-midnight-romantasy', 'author-launch-kit-cosy-paper', 'author-launch-kit-bold-booktok'],
};
const JOB_OF = new Map(Object.entries(JOBS).flatMap(([job, slugs]) => slugs.map(s => [s, job] as const)));

/** What people who need one job done usually need next, and why. */
// The first half of each pair is a job from the list above, or one exact product.
const NEXT: Record<string, [string, string][]> = {
  'bad-day': [['recover', 'For when you’re ready to work out where the energy went.'], ['aura-grounding-mixer', 'Mix a calming sound for the loud moments.'], ['clean', 'The house can wait. When it can’t, this makes it small.'], ['ideas', 'Something nice to do that doesn’t take much.']],
  recover: [['bad-day', 'For the days when even tracking is too much.'], ['soothe', 'Something calming to have on hand in between.'], ['battery', 'Check your charge before you say yes.'], ['clean', 'Keeps the house ticking over while you recover.']],
  rebuild: [['unmask', 'The next step, once the diagnosis has sunk in.'], ['relate', 'Helps you explain it to the people around you.'], ['recover', 'A lot of us are diagnosed in burnout. This helps with that part.'], ['life-planner', 'A planner that fits the brain you now know you have.']],
  unmask: [['relate', 'For the people you want to be yourself around.'], ['battery', 'See what each plan costs you before you agree.'], ['rebuild', 'If the diagnosis is recent, this helps you make sense of it.'], ['soothe', 'For the wobbly bits, when the mask comes off.']],
  relate: [['unmask', 'Find where you mask the most, then ease off.'], ['battery', 'Say yes to plans when you’ve got the charge.'], ['bad-day', 'Writes the message when you need to cancel.']],
  battery: [['relate', 'For the people behind the plans.'], ['bad-day', 'For the day after too much socialising.'], ['soothe', 'Come back to yourself when it’s been a lot.'], ['unmask', 'Masking drains the battery fastest.']],
  soothe: [['bad-day', 'For days when calming down isn’t enough.'], ['fidget', 'Something for your hands while your head settles.'], ['focus', 'Once you’re settled, company to get going.'], ['battery', 'Catch it earlier next time.']],
  heat: [['soothe', 'Works all year round, not only in the heat.'], ['bad-day', 'For when the heat has finished you off.'], ['clean', 'One small job, for when it’s too hot for more.']],
  fidget: [['focus', 'Busy hands, then a bit of company to get on with it.'], ['ideas', 'For when fidgeting isn’t enough.'], ['aura-grounding-mixer', 'Your own calming sound to go with it.'], ['hyperfocus', 'Somewhere good for all that energy to go.']],
  ideas: [['fidget', 'Something for your hands, right now.'], ['begin', 'When the thing you’re avoiding needs doing after all.'], ['hyperfocus', 'For when you’ve found the thing and want to dive in.'], ['bad-day', 'For the days when nothing on the menu appeals.']],
  hyperfocus: [['focus', 'Company for the things you’re less keen on.'], ['time', 'So the afternoon doesn’t vanish.'], ['notebook', 'Somewhere to put everything you find out.'], ['ideas', 'For when you’re between obsessions.']],
  begin: [['focus', 'You’ve started. This keeps you there.'], ['time', 'Works out how long it will really take.'], ['week', 'Somewhere to put the rest of the list.'], ['ideas', 'A little treat for afterwards.']],
  focus: [['begin', 'For the bit before focus: getting going at all.'], ['aura-grounding-mixer', 'Steady sound to work to.'], ['time', 'So one more minute doesn’t turn into three hours.'], ['fidget', 'Keeps your hands busy while you think.']],
  study: [['begin', 'For when you can’t open the book at all.'], ['focus', 'Company for the longer sessions.'], ['week', 'Fits revision around the rest of your week.'], ['fidget', 'Keeps your hands busy while you read.']],
  write: [['notebook', 'Somewhere for the ideas to land first.'], ['book-launch', 'For when the book is finished.'], ['begin', 'One tiny first step, when the page wins.'], ['focus', 'Company while you write.']],
  time: [['begin', 'Knowing the time is one thing. This gets you moving.'], ['focus', 'Company while the clock’s running.'], ['week', 'Put those real timings into a week that works.']],
  week: [['begin', 'For the thing that’s been on the list for weeks.'], ['time', 'Plans that allow for how long things really take.'], ['clean', 'Takes the housework off the list and makes it small.'], ['budget', 'Your week’s in order. This does your money.']],
  'life-planner': [['begin', 'A plan is easier when something gets you started.'], ['budget', 'Goes further into the money side.'], ['vision', 'What all that planning is for.'], ['time', 'Makes your plans fit the hours you really have.']],
  quest: [['begin', 'For the quests you keep avoiding.'], ['vision', 'Decide what you’re playing for.'], ['lift', 'Levelling up, but in the gym.'], ['eat', 'Turns dinner into a game too.']],
  vision: [['week', 'Turns the board into something you do this week.'], ['quest', 'Small quests that get you closer.'], ['budget', 'Find out what the dream costs, then plan for it.'], ['notebook', 'Room for the ideas that don’t fit on a board.']],
  notebook: [['books', 'For everything you read along the way.'], ['vision', 'Turn the good pages into a plan.'], ['focus', 'A bit of company while you write or draw.']],
  books: [['overthinkers-everything-planner', 'Room for your books, and for everything else in your life.'], ['notebook', 'Somewhere for quotes, thoughts and doodles.'], ['focus', 'Gentle company for a long reading session.'], ['hyperfocus', 'For when one book turns into twelve tabs.']],
  teach: [['week', 'For the half of life outside school.'], ['bad-day', 'For the end of term.'], ['begin', 'For the marking you’ve been putting off.'], ['time', 'Shows how long marking really takes.']],
  budget: [['debt', 'Turns what you owe into a plan with an end date.'], ['week', 'Your money’s in order. This does your week.'], ['begin', 'For the bill you’ve been avoiding.'], ['holiday-plan', 'Keeps gift spending from undoing it all.']],
  debt: [['budget', 'Finds the money to put towards it.'], ['begin', 'For the phone call you don’t want to make.']],
  clean: [['repairs', 'For the jobs that need more than a cloth.'], ['begin', 'Gets you off the sofa.'], ['ideas', 'A little reward for afterwards.'], ['bad-day', 'For the days when the house has to wait.']],
  repairs: [['clean', 'The everyday jobs, one small one at a time.'], ['budget', 'So the next repair isn’t a shock.'], ['begin', 'For the job you’ve walked past for a month.'], ['type-a-ultimate-dream-planner', 'Repairs, chores and meals, next to the rest of your life.']],
  lift: [['eat', 'Food to match the training.'], ['quest', 'Turns turning up into a game.'], ['symptoms', 'If you train around a health condition.']],
  eat: [['lift', 'Log the training alongside the food.'], ['clean', 'For the kitchen afterwards.'], ['budget', 'See what the food shop is really costing.']],
  symptoms: [['battery', 'Know what you’ve got to spend before you make plans.'], ['bad-day', 'For flare days, when things have to wait.'], ['recover', 'Pace your energy across the week.'], ['soothe', 'For appointments, waiting rooms and bad nights.']],
  'wedding-money': [['wedding-week', 'Once it’s paid for, this runs the week itself.'], ['bridesmaids', 'Who’s doing what, and wearing what.'], ['hen', 'The party before the party.'], ['honeymoon', 'And then you get to rest.'], ['soothe', 'For the wobbles on the way there.']],
  'wedding-week': [['wedding-money', 'Keeps the budget and suppliers in hand.'], ['bridesmaids', 'Everyone knows their job before the day.'], ['honeymoon', 'For the bit after, thank-you cards included.'], ['aura-grounding-mixer', 'Something calming for the night before.'], ['budget', 'The rest of your money, for after the big day.']],
  bridesmaids: [['hen', 'The hen do or shower, sorted too.'], ['wedding-week', 'Every timing for the week itself.'], ['wedding-money', 'What it all costs, and who’s been paid.'], ['battery', 'For keeping up with everyone’s opinions.']],
  hen: [['bridesmaids', 'Keeps the whole party on the same page.'], ['wedding-week', 'For the main event.'], ['invite', 'Invitations you edit in your browser.'], ['battery', 'For a whole weekend of people.'], ['wedding-money', 'So the hen do doesn’t eat the wedding budget.']],
  honeymoon: [['wedding-week', 'If the wedding’s still to come.'], ['budget', 'Married life, with the money in one view.'], ['repairs', 'For your place together.'], ['vision', 'Dream up what comes next, together.']],
  pregnancy: [['baby-prep', 'Everything to sort before baby arrives.'], ['bad-day', 'For the days your body says no.'], ['budget', 'Your money, ready for one more.'], ['clean', 'Small jobs only, so the house doesn’t get on top of you.'], ['soothe', 'For the anxious hours.']],
  'baby-prep': [['pregnancy', 'The pregnancy itself, week by week.'], ['budget', 'The rest of the household money.'], ['clean', 'One small job at a time, when that’s all there’s time for.'], ['soothe', 'For the anxious hours.']],
  'holiday-plan': [['invite', 'Invitations to match.'], ['budget', 'The rest of the year’s money.'], ['clean', 'Before people come round.'], ['battery', 'For all that family time.']],
  invite: [['holiday-plan', 'The food, gifts and budget behind the party.'], ['hen', 'If it’s a hen do or a shower.'], ['clean', 'Before everyone turns up.']],
  validate: [['checklist', 'The idea holds up. Here’s every step to opening.'], ['price', 'Work out what to charge before you launch.'], ['site:shops', 'Somewhere to sell it.'], ['posts', 'Tell people it’s coming.']],
  checklist: [['price', 'Prices that pay you properly from day one.'], ['books2', 'Tidy numbers from the first sale.'], ['validate', 'Worth a check before you spend any more.'], ['posts', 'So people hear about it.']],
  price: [['books2', 'See whether those prices are working.'], ['onboard', 'You’ve quoted. Now welcome them properly.'], ['projects', 'Every client and invoice on one board.']],
  'uneven-pay': [['price', 'Charge enough that the thin months get shorter.'], ['projects', 'Every client and job behind the money.'], ['freelance-admin', 'The rest of the freelance admin, sorted.'], ['budget', 'For the day-to-day spending.']],
  books2: [['price', 'Makes sure every job covers its costs.'], ['projects', 'The work behind the numbers.'], ['processes', 'Write it down once and stop doing it from memory.']],
  onboard: [['projects', 'Once they’re in, keep every project on track.'], ['price', 'Before the welcome comes the quote.'], ['processes', 'Turn how you do it into steps anyone can follow.']],
  projects: [['onboard', 'A proper welcome for every new client.'], ['books2', 'The money side of the same clients.'], ['price', 'Check each project really pays.']],
  'freelance-admin': [['site:freelancers', 'Somewhere to send people who ask for your work.'], ['projects', 'Every client and invoice on one board.'], ['price', 'Work out your rate.'], ['onboard', 'A good first impression, every time.']],
  'cleaning-co': [['books2', 'Income, expenses and where you stand.'], ['processes', 'So a second cleaner does it your way.'], ['posts', 'Gets you seen by local customers.'], ['price', 'Check each clean really pays.']],
  processes: [['onboard', 'One of the best processes to write down first.'], ['projects', 'Where the work itself lives.'], ['biz-year', 'Plan the year those processes free up.'], ['books2', 'The money side, written down too.']],
  posts: [['biz-year', 'Fits your content into the rest of the year.'], ['price', 'For when brands start asking your rates.'], ['processes', 'So posting doesn’t depend on your memory.']],
  'biz-year': [['posts', 'What to post, week by week.'], ['books2', 'The numbers behind the plan.'], ['processes', 'So the business can cope without you for a week.']],
  'book-launch': [['press:authors', 'One page to send to bloggers, podcasts and bookshops.'], ['site:authors', 'Somewhere for new readers to land.'], ['posts', 'The posts that get people to launch day.']],
  overlay: [['posts', 'Plan the clips and posts around your streams.'], ['focus', 'For when you’re working off camera.'], ['fidget', 'Something for your hands between games.']],
  'site:authors': [['press:authors', 'Send it out, and link it back to your site.'], ['book-launch', 'Your launch plan and royalties in one place.'], ['posts', 'Brings readers to the site.']],
  'site:speakers': [['press:speakers', 'The page organisers ask for before they book.'], ['onboard', 'A smooth start for every booking.'], ['price', 'Work out your speaking fee.']],
  'site:coaches': [['onboard', 'They’ve booked. Welcome them properly.'], ['price', 'Packages that pay you properly.'], ['projects', 'Every client on one board.'], ['posts', 'Brings people to the site.']],
  'site:fitness': [['lift', 'A tracker to suggest to your clients.'], ['onboard', 'A proper welcome for new clients.'], ['price', 'Work out what a session needs to cost.']],
  'site:podcasters': [['posts', 'Plan episodes and the clips that promote them.'], ['press:speakers', 'For when other shows want you as a guest.'], ['overlay', 'If you record on camera or stream live.']],
  'site:freelancers': [['freelance-admin', 'The admin side of freelancing, sorted.'], ['projects', 'Keep every client and invoice on one board.'], ['price', 'Work out your rate.'], ['onboard', 'A good first impression, every time.']],
  'site:shops': [['price', 'Prices that cover your time and materials.'], ['books2', 'Your shop’s numbers, kept tidy.'], ['posts', 'Gets your work seen.'], ['checklist', 'Everything to sort before you open the doors.']],
  'site:virtual-assistants': [['onboard', 'A good start with every new client.'], ['projects', 'Every client and task on one board.'], ['price', 'Work out your packages.'], ['posts', 'Gets your name in front of clients.']],
  'press:authors': [['book-launch', 'Plan the launch the press kit is for.'], ['site:authors', 'Somewhere for the press kit to point.'], ['posts', 'Keep talking about the book.']],
  'press:speakers': [['site:speakers', 'Somewhere for organisers to go next.'], ['price', 'Work out your speaking fee.'], ['onboard', 'They’ve said yes. Now look organised.']],
};

const PEN = new Set(['holiday-planner-pdf']); // sold as an app, written on with a pen
const HAND = new Map<string, { need: string; at: number; why: string }[]>();
AREAS.forEach(a => a.needs.forEach(n => n.picks.forEach((p, at) => HAND.set(p.slug, [...(HAND.get(p.slug) ?? []), { need: n.id, at, why: p.why }]))));
// What a product holds inside (lib/inside.ts), turned into the needs it helps
// with and the other words people type for it. A part with no need here still
// comes up when someone uses one of its words. Parts about a single topic
// (event-budget, business-income, topic-journal...) stay out on purpose.
const PART_NEED: Partial<Record<PartId, string>> = {
  'reading-log': 'reading',
  budget: 'overview', 'spending-log': 'overview', debt: 'debt',
  'meal-planner': 'food', 'food-diary': 'food', 'food-targets': 'food', recipes: 'food', 'grocery-list': 'food',
  'workout-log': 'gym', 'workout-plans': 'gym',
  symptoms: 'health', medication: 'health', appointments: 'health', 'cycle-tracker': 'health',
  chores: 'home', 'home-repairs': 'home',
  'burnout-plan': 'burnout', grounding: 'overwhelm', breathing: 'overwhelm', 'sensory-help': 'overwhelm',
  fidgets: 'restless', 'dopamine-menu': 'restless', relationships: 'social',
  'focus-timer': 'stay', 'body-double': 'stay', study: 'study',
  goals: 'goals', 'vision-board': 'goals', quests: 'game',
  'habit-tracker': 'daily', routines: 'daily', 'daily-pages': 'daily',
  journal: 'journal', 'sketch-pad': 'journal',
  'lesson-plans': 'class', gradebook: 'class', attendance: 'class',
  clients: 'clients', invoices: 'clients', pricing: 'money', sops: 'systems',
  'idea-check': 'idea', 'launch-plan': 'launch', 'book-launch': 'booklaunch',
  'content-calendar': 'content', 'content-ideas': 'content', baby: 'baby', 'birth-plan': 'baby',
};
const PART_WORDS: Partial<Record<PartId, string>> = {
  'reading-log': 'books goodreads', 'film-and-tv-log': 'films movies tv shows series watchlist cinema', 'podcast-log': 'podcasts',
  bills: 'bills', 'money-help': 'arrears overdraft scam', subscriptions: 'subscriptions', savings: 'save savings saving', 'impulse-pause': 'impulse', 'net-worth': 'worth',
  'meal-planner': 'meals', 'grocery-list': 'grocery groceries supermarket shopping', recipes: 'recipes', hydration: 'water hydration drink hydrated',
  'workout-log': 'workouts', 'weight-log': 'weight', sleep: 'sleep sleeping insomnia', medication: 'medication meds pills tablets',
  symptoms: 'symptoms', 'cycle-tracker': 'period periods cycle menstrual', appointments: 'appointments', 'self-care': 'skincare grooming self care',
  'mood-tracker': 'mood moods feelings emotions', breathing: 'breathing breathe breathwork', sounds: 'sounds noise rain ambience',
  relationships: 'birthdays anniversaries', 'ready-messages': 'scripts messages texts',
  chores: 'chores errands', 'home-repairs': 'repairs maintenance diy', garden: 'garden gardening plants', vehicles: 'car cars vehicle mot mileage',
  'digital-life': 'passwords documents', travel: 'travel travelling trips trip vacation abroad', 'packing-list': 'packing suitcase', 'bucket-list': 'bucket', hobbies: 'hobby hobbies',
  'vision-board': 'vision', gratitude: 'gratitude grateful thankful', reflection: 'reflection reflect', quotes: 'quotes', wins: 'wins achievements',
  career: 'career promotion cv', 'sketch-pad': 'sketch drawing', decisions: 'decisions decide deciding indecisive', countdowns: 'countdown',
  'gift-list': 'gifts presents', 'guest-list': 'guests rsvp', vendors: 'vendors suppliers', speeches: 'speech vows', 'name-change': 'name change surname',
  invoices: 'invoices', royalties: 'royalties', sponsorships: 'sponsors sponsorship brand deals',
};
// A look or a world, when that's what someone asks for.
const LOOK_WORDS: Record<string, { words: string; why: string }> = {
  'bramble-and-ink-wildwood-almanac': { words: 'fairy fairies fairycore cottagecore forest woodland witchy', why: 'A full life planner in a wildwood fairycore world.' },
};
// Made for one occasion or season: a birth planner's symptom page isn't for chronic pain.
const ONE_TOPIC = new Set(['wedding', 'hen', 'baby', 'heat', 'holidays', 'party', 'booklaunch']);
const SIZE_NEED = { whole: 0.55, section: 0.35, small: 0 };
const SIZE_WORD = { whole: 2.4, section: 2, small: 1 };

const NEED = new Map(AREAS.flatMap(a => a.needs.map(n => [n.id, { ...n, area: a.id }] as const)));
export const needById = (id: string) => NEED.get(id);

const SITE_NEED: Record<string, string> = { coaches: 'coach', authors: 'author', speakers: 'speaker', fitness: 'fitness', podcasters: 'podcast', freelancers: 'freelancer', shops: 'shop', 'virtual-assistants': 'va' };

export type Profile = {
  slug: string; job: string; format: RealFormat | 'web'; style?: RealStyle; spoons: number; series?: string; price: number;
  needs: Map<string, { strength: number; why?: string }>;
  name: string; text: string;
  tags: { words: string; why: string; weight: number }[];
};

const cache = new WeakMap<Product, Profile>();
export function profileOf(p: Product): Profile {
  const seen = cache.get(p);
  if (seen) return seen;
  const isKit = p.productType === 'template' && /press-kit|media-kit/.test(p.slug);
  const text = plain([p.name, p.tagline, p.seoTitle, p.seoDescription].filter(Boolean).join(' . '));
  const needs = new Map<string, { strength: number; why?: string }>();
  for (const h of HAND.get(p.slug) ?? []) needs.set(h.need, { strength: Math.max(0.4, 1 - h.at * 0.12), why: h.why });
  // Not in the hand-made lists yet: go by its own words, a little less sure.
  if (!HAND.has(p.slug)) {
    if (p.productType === 'template') {
      const need = isKit ? (p.category === 'speakers' ? 'speakerpress' : 'authorpress') : SITE_NEED[p.category];
      if (need) needs.set(need, { strength: 0.5 });
    } else {
      needsIn(text).filter(n => !['coach', 'author', 'speaker', 'built-site', 'built-app'].includes(n)).slice(0, 3)
        .forEach((n, i) => needs.set(n, { strength: 0.75 - i * 0.12 }));
    }
  }
  // What's inside it counts too, after the tools made for the job. Not for
  // websites, press kits, invitations or stream overlays: their parts are for an audience.
  const inside = p.productType === 'template' || ['invitations', 'streaming-creators'].includes(p.category) ? [] : [...insideOf(p.slug)].sort((a, b) => SIZE_NEED[b.size] - SIZE_NEED[a.size]);
  const oneTopic = (HAND.get(p.slug) ?? []).some(h => ONE_TOPIC.has(h.need));
  if (!oneTopic) for (const i of inside) {
    const need = PART_NEED[i.part];
    if (need && i.size !== 'small' && !needs.has(need)) needs.set(need, { strength: SIZE_NEED[i.size], why: firstSentence(i.what) });
  }
  const job = JOB_OF.get(p.slug)
    ?? (p.productType === 'template' ? `${isKit ? 'press' : 'site'}:${p.category}` : p.category === 'invitations' ? 'invite' : p.category === 'streaming-creators' ? 'overlay' : `new:${[...needs.keys()][0] ?? p.category}`);
  const out: Profile = {
    slug: p.slug, job, format: PEN.has(p.slug) ? 'pen' : formatOf(p), style: styleOf(p.slug) as RealStyle | undefined,
    spoons: spoonsFor(p), series: seriesOf(p.slug)?.id, price: p.price, needs, name: plain(p.name), text,
    tags: [
      ...(LOOK_WORDS[p.slug] ? [{ ...LOOK_WORDS[p.slug], words: plain(LOOK_WORDS[p.slug].words), weight: 2.4 }] : []),
      ...inside.flatMap(i => PART_WORDS[i.part] && !needs.has('heat') ? [{ words: plain(PART_WORDS[i.part]! + (/affirmation/i.test(i.what) ? ' affirmations' : '')), why: firstSentence(i.what), weight: SIZE_WORD[i.size] }] : []),
    ],
  };
  cache.set(p, out);
  return out;
}

const buyable = (p: Product) => p.status === 'live' && p.price > 0;

// Party invites and holiday planners step back once their moment has passed.
const SEASONS: [RegExp, number, number][] = [ // [slug, first month, last month], 1-12
  [/^(silent-night|cozy-cabin|merry-modern)-|^holiday-/, 9, 12],
  [/^(boo-crew|wicked-soiree)-/, 8, 10],
  [/^harvest-haunt-/, 8, 11],
];
function outOfSeason(slug: string, now: Date) {
  const s = SEASONS.find(([re]) => re.test(slug));
  if (!s) return false;
  const m = now.getMonth() + 1;
  return m < s[1] || m > s[2] || (m === 12 && now.getDate() > 25);
}

// ─── Help me choose ─────────────────────────────────────────────────────────

export type Ask = {
  needs: string[];                    // most important first
  format?: RealFormat; style?: RealStyle;
  energy?: 1 | 2 | 3;                 // the most setup they can face
  budget?: number;
  avoid?: RealFormat[];
  words?: string[];
  not?: string[];                     // "not this one"
  answers?: string[];                 // what they said to the questions about their situation (lib/finderQuestions.ts)
};
export type Pick = { slug: string; why: string; covers: string[]; fits: string[]; insteadIf?: string };

const SPOON_FIT = ['', 'Open it and go', 'A short setup, once', 'A full system to settle into'];
const FORMAT_FIT: Record<RealFormat, string> = { app: 'Works on your laptop, tablet or phone', pen: 'You write in it with your pen', sheet: 'It’s a spreadsheet' };
const STYLE_FIT: Record<RealStyle, string> = { calm: 'Calm and simple', playful: 'Playful', cosy: 'Pretty and cosy' };

type Scored = { p: Product; f: Profile; score: number; covers: string[] };

// "workouts" finds "workout", but "car" must not find "career".
const stemOf = (w: string) => w.length > 6 ? ` ${w.slice(0, w.length - 2)}` : w.length > 4 ? ` ${w}` : ` ${w} `;
const tagHit = (f: Profile, w: string) => f.tags.find(t => t.words.includes(stemOf(w)));
/** blurb: also count a word that's only in its description. common: words too many descriptions use, so only what's inside counts. */
function wordScore(f: Profile, words: string[], { blurb = true, common = [] as string[] } = {}) {
  let hits = 0;
  for (const w of words) {
    const tag = tagHit(f, w)?.weight ?? 0;
    const text = common.includes(w) ? 0 : f.name.includes(stemOf(w)) ? 2.5 : blurb && f.text.includes(stemOf(w)) ? 1 : 0;   // in its name = it's about that
    hits += Math.max(tag, text);
  }
  return hits;
}

function score(ask: Ask, products: Product[], now: Date): Scored[] {
  // A word half the shop uses ("track", "simple") says nothing about what someone wants.
  // They told us what it is and we don't make one. Better to say so than to stretch.
  if (ask.answers?.some(a => answerById(a)?.none)) return [];
  const live = products.filter(buyable);
  const exact = new Set(ask.answers?.map(answerById).filter(a => a?.exact).map(a => a!.question));
  const lean = leaning(ask.answers, new Set(live.filter(p => !ask.not?.includes(p.slug)).map(p => p.slug)));
  const words = ask.words ?? [];
  const common = words.filter(w => live.filter(p => (profileOf(p).name + profileOf(p).text).includes(stemOf(w))).length > Math.max(3, live.length * 0.08));
  // "Period" only lives inside two planners: nothing made for that need mentions it, so those two go first.
  const onlyInside = words.filter(w => !common.includes(w) && !live.some(p => { const f = profileOf(p); return ask.needs.some(n => (f.needs.get(n)?.strength ?? 0) > 0.35) && (f.name + f.text).includes(stemOf(w)); }));
  return live.flatMap(p => {
    if (ask.not?.includes(p.slug)) return [];
    const f = profileOf(p);
    if (f.format !== 'web' && ask.avoid?.includes(f.format)) return [];
    if (ask.budget && p.price > ask.budget) return [];
    const covers = ask.needs.filter(n => f.needs.has(n));
    // What it's for comes first. The second thing they said counts nearly as much as the first.
    let s = covers.reduce((t, n) => t + f.needs.get(n)!.strength * Math.max(2, 10 - ask.needs.indexOf(n)), 0);
    const hits = wordScore(f, words, { blurb: ask.needs.length > 0, common });
    // Two good answers beat two and a filler: it has to help with something they
    // asked for, or, when all we have is their words, be about one of them.
    const led = lean.get(p.slug);
    if (!led && !covers.length && (ask.needs.length || hits < 1)) return [];
    if (!led && covers.length && covers.every(n => exact.has(n))) return [];
    // What they said about their own situation beats what we'd say to anyone with that need.
    if (led) s += led.points;
    s += Math.min(hits, 4) * (ask.needs.length ? 1.2 : 3);
    if (covers.length && onlyInside.some(w => tagHit(f, w))) s += 8;
    if (f.format !== 'web') {
      if (ask.format) s += f.format === ask.format ? 4.5 : led ? -14 : -4;   // how they like to work can overrule the answer
      if (ask.energy) s += f.spoons <= ask.energy ? (ask.energy === 1 ? 2.5 : 0.5) : (led ? -10 : -2.5) * (f.spoons - ask.energy);
      if (ask.energy === 3 && f.spoons === 3) s += 1.5;
    }
    if (ask.style && f.style) s += f.style === ask.style ? 3 : led ? -10 : -1;
    if (outOfSeason(p.slug, now) && !words.some(w => /christmas|xmas|halloween|autumn/.test(w))) s -= 3;
    return [{ p, f, score: s, covers }];
  }).sort((a, b) => b.score - a.score || a.p.price - b.p.price);
}

/** The best matches: strongest first, then ones that add something the first didn't. */
export function recommend(ask: Ask, products: Product[], n = 3, now = new Date()): Pick[] {
  let pool = score(ask, products, now);
  const chosen: Scored[] = [];
  while (chosen.length < n && pool.length) {
    const done = new Set(chosen.flatMap(c => c.covers));
    const worth = (c: Scored) => {
      let w = c.score;
      if (chosen.length && ask.needs.length > 1) {
        if (c.covers.some(x => !done.has(x))) w += 7;                    // answers a part nobody has yet
        if (chosen.some(o => o.f.job === c.f.job)) w -= 4;               // same job twice
      }
      const same = c.f.series ? chosen.filter(o => o.f.series === c.f.series).length : 0;
      // Three looks of the same press kit is one answer, unless that's all there is.
      return w - same * 2.5;
    };
    pool = [...pool].sort((a, b) => worth(b) - worth(a));
    const next = pool.shift()!;
    chosen.push(next);
  }
  const first = chosen[0];
  return chosen.map((c, i) => ({
    slug: c.p.slug,
    why: leaning(ask.answers).get(c.p.slug)?.why ?? whyFor(c, ask),
    covers: ask.needs.length > 1 ? c.covers : [],
    fits: fitsFor(c, ask),
    insteadIf: i ? insteadIf(c, first, ask) : undefined,
  }));
}

/** When a budget leaves gaps, the closest thing just past it, so they can decide. missed: nothing they can afford helps with this at all. */
export function justOutside(ask: Ask, products: Product[], picks: Pick[], now = new Date()): { slug: string; need: string; why: string; missed: boolean } | undefined {
  if (!ask.budget || picks.length >= 3 && ask.needs.length < 2) return undefined;
  const lost = ask.needs.find(n => !picks.some(p => profileOf(products.find(x => x.slug === p.slug)!).needs.has(n)));
  if (!lost && picks.length >= 3) return undefined;
  const over = score({ ...ask, needs: lost ? [lost] : ask.needs, budget: undefined, words: [] }, products, now).filter(c => c.p.price > ask.budget!);
  const best = lost ? over.sort((a, b) => a.p.price - b.p.price)[0] : over[0];
  return best && { slug: best.p.slug, need: best.covers[0], why: whyFor(best, ask), missed: !!lost || !picks.length };
}

function whyFor(c: Scored, ask: Ask) {
  // They named something that's only one part of it: say so.
  const inside = ask.words?.map(w => tagHit(c.f, w)).find(Boolean);
  if (inside && !c.covers.some(n => c.f.needs.get(n)!.strength > SIZE_NEED.section)) return inside.why;
  const need = c.covers[0] ?? [...c.f.needs].sort((a, b) => b[1].strength - a[1].strength)[0]?.[0];
  return (need && c.f.needs.get(need)?.why) || firstSentence(c.p.tagline);
}
const firstSentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

function fitsFor(c: Scored, ask: Ask): string[] {
  const out: string[] = [];
  if (ask.energy && c.f.format !== 'web' && c.f.spoons <= ask.energy) out.push(SPOON_FIT[c.f.spoons]);
  if (ask.format && c.f.format === ask.format) out.push(FORMAT_FIT[ask.format]);
  if (ask.style && c.f.style === ask.style) out.push(STYLE_FIT[ask.style]);
  if (ask.budget) out.push(`Under your £${ask.budget}`.replace('Under', c.p.price === ask.budget ? 'Right on' : 'Within'));
  return out;
}

/** The honest difference between this one and the best match, in one line. */
function insteadIf(c: Scored, best: Scored, ask: Ask): string | undefined {
  const extra = c.covers.find(n => !best.covers.includes(n));
  if (extra && ask.needs.length > 1) return `Start here if “${lower(NEED.get(extra)!.label)}” is the bigger problem.`;
  if (c.f.format !== best.f.format && c.f.format !== 'web') {
    return { pen: 'Pick this instead if you’d rather write by hand.', sheet: 'Pick this instead if you like a spreadsheet.', app: 'Pick this instead if you’d rather tap than write.' }[c.f.format];
  }
  if (c.f.spoons < best.f.spoons) return c.f.spoons === 1 ? 'Pick this instead if you want to open it and go, with nothing to set up.' : 'Pick this instead if you want less to set up.';
  if (c.p.price <= best.p.price * 0.7) return `Pick this instead if you want to spend less: £${best.p.price - c.p.price} less.`.replace(/(\.\d)( less)/, '$10$2');
  if (c.f.style && c.f.style !== best.f.style) return { calm: 'Pick this instead if you want it calm and simple.', playful: 'Pick this instead if you’d like it to feel like a game.', cosy: 'Pick this instead if you want something lovely to look at.' }[c.f.style];
  if (c.f.spoons > best.f.spoons) return 'Pick this instead if you want something fuller to settle into.';
  if (c.p.price >= best.p.price * 1.3) return 'Pick this instead if you want the bigger version.';
  return undefined;
}
const lower = (s: string) => (/^(I|I’m|I’d|I’ve)\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1));

export type FollowUp = 'energy' | 'format' | 'style' | 'budget';
/** The one question worth asking next: whichever changes the answer most. None if nothing would. */
export function nextQuestion(ask: Ask, products: Product[], asked: FollowUp[], now = new Date()): FollowUp | undefined {
  const base = recommend(ask, products, 3, now).map(x => x.slug);
  if (base.length < 2) return undefined;
  const tries: Record<FollowUp, Partial<Ask>[]> = {
    energy: [{ energy: 1 }, { energy: 3 }],
    format: (['app', 'pen', 'sheet'] as const).map(format => ({ format })),
    style: (['calm', 'playful', 'cosy'] as const).map(style => ({ style })),
    budget: [{ budget: 15 }, { budget: 25 }],
  };
  const gain = (q: FollowUp) => {
    if (asked.includes(q) || ask[q] !== undefined) return 0;
    let g = 0;
    for (const t of tries[q]) {
      const r = recommend({ ...ask, ...t }, products, 3, now).map(x => x.slug);
      if (!r.length) continue;
      if (r[0] !== base[0]) g += 2;
      g += r.filter(s => !base.includes(s)).length * 0.5;
    }
    // Money is a nosy question, so it has to matter more than the others.
    return (g / tries[q].length) * (q === 'budget' ? 0.4 : 1);
  };
  const best = (['energy', 'format', 'style', 'budget'] as FollowUp[]).map(q => ({ q, g: gain(q) })).sort((a, b) => b.g - a.g)[0];
  return best.g >= 0.75 ? best.q : undefined;
}

// ─── Next to a product, and in the cart ─────────────────────────────────────

export type Suggestion = { product: Product; kind: 'with' | 'instead' | 'series'; tag: string; why: string };

/** Of several products that do the same job, the one closest to this in look and use. */
function bestOfJob(job: string, from: Profile[], pool: Product[], now: Date): Product | undefined {
  return pool.filter(p => profileOf(p).job === job).map(p => {
    const f = profileOf(p);
    let s = 0;
    for (const x of from) {
      if (f.style && f.style === x.style) s += 3;
      if (f.format === x.format) s += 1.5;
      for (const n of f.needs.keys()) if (x.needs.has(n)) s += 1;
      s += lookMatch(p.slug, x.slug) * 6;
    }
    // Hand-ranked favourites lead when there's nothing between them.
    s += Math.max(0, ...[...f.needs.values()].map(v => v.strength)) + (1 - Math.min(p.price, 60) / 120);
    s += spread(from[0].slug + p.slug);
    if (outOfSeason(p.slug, now)) s -= 20;
    return { p, s };
  }).filter(x => x.s > -5).sort((a, b) => b.s - a.s)[0]?.p;
}
/** A steady nudge between 0 and 1, so equally good looks take turns from page to page. */
const spread = (s: string) => ([...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 100) / 100;
/** Pieces made to match: the midnight plum launch kit and the midnight plum press kit. */
const LOOKS = ['midnight|plum|velvetheat|noir|gothic', 'cosy|warm-paper|bramble|whimsy', 'bold|zine|booktok|maximalist|brutalist|disruptor'];
const lookMatch = (a: string, b: string) => (LOOKS.some(l => new RegExp(l).test(a) && new RegExp(l).test(b)) ? 1 : 0);

function complements(from: Product[], pool: Product[], now: Date): (Suggestion & { score: number })[] {
  const profiles = from.map(profileOf);
  const have = new Set(profiles.map(f => f.job));
  const found = new Map<string, Suggestion & { score: number }>();
  profiles.forEach((f, i) => {
    const links = NEXT[f.job] ?? NEXT[f.job.replace(/^new:/, '')] ?? linksFromNeeds(f);
    links.forEach(([job, why], at) => {
      if (have.has(JOB_OF.get(job) ?? job)) return;
      const p = pool.find(o => o.slug === job) ?? bestOfJob(job, profiles, pool, now);
      if (!p) return;
      const was = found.get(p.slug);
      const s = 4 - at * 0.8;
      if (was) { was.score += s; return; }
      found.set(p.slug, { product: p, kind: 'with', tag: from.length > 1 ? `Goes with ${from[i].name}` : 'Goes well with this', why, score: s });
    });
  });
  return [...found.values()].sort((a, b) => b.score - a.score);
}
/** A brand-new product with no links of its own borrows them from what shares its main need. */
function linksFromNeeds(f: Profile): [string, string][] {
  const need = [...f.needs.keys()][0];
  const lead = need && NEED.get(need)?.picks.map(p => JOB_OF.get(p.slug)).find(j => j && NEXT[j]);
  return lead ? NEXT[lead] : [];
}

const CUSTOM = new Set(['built-site', 'built-app']); // those needs lead to custom work, not to a similar product
function alternatives(p: Product, pool: Product[], now: Date): (Suggestion & { score: number })[] {
  const f = profileOf(p);
  return pool.flatMap(o => {
    const g = profileOf(o);
    let s = g.job === f.job ? 6 : 0;
    for (const [n, v] of g.needs) if (f.needs.has(n) && !CUSTOM.has(n)) s += v.strength * f.needs.get(n)!.strength * 3;
    if (s < 2) return [];
    const series = !!g.series && g.series === f.series;
    if (g.style && g.style === f.style) s += 1;
    if (outOfSeason(o.slug, now)) s -= 5;
    return s < 2 ? [] : [{ product: o, kind: series ? 'series' as const : 'instead' as const, tag: tagFor(o, g, p, f, series), why: whyAlone(o, g, f), score: s }];
  }).sort((a, b) => b.score - a.score);
}
function whyAlone(p: Product, g: Profile, f: Profile) {
  const shared = [...g.needs].filter(([n]) => f.needs.has(n) && !CUSTOM.has(n)).sort((a, b) => b[1].strength - a[1].strength)[0];
  return shared?.[1].why ?? [...g.needs].find(([n, v]) => v.why && !CUSTOM.has(n))?.[1].why ?? firstSentence(p.tagline);
}
function tagFor(o: Product, g: Profile, p: Product, f: Profile, series: boolean) {
  if (series) return g.job === f.job && !['week', 'heat'].includes(g.job) ? 'Same idea, another look' : 'From the same series';
  if (g.format !== f.format && g.format !== 'web') return { pen: 'Similar, but you write in it', sheet: 'Similar, as a spreadsheet', app: 'Similar, as an app' }[g.format];
  if (g.format !== 'web' && g.spoons < f.spoons) return 'Similar, with less to set up';
  if (o.price <= p.price * 0.75) return 'Similar, for less';
  if (g.style && g.style !== f.style) return { calm: 'Similar, but calmer', playful: 'Similar, but playful', cosy: 'Similar, but cosier' }[g.style];
  if (g.format !== 'web' && g.spoons > f.spoons) return 'Similar, but bigger';
  return 'Something similar';
}

const TAGS: Record<string, string[]> = {
  with: ['Goes well with this', 'A good next step', 'Worth having too', 'Pairs nicely', 'You might need this too'],
  instead: ['Something similar', 'Another way to do it', 'Also worth a look'],
};

/** "You might also like": what goes with it, and what you might pick instead. */
export function suggestFor(p: Product, all: Product[], { n = 5, leaveOut = [] as string[], now = new Date() } = {}): Suggestion[] {
  const pool = all.filter(o => o.slug !== p.slug && buyable(o) && !leaveOut.includes(o.slug));
  const withs = complements([p], pool, now);
  const alts = alternatives(p, pool, now);
  // One from the same series is a nice surprise. Five is a wall.
  const series = alts.filter(a => a.kind === 'series');
  const others = alts.filter(a => a.kind !== 'series');
  const soon = p.status !== 'live';
  // Can't buy this one yet? Lead with what does the same job today.
  const order = soon
    ? [others[0], withs[0], others[1], series[0], withs[1], others[2], withs[2], ...withs, ...others, ...series]
    : [withs[0], others[0] ?? series[0], withs[1], series[0], withs[2], others[1], ...withs, ...others, ...series];
  const out: Suggestion[] = [];
  const used: Record<string, number> = {};
  const word = (s: Suggestion) => {
    const kind = s.kind === 'with' ? 'with' : s.tag === 'Something similar' ? 'instead' : '';
    if (!kind) return s.tag;
    used[kind] = (used[kind] ?? -1) + 1;
    return TAGS[kind][used[kind] % TAGS[kind].length];
  };
  for (const s of order) {
    if (out.length >= n) break;
    if (s && !out.some(x => x.product.slug === s.product.slug)) out.push({ product: s.product, kind: s.kind, tag: word(s), why: s.why });
  }
  return out;
}

/** "Goes with your order": never a second product for a job the cart already does. */
export function goesWith(cart: Product[], all: Product[], { n = 3, leaveOut = [] as string[], now = new Date() } = {}): Suggestion[] {
  if (!cart.length) return [];
  const inCart = new Set(cart.map(p => p.slug));
  const pool = all.filter(o => !inCart.has(o.slug) && buyable(o) && !leaveOut.includes(o.slug));
  return complements(cart, pool, now).slice(0, n).map(({ score: _score, ...s }) => s);
}

