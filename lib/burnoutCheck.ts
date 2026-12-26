// The Burnout Stage Check (/free/burnout-stage-check). Questions, scoring and
// stage copy approved by Tarrah on 17 Dec 2026. Answers never leave the
// browser: only the stage's plan id is saved if someone signs up for it.

export const ANSWERS = ['Not really', 'Sometimes', 'Often', 'Almost all the time'] as const; // scored 0 to 3

export const QUESTIONS = [
  'I wake up already tired, even after a full night in bed.',
  'Things I used to manage easily (emails, washing up, replying to friends) now feel like climbing a hill.',
  'Noise, light, touch or busy places get to me faster than they used to.',
  'I’ve stopped doing the things that usually fill me back up.',
  'Masking or “holding it together” around people leaves me wiped out afterwards.',
  'My memory, focus or words feel foggy or slow.',
  'I cancel plans, avoid messages or hide away because I have nothing left.',
  'Small things tip me into a shutdown, meltdown or tears.',
  'I feel numb, flat or far away from myself.',
  'Basic care (eating, washing, sleeping at regular times) is slipping.',
];

/** Index of "I feel numb, flat or far away from myself": "Almost all the time" adds a gentle extra note. */
export const NUMB_QUESTION = 8;

export const BETTER_QUESTION = 'Right now, are you feeling a bit better than you were a few weeks ago?';
export const BETTER_ANSWERS = ['Yes', 'No', 'Not sure'] as const;

export type StageId = 'steady' | 'running-low' | 'pushing-through' | 'burnt-out' | 'recovering';

export type Stage = {
  id: StageId;
  name: string;
  range: string;
  says: string;              // on screen, as approved
  products: string[];        // product slugs it points to, best fit first (empty = the free kit). Shown once live.
  next?: { slug: string; name: string; line: string }; // the one tool named in the emailed plan: must be live
  plan: {
    looks: string[];         // what this stage usually looks like, 3 lines
    lower: string[];         // three things to stop or lower this week
    add: string[];           // three things to add back, sized for the stage
    week: string[];          // 7-day tick list
  };
};

