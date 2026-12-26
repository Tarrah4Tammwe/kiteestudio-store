// "Made for you" on The Shelf: one page for each kind of person the shop serves
// (/shelf/for/<id>), each with its own small free tool (lib/peopleTools.ts), the free
// things that suit them, and what the shop sells for them.
// Everything on a page comes from the live lists, so nothing here needs changing when a
// guide comes out or a product goes on sale. A guide shows from the day it's published.
//
// To add someone: a line here, their tool in lib/peopleTools.ts, a line in TOOLS
// (lib/shelf.ts).

export type Person = {
  id: string; name: string;
  /** What they'd say, on their shelf. */
  says: string;
  h1: string; lead: string; seoTitle: string; seoDescription: string;
  /** Their tool: what it's called, and one line on it. */
  tool: string; toolLine: string;
  /** Other free things that suit them: tools (lib/shelf.ts), printables (lib/freebies.ts) and guides, by id. */
  free: string[]; guides: string[];
  /** Their situations in lib/productFinder.ts, which pick the products. */
  needs: string[]; shop: string;
  /** A page that takes it further, if there is one. */
  more?: { href: string; label: string };
  faq: { q: string; a: string }[];
  /** Real services, for when a tool isn't enough. */
  help?: { title: string; line: string; links: { place: string; name: string; url: string }[] };
};

