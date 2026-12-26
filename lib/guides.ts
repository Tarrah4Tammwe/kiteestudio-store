// The Guides hub (/guides). Each guide is plain data so a new one is just a
// new entry here: no CMS, no database. A guide only appears once its
// `published` date has passed, so drafts can be banked ahead and go live on
// schedule (pages revalidate hourly).

import { BANKED_GUIDES } from './guidesBanked';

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
  | { t: 'bridge'; slug: string; lead: string; points: string[] } // the guide's next step: why this tool, then the reader offer
  | { t: 'table'; caption: string; head: string[]; rows: string[][] }
  | { t: 'tool'; href: string; label: string; title: string; text: string; go?: string } // a free tool to try right now, mid-guide
  | { t: 'sources'; items: { label: string; href: string }[] } // where the numbers come from
  | { t: 'custom'; lead: string; points: string[] }; // next step for business guides: the custom-work cost estimator, with live starting prices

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
  faq?: { q: string; a: string }[]; // short answers at the end, also sent to search engines as FAQ data
}

export const GUIDES: Guide[] = [
  {
    slug: 'how-much-does-a-website-cost',
    title: 'How much does a website cost in 2027? An honest price guide',
    seoTitle: 'How Much Does a Website Cost in 2027? Honest Price Guide',
    description: 'Real website prices for 2027: DIY builders, freelancers, studios and agencies, plus the yearly running costs nobody mentions. With a free 2-minute price calculator.',
    published: '2026-12-15',
    group: 'business',
    minutes: 7,
    products: [],
    freebie: 'website-launch-checklist',
    blocks: [
      { t: 'p', text: 'The short answer: a simple small business website costs anything from almost nothing, if you build it yourself, to about $1,000 to $5,000 with a freelancer or small studio (roughly £1,000 to £3,000 in the UK), and $5,000 to $30,000 or more with an agency. An online shop or a custom app costs more than a brochure site. Then there are running costs every year, which most price lists leave out.' },
      { t: 'p', text: 'Prices vary from country to country, but the shape is the same everywhere: the more of the work someone else does for you, and the more your website has to do, the more it costs. This guide shows you where your project fits, so you can budget with confidence and spot a quote that doesn’t add up.' },
      { t: 'h2', text: 'The ways to get a website, and what each one costs' },
      { t: 'table', caption: 'Typical upfront prices. UK figures are from UK price surveys; dollar figures are global averages.', head: ['Route', 'Upfront cost', 'Good fit if'], rows: [
        ['Build it yourself (Wix, Squarespace, Shopify and similar)', '$0 to $500, then a monthly plan', 'You’re testing an idea, the budget is very tight, and you enjoy tinkering'],
        ['Freelancer or small studio', '$1,000 to $5,000. In the UK, about £1,000 to £3,000 for a small business site', 'You want it designed and built for you, with one person who knows your project'],
        ['Agency', '$5,000 to $30,000+. In the UK, about £2,000 to £7,000 for a small business site', 'You need a team: strategy, copywriting, design and development'],
        ['Online shop', 'UK freelancers about £2,000 to £5,000; agencies about £5,000 to £15,000', 'You sell products and need payments, stock or downloads'],
        ['Custom app or client portal', 'Usually $5,000 and up', 'You need logins, saved data, bookings or a back office made around how you work'],
      ] },
      { t: 'h2', text: 'What actually changes the price' },
      { t: 'ul', items: [
        { b: 'What the website has to do.', text: 'A few pages that explain what you offer is the cheapest kind of site. Bookings, payments, member logins, client portals and automations are where the cost (and the value) goes up.' },
        { b: 'Designed for you, or a template.', text: 'A template restyled with your colours is quicker. A design made around your brand and your customers takes longer and usually converts better.' },
        { b: 'Words and photos.', text: 'If you write your own copy and supply photos, you save money. Professional copywriting adds to the bill, but it’s often what turns visitors into enquiries.' },
        { b: 'How big it is.', text: 'More pages and more products mean more design, more content and more testing.' },
        { b: 'Your deadline.', text: 'Needing it live next week costs more than a normal timeline, because other work has to move.' },
        { b: 'Who owns it afterwards.', text: 'Some cheap deals keep your site on the seller’s account, so leaving means starting again. Owning your domain, hosting and code is worth paying for.' },
      ] },
      { t: 'nudge', text: 'Want a number for your own project instead of a range? There’s a free 2-minute price calculator at the end of this guide.' },
      { t: 'h2', text: 'The running costs nobody mentions' },
      { t: 'p', text: 'Your website isn’t a one-off cost. Budget for these every year, whichever route you choose:' },
      { t: 'ul', items: [
        { b: 'Domain name:', text: 'about $10 to $20 a year for a .com (country domains such as .co.uk are similar).' },
        { b: 'Hosting or a builder plan:', text: 'from a few dollars a month for basic hosting to around $50 a month for bigger builder plans. Shop plans cost the most.' },
        { b: 'Payment fees:', text: 'card payments usually cost around 1.5% to 3% of each sale, and some platforms add their own fee on top.' },
        { b: 'Business email:', text: 'a few dollars per person per month, unless you use a free forwarding service.' },
        { b: 'Care and updates:', text: 'professional maintenance usually runs about $50 to $300 a month, depending on how much help you want. Or it’s your own time.' },
      ] },
      { t: 'h2', text: 'What should you budget in 2027?' },
      { t: 'ol', items: [
        { b: 'Testing an idea:', text: 'build it yourself on a builder and keep your first year under about $500 all in. Spend money once you know people want what you sell.' },
        { b: 'A service business that needs enquiries or bookings:', text: 'budget roughly $1,500 to $5,000 (about £1,200 to £4,000) with a freelancer or small studio, plus a small monthly amount for care.' },
        { b: 'Selling products online:', text: 'roughly $3,000 to $15,000, depending on how many products you sell and how much of the back office you want done for you.' },
        { b: 'An app or portal for your clients:', text: 'from about $5,000. It’s often the best value of all, because it replaces hours of admin every week.' },
      ] },
      { t: 'h2', text: 'Cheap, fair or overpriced? How to tell' },
      { t: 'p', text: 'A low price isn’t a bargain if you can’t leave, and a high price isn’t a rip-off if it pays for itself. Look for these signs in any quote:' },
      { t: 'ul', items: [
        { b: 'Good signs:', text: 'a written list of what’s included, a fixed number of change rounds, a deposit and a balance (not everything upfront), a period after launch for free fixes, and you own every account.' },
        { b: 'Warning signs:', text: 'no breakdown, “unlimited revisions” for a tiny price, a monthly contract you can’t leave, your site living on someone else’s account, and no mention of mobile, speed or being found on Google.' },
      ] },
      { t: 'h2', text: 'Five questions to ask before you pay a deposit' },
      { t: 'ol', items: [
        { text: 'Who will own the domain, the hosting and the code when it’s finished?' },
        { text: 'What exactly is included, and how many rounds of changes do I get?' },
        { text: 'What happens after launch? Can I edit it myself, and what does help cost?' },
        { text: 'How will people find it? Is basic search engine setup (SEO) included?' },
        { text: 'What’s the payment schedule, and what happens to my deposit if plans change?' },
      ] },
      { t: 'sources', items: [
        { label: 'Hostinger: How much does it cost to build a website in 2026?', href: 'https://www.hostinger.com/tutorials/website-cost' },
        { label: 'Bark: Web design price guide (UK)', href: 'https://www.bark.com/en/gb/web-design/web-design-price-guide' },
      ] },
      { t: 'custom', lead: 'If you’d rather have it done for you, this is what I do. I build websites, shops and apps for small businesses and creators, wherever you are. You own everything when it’s finished: your domain, your hosting and your code, with no platform taking a cut of every sale.', points: [
        'Answer 5 quick questions and see an honest price range straight away',
        'Free, about 2 minutes, no call or sales pitch needed',
        'Your quote is fixed in writing before any work starts',
        'Limited bookings each month, so every project gets proper attention',
      ] },
    ],
    faq: [
      { q: 'How much does a basic website cost?', a: 'Building it yourself on a website builder costs from $0 to about $500 to set up, plus a monthly plan. A freelancer or small studio usually charges about $1,000 to $5,000 for a small business website (roughly £1,000 to £3,000 in the UK).' },
      { q: 'How much does a website cost per month?', a: 'Usually somewhere between a few dollars and $50 a month for hosting or a builder plan, plus about $10 to $20 a year for the domain. Professional care and updates add about $50 to $300 a month if you want them.' },
      { q: 'Is it cheaper to build a website yourself?', a: 'Upfront, yes. But it costs your time, and many DIY sites are rebuilt within a year or two. If your website needs to bring in enquiries or sales, a professional build often pays for itself.' },
      { q: 'How much does an online shop cost?', a: 'UK freelancers typically charge about £2,000 to £5,000 and agencies about £5,000 to £15,000. On top of that you pay card fees on each sale, and some platforms add their own fees.' },
      { q: 'Do I have to pay for a website every year?', a: 'Yes, at least for the domain name and hosting. Budget for those whichever route you choose, plus care and updates if you don’t want to do them yourself.' },
    ],
  },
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
    title: 'AuDHD burnout: how to recover without burning out again',
    seoTitle: 'AuDHD Burnout: Signs and How to Recover (Autistic + ADHD)',
    description: 'AuDHD burnout, also called autistic and ADHD or neurodivergent burnout: the signs, how recovery works in stages, and how to stop it happening again.',
    published: '2026-12-15',
    group: 'nd',
    minutes: 6,
    products: ['burnout-recovery-blueprint'],
    freebie: 'low-spoon-day-kit',
    blocks: [
      { t: 'p', text: 'AuDHD burnout (autistic and ADHD burnout, a kind of neurodivergent burnout) isn’t just being tired. It’s what happens when the demands on you, plus the effort of masking, add up to more than you have for too long. Skills you usually manage start to slip, your senses get louder, and rest doesn’t seem to touch it.' },
      { t: 'quote', label: 'From Tarrah', text: 'I’ve had burnout so many times. Learning about it was part of my diagnosis, and it finally explained how often it happened. For me, the catch is hyperfocus. I can work for weeks at a time and not stop, even when I’m ill. Something that feels good becomes too much, and then my brain just says no. There’s brain fog, aching muscles, and colds that put me in bed. Things I’d normally spring out of bed for feel out of reach. I feel ungrounded, “a little bit not here”, as I’ve described it many times.' },
      { t: 'h2', text: 'Signs you might be in burnout' },
      { t: 'ul', items: [
        { text: 'You’re exhausted even after sleep.' },
        { text: 'Things you used to do easily, like replying to messages or cooking, now feel impossible.' },
        { text: 'Noise, light and touch bother you more than usual.' },
        { text: 'You have more shutdowns or meltdowns.' },
        { text: 'You feel flat, foggy or far away from yourself.' },
      ] },
      { t: 'tool', href: '/free/burnout-stage-check', label: 'Free 2-minute check', title: 'Which stage of burnout are you in?', text: 'Answer 10 quick questions and see your stage straight away, with a free one-page plan for it. Private: your answers never leave your device.' },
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
      { t: 'tool', href: '/adhd-burnout-tools', label: 'Free and buy-once', title: 'AuDHD and ADHD burnout tools, sorted by how today feels', text: 'A free check, free printables and offline apps, for the days it’s too much and the slow weeks after.', go: 'See the tools' },
      { t: 'h2', text: 'When to get more help' },
      { t: 'note', text: 'This guide shares lived experience, not medical advice. If burnout is affecting your health, work or safety, talk to your doctor. If you’re in crisis, call your local emergency number (999 in the UK, or Samaritans free on 116 123; 988 in the US and Canada; 13 11 14 in Australia).' },
      { t: 'bridge', slug: 'burnout-recovery-blueprint', lead: 'When you’re in burnout, a list of stages is easy to read and hard to use. Brain fog doesn’t do plans. I built the Burnout Recovery Blueprint so you don’t have to hold any of this in your head: it shows you where your energy is going and what to add back, one small step at a time.', points: [
        'Eight short questions find which burnout phase you’re in',
        'A daily energy score, with what drained you and what helped',
        'What to do and what to leave alone, for the phase you’re in',
        'A journal with prompts, and a check-in that takes a minute',
      ] },
    ],
  },
  {
    slug: 'adhd-burnout',
    title: 'ADHD burnout: signs, the crash cycle and what helps',
    seoTitle: 'ADHD Burnout: Signs, the Crash Cycle and What Helps',
    description: 'What ADHD burnout feels like, why the push and crash cycle happens, how it differs from a bad week, and practical tools that help. For ADHD and AuDHD adults.',
    published: '2026-12-25',
    group: 'nd',
    minutes: 5,
    products: ['life-on-pause', 'burnout-recovery-blueprint'],
    freebie: 'low-spoon-day-kit',
    blocks: [
      { t: 'p', text: 'ADHD burnout is the deep exhaustion that can follow long stretches of pushing: keeping up, covering the things you find hard, and running on deadlines and adrenaline until there’s nothing left. It isn’t a formal diagnosis, but a lot of adults with ADHD recognise it straight away. If you’re AuDHD (autistic and ADHD), the effort of masking and sensory load can pile on top.' },
      { t: 'h2', text: 'Signs of ADHD burnout' },
      { t: 'ul', items: [
        { text: 'You’re tired in a way that sleep doesn’t fix.' },
        { text: 'Starting anything is harder than usual, including things you enjoy.' },
        { text: 'Forgetting, losing things and missing messages gets worse.' },
        { text: 'Small things set you off, or you feel flat about everything.' },
        { text: 'You’re avoiding people, inboxes and anything that asks something of you.' },
        { text: 'You get ill, ache or feel foggy more often.' },
      ] },
      { t: 'tool', href: '/free/burnout-stage-check', label: 'Free 2-minute check', title: 'Which stage of burnout are you in?', text: 'Answer 10 quick questions and see your stage straight away. Private: your answers never leave your device.' },
      { t: 'h2', text: 'The push and crash cycle' },
      { t: 'ol', items: [
        { b: 'Spark.', text: 'Something new or urgent arrives and you have energy for all of it.' },
        { b: 'Push.', text: 'You say yes, work long and skip the basics, because stopping feels risky when you might not start again.' },
        { b: 'Crash.', text: 'Your brain and body stop cooperating, and ordinary jobs feel out of reach.' },
        { b: 'Guilt.', text: 'You feel behind, so the moment you have a bit of energy you try to make it all up, and round it goes.' },
      ] },
      { t: 'quote', label: 'From Tarrah', text: 'I’ve had burnout so many times. Learning about it was part of my diagnosis, and it finally explained how often it happened. For me, the catch is hyperfocus. I can work for weeks at a time and not stop, even when I’m ill. Something that feels good becomes too much, and then my brain just says no.' },
      { t: 'h2', text: 'Burnout, a bad week or something else?' },
      { t: 'p', text: 'A bad week lifts with a decent weekend. Burnout hangs on. It can also look a lot like depression, anaemia, thyroid problems or poor sleep, so if it’s lasted more than a couple of weeks, or you feel hopeless, see a doctor rather than guessing.' },
      { t: 'h2', text: 'What helps' },
      { t: 'ol', items: [
        { b: 'Take things away first.', text: 'Cancel, delay or hand over whatever you can before you try any new system.' },
        { b: 'Make the basics easy.', text: 'Food you don’t have to cook, water within reach, the simplest version of washing.' },
        { b: 'Get it out of your head.', text: 'Write it, say it or sing it. Anything you’re holding in memory is using energy.' },
        { b: 'Borrow some company.', text: 'A body double, real or an app, can get you through the one thing that has to happen.' },
        { b: 'Come back slowly.', text: 'Add one thing at a time and leave buffer days, even when you feel better.' },
      ] },
      { t: 'tool', href: '/adhd-burnout-tools', label: 'Free and buy-once', title: 'AuDHD and ADHD burnout tools, sorted by how today feels', text: 'A free check, free printables, ready-made messages and offline apps.', go: 'See the tools' },
      { t: 'note', text: 'This guide shares lived experience, not medical advice. If burnout is affecting your health, work or safety, talk to your doctor. If you’re in crisis, call your local emergency number (999 in the UK, or Samaritans free on 116 123; 988 in the US and Canada; 13 11 14 in Australia).' },
      { t: 'bridge', slug: 'life-on-pause', lead: 'After a crash, another plan is the last thing you need. I built Life on Pause for the days when even a list is too much. You tap what’s on you, and it does the sorting.', points: [
        'Sorts what can wait and what can’t',
        'Messages to work, friends and family, already written',
        'Almost no typing, and nothing to track',
        'Nine sounds to rest to, with a fade-out timer',
      ] },
    ],
    faq: [
      { q: 'Is ADHD burnout a real diagnosis?', a: 'No, it isn’t a formal medical diagnosis. It’s a widely used name for the exhaustion many people with ADHD reach after long periods of pushing and compensating.' },
      { q: 'How long does ADHD burnout last?', a: 'It varies, from a few weeks to many months. It tends to last longer if you go back to full speed as soon as you feel a little better.' },
      { q: 'What is the difference between ADHD burnout and AuDHD burnout?', a: 'AuDHD means autistic and ADHD. That burnout often adds the cost of masking and sensory overload, and can take away skills you usually have.' },
    ],
  },
  ...BANKED_GUIDES,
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
