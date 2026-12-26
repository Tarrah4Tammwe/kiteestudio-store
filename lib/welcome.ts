import { sbAdmin } from './adminData';

// A short, per-product "start here" shown in the download email and on the
// thank-you page. First drafts live below; Tarrah edits them in Admin and the
// edits are stored in site_settings under "welcome:<slug>".
export type Welcome = { greeting: string; steps: string[]; tip: string };
export const WELCOME_PREFIX = 'welcome:';

const app = (name: string) => `On a computer or Android device, unzip the download and open ${name} in Chrome, Safari or Edge. On an iPhone or iPad, use the iPhone and iPad button instead. No account needed.`;
const bookmark = 'Bookmark it, or add it to your home screen, so it’s one tap away when you need it.';
const site = (file: string) => `Open ${file} in your browser, or use the iPhone and iPad button if you’re on one. The SiteFill™ editor loads by itself, so you can click any text or photo to change it.`;

const pressKit = (kind: 'author' | 'speaker'): Welcome => ({
  greeting: kind === 'author' ? 'Your press kit is ready. Let’s get your book in front of the right people.' : 'Your press kit is ready. Let’s get you booked.',
  steps: [
    site('the EDITABLE file'),
    kind === 'author' ? 'Add your bio, photo and book highlights, then your press contact details.' : 'Add your bio, photo and talk topics, then your booking contact details.',
    'Download your finished kit and send the link or file with every pitch.',
  ],
  tip: 'Stuck on anything? Send us a message from the link below and we’ll help.',
});