export const STAGES: Record<StageId, Stage> = {
  steady: {
    id: 'steady', name: 'Steady', range: '0 to 8',
    says: 'You’re carrying a normal load right now. Keep the habits that protect your energy, because burnout builds quietly.',
    products: [],
    plan: {
      looks: ['You have energy left at the end of most days.', 'Rest works: a good night or a quiet weekend refills you.', 'You notice when something drains you, and you can step back.'],
      lower: ['One commitment you said yes to out of guilt', 'Screens in the last half hour before bed', 'Back-to-back plans with no recovery time between them'],
      add: ['One thing a week that is only for you', 'A regular check-in with your own energy (the Low Spoon Day Kit helps)', 'A “quiet hour” you protect, even on busy days'],
      week: ['Notice one thing that drained me', 'Notice one thing that filled me up', 'Said no to one thing', 'Had a proper break away from screens', 'Ate a real meal sitting down', 'Did something just for fun', 'Went to bed at a kind time'],
    },
  },
  'running-low': {
    id: 'running-low', name: 'Running low', range: '9 to 16',
    says: 'Your reserves are draining faster than they refill. This is the best time to act, before it turns into a crash.',
    products: ['social-battery-calculator', 'burnout-recovery-blueprint'],
    next: { slug: 'social-battery-calculator', name: 'Social Battery Calculator', line: 'See what drains you and what refills you before you say yes to another thing.' },
    plan: {
      looks: ['Rest helps, but it doesn’t last as long as it used to.', 'Small jobs pile up, and your senses get louder by the evening.', 'You’re still coping, but it takes more effort to look fine.'],
      lower: ['One plan this week that you’re dreading', 'Replying to messages straight away (batch them once a day)', 'Extra effort on things nobody will notice'],
      add: ['Ten minutes of real rest after work, before anything else', 'One thing that always fills you up, booked in like a meeting', 'Ear plugs, headphones or sunglasses for the loud parts of the day'],
      week: ['Cancelled or moved one draining plan', 'Took 10 minutes of real rest', 'Did one thing that fills me up', 'Ate three times today', 'Used something to soften noise or light', 'Asked for help with one job', 'In bed by a kind time'],
    },
  },
  'pushing-through': {
    id: 'pushing-through', name: 'Pushing through', range: '17 to 23',
    says: 'You’re running on willpower, and your body and senses are telling you so. Small cuts to demand now will help more than pushing harder.',
    products: ['reduced-service', 'burnout-recovery-blueprint'],
    next: { slug: 'reduced-service', name: 'Reduced Service', line: 'Can’t stop, but can’t carry on like this? Get the easiest version of everything that’s normally yours.' },
    plan: {
      looks: ['You get through the day on willpower, then crash.', 'Your senses, memory and patience are thinner than usual.', 'You’ve dropped the things that used to refill you.'],
      lower: ['Anything optional this week: cancel it without explaining', 'Social time where you have to mask', 'Your standards for home and food (easy meals are fine)'],
      add: ['A rest block every day, with no phone and no plans', 'Your easiest comfort food, kept within reach', 'One person you can be honest with, told how you really are'],
      week: ['Cancelled one optional thing', 'Had a rest block with no phone', 'Ate something easy and filling', 'Had a low-sensory hour', 'Told one person how I really am', 'Did the bare minimum, and that counted', 'Slept, or at least lay down, early'],
    },
  },
  'burnt-out': {
    id: 'burnt-out', name: 'Burnt out', range: '24 to 30',
    says: 'Everything costs more than you have. This isn’t a failure, it’s a signal to rest, lower demands and get support.',
    products: ['life-on-pause', 'reduced-service'],
    next: { slug: 'life-on-pause', name: 'Life on Pause', line: 'For the days with nothing left: it sorts what can wait and what can’t, and the messages are already written.' },
    plan: {
      looks: ['Even small things feel impossible, and rest doesn’t seem to help.', 'Skills you usually have, like talking, planning or cooking, have slipped.', 'You might feel numb, far away, or close to tears all the time.'],
      lower: ['Everything that can wait: work, plans and chores, as far as you safely can', 'Decisions: wear the same things, eat the same easy foods', 'Explaining yourself to people who drain you'],
      add: ['Rest, before anything else: lying down counts', 'Food and water, in the easiest form you can manage', 'Support: your doctor, someone you trust, or both'],
      week: ['Rested without feeling guilty', 'Ate something', 'Drank water', 'Washed, or that was enough for today', 'Talked to one safe person', 'Said no to one thing', 'Got some daylight, even through a window'],
    },
  },
  recovering: {
    id: 'recovering', name: 'Recovering', range: '9 to 23, and feeling a bit better',
    says: 'You’re on the way back. Go slowly, because the most common mistake is taking on too much the moment you feel better.',
    products: ['burnout-recovery-blueprint', 'do-not-disturb'],
    next: { slug: 'burnout-recovery-blueprint', name: 'Dimmer Switch', line: 'Turn a dial to how much energy you’ve got, and get one thing to do. On good days it reminds you to stop while it’s still nice.' },
    plan: {
      looks: ['Good days are coming back, but they can still tip quickly.', 'You want to catch up on everything you missed.', 'Energy returns before your reserves do.'],
      lower: ['Saying yes to everything on your first good day', 'Catching up on all you missed in one go', 'Judging yourself by how you were before burnout'],
      add: ['One thing at a time, for a week, before adding the next', 'A rest day after every big day', 'An early-warning list: the first signs you’re slipping again'],
      week: ['Added back only one thing', 'Rested after a big day', 'Noticed an early-warning sign', 'Did something that refills me', 'Kept one evening free', 'Ate and slept at kind times', 'Celebrated one small win'],
    },
  },
};

export const STAGE_ORDER: StageId[] = ['steady', 'running-low', 'pushing-through', 'burnt-out', 'recovering'];

/** Total from the 10 answers (0 to 30), plus the unscored "feeling better" answer. */
export function stageFor(total: number, better?: (typeof BETTER_ANSWERS)[number]): StageId {
  if (total >= 9 && total <= 23 && better === 'Yes') return 'recovering';
  if (total <= 8) return 'steady';
  if (total <= 16) return 'running-low';
  if (total <= 23) return 'pushing-through';
  return 'burnt-out';
}

/** The freebie id of each stage's emailed plan. */
export const planId = (s: StageId) => `burnout-plan-${s}`;

export const SAFETY = 'This check is for reflection only. It isn’t medical advice or a diagnosis. If burnout is affecting your health, work or safety, please talk to your doctor. If you’re in crisis or thinking about harming yourself, please call your local emergency number or a crisis line, any time:';

export const CRISIS_LINES: { country: string; line: string }[] = [
  { country: 'UK', line: 'Samaritans 116 123 (free), emergency 999' },
  { country: 'US', line: 'call or text 988, emergency 911' },
  { country: 'Canada', line: 'call or text 9-8-8, emergency 911' },
  { country: 'Australia', line: 'Lifeline 13 11 14, emergency 000' },
  { country: 'New Zealand', line: 'call or text 1737, emergency 111' },
];
