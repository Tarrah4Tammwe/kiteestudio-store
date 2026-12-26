// The free tool that goes with a paid product, shown on its page under the
// cart button. Every free tool already leads to a product; this is the way back,
// for someone who isn't ready to buy yet.
import type { Product } from './products';
import { TOOLS, type ShelfTool } from './shelf';

export type TryFree = { tool: ShelfTool; why: string; art?: string };

// [free tool (lib/shelf.ts), the line on the card, the products it goes with]
const PAIRS: [tool: string, why: string, slugs: string[]][] = [
  ['burnout-stage-check', 'Not sure where to start? Two minutes tells you which stage of burnout sounds like yours.',
    ['burnout-recovery-blueprint', 'life-on-pause', 'reduced-service', 'do-not-disturb', 'dopamine-daily-burnout-recovery-planner', 'social-battery-calculator']],
  ['say-it-for-me', 'Got a message you keep putting off? Pick a tone and copy the words.',
    ['audhd-relationships-playbook', 'unmasking-roadmap']],
  ['terms-of-me', 'Tick what’s true and get a card that tells people how you work.', ['post-diagnosis-rebuild-kit']],
  ['proof-jar', 'Feel like you’ve done nothing? Save small wins and get one back on a bad day.',
    ['the-executer', 'dopamine-menu', 'haven-journal']],
  ['say-what-you-do', 'Fill three blanks and get one clear line about your business.',
    ['business-idea-validator', 'business-launch-checklist', 'freelancer-website-template']],
  ['client-email', 'Late invoice? Extra work nobody paid for? The email is already written.',
    ['clientflow-tracker', 'clientflow-tandem', 'freelance-business-starter', 'feast-and-famine-income-tracker', 'over-the-hump-income-tracker', 'cleared-for-landing-job-tracker', 'virtual-assistant-website-template']],
  ['before-you-quote', 'What to ask a new client before you give them a price or a date.',
    ['pricing-calculator', 'client-onboarding-kit', 'cleaning-starter-kit']],
  ['blurb-builder', 'Answer a few questions and get a blurb for the back of your book.',
    ['author-launch-kit', 'author-launch-kit-midnight-romantasy', 'author-launch-kit-cosy-paper', 'author-launch-kit-bold-booktok', 'author-website-template', 'author-premium-template', 'author-whimsy-website-template', 'author-website-velvetheat-template']],
  ['out-loud', 'See how long your talk takes to say, and get an introduction for the host.',
    ['speaker-website-template', 'speaker-maximalist-website-template', 'speaker-disruptor-website-template', 'speaker-codeblock-website-template', 'speaker-full-kit-bundle', 'speaker-media-kit-one-sheet-bio', 'podcast-website-template']],
  ['check-in-maker', 'Tick a few questions and get a client check-in worth answering.',
    ['life-coach-website-template', 'coach-bold-editorial-website-template', 'personal-trainer-website-template', 'personal-trainer-premium-template']],
  ['describe-it', 'Get a title, a description and a post for the thing you make.', ['shop-website-template']],
  ['one-idea', 'Type one idea and get six posts and an email.', ['content-calendar-generator', 'postplanned', 'content-creator-planner']],
  ['wedding-message', 'No children, no plus-ones, late replies: kind words for all of it.',
    ['wedding-week-planner', 'wedding-budget-vendor-tracker', 'bridal-party-coordinator', 'hen-shower-planner', 'honeymoon-thank-you-wrap-up']],
  ['weekends-left', 'Put your due date in and get one job per weekend, with rest built in.', ['bump-to-birth-planner', 'baby-prep-budget-planner']],
  ['work-back', 'Put your exam date in and get a revision plan with days off.', ['exam-revision-sprint-timer']],
  ['money-words', 'Ask for more time, a refund or the money you’re owed, without ringing anyone.',
    ['the-whole-picture', 'budget-compass', 'penny-post-budget-planner', 'coin-op-budget-game', 'mindful-money-manager', 'debt-payoff-guide-tracker', 'neurodivergent-budget-tracker']],
];

// Real pictures of the tools that have one (public/free-tools). The rest show their little screen.
const ART: Record<string, string> = { 'burnout-stage-check': 'burnout-check', 'say-it-for-me': 'say-it-for-me', 'proof-jar': 'proof-jar' };

export function tryFreeFor(p: Pick<Product, 'slug'>): TryFree | null {
  const pair = PAIRS.find(([, , slugs]) => slugs.includes(p.slug));
  const tool = pair && TOOLS.find(t => t.id === pair[0]);
  if (!pair || !tool) return null;
  return { tool, why: pair[1], art: ART[tool.id] && `/free-tools/${ART[tool.id]}.jpg` };
}