export const PEOPLE: Person[] = [
  {
    id: 'late-diagnosed', name: 'Newly diagnosed', says: 'So that’s why.',
    h1: 'You’ve just found out you’re AuDHD. Start here.',
    lead: 'Autistic, ADHD, both, or fairly sure and still on a waiting list. Telling people what you need is often the first hard bit, so tick what’s true and let this write it.',
    seoTitle: 'Late Diagnosed With Autism or ADHD? Free Needs Card and Guides', seoDescription: 'Just found out you’re autistic, ADHD or both? Tick what’s true for you and get a needs card to share, written for you. Free, with guides for the first few months.',
    tool: 'Terms and Conditions (of Me)', toolLine: 'Tick what’s true and get a card that tells people how you work.',
    free: ['say-it-for-me', 'burnout-stage-check', 'low-spoon-day-kit', 'proof-jar'], guides: ['audhd-diagnosis-as-an-adult-first-90-days', 'unmasking-how-to-start-safely', 'rejection-sensitivity-what-helps-in-the-moment', 'sensory-overload-at-work-adjustments', 'autistic-adhd-burnout-recovery'],
    needs: ['diagnosis', 'overwhelm', 'social'], shop: 'For the months after you find out',
    faq: [
      { q: 'Do I need an official diagnosis to use this?', a: 'No. If it sounds like you, it’s for you. Plenty of people are on a waiting list, can’t afford an assessment or have decided not to have one.' },
      { q: 'Who should I give it to?', a: 'Start with one person who’s easy to talk to. See how it feels, change what doesn’t sound like you, then share it further if you want to.' },
      { q: 'Can I use it at work?', a: 'You can, though a shorter list usually works better there. Pick two or three things that would change your week, and ask for those.' },
    ],
  },
  {
    id: 'burnt-out', name: 'Burnt out', says: 'I’ve got nothing left.',
    h1: 'You’ve got nothing left. Do the least you can here.',
    lead: 'No reading required. Two minutes of tapping tells you which stage of burnout sounds like yours, and what to stop doing first.',
    seoTitle: 'Burnt Out With Nothing Left? A 2-Minute Check and Easy First Steps', seoDescription: 'Free help for autistic, ADHD and AuDHD burnout: a two-minute stage check, a low spoon day kit to print, ready-written messages for work and friends, and guides.',
    tool: 'Burnout Stage Check', toolLine: 'See which stage you’re in, in 2 minutes.',
    free: ['low-spoon-day-kit', 'say-it-for-me', 'proof-jar', 'no-streak-habit-tracker'], guides: ['autistic-adhd-burnout-recovery', 'adhd-burnout', 'what-is-a-low-spoon-day', 'sensory-overload-at-work-adjustments', 'what-is-body-doubling-adhd'],
    needs: ['burnout', 'overwhelm', 'restless'], shop: 'For getting through today, then getting better', more: { href: '/adhd-burnout-tools', label: 'Pick by how today feels' },
    faq: [
      { q: 'Is this the same as being tired?', a: 'Tiredness usually lifts after rest. Burnout tends to hang on, and things you could normally do, like cooking, talking or answering a message, get much harder.' },
      { q: 'Is the check a diagnosis?', a: 'No. It’s a way to put words to how you are, so you can choose what to do next. If you’re worried about your health, please talk to a doctor.' },
    ],
  },
  {
    id: 'authors', name: 'Authors', says: 'I wrote 90,000 words and now I’m stuck on 150.',
    h1: 'Write your book blurb without wanting to throw the book away',
    lead: 'You know every scene, which is why the back cover is so hard. Answer a few short questions and get a blurb, a post and an easy answer to “so what’s it about?”.',
    seoTitle: 'Free Book Blurb Generator for Authors (Fiction and Non-Fiction)', seoDescription: 'Answer a few questions and get a back-cover blurb, a social post and a one-line answer to “what’s it about?”. Free, for fiction and non-fiction, no sign-up.',
    tool: 'Blurb Builder', toolLine: 'A few questions in, a blurb for the back of your book out.',
    free: ['say-what-you-do', 'website-launch-checklist', 'website-cost', 'proof-jar'], guides: ['author-website-what-to-include-before-launch', 'five-pages-every-small-business-website-needs'],
    needs: ['booklaunch', 'author', 'authorpress'], shop: 'For launching it',
    faq: [
      { q: 'How long should a book blurb be?', a: 'Around 100 to 200 words for the back cover or an online shop. The first two lines matter most, because that’s all people see before they tap to read more.' },
      { q: 'Should a blurb give away the ending?', a: 'No. Take people as far as the hard choice, then stop. Wanting to know what happens is the reason to buy it.' },
      { q: 'Does this use AI to write it?', a: 'No. It’s your own answers, put into shapes that work on real books. Nothing you type is sent anywhere.' },
    ],
  },
  {
    id: 'speakers', name: 'Speakers and podcasters', says: 'They’ve given me ten minutes. I’ve written forty.',
    h1: 'How long will your talk really take?',
    lead: 'Paste your script and see how many minutes it is out loud, with room to breathe. Then get an introduction somebody else can read out without mangling it.',
    seoTitle: 'Speech Time Calculator and Speaker Introduction Generator (Free)', seoDescription: 'Paste your script to see how many minutes it takes to say out loud, and what to cut to fit. Then get a speaker introduction for the host to read. Free, no sign-up.',
    tool: 'Out Loud', toolLine: 'How long your script takes to say, plus an introduction for the host.',
    free: ['say-what-you-do', 'website-launch-checklist', 'proof-jar', 'website-cost'], guides: ['five-pages-every-small-business-website-needs', 'how-much-does-a-website-cost'],
    needs: ['speaker', 'speakerpress', 'podcast'], shop: 'For getting booked',
    faq: [
      { q: 'How many words is a five-minute speech?', a: 'About 650 to 750 words at a comfortable pace. Most people speed up when they’re nervous, so aim for the lower number and enjoy the pauses.' },
      { q: 'How many words a minute do people speak?', a: 'Roughly 110 when it’s slow and careful, 140 in an ordinary talk, and 165 or more on a chatty podcast.' },
      { q: 'What makes a good speaker introduction?', a: 'It’s short, it says why you’re the person for this topic, and it’s easy for a stranger to read out. Send it to the host in writing, with how to say your name.' },
    ],
  },
  {
    // Anyone people book. Keep it broad: one trade is an example in here, never a shelf of its own.
    id: 'service-businesses', name: 'Service businesses', says: 'They want a price. That’s all they’ve told me.',
    h1: 'What to ask a new client before you say yes',
    lead: 'Therapist, cleaner, tutor, dog walker, photographer, the one who can fix anything. If people book you, this is for you. Pick your kind of work, tick what you need to know, and get a message that’s quick to answer.',
    seoTitle: 'Questions to Ask a New Client Before You Quote or Book (Free)', seoDescription: 'Pick your kind of work, from therapy and beauty to cleaning, tutoring, pets and events, and get a friendly message to send new clients before you quote or book.',
    tool: 'First Things First', toolLine: 'What to ask a new client before you give them a price or a date.',
    free: ['say-what-you-do', 'website-launch-checklist', 'website-cost', 'proof-jar'], guides: ['how-to-start-a-small-business-from-an-idea', 'five-pages-every-small-business-website-needs', 'how-much-does-a-website-cost'],
    needs: ['clients', 'money', 'systems'], shop: 'For running it like a business', more: { href: '/custom/kickstart', label: 'Or have it all set up for you' },
    faq: [
      { q: 'What should I ask a new client before I give a price?', a: 'What they need, where it is, when they need it by and roughly what they’d like to spend. Those four answers prevent most of the surprises, for them as well as you.' },
      { q: 'Should I charge by the hour or by the job?', a: 'People like a fixed number, so by the job is easier to say yes to. By the hour is safer when you can’t tell what you’ll find, like a repair in an old house. You can also charge for a first visit and price the rest after it.' },
      { q: 'What should a therapist ask before a first session?', a: 'Enough to know you’re a good fit and to make the first session comfortable: what they’d like help with in a line or two, how they’d like to meet, and when. Leave the detail for the session or a secure form, because ordinary email and texts aren’t the place for it.' },
      { q: 'What should I ask before quoting for a cleaning job?', a: 'How many rooms, when it last had a deep clean, who lives there (pets included) and how often they’d like you. For a big or first clean, see it before you price it, or ask for a two-minute video walk-round.' },
      { q: 'Should I put my prices on my website?', a: 'At least a “from” price. It saves you the messages that were never going to turn into a booking, and plenty of us would rather close the page than have to ask.' },
    ],
  },
  {
    id: 'coaches', name: 'Coaches and personal trainers', says: 'My clients only reply when it’s going well.',
    h1: 'Client check-in questions people really answer',
    lead: 'Tick two or three questions and get a friendly message to send. Nobody has to fill in a form, and nobody gets told off for a bad week.',
    seoTitle: 'Client Check-In Questions for Coaches and Personal Trainers (Free)', seoDescription: 'Pick a few questions and get a friendly client check-in message to copy and send. Free for coaches and online personal trainers, with no forms and no sign-up.',
    tool: 'Check-In Maker', toolLine: 'Tick a few questions, get a client check-in worth answering.',
    free: ['say-what-you-do', 'website-cost', 'website-launch-checklist', 'proof-jar'], guides: ['five-pages-every-small-business-website-needs', 'how-much-does-a-website-cost', 'how-to-start-a-small-business-from-an-idea'],
    needs: ['coach', 'fitness', 'clients'], shop: 'For finding clients, and keeping up with them',
    faq: [
      { q: 'How often should I check in with clients?', a: 'Weekly suits most people, on the same day each time so it’s expected. Fortnightly is better than a weekly one you both start to dread.' },
      { q: 'What if a client goes silent?', a: 'Send one easy question, and say that a bad week is fine to talk about. People often disappear because they think they’ve let you down.' },
    ],
  },
  {
    id: 'freelancers', name: 'Freelancers and VAs', says: 'It’s been three weeks and they still haven’t paid me.',
    h1: 'The awkward client email, already written',
    lead: 'Late invoices, “one tiny extra thing”, calls that could have been two lines. Pick what’s going on and get words that are firm, polite and still sound like a person.',
    seoTitle: 'Late Invoice Email Templates and Client Scripts for Freelancers (Free)', seoDescription: 'Polite emails for freelancers and virtual assistants: chase a late invoice, handle extra work, ask for a deposit or raise your prices. Pick a tone and copy. Free.',
    tool: 'The Awkward Client Email', toolLine: 'Late invoices, extra work and price rises, already written.',
    free: ['say-what-you-do', 'website-launch-checklist', 'website-cost', 'proof-jar'], guides: ['how-to-start-a-small-business-from-an-idea', 'five-pages-every-small-business-website-needs', 'how-much-does-a-website-cost'],
    needs: ['freelancer', 'clients', 'va', 'uneven'], shop: 'For the side of freelancing nobody warned you about',
    faq: [
      { q: 'When should I chase a late invoice?', a: 'The day after it’s due. One friendly line then is far easier than a cross email in three weeks, and most late payments are simply forgotten.' },
      { q: 'Can I charge for late payment?', a: 'Often, yes. It depends on where you are and what your contract says, so check the rules for your country and put it in writing before you start a job.' },
      { q: 'How do I say no to extra work without losing the client?', a: 'Say yes to the idea and put a price on it. “Happy to, here’s what it costs” keeps things friendly and lets them decide.' },
    ],
  },
  {
    id: 'makers', name: 'Makers and small shops', says: 'I can make it. Please don’t ask me to describe it.',
    h1: 'A product description that sounds like you made it',
    lead: 'You know what it’s made of, how long it took and who’d love it. Put that in, and get a title, a description and something to post.',
    seoTitle: 'Free Product Description Generator for Handmade Sellers and Small Shops', seoDescription: 'Answer six questions about what you make and get a title, a product description and a social post for your shop or Etsy listing. Free, in your own words.',
    tool: 'Describe It For Me', toolLine: 'A title, a description and a post for the thing you make.',
    free: ['say-what-you-do', 'website-cost', 'website-launch-checklist', 'proof-jar'], guides: ['how-to-start-a-small-business-from-an-idea', 'five-pages-every-small-business-website-needs', 'how-much-does-a-website-cost'],
    needs: ['shop', 'money', 'side'], shop: 'For the shop behind the thing you make',
    faq: [
      { q: 'What should a product description include?', a: 'Who it’s for, when they’d use it, what it’s made from, and the size. Size gets forgotten most, and it’s what people ask about first.' },
      { q: 'How long should it be?', a: 'Two or three short paragraphs. Put the most useful line first, as phones cut the rest off.' },
      { q: 'What about search engines?', a: 'Use the plain name of the thing in the title. People search for “stoneware mug”, so save the lovely name for the second half.' },
    ],
  },
  {
    id: 'creators', name: 'Content creators', says: 'I had one good idea. In October.',
    h1: 'Turn one idea into a week of posts',
    lead: 'You don’t need seven ideas. You need one you believe, said a few different ways. Fill in five lines and get Monday to the weekend.',
    seoTitle: 'Turn One Idea Into a Week of Content (Free Content Repurposing Tool)', seoDescription: 'Type in one idea and get a week of posts: a video hook, a question, a carousel, a story, a one-liner and an email. Free for creators, no sign-up.',
    tool: 'One Idea, One Week', toolLine: 'Type one idea, get six posts and an email.',
    free: ['say-what-you-do', 'proof-jar', 'website-launch-checklist', 'website-cost'], guides: ['five-pages-every-small-business-website-needs', 'how-to-start-a-small-business-from-an-idea'],
    needs: ['content', 'stream', 'podcast'], shop: 'For making it regularly',
    faq: [
      { q: 'Won’t people notice I’m repeating myself?', a: 'Hardly anyone sees every post, and the ones who do usually need to hear it more than once. Saying it a new way each time is what keeps it interesting.' },
      { q: 'How often should I post?', a: 'As often as you can keep up on a tired week. Three good posts you can manage beat seven you resent.' },
    ],
  },
  {
    id: 'weddings', name: 'Planning a wedding', says: 'How do I tell my aunt it’s no children?',
    h1: 'The awkward wedding messages, written for you',
    lead: 'No children, no plus-ones, no more opinions about the cake. Pick the one you’ve been putting off, choose how it should sound and send it.',
    seoTitle: 'Awkward Wedding Messages: No Kids, No Plus-One, Late RSVPs (Free Wording)', seoDescription: 'Kind, clear wording for the wedding messages nobody wants to write: adults only, no plus-ones, late RSVPs, money instead of gifts and more. Free to copy.',
    tool: 'The Awkward Wedding Message', toolLine: 'No children, no plus-ones, late replies: kind words for all of it.',
    free: ['say-it-for-me', 'no-streak-habit-tracker', 'low-spoon-day-kit', 'proof-jar'], guides: ['rejection-sensitivity-what-helps-in-the-moment'],
    needs: ['wedding', 'hen', 'party'], shop: 'For the rest of the planning',
    faq: [
      { q: 'When should we tell people it’s adults only?', a: 'With the invitation or before it. Parents need time to find a babysitter, and it stops them guessing from the names on the envelope.' },
      { q: 'What do we say if somebody argues?', a: 'Say it’s the same for everyone, thank them for understanding, and leave it there. You don’t owe anybody a longer reason.' },
      { q: 'How late can we chase replies?', a: 'Send a friendly nudge the day after your reply-by date. After a week, call them, or have someone who enjoys that sort of thing do it.' },
    ],
  },
  {
    id: 'parents-to-be', name: 'Baby on the way', says: 'Hang on. There are how many weekends left?',
    h1: 'How many weekends until the baby’s due?',
    lead: 'Put in your due date and what you’d like done. Each job gets its own weekend, some weekends are kept for lying down, and the last month is left alone.',
    seoTitle: 'Weekends Left Until Your Due Date: Free Baby Countdown Planner', seoDescription: 'Enter your due date and see how many weekends are left, with one job for each, rest weekends built in and the last month kept clear. Free, no sign-up.',
    tool: 'Weekends Left', toolLine: 'Your due date in, one job per weekend out, with rest built in.',
    free: ['say-it-for-me', 'low-spoon-day-kit', 'no-streak-habit-tracker', 'proof-jar'], guides: ['preparing-for-a-baby-on-a-budget', 'what-is-a-low-spoon-day'],
    needs: ['baby', 'home', 'health'], shop: 'For everything before they arrive',
    faq: [
      { q: 'Why is the last month empty?', a: 'Babies often arrive before or after their due date, and most people are tired by then. Finishing early means you’re ready either way.' },
      { q: 'What if I don’t get it all done?', a: 'A newborn needs somewhere safe to sleep, clothes, nappies, food and you. The rest can happen after, and people love being given a job.' },
      { q: 'Is my due date saved?', a: 'No. It stays on your device while the page is open and is never sent to us.' },
    ],
  },
  {
    id: 'students', name: 'Studying', says: 'I’ve highlighted everything, so now nothing’s highlighted.',
    h1: 'Work backwards from the exam',
    lead: 'Put in the date and your topics, with the worst ones first. You get a plan that goes over everything twice, with days off already in it.',
    seoTitle: 'Free Revision Timetable Maker: Work Backwards From Your Exam Date', seoDescription: 'Enter your exam date and topics and get a revision plan that covers each one twice, with days off built in. Free, made with ADHD and autistic brains in mind.',
    tool: 'Work Back From the Exam', toolLine: 'Exam date and topics in, a revision plan with days off out.',
    free: ['proof-jar', 'no-streak-habit-tracker', 'say-it-for-me', 'low-spoon-day-kit'], guides: ['what-is-body-doubling-adhd', 'how-to-choose-an-adhd-planner', 'new-year-plan-that-lasts'],
    needs: ['study', 'start', 'stay'], shop: 'For sitting down and doing it',
    faq: [
      { q: 'Why does each topic come round twice?', a: 'Coming back to something after a few days helps it stick far better than one long go. The second time, close the book and see what you can remember first.' },
      { q: 'What if I miss a day?', a: 'Use the next day off, or skip to the second round. You can also put in today’s date again and get a fresh plan. The old one won’t be cross.' },
      { q: 'How long should I revise for?', a: 'Shorter than you think. Try 20 to 30 minutes, a proper break, then one more. Stop while you still like yourself.' },
    ],
  },
  {
    id: 'money', name: 'Money that goes up and down', says: 'I’d ring them, but then I’d have to ring them.',
    h1: 'What to say when money’s tight',
    lead: 'For the bill you can’t pay yet, the friend who owes you, and the dinner you can’t afford. Pick one and copy the words. No phone calls.',
    seoTitle: 'What to Say When You Can’t Pay a Bill: Free Message Templates', seoDescription: 'Ready-written messages for awkward money moments: ask for more time to pay, set up a payment plan, get money back or tell a friend you can’t afford it. Free.',
    tool: 'Money, in Words', toolLine: 'Ask for more time, a refund, or the money you’re owed, without ringing anyone.',
    free: ['say-it-for-me', 'no-streak-habit-tracker', 'proof-jar', 'low-spoon-day-kit'], guides: ['how-to-budget-with-adhd', 'new-year-plan-that-lasts'],
    needs: ['uneven', 'calm', 'overview', 'debt'], shop: 'For knowing where you stand',
    faq: [
      { q: 'Will a company really give me more time?', a: 'Many will if you ask before the date, and it’s worth asking after it too. They would rather agree something than chase you. Get whatever you agree in writing.' },
      { q: 'What if I owe more than I can pay?', a: 'Talk to one of the services below. They’re charities and non-profits, they’ve heard it all before, and most of it can be done online.' },
    ],
    help: { title: 'If it’s more than one bill', line: 'Charities and non-profits that help people with debt. Any costs are on their own pages.', links: [
      { place: 'UK', name: 'StepChange', url: 'https://www.stepchange.org/' },
      { place: 'US', name: 'National Foundation for Credit Counseling', url: 'https://www.nfcc.org/' },
      { place: 'Canada', name: 'Credit Counselling Canada', url: 'https://creditcounsellingcanada.ca/' },
      { place: 'Australia', name: 'National Debt Helpline', url: 'https://ndh.org.au/' },
      { place: 'New Zealand', name: 'MoneyTalks', url: 'https://fincap.org.nz/moneytalks' },
    ] },
  },
];
export const personPath = (id: string) => `/shelf/for/${id}`;