export const DEFAULT_WELCOME: Record<string, Welcome> = {
  'post-diagnosis-rebuild-kit': {
    greeting: 'Welcome. A late diagnosis is a lot, and you don’t have to sort it all out today.',
    steps: [app('the Rebuild Kit'), 'Start with the processing section only. Leave the rest for another day.', 'Do one prompt, then stop while it still feels okay. Come back when you have the spoons.'],
    tip: 'There’s no right order and no deadline. This is yours to go through at your own pace.',
  },
  'burnout-recovery-blueprint': {
    greeting: 'Welcome. Recovery starts with noticing, not fixing, so let’s keep today small.',
    steps: [app('the Blueprint'), 'Log how your energy feels today. One entry is enough for day one.', 'Check in again tomorrow. Patterns show up after a few days, not a few minutes.'],
    tip: 'Read How-To-Use.pdf when you have a quiet moment. It explains every section in plain words.',
  },
  'gym-tracker': {
    greeting: 'Let’s get your first session logged.',
    steps: [app('the Gym Tracker'), 'Add the exercises you actually do. You can always add more later.', 'Log today’s sets as you go, then watch your progress build week by week.'],
    tip: bookmark,
  },
  'the-executer': {
    greeting: 'Stuck? Good, that’s exactly what this is for.',
    steps: [app('The Executer'), 'Pick the kind of stuck you are right now. Be honest, there’s no wrong answer.', 'Follow the rescue steps it gives you, one at a time, until you’re moving.'],
    tip: bookmark,
  },
  'author-launch-kit': {
    greeting: 'Congratulations on the book. Let’s get the launch and the money organised.',
    steps: [app('the Author Launch Kit'), 'Read the Setup Guide first. It takes about 10 minutes.', 'Add your book and launch date, then log your first royalty or sale.'],
    tip: 'The Copy Prompt Guide has ready-made prompts for your launch posts and emails.',
  },
  'author-launch-kit-midnight-romantasy': {
    greeting: 'Congratulations on the book. Let’s get your launch organised.',
    steps: [app('the Author Launch Kit (Midnight Romantasy Edition)'), 'Pick where your kit saves, or look around the sample launch first.', 'Add your book and launch day. Your launch plan fills in its own dates.'],
    tip: 'Content calendar › Fill my launch posts schedules 13 launch posts for you in one tap.',
  },
  'author-launch-kit-cosy-paper': {
    greeting: 'Congratulations on the book. Let’s get your launch organised.',
    steps: [app('the Author Launch Kit (Cosy Paper Edition)'), 'Pick where your kit saves, or look around the sample launch first.', 'Add your book and launch day. Your launch plan fills in its own dates.'],
    tip: 'Content calendar › Fill my launch posts schedules 13 launch posts for you in one tap.',
  },
  'author-launch-kit-bold-booktok': {
    greeting: 'Congratulations on the book. Let’s get your launch organised.',
    steps: [app('the Author Launch Kit (Bold BookTok Edition)'), 'Pick where your kit saves, or look around the sample launch first.', 'Add your book and launch day. Your launch plan fills in its own dates.'],
    tip: 'Content calendar › Fill my launch posts schedules 13 launch posts for you in one tap.',
  },
  'cleaning-starter-kit': {
    greeting: 'Welcome. Let’s get the business side of your cleaning work under control.',
    steps: [app('the Cleaning Starter Kit'), 'Read the Quick Start guide (5 minutes).', 'Add your first client, then use the quote calculator for your next enquiry.'],
    tip: 'The Setup Guide covers every feature when you want to go deeper.',
  },
  'the-whole-picture': {
    greeting: 'Welcome. Let’s get your money into one calm view.',
    steps: [app('The Whole Picture'), 'Add your regular bills first. They’re the backbone of everything else.', 'Log this week’s spending, then do your first weekly check-in.'],
    tip: 'You can export your data any time, so it’s never locked in.',
  },
  'grounding-board': {
    greeting: 'This is for the moments when things start to feel like too much.',
    steps: [app('the Grounding Board'), bookmark, 'Try one grounding exercise now, while you’re calm, so it feels familiar when you need it.'],
    tip: 'How-To-Use.pdf explains each exercise if you want to know why it works.',
  },
  'social-battery-calculator': {
    greeting: 'Let’s find out how much charge you’ve really got.',
    steps: ['Open social-battery.html in Chrome, Safari or Edge. No install, no account.', 'Log what drained you and what recharged you this week.', 'Check your reading before you say yes to the next plan.'],
    tip: bookmark,
  },
  'body-double-focus-guardian': {
    greeting: 'Welcome. Starting is the hard part, so let’s make it easier.',
    steps: [app('Body Double & Focus Guardian'), 'Pick one small task you’ve been putting off.', 'Start a short session and let it keep you company until the timer ends.'],
    tip: 'The Setup Guide and Prompt Guide show you how to get the most from each session.',
  },
  'decision-spinner': {
    greeting: 'No more twenty minutes deciding what to have for lunch.',
    steps: ['Open Decision-Spinner.html in Chrome, Safari or Edge. No install, no account.', 'Add two or more options.', 'Spin, accept the answer, and get on with your day.'],
    tip: bookmark,
  },
  'fuel-log': {
    greeting: 'Let’s make tracking feel easy, not like homework.',
    steps: [app('Fuel Log'), 'Set your daily calorie and macro goals once. It takes about 2 minutes.', 'Log just today’s breakfast. That’s enough for day one.'],
    tip: bookmark,
  },
  'aura-grounding-mixer': {
    greeting: 'Welcome. Let’s build a soundscape that helps you settle.',
    steps: [app('the Aura Grounding Mixer'), 'Turn on one sound, then layer in a second.', 'Adjust the mix until it feels right, and save it for next time.'],
    tip: 'Headphones make a big difference. How-To-Use.pdf has more ideas for using it.',
  },
  'budget-compass': {
    greeting: 'Welcome. You don’t have to catch up on anything first.',
    steps: [app('Budget Compass'), 'Type in what’s in your account and when you’re next paid.', 'Add the bills due before then. The number in the middle is what you can spend today.'],
    tip: bookmark,
  },
  'feast-and-famine-income-tracker': {
    greeting: 'Welcome. Let’s see how many weeks you’re already covered for.',
    steps: [app('Feast & Famine'), 'Type in what you have now and what a normal week costs you.', 'Add anyone who owes you money. When they pay, the app splits it for you.'],
    tip: bookmark,
  },
  'penny-post-budget-planner': {
    greeting: 'Welcome. Everything has a place in here, and nothing moves without you.',
    steps: [app('Penny Post'), 'Tap “Set it up, 3 questions”. You’ll need your next payday, your balance and your bills.', 'Look at What happens next. If something needs you, it says so.'],
    tip: bookmark,
  },
  'coin-op-budget-game': {
    greeting: 'Welcome, player one. There’s nothing to catch up on.',
    steps: [app('Coin-Op'), 'Tap “Set it up, 3 questions”: when you’re paid, what you’ve got, and a bill or two.', 'Tap the coins you spend, then Need, Want or Oops. That’s the whole game.'],
    tip: bookmark,
  },
  'over-the-hump-income-tracker': {
    greeting: 'Welcome. Let’s find out how long you’re all right for.',
    steps: [app('Over the Hump'), 'Tap “Fill the hump, 4 questions”. Rough numbers are fine.', 'Read the date at the top. Then do the one thing, or rest.'],
    tip: bookmark,
  },
  'cleared-for-landing-job-tracker': {
    greeting: 'Welcome. Let’s get those jobs out of your head.',
    steps: [app('Cleared for Landing'), 'Tap “Open my airport, 4 questions”. Rough numbers are fine.', 'Tap “New job” for everything you’re working on, then do what the yellow card says.'],
    tip: bookmark,
  },
  'life-coach-website-template': {
    greeting: 'Your coaching site is ready to make yours.',
    steps: ['Read the Setup Guide first. It takes about 10 minutes.', site('the EDITABLE file'), 'Add your name, services and booking link, then download your finished site.'],
    tip: 'The Copy Prompt Guide helps you write your page copy fast.',
  },
  'freelancer-website-template': {
    greeting: 'Your freelancer site is ready to make yours.',
    steps: [site('the EDITABLE file'), 'Add your services, a few portfolio pieces and your contact details.', 'Download your finished site and put it online.'],
    tip: 'Stuck on anything? Send us a message from the link below and we’ll help.',
  },
  'author-website-template': {
    greeting: 'Your author site is ready to make yours.',
    steps: [site('the EDITABLE file'), 'Swap in your name, book covers and bio.', 'Download your finished site, put it online, then send us the link. We’d love to see it.'],
    tip: 'Stuck on anything? Send us a message from the link below and we’ll help.',
  },
  'author-premium-template': {
    greeting: 'Your full author platform is ready to make yours.',
    steps: ['Start with QUICK-START.pdf. It takes about 5 minutes.', site('the EDITABLE file'), 'Add your books, events and press, then follow the Hosting Guide to put it online.'],
    tip: 'The Customisation Guide covers colours, fonts and every premium section.',
  },
  'personal-trainer-website-template': {
    greeting: 'Your PT site is ready to make yours.',
    steps: [site('the EDITABLE file'), 'Add your services, client transformations and booking link.', 'Download your finished site and put it online.'],
    tip: 'Stuck on anything? Send us a message from the link below and we’ll help.',
  },
  'personal-trainer-premium-template': {
    greeting: 'Your premium PT site is ready to make yours.',
    steps: [site('the EDITABLE file'), 'Add your photo, programmes, FAQs and client results.', 'Download your finished site and put it online.'],
    tip: 'Stuck on anything? Send us a message from the link below and we’ll help.',
  },
  'podcast-website-template': {
    greeting: 'Your show’s new home is ready to make yours.',
    steps: ['Read SETUP-GUIDE.pdf first. It takes about 10 minutes.', site('the EDITABLE file'), 'Add your episodes, platform links and host bio, then follow the Hosting Guide to go live.'],
    tip: 'EPISODE-COPY-PROMPTS.txt helps you write episode descriptions in minutes.',
  },
  'shop-website-template': {
    greeting: 'Your shop site is ready to make yours.',
    steps: ['Read the Setup Guide first. It takes about 10 minutes.', site('the EDITABLE file'), 'Add your products and photos, then download your finished site.'],
    tip: 'The Copy Prompt Guide helps you write product descriptions that sell.',
  },
  'speaker-full-kit-bundle': {
    greeting: 'Your full speaker kit is here. Let’s get you looking booked.',
    steps: ['Read the Setup Guide first. It explains every piece in the kit.', site('the Speaker EDITABLE file'), 'Then fill in your media kit, one-sheet and bio. Each comes as an editable file plus a demo to copy from.'],
    tip: 'The Copy Prompt Guide helps you write your speaker bio and topics fast.',
  },
  // ── Added Dec 2026: every remaining product ──────────────────────────────
  'unmasking-roadmap': {
    greeting: 'Welcome. Unmasking is slow, careful work, and you set the pace.',
    steps: [app('the Unmasking Roadmap'), 'Start by noticing one place you mask. Just notice it, nothing to change yet.', 'Pick one small, safe step from your roadmap to try this week.'],
    tip: 'Everything stays on your device, so it’s private to you.',
  },
  'audhd-relationships-playbook': {
    greeting: 'Welcome. Relationships take a lot of translating, and this is here to help.',
    steps: [app('the Relationships Playbook'), 'Read the Right Now section first, so you know where to go in a hard moment.', 'Save one script that sounds like you, for the next time words won’t come.'],
    tip: bookmark,
  },
  'heat-wave-survival-trilogy': {
    greeting: 'Three tools for the three ways heat gets to you. Let’s get them ready before the next hot day.',
    steps: ['Unzip the download, or use the iPhone and iPad button if you’re on one. You’ll find three apps: Heat Fog, Heat Shutdown and Heat Sleep.', 'Open each one once, so you know where everything is.', 'Read the warning signs in Heat Shutdown Shield now, while you’re cool.'],
    tip: 'Each app has its own short guide in the download.',
  },
  'heat-fog-survival-kit': {
    greeting: 'For the days the heat turns your brain to soup.',
    steps: [app('the Heat Fog Survival Kit'), bookmark, 'Try the cooling break once now, so it’s familiar when the fog comes.'],
    tip: 'Pausing isn’t giving up. The app is built to remind you of that.',
  },
  'heat-shutdown-shield': {
    greeting: 'Let’s catch overload before it turns into shutdown.',
    steps: [app('the Heat Shutdown Shield'), 'Read through the warning signs and tick the ones you recognise in yourself.', bookmark],
    tip: 'The five-step reset works best when you’ve read it once on a calm day.',
  },
  'heat-sleep-reset': {
    greeting: 'For the nights the heat won’t let you switch off.',
    steps: [app('Heat Sleep Reset'), 'Add it to your phone’s home screen so it’s there at bedtime.', 'Tonight, try the wind-down timer and the breathing pacer. That’s all.'],
    tip: 'Can’t sleep anyway? The app has gentle reminders that rest still counts.',
  },
  'life-on-pause': {
    greeting: 'You’re here. That’s plenty for today.',
    steps: [app('Life on Pause'), 'Tap “Pause it all”, then tap whatever’s on you.', 'On a better day, open Set up and add your person and the foods you can usually manage.'],
    tip: 'Save it somewhere easy to reach before you need it. Your home screen is a good spot.',
  },
  'reduced-service': {
    greeting: 'You’ve been carrying a lot. Let’s make today smaller.',
    steps: [app('Reduced Service'), 'Tap everything that’s normally yours to do.', 'Choose today’s service. The board does the rest.'],
    tip: 'The handover sheet is worth filling in on a better day, a line at a time.',
  },
  'do-not-disturb': {
    greeting: 'Good evening. Your only plan is this room.',
    steps: [`${app('Do Not Disturb')}`, 'Tap Check in, and say what you’d like to stop thinking about.', 'Pick a room. Ring the bell when you’re bored.'],
    tip: 'Turn the sound up a little. The room with the cat has a real one.',
  },
  'dopamine-menu': {
    greeting: 'Hungry for something good? The belt’s already moving.',
    steps: [app('Dopamine Menu'), 'Tap a plate as it goes past, or tap “Surprise me”.', 'Add two or three of your own favourites in Menu.'],
    tip: 'Print the menu for the fridge. It helps on the days your phone is the problem.',
  },
  'rabbit-hole': {
    greeting: 'What are you into at the moment?',
    steps: [app('Rabbit Hole'), 'Type it in and tap Next. Trains, moss, that one TV show, anything.', 'Tap how long you’ve got. It gives you somewhere to start.'],
    tip: 'Before you finish, note where you’d got to. It’ll be the first thing you see next time.',
  },
  'fidget-tin': {
    greeting: 'Hands, meet things.',
    steps: [app('Fidget Tin'), 'Tap any toy. They’re all open from the start.', 'Or tap how you are, and it passes you one.'],
    tip: 'On the strings, tap “Loop what I play”. It’s even better on a tablet.',
  },
  'gentle-home-reset': {
    greeting: 'Welcome home. You only need to do one small thing today.',
    steps: [app('Gentle Home Reset'), 'Tap the rooms you have. The jobs are already filled in.', 'Say how much energy you’ve got, then do just the first tiny step.'],
    tip: 'Stopping after one job counts. The light in that room stays on for a week.',
  },
  'home-maintenance-tracker': {
    greeting: 'Let’s get every repair and appliance in one place.',
    steps: [app('the Home Maintenance Tracker'), 'Add the one repair that’s bugging you most right now, with a photo.', 'When you’re ready, use Email Landlord to send it in one tap.'],
    tip: 'Back up your data now and then. It’s one button in Settings.',
  },
  'debt-payoff-guide-tracker': {
    greeting: 'Welcome. Facing debt takes courage, and you’ve just started.',
    steps: [app('the Debt Payoff Tracker'), 'Add your debts one at a time. Rough numbers are fine to begin with.', 'Look at your debt-free date, then log each payment as you make it.'],
    tip: 'Read the guide when you have a quiet moment. It explains the payoff methods in plain words.',
  },
  'mindful-money-manager': {
    greeting: 'Welcome. This is about noticing, not judging.',
    steps: [app('the Mindful Money Manager'), 'Set a simple budget for this month. You can change it any time.', 'Next time you want to buy something, try the pause practice first.'],
    tip: bookmark,
  },
  'audhd-week-reset-system': {
    greeting: 'The week got away from you. That happens, and this is how you get it back.',
    steps: [app('the Week Reset System'), 'Start the reset flow and do just the first step: get everything out of your head.', 'Pick the three things that matter most this week. Everything else can wait.'],
    tip: bookmark,
  },
  'timetrue': {
    greeting: 'Let’s give your day the buffer time your brain actually needs.',
    steps: [app('TimeTrue'), 'Do a quick voice braindump of everything on your mind today.', 'Plan tomorrow with the buffer method and see how it feels.'],
    tip: bookmark,
  },
  'writers-block-focus-timer': {
    greeting: 'The blank page is the hardest part. Let’s make it smaller.',
    steps: [app('the Focus Timer'), 'Pick a short session. Ten minutes is plenty for a first go.', 'Write anything until the timer ends. Messy counts.'],
    tip: bookmark,
  },
  'exam-revision-sprint-timer': {
    greeting: 'Revision is easier in short sprints. Let’s set up your first one.',
    steps: [app('the Revision Sprint Timer'), 'Pick one topic and start one sprint. Just one.', 'Take the break when it tells you to. Breaks are part of the plan.'],
    tip: bookmark,
  },
  'content-calendar-generator': {
    greeting: 'Let’s turn your ideas into a real posting plan.',
    steps: [app('the Content Calendar Generator'), 'Add three to five content pillars: the topics you always come back to.', 'Generate your calendar, then tick posts off as they go out.'],
    tip: 'Start with a small plan you can keep up, then add more later.',
  },
  'plate-quest': {
    greeting: 'Welcome, adventurer. Your first quest is waiting.',
    steps: [app('Plate Quest'), 'Log one meal today. That’s your first quest done.', 'Check your badges at the end of the week.'],
    tip: 'No calorie shaming here. It’s about showing up, not being perfect.',
  },
  'wedding-week-planner': {
    greeting: 'Congratulations! Let’s make the big week calm.',
    steps: [app('the Wedding Week Planner'), 'Add your wedding party contacts first. Everything else links to them.', 'Fill in the day schedule hour by hour as plans firm up.'],
    tip: 'Keep your vows safe in the Vows section, away from prying eyes.',
  },
  'hen-shower-planner': {
    greeting: 'Let’s plan a celebration they’ll talk about for years.',
    steps: [app('the Hen & Shower Planner'), 'Add your guest list first.', 'Then set the budget and pick a few activities from the ideas list.'],
    tip: bookmark,
  },
  'bridal-party-coordinator': {
    greeting: 'Let’s get your whole wedding party on the same page.',
    steps: [app('the Bridal Party Coordinator'), 'Add each person and their role.', 'Give everyone their first task with a due date.'],
    tip: 'Store photos and documents in the Vault so they’re all in one place.',
  },
  'honeymoon-thank-you-wrap-up': {
    greeting: 'Congratulations! Let’s plan the fun part and tie up the loose ends.',
    steps: [app('the Wrap-Up planner'), 'Start the honeymoon itinerary, or log your first thank-you card.', 'Work through the name change checklist when you have a quiet hour.'],
    tip: 'Keep tickets and documents in the Vault so they’re easy to find.',
  },
  'wedding-budget-vendor-tracker': {
    greeting: 'Let’s see exactly where the wedding money is going.',
    steps: [app('the Wedding Budget Tracker'), 'Set your total budget, then split it into categories.', 'Add each vendor with their quote, and log deposits as you pay them.'],
    tip: 'Save contracts in the Vault so you can find them in a hurry.',
  },
  'holiday-budget-gift-planner': {
    greeting: 'Let’s make this season calmer on your wallet and your head.',
    steps: [app('the Holiday Planner'), 'Set your total budget and your currency.', 'Add everyone on your gift list, then tick off Bought, Wrapped and Sent as you go.'],
    tip: 'It works for any celebration, not just Christmas.',
  },
  'holiday-planner-pdf': {
    greeting: 'Your planner is ready to write on.',
    steps: ['Open the Tablet version in GoodNotes, Notability or any PDF app that takes a stylus.', 'Use the tabs to jump between pages. Everything is linked.', 'Start with the budget page, then your gift list.'],
    tip: 'On a computer? Use the Interactive version and type straight in.',
  },
  'holiday-planner-bundle': {
    greeting: 'You’ve got both: the app that does the maths and the planner you write on.',
    steps: ['Read the Start Here guide first. It shows which part to use for what.', app('the Holiday Planner app'), 'Open the PDF planner in your favourite note-taking app.'],
    tip: 'Each part has its own setup guide in the download.',
  },
  'clientflow-tracker': {
    greeting: 'Let’s get every client and project onto one board.',
    steps: [app('Clientflow'), 'Set your currency, then add your current clients.', 'Put each project on the board and log any invoice that’s still outstanding.'],
    tip: 'Back up your data now and then. It’s one button in Settings.',
  },
  'clientflow-tandem': {
    greeting: 'Clientflow, plus a body double for the boring bits.',
    steps: [app('Clientflow Tandem'), 'Set your currency, then add your current clients and projects.', 'When admin feels heavy, open the Focus Room and start a session.'],
    tip: 'Back up your data now and then. It’s one button in Settings.',
  },
  'postplanned': {
    greeting: 'Let’s plan your content without another subscription.',
    steps: [app('PostPlanned'), 'Add a few posts to this week’s calendar.', 'Drop your images in the media vault so they’re ready when you need them.'],
    tip: bookmark,
  },
  'business-idea-validator': {
    greeting: 'Let’s test the idea before you spend a penny on it.',
    steps: [app('the Idea Validator'), 'Describe your idea in one sentence.', 'Work through the prompts honestly. A “not yet” is useful too.'],
    tip: 'Come back and re-run it as you learn more about your customers.',
  },
  'business-launch-checklist': {
    greeting: 'Let’s get you ready to open your doors.',
    steps: [app('the Launch Checklist'), 'Skim the whole list once so nothing surprises you.', 'Tick off three easy items today to get some momentum.'],
    tip: 'Want a website for your launch? Our templates and custom builds are at kiteestudio.com.',
  },
  'client-onboarding-kit': {
    greeting: 'Let’s make onboarding the same, smooth process every time.',
    steps: [app('the Client Onboarding Kit'), 'Set up your onboarding steps once.', 'Run your next new client through it and tick each step off.'],
    tip: bookmark,
  },
  'freelance-business-starter': {
    greeting: 'Welcome. Let’s get the business side of freelancing sorted.',
    steps: [app('the Freelance Business Starter'), 'Work through the setup tracker one section at a time.', 'Don’t try to do it all today. One section a sitting is plenty.'],
    tip: 'Pair it with the Pricing Calculator to set rates that cover your costs.',
  },
  'pricing-calculator': {
    greeting: 'Let’s make sure your prices pay you properly.',
    steps: [app('the Pricing Calculator'), 'Add your real monthly costs, including the boring ones.', 'Set your target income and see what you need to charge.'],
    tip: 'Re-check your prices every few months, or whenever your costs change.',
  },
  'simple-bookkeeping': {
    greeting: 'Let’s see where your money actually stands.',
    steps: [app('Simple Bookkeeping'), 'Log this month’s income and expenses. Rough is fine to start.', 'Check your running totals once a week.'],
    tip: 'Back up your data now and then. It’s one button in Settings.',
  },
  'the-empress-full-life-planner': {
    greeting: 'Welcome to your planner. Seven rooms, all yours.',
    steps: [app('The Empress'), 'Walk through each room once to see what’s there.', 'Pick one room to set up today. The rest can wait.'],
    tip: 'Read the Setup Guide when you want to go deeper.',
  },
  'bramble-and-ink-wildwood-almanac': {
    greeting: 'Welcome to the Wildwood. Seven rooms, all yours.',
    steps: [app('Bramble & Ink'), 'Wander through each room once to see what’s there.', 'Pick one room to set up today. The rest can wait.'],
    tip: 'Read the Setup Guide when you want to go deeper.',
  },
  'audhd-life-os': {
    greeting: 'Welcome. This runs on capacity, not willpower, so start small.',
    steps: [app('the AuDHD Life OS'), 'Explore the sample data first, then clear it when you’re ready.', 'Start with the Today Anchor and the Brain Dump Inbox. Leave the other tabs for later.'],
    tip: 'The setup guide and AI prompt guide are in the download when you want them.',
  },
  'overthinkers-everything-planner': {
    greeting: 'Welcome. Your thoughts finally have somewhere to land.',
    steps: [app('the Overthinker’s Planner'), 'Hide any modules you don’t need yet. Less is more.', 'Start with the journal or the focus timer, whichever feels lighter today.'],
    tip: 'Light and dark mode are both in Settings.',
  },
  'type-a-ultimate-dream-planner': {
    greeting: 'Welcome. Everything in its place, finally.',
    steps: [app('the Ultimate Dream planner'), 'Add your name so the dashboard greets you, then look through the example data.', 'Clear the examples and set up the module you’ll use most.'],
    tip: 'You can import your existing calendar as an .ics file.',
  },
  'vision-board-builder': {
    greeting: 'Let’s build a board you’ll actually want to look at.',
    steps: [app('the Vision Board Builder'), 'Pick your aesthetic.', 'Start with This Year: add a few photos and words that feel like you.'],
    tip: 'Each board has its own journal, for the why behind the picture.',
  },
  'haven-journal': {
    greeting: 'A private, gentle place for the days between appointments.',
    steps: [app('Haven Journal'), 'Do today’s check-in. It takes about a minute.', 'Add your meds and treatments to the care plan when you have the energy.'],
    tip: 'Before an appointment, print the visit brief so you don’t have to remember everything.',
  },
  'dog-eared-reading-log': {
    greeting: 'Welcome to your stack. Let’s get your books on the shelf.',
    steps: [app('Dog-Eared'), 'Import your Goodreads library, or add the book you’re reading now.', 'Put your next few reads in Up Next.'],
    tip: 'Night Owl and Golden Hour themes are both in Settings.',
  },
  'ex-libris-reading-tracker': {
    greeting: 'Welcome to the library. The candles are lit.',
    steps: [app('Ex Libris'), 'Import your Goodreads library, or place your current book on the Reading Table.', 'Add a line of marginalia when a passage stays with you.'],
    tip: 'Prefer it brighter? Switch to By Daylight in Settings.',
  },

  // Website templates
  'speaker-website-template': {
    greeting: 'Your speaker site is ready to make yours.',
    steps: [site('the EDITABLE file'), 'Add your topics, showreel and press mentions.', 'Download your finished site and put it online.'],
    tip: 'Stuck on anything? Send us a message from the link below and we’ll help.',
  },
  'author-website-velvetheat-template': {
    greeting: 'Your VelvetHeat author site is ready to make yours.',
    steps: [site('the EDITABLE file'), 'Add your books, your story and any upcoming events.', 'Download your finished site and put it online.'],
    tip: 'Stuck on anything? Send us a message from the link below and we’ll help.',
  },
  'virtual-assistant-website-template': {
    greeting: 'Your VA site is ready to make yours.',
    steps: [site('the EDITABLE file'), 'Add your services, how you work and a couple of testimonials.', 'Download your finished site and put it online.'],
    tip: 'Stuck on anything? Send us a message from the link below and we’ll help.',
  },

  // Press kits
  'author-press-kit-velvetheat': pressKit('author'),
  'author-press-kit-noir-blush-template': pressKit('author'),
  'author-press-kit-forest-ink-template': pressKit('author'),
  'author-press-kit-midnight-plum-template': pressKit('author'),
  'author-press-kit-editorial-noir-template': pressKit('author'),
  'author-press-kit-warm-paper-template': pressKit('author'),
  'author-press-kit-modern-minimal-template': pressKit('author'),
  'author-press-kit-fullbleed-editorial-template': pressKit('author'),
  'author-press-kit-zine-collage-template': pressKit('author'),
  'speaker-press-kit-template': pressKit('speaker'),
  'speaker-press-kit-obsidian-coral-template': pressKit('speaker'),
  'speaker-press-kit-forest-amber-template': pressKit('speaker'),
  'speaker-press-kit-dusk-violet-template': pressKit('speaker'),
  'speaker-press-kit-bold-authority-template': pressKit('speaker'),
  'speaker-press-kit-warm-grounded-template': pressKit('speaker'),
  'speaker-press-kit-clean-corporate-template': pressKit('speaker'),
  'speaker-press-kit-split-portrait-template': pressKit('speaker'),
  'speaker-press-kit-brutalist-poster-template': pressKit('speaker'),
};

