// The Guides hub (/guides). Each guide is plain data so a new one is just a
// new entry here: no CMS, no database. A guide only appears once its
// `published` date has passed, so drafts can be banked ahead and go live on
// schedule (pages revalidate hourly).

export type GuideGroup = 'nd' | 'everyday' | 'moments' | 'business';

export const GROUP_LABELS: Record<GuideGroup, string> = {
  nd: 'Neurodivergent life',
  everyday: 'Everyday planning',
  moments: 'Big life moments',
  business: 'Business and creative work',
};

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h2'; text: string }
  | { t: 'ul' | 'ol'; items: { b?: string; text: string }[] }
  | { t: 'quote'; label: string; text: string }
  | { t: 'note'; text: string }
  | { t: 'nudge'; text: string } // a soft, one-line pointer mid-guide to the next step at the end
  | { t: 'bridge'; slug: string; lead: string; points: string[] }; // the guide's next step: why this tool, then the reader offer

export interface Guide {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  published: string; // YYYY-MM-DD
  updated?: string;
  group: GuideGroup;
  minutes: number;
  products: string[]; // product slugs this guide leads to
  freebie?: string; // freebie id, if one fits
  blocks: Block[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'audhd-diagnosis-as-an-adult-first-90-days',
    title: 'Diagnosed with AuDHD as an adult? What to do in the first 90 days',
    seoTitle: 'Diagnosed with AuDHD as an Adult? Your First 90 Days',
    description: 'A gentle, week-by-week plan for the first three months after a late autism and ADHD (AuDHD) diagnosis, from someone who has been there.',
    published: '2026-12-15',
    group: 'nd',
    minutes: 6,
    products: ['post-diagnosis-rebuild-kit'],
    freebie: 'low-spoon-day-kit',
    blocks: [
      { t: 'p', text: 'A diagnosis in your 20s, 30s or 40s can feel like relief and grief at the same time. Suddenly a lot of your life makes sense, and you also wonder how it might have gone if someone, or even you yourself, had noticed sooner. Both feelings are completely normal. This guide is a gentle plan for the first three months.' },
      { t: 'quote', label: 'From Tarrah', text: 'My first week was a rollercoaster. I hadn’t even known this was a possibility for me, because I didn’t understand the nuance. Then came this strange mix. There was relief, because there was finally a reason I felt the way I felt and saw things the way I saw them, and all my quirks started to make sense. At the same time I thought: there’s an explanation for everything, so I’m normal. But also: there’s an explanation for everything, so I’m actually not “normal”. Coming to terms with both of those took a while.' },
      { t: 'h2', text: 'Weeks 1 to 2: let it land' },
      { t: 'ul', items: [
        { b: 'Don’t rush to fix anything.', text: 'You’re the same person you were last week. You are just better informed now.' },
        { b: 'Write down the “oh, that’s why” moments', text: 'as they come. They’re useful later, and they help you be kinder to your past self.' },
        { b: 'Choose who to tell, and when.', text: 'You don’t owe anyone your diagnosis. Start with one safe person.' },
      ] },
      { t: 'h2', text: 'Weeks 3 to 6: learn your own wiring' },
      { t: 'ul', items: [
        { b: 'Track your energy, not just your tasks.', text: 'Notice what drains you (noise, small talk, switching tasks) and what fills you back up.' },
        { b: 'Spot where you mask.', text: 'Masking means hiding your natural responses to fit in. Notice where you do it most, because that’s often where your energy goes.' },
        { b: 'Find your people.', text: 'Neurodivergent-led communities and creators can help more than any leaflet.' },
      ] },
      { t: 'nudge', text: 'Keeping all of this in your head is a lot. There’s a tool for exactly this part at the end of the guide.' },
      { t: 'h2', text: 'Weeks 7 to 12: rebuild around what you’ve learned' },
      { t: 'ul', items: [
        { b: 'Make one change at a time.', text: 'Try noise-cancelling headphones, a body double for boring tasks, or one less commitment a week.' },
        { b: 'Ask for adjustments at work', text: 'if they would help. In the UK, the Equality Act 2010 means employers must make reasonable adjustments for disabled people, and Access to Work can help pay for support. In the US, the Americans with Disabilities Act gives a similar right to reasonable accommodations, and Australia, Canada and New Zealand have their own disability discrimination laws.' },
        { b: 'Build routines that bend.', text: 'Plan a normal-day version and a low-spoon version of the things that matter.' },
      ] },
      { t: 'h2', text: 'A note on support' },
      { t: 'note', text: 'This guide shares lived experience, not medical advice. Talk to your GP or the service that diagnosed you about treatment, medication and therapy options.' },
      { t: 'quote', label: 'What I wish someone had told me', text: 'Everything genuinely will be okay. This is the start of understanding yourself in a way you probably never thought you could. It’s the start of forgiving yourself and embracing your superpowers. You’ve always had them. Now you can step back, look at them, and give them space to breathe. If you’re neurodivergent, you have a superpower. We all do.' },
      { t: 'bridge', slug: 'post-diagnosis-rebuild-kit', lead: 'Reading a plan is one thing. Working through it when your head is full is another. I built the Post-Diagnosis Rebuild Kit for the months after my own diagnosis, so the “oh, that’s why” moments, the grief and the rebuilding have somewhere to live that isn’t a PDF you’ll never open again.', points: [
        'Map the traits you’ve been masking with the identity explorer',
        'Work through the relief and the grief with guided prompts',
        'A weekly reflection journal and progress tracking, so you can see how far you’ve come',
        'Speak instead of typing, on every page',
      ] },
    ],
  },
  {
    slug: 'autistic-adhd-burnout-recovery',
    title: 'Autistic and ADHD burnout: how to recover without burning out again',
    seoTitle: 'Autistic & ADHD Burnout: How to Recover (and Not Relapse)',
    description: 'What neurodivergent burnout feels like, the signs to look for, how recovery works in stages, and how to protect yourself once you’re through it.',
    published: '2026-12-15',
    group: 'nd',
    minutes: 6,
    products: ['burnout-recovery-blueprint'],
    freebie: 'low-spoon-day-kit',
    blocks: [
      { t: 'p', text: 'Neurodivergent burnout isn’t just being tired. It’s what happens when the demands on you, plus the effort of masking, add up to more than you have for too long. Skills you usually manage start to slip, your senses get louder, and rest doesn’t seem to touch it.' },
      { t: 'quote', label: 'From Tarrah', text: 'I’ve had burnout so many times. Learning about it was part of my diagnosis, and it finally explained how often it happened. For me, the catch is hyperfocus. I can work for weeks at a time and not stop, even when I’m ill. Something that feels good becomes too much, and then my brain just says no. There’s brain fog, aching muscles, and colds that put me in bed. Things I’d normally spring out of bed for feel out of reach. I feel ungrounded, “a little bit not here”, as I’ve described it many times.' },
      { t: 'h2', text: 'Signs you might be in burnout' },
      { t: 'ul', items: [
        { text: 'You’re exhausted even after sleep.' },
        { text: 'Things you used to do easily, like replying to messages or cooking, now feel impossible.' },
        { text: 'Noise, light and touch bother you more than usual.' },
        { text: 'You have more shutdowns or meltdowns.' },
        { text: 'You feel flat, foggy or far away from yourself.' },
      ] },
      { t: 'h2', text: 'Recovery happens in stages' },
      { t: 'ol', items: [
        { b: 'Stop the drain.', text: 'Cut every demand you can for now: plans, extra tasks, masking where it’s safe not to.' },
        { b: 'Rest properly.', text: 'That means rest that fills you up, which isn’t always sleep. Quiet, special interests and time alone all count.' },
        { b: 'Cover the basics.', text: 'Food, water, a wash and sleep. Make each one as easy as possible.' },
        { b: 'Add back slowly.', text: 'Bring back one thing at a time, and watch how your energy responds before adding the next.' },
        { b: 'Protect the new baseline.', text: 'Plan your weeks so you have buffer days, and notice early warning signs.' },
      ] },
      { t: 'nudge', text: 'Not sure which stage you’re in? The tool at the end of this guide helps you work it out.' },
      { t: 'h2', text: 'How long it takes' },
      { t: 'p', text: 'It varies from weeks to months. The most common mistake is going back to full speed the moment you feel a little better.' },
      { t: 'quote', label: 'What helped me most', text: 'Going with my rhythms instead of against them. We can’t all do nine to five. Sometimes you need to batch your work, and sometimes you need to forgive yourself for not fitting a “normie” schedule. Stop being hard on yourself and listen to your body. Get things out of your head in whatever way works: writing, singing, making something. If ordinary journaling bores you, try something more fun or gamified. Get a body double, real or an app, and make it cute or make it a robot. Whatever itches your brain is the right thing.' },
      { t: 'h2', text: 'When to get more help' },
      { t: 'note', text: 'This guide shares lived experience, not medical advice. If burnout is affecting your health, work or safety, talk to your GP. If you’re in crisis, call 999 or Samaritans free on 116 123, any time.' },
      { t: 'bridge', slug: 'burnout-recovery-blueprint', lead: 'When you’re in burnout, a list of stages is easy to read and hard to use. Brain fog doesn’t do plans. I built the Burnout Recovery Blueprint so you don’t have to hold any of this in your head: it shows you where your energy is going and what to add back, one small step at a time.', points: [
        'Spot which burnout stage you’re in with the stage identifier',
        'Track your energy across every part of life, not just work',
        'A personal recovery roadmap for adding things back slowly',
        'A daily check-in that takes a minute, even on a foggy day',
      ] },
    ],
  },
];

const today = () => new Date().toISOString().slice(0, 10);

/** Guides whose publish date has arrived, newest first. */
export function publishedGuides(): Guide[] {
  const now = today();
  return GUIDES.filter(g => g.published <= now).sort((a, b) => b.published.localeCompare(a.published));
}

export function getGuide(slug: string): Guide | undefined {
  return publishedGuides().find(g => g.slug === slug);
}

export function formatGuideDate(d: string): string {
  return new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