export function cleanWelcome(raw: unknown): Welcome | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const steps = Array.isArray(r.steps) ? r.steps.map(s => str(s, 400)).filter(Boolean).slice(0, 5) : [];
  const w = { greeting: str(r.greeting, 400), steps, tip: str(r.tip, 400) };
  return w.greeting || w.steps.length || w.tip ? w : null;
}

// The saved version if Tarrah edited it, else the draft, else nothing.
export async function getWelcome(slug: string): Promise<{ welcome: Welcome | null; edited: boolean }> {
  const { data } = await sbAdmin.from('site_settings').select('value').eq('key', WELCOME_PREFIX + slug).maybeSingle();
  if (data?.value) {
    try {
      const v = JSON.parse(String(data.value));
      if (v && v.off) return { welcome: null, edited: true };
      const w = cleanWelcome(v);
      if (w) return { welcome: w, edited: true };
    } catch { /* fall through to the draft */ }
  }
  return { welcome: DEFAULT_WELCOME[slug] || null, edited: false };
}

export async function saveWelcome(slug: string, w: Welcome | null) {
  const value = w ? JSON.stringify(cleanWelcome(w) || { off: true }) : JSON.stringify({ off: true });
  return sbAdmin.from('site_settings').upsert({ key: WELCOME_PREFIX + slug, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
}

export async function resetWelcome(slug: string) {
  return sbAdmin.from('site_settings').delete().eq('key', WELCOME_PREFIX + slug);
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// Email block, styled to match the delivery email.
export function welcomeHtml(w: Welcome | null) {
  if (!w) return '';
  const steps = w.steps.map((s, i) => `<tr><td style="vertical-align:top;padding:0 12px 10px 0;font-family:'Courier New',monospace;font-size:11px;color:#D4AF37;">0${i + 1}</td><td style="padding:0 0 10px;font-size:15px;line-height:1.6;color:#F0E8D8;">${esc(s)}</td></tr>`).join('');
  return `<div style="border:1px solid #2A2A2A;padding:22px 22px 12px;margin:0 0 28px;">
    <div style="font-family:'Courier New',monospace;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#D4AF37;margin-bottom:12px;">Start here</div>
    ${w.greeting ? `<p style="font-size:16px;line-height:1.6;margin:0 0 14px;">${esc(w.greeting)}</p>` : ''}
    ${steps ? `<table style="border-collapse:collapse;margin:0 0 6px;">${steps}</table>` : ''}
    ${w.tip ? `<p style="font-size:13px;line-height:1.6;color:#8A7060;margin:0 0 10px;">✦ ${esc(w.tip)}</p>` : ''}
  </div>`;
}
