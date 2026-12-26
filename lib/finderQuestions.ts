// The questions "Help me choose" asks once it knows roughly what someone wants.
// Each one is about their situation, and every answer points at the products
// that suit it, best first, with a line that ties the product to what they said.
//
// Adding a product: give it a line under the answer it suits. Slugs that aren't
// on sale are skipped, answers with nothing on sale are hidden, and a question
// with fewer than two answers left isn't asked. Run `npm run check:finder`.
import type { RealFormat, RealStyle } from './hear';

/** [slug, why it suits someone who gave this answer] */
export type Lean = [string, string];
export type Custom = 'website' | 'app' | 'kickstart';
export type Answer = {
  id: string;            // unique, and used in the page address, so don't rename
  label: string;         // in their voice
  hint?: string;
  lean: Lean[];
  set?: { format?: RealFormat; style?: RealStyle; energy?: 1 | 2 | 3 };
  custom?: Custom;       // work we do for them, shown above the products
  then?: string;         // the question that follows from this answer
  hear?: RegExp;         // they already typed it, so don't ask. Tested on plain(text).
  exact?: boolean;       // anything else we'd show for this need would be the wrong thing
  none?: boolean;        // we don't make one: say so
};
export type Question = { id: string; title: string; answers: Answer[] };

/** Keyed by need id (lib/productFinder.ts), plus the ones that only follow an answer. */
export const QUESTIONS: Record<string, Question> = {
  // ─── Money ────────────────────────────────────────────────────────────────
  debt: { id: 'debt', title: 'What makes the debt hard to shift?', answers: [
    { id: 'debt-order', label: 'There are several and I don’t know which to pay first', lean: [['debt-payoff-guide-tracker', 'Put every debt in and it gives you the order to pay them, with a payoff date for each.'], ['the-whole-picture', 'It shows your debts next to your bills, so you can see what’s spare to throw at them.']] },
    { id: 'debt-spend', label: 'I keep spending, so it creeps back up', hear: / (impuls\w*|keep (spending|buying)|overspend\w*|shopping addict\w*) /, lean: [['mindful-money-manager', 'It puts a pause before each buy, and shows you when and why the spending happens.'], ['debt-payoff-guide-tracker', 'Log the urge to spend and send that money to the debt instead.']] },
    { id: 'debt-look', label: 'I can’t face looking at the total', lean: [['neurodivergent-budget-tracker', 'It opens on one number that’s safe to spend, so you don’t have to start with the total.'], ['budget-compass', 'You only need today’s number to begin. The rest can wait until you’re ready.']] },
    { id: 'debt-left', label: 'After bills, there’s hardly anything left', lean: [['the-whole-picture', 'Bills come off first, so you can see what’s truly left and what could go to the debt.'], ['debt-payoff-guide-tracker', 'It works out a real payoff date for each one, so even a small amount has an end in sight.']] },
  ] },
  overview: { id: 'overview', title: 'When the money’s gone, what usually happened?', answers: [
    { id: 'over-small', label: 'Lots of little things I don’t remember buying', lean: [['mindful-money-manager', 'The little buys are the ones it’s made for: note them as they happen and it shows you the pattern.'], ['coin-op-budget-game', 'You get coins for the day and tap the ones you spend, so small things can’t slip by.']] },
    { id: 'over-bills', label: 'A bill I’d forgotten about', lean: [['the-whole-picture', 'It knows which bills are coming and takes them off before it tells you what you can spend.'], ['penny-post-budget-planner', 'Every bill gets its own place on payday, so it’s already covered when it arrives.']] },
    { id: 'over-payday', label: 'It goes in the first week after payday', lean: [['budget-compass', 'Payday money gets turned into a number for each day, so week one can’t eat week four.'], ['coin-op-budget-game', 'It hands you today’s coins, not the whole month’s.'], ['neurodivergent-budget-tracker', 'It gives you one safe-to-spend number, so payday doesn’t look like more than it is.']] },
    { id: 'over-none', label: 'No idea. I’ve never kept track', lean: [['the-whole-picture', 'Good place to begin: spending, bills and savings on one screen, with one safe number at the top.'], ['budget-compass', 'It starts from today, so there’s nothing to catch up on first.'], ['neurodivergent-budget-tracker', 'One front page, one number, and you add to it when you can.']] },
  ] },
  calm: { id: 'calm', title: 'What’s the worst part about dealing with money?', answers: [
    { id: 'calm-open', label: 'Opening the banking app', lean: [['budget-compass', 'Made for people who haven’t looked in weeks. It asks for very little and gives you one number back.'], ['neurodivergent-budget-tracker', 'You see one calm number first, and only open the rest when you want to.'], ['the-whole-picture', 'Its money check-in has room to get the worry out of your head first.']] },
    { id: 'calm-guilt', label: 'The guilt after I’ve spent', lean: [['mindful-money-manager', 'There’s a journal for the feelings behind the spending, and it never tells you off.'], ['penny-post-budget-planner', 'Fun money gets its own place, so spending it is part of the plan.']] },
    { id: 'calm-sums', label: 'Numbers make my head swim', lean: [['neurodivergent-budget-tracker', 'It does the sums and hands you a single number.'], ['coin-op-budget-game', 'There’s no maths at all. You tap coins.'], ['the-whole-picture', 'It adds everything up for you and shows it as jars and a mountain, not rows of figures.']] },
    { id: 'calm-future', label: 'Worrying whether I’ll be OK next month', lean: [['the-whole-picture', 'Bills and savings are set aside first, so you can see that next month is covered.'], ['over-the-hump-income-tracker', 'It gives you the date your money lasts until, which is easier to live with than a vague dread.']] },
  ] },
  uneven: { id: 'uneven', title: 'What trips you up most when income jumps about?', answers: [
    { id: 'une-gap', label: 'Not knowing how long the money will last', lean: [['feast-and-famine-income-tracker', 'It turns what you’ve earned into weeks you’re covered for.'], ['over-the-hump-income-tracker', 'It gives you the exact date your money lasts until, even if nothing else comes in.'], ['the-whole-picture', 'Good months go into jars, so there’s something set aside for the thin ones.']] },
    { id: 'une-streams', label: 'It comes from several places and I lose track', lean: [['multi-income-profit-tracker', 'Each income stream gets its own line, with fees and refunds taken off, so you see what each one really earns.'], ['cleared-for-landing-job-tracker', 'Every job stays in sight until it’s paid.']] },
    { id: 'une-tax', label: 'Tax time catches me out', lean: [['multi-income-profit-tracker', 'It keeps a tax summary for each quarter, so it’s done as you go.'], ['feast-and-famine-income-tracker', 'Tax comes off each job before it counts as yours.'], ['simple-bookkeeping', 'Money in, money out and what’s left, ready when you need it.']] },
    { id: 'une-chase', label: 'Waiting on people to pay me', lean: [['cleared-for-landing-job-tracker', 'It tells you which job to chase next, and keeps it on screen until the money lands.'], ['freelance-business-starter', 'Its invoice log comes with polite reminders you can copy and send.'], ['clientflow-tracker', 'Paid, overdue and outstanding are all on one board.']] },
  ] },
  season: { id: 'season', title: 'How do you like to plan the big spending season?', answers: [
    { id: 'sea-sums', label: 'Do the adding up for me', lean: [['holiday-budget-gift-planner', 'Every gift, card and food shop goes in one file and the totals look after themselves.'], ['holiday-planner-bundle', 'The app half does all the adding up.']] },
    { id: 'sea-pen', label: 'I like writing lists by hand', set: { format: 'pen' }, lean: [['holiday-planner-pdf', 'Fourteen pages to write on with your stylus, with room for 48 gifts.'], ['holiday-planner-bundle', 'You get the handwritten planner, and an app for the totals.']] },
    { id: 'sea-all', label: 'It’s the whole year I need to get ahead of', lean: [['the-whole-picture', 'Put a little aside each month, so December is already paid for when it comes.'], ['debt-payoff-guide-tracker', 'If last Christmas is still on the card, this gives you the date it’ll be gone.']] },
  ] },
  side: { id: 'side', title: 'What would you most like to know about your business money?', answers: [
    { id: 'side-kept', label: 'What I actually keep after fees and costs', lean: [['multi-income-profit-tracker', 'It matches costs and fees to each income stream, so you see what you really kept.'], ['simple-bookkeeping', 'Income, expenses and what’s left, all on one page.']] },
    { id: 'side-price', label: 'Whether I’m charging enough', lean: [['pricing-calculator', 'Put in your costs and hours and it tells you what the price needs to be.'], ['freelance-business-starter', 'It works back from the income you want to the hourly rate that gets you there.']] },
    { id: 'side-books', label: 'That my books are in order', lean: [['simple-bookkeeping', 'Money in and out by category, without needing accounting software.'], ['multi-income-profit-tracker', 'It adds up each quarter for tax while you go.']] },
    { id: 'side-owed', label: 'Who still owes me', lean: [['cleared-for-landing-job-tracker', 'Each job stays on screen until it’s paid.'], ['clientflow-tracker', 'Invoices show as paid, overdue or outstanding, next to the job they’re for.'], ['freelance-business-starter', 'It logs your invoices and gives you reminders to copy.']] },
  ] },

  // ─── Energy ───────────────────────────────────────────────────────────────
  burnout: { id: 'burnout', title: 'What’s making it hard to rest?', answers: [
    { id: 'bur-people', label: 'People still need me', hint: 'Children, family, someone you look after', hear: / (kids|children|my (mum|dad|son|daughter|baby|family)|carer|caring for|look(ing)? after) /, lean: [['reduced-service', 'It takes the jobs only you do and gives each one an easier version for today, plus a handover sheet if someone can step in.'], ['life-on-pause', 'For the hours you do get: it sorts what can wait and writes the messages for you.']] },
    { id: 'bur-work', label: 'Work keeps coming', hear: / (my (job|boss|manager)|at work|work is|workload|colleagues) /, lean: [['life-on-pause', 'It has the message to work already written, and helps you spot what truly can’t wait.'], ['reduced-service', 'It cuts the everyday jobs down, so work isn’t taking the last of you.'], ['burnout-recovery-blueprint', 'Check your energy once a day and get a small plan that matches it.']] },
    { id: 'bur-still', label: 'I can’t sit still, even when I’m shattered', lean: [['do-not-disturb', 'A hotel room with a view and room service, so there’s something to look at while your body stops.'], ['fidget-tin', 'It keeps your hands busy with goo, sand and zips while the rest of you lies down.'], ['aura-grounding-mixer', 'Mix some brown noise and doodle in light while you listen. It counts as resting.']] },
    { id: 'bur-nothing', label: 'I’ve got nothing left at all', lean: [['life-on-pause', 'You barely have to type. It pauses what can wait and writes to people for you.'], ['dopamine-daily-low-spoon-day-planner', 'If a pen is easier than a screen, these pages ask for very little.'], ['aura-grounding-mixer', 'Press play and lie down. That’s all it needs from you.']], set: { energy: 1 } },
    { id: 'bur-back', label: 'I’m coming out of it and scared of doing too much', lean: [['burnout-recovery-blueprint', 'It goes by the energy you have that day, so you build back at your own speed.'], ['dopamine-daily-burnout-recovery-planner', 'Undated pages for slow days, so a week off never leaves gaps.'], ['post-diagnosis-rebuild-kit', 'If a diagnosis came with the burnout, this helps you rebuild in a shape that fits.']] },
  ] },
  overwhelm: { id: 'overwhelm', title: 'When it gets too much, what does it feel like?', answers: [
    { id: 'ovw-noise', label: 'Everything is too loud and too bright', lean: [['aura-grounding-mixer', 'You choose the sound and drown out the rest: brown noise, a low hum, whatever settles you.'], ['grounding-board', 'Tap how you feel and it takes you through it step by step, with sounds to mix.']] },
    { id: 'ovw-panic', label: 'My heart races and I can’t think', lean: [['grounding-board', 'Tap how you feel and it walks you through it, with breathing patterns to follow.'], ['aura-grounding-mixer', 'Something slow to listen to and watch until your breathing catches up.']] },
    { id: 'ovw-words', label: 'I go silent and can’t explain myself', hear: / (shut ?down|nonverbal|non verbal|cant (talk|speak)|go mute) /, lean: [['grounding-board', 'It keeps your scripts ready for when talking is too hard, and has a sketchpad for when words won’t come.'], ['heat-shutdown-shield', 'It helps you spot the early signs, so you can step out before a shutdown.']] },
    { id: 'ovw-people', label: 'It’s mostly after being around people', lean: [['social-battery-calculator', 'See what drained you and roughly how long you’ll need to recover, before you say yes to the next thing.'], ['aura-grounding-mixer', 'For the drive home: a sound you’ve mixed yourself.']] },
    { id: 'ovw-list', label: 'It’s the size of the to-do list', lean: [['audhd-week-reset-system', 'It holds the week to seven tasks. Everything else goes in a pile for later.'], ['life-on-pause', 'It asks what can wait, and most of it can.'], ['the-executer', 'It ignores the list and gives you one tiny step.']] },
  ] },
  restless: { id: 'restless', title: 'What are you after when you’re restless?', answers: [
    { id: 'res-hands', label: 'Something for my hands', hear: / (fidget\w*|stim(s|ming)?|hands) /, lean: [['fidget-tin', 'Goo, poppers, sand and zips, with proper sounds and nothing to win.'], ['luminafolio', 'Charcoal, pencil and wash to scribble with, and rain in the background.']] },
    { id: 'res-idea', label: 'An idea of what to do', lean: [['dopamine-menu', '146 good things to do go past on little plates, so you grab one instead of thinking one up.'], ['decision-spinner', 'Put in your options, spin, and notice how you feel about what it lands on.']] },
    { id: 'res-deep', label: 'To get properly lost in something', lean: [['rabbit-hole', 'Type what you’re into and it finds you a way in, then nudges you when your time’s up.'], ['fidget-tin', 'It has instruments you can pluck, loop and play over.']] },
    { id: 'res-rest', label: 'To rest, but resting is boring', lean: [['do-not-disturb', 'Rest with a view: check in, pick a place and order room service.'], ['aura-grounding-mixer', 'Draw with light while your own mix of sound plays.'], ['mists-focus-companion', 'A small forest creature to sit with for ten minutes.']] },
    { id: 'res-scroll', label: 'To stop scrolling my phone', hear: / (doom ?scroll\w*|scrolling|on my phone) /, lean: [['dopamine-menu', 'Same quick hit of choice as scrolling, but you end up doing something you like.'], ['fidget-tin', 'There are 90 off-screen things for your hands to do, as well as the ones on it.']] },
  ] },
  social: { id: 'social', title: 'Which bit of being around people costs you most?', answers: [
    { id: 'soc-yes', label: 'I say yes, then dread it', lean: [['social-battery-calculator', 'Check your charge before you answer, and see what the plan will cost you.'], ['life-on-pause', 'If you need to cancel, the kind message is already written.']] },
    { id: 'soc-mask', label: 'Acting normal is exhausting', hear: / (unmask\w*|mask(s|ing)?|act(ing)? normal) /, lean: [['unmasking-roadmap', 'It helps you work out who it feels safe to drop the act with, and how to start small.'], ['social-battery-calculator', 'It shows you which people and places take the most out of you.']] },
    { id: 'soc-close', label: 'It’s the people closest to me', hint: 'Misunderstandings, rows, feeling rejected', hear: / (partner|husband|wife|boyfriend|girlfriend|arguments?|rejection) /, lean: [['audhd-relationships-playbook', 'It has scripts for the hard conversations, and a log for when rejection hits.'], ['unmasking-roadmap', 'A map of the people in your life and how safe each one feels.']] },
    { id: 'soc-after', label: 'I need days to recover afterwards', lean: [['social-battery-calculator', 'It estimates how long you’ll need, so you can keep that time free.'], ['burnout-recovery-blueprint', 'If recovery days are piling up, this helps you look at the bigger picture of your energy.']] },
  ] },
  diagnosis: { id: 'diagnosis', title: 'Where are you with it?', answers: [
    { id: 'dia-wonder', label: 'I’m wondering, or waiting to be assessed', lean: [['unmasking-roadmap', 'It helps you notice where you’ve been masking, whether or not you have a letter yet.'], ['audhd-daily-weekly-planner', 'A planner made for how these brains work. You don’t need a diagnosis to use one.']] },
    { id: 'dia-new', label: 'I’ve just found out and it’s a lot', lean: [['post-diagnosis-rebuild-kit', 'Made for these months: it helps you look back, make sense of it, then change things one at a time.'], ['grounding-board', 'For the days when it all lands at once.']] },
    { id: 'dia-tell', label: 'I don’t know how to tell people', lean: [['audhd-relationships-playbook', 'It has words you can borrow for telling people and asking for what you need.'], ['unmasking-roadmap', 'Work out who feels safe to tell first.']] },
    { id: 'dia-live', label: 'I’ve known a while. I want my days to fit', lean: [['audhd-life-os', 'Plan by capacity: tasks have an energy cost, and there’s a page for low days.'], ['audhd-daily-weekly-planner', 'Undated pages with your sensory and social batteries built in.'], ['post-diagnosis-rebuild-kit', 'Small check-ins that show what’s changing.']] },
  ] },
  heat: { id: 'heat', title: 'What does the heat do to you?', answers: [
    { id: 'heat-fog', label: 'My brain stops working', lean: [['heat-fog-survival-kit', 'A guided cooling break for when you can’t think, and a check for when fog turns into something worse.'], ['heat-wave-survival-trilogy', 'The fog kit is in here, along with the ones for overload and sleep.']] },
    { id: 'heat-over', label: 'I get overloaded and snappy, or shut down', lean: [['heat-shutdown-shield', 'It lists the early signs and gives you reset steps for wherever you are.'], ['heat-wave-survival-trilogy', 'You get the overload shield plus the fog and sleep apps.']] },
    { id: 'heat-sleep', label: 'I can’t sleep', lean: [['heat-sleep-reset', 'A wind-down for hot nights and eight ways back to sleep.'], ['heat-wave-survival-trilogy', 'The sleep app comes with two more for the daytime.']] },
    { id: 'heat-all', label: 'All of it', lean: [['heat-wave-survival-trilogy', 'All three together, and it costs less than buying them one by one.']] },
  ] },

  // ─── Getting things done ──────────────────────────────────────────────────
  start: { id: 'start', title: 'What happens when you try to start?', answers: [
    { id: 'sta-freeze', label: 'I know what to do and still can’t move', lean: [['the-executer', 'You tell it which kind of stuck you are, from “body like lead” to “wall of dread”, and it gives you one small reset and one tiny step.'], ['body-double-focus-guardian', 'Someone at the next desk can be enough to get you moving.']] },
    { id: 'sta-alone', label: 'I’m fine if someone’s with me', hear: / (body doubl\w*|on my own|alone) /, lean: [['body-double-focus-guardian', 'A buddy works at the next desk, without you having to ring a real person.'], ['mists-focus-companion', 'A forest creature keeps you company while you both get on with it.'], ['clientflow-tandem', 'If it’s client work you put off, this has a focus room built in.']] },
    { id: 'sta-choose', label: 'I can’t decide what to do first', hear: / (cant (decide|choose)|decisions?|indecisi\w*) /, lean: [['decision-spinner', 'It picks for you, then asks how that feels, which is often how you find out what you wanted.'], ['audhd-week-reset-system', 'Seven tasks at most for the week, so there’s less to choose from.'], ['the-executer', 'It narrows it to one small step.']] },
    { id: 'sta-big', label: 'The job feels too big', lean: [['the-executer', 'It only ever asks for the first tiny step.'], ['sidequest-planner', 'Big things get broken into stages, with three small quests a day.']] },
    { id: 'sta-dull', label: 'It’s boring and my brain says no', lean: [['quest-log-planner', 'Your week becomes a pixel game, and the job you’re dodging is the boss fight.'], ['mists-focus-companion', 'Ten cosy minutes with a companion makes dull jobs bearable.'], ['dopamine-menu', 'Pick a treat for afterwards from 146 of them.']] },
  ] },
  stay: { id: 'stay', title: 'What pulls you away?', answers: [
    { id: 'sty-noise', label: 'Noise, or too much silence', lean: [['aura-grounding-mixer', 'Mix a background your brain can settle into: brown noise, binaural beats or a low hum.'], ['body-double-focus-guardian', 'Seven sounds to layer, and somebody working beside you.']] },
    { id: 'sty-drift', label: 'I drift off without noticing', lean: [['body-double-focus-guardian', 'You work in timed sessions with a buddy beside you, and there’s help for when you drift.'], ['mists-focus-companion', 'Short sessions from ten minutes, so there’s less time to wander.']] },
    { id: 'sty-ideas', label: 'New ideas keep popping up', lean: [['body-double-focus-guardian', 'There’s a place to empty your head without leaving the session.'], ['audhd-week-reset-system', 'Ideas go in a capture zone to sort later, so you can carry on.']] },
    { id: 'sty-hyper', label: 'I can focus, just never on the right thing', lean: [['dopamine-daily-hyperfocus-mode-planner', 'It has a log for the deep dives and one main task a day to come back to.'], ['rabbit-hole', 'Give the deep dive its own time, with a way out, so it stops eating the rest.']] },
    { id: 'sty-write', label: 'I’m writing, and the page stays blank', lean: [['writers-block-focus-timer', 'Freewrite, focus and edit sessions with a word count, and prompts for when you’re stuck.']] },
  ] },
  time: { id: 'time', title: 'Which one is most you?', answers: [
    { id: 'tim-late', label: 'I’m always late, or far too early', lean: [['timetrue', 'It works out when to leave, with real buffers, and shows you your pattern of being late (or not).']] },
    { id: 'tim-gone', label: 'I sit down, and three hours have gone', lean: [['rabbit-hole', 'Say how long you’ve got, get lost in the thing you love, and it nudges you when time’s up.'], ['mists-focus-companion', 'Sessions with an end, and a friendly face to tell you it’s over.'], ['timetrue', 'Your day has real times on it, so you can see what’s next.']] },
    { id: 'tim-guess', label: 'Everything takes longer than I think', lean: [['timetrue', 'It builds in the buffer your guesses leave out.'], ['audhd-week-reset-system', 'It stops at seven tasks a week, which is nearer to what fits.']] },
    { id: 'tim-week', label: 'Days run into each other', lean: [['audhd-daily-weekly-planner', 'Undated days and weeks to write on, with a map of the year.'], ['audhd-week-reset-system', 'A small close at the end of each week, so the next one gets a clean start.']] },
  ] },
  reset: { id: 'reset', title: 'How far behind does it feel?', answers: [
    { id: 'rst-week', label: 'Just this week', lean: [['audhd-week-reset-system', 'Tip everything out, keep seven things, and close the week without blame.'], ['the-executer', 'If you can’t face the list, it finds you one small step.']] },
    { id: 'rst-months', label: 'Months', lean: [['twelve-week-revival-planner', 'Twelve weeks, three goals, and you can start on any Monday.'], ['audhd-life-os', 'One place to tip it all out, then sort it by how much energy each thing costs.']] },
    { id: 'rst-house', label: 'It’s mostly the house', lean: [['gentle-home-reset', 'One small cleaning job at a time, sized to the energy you’ve got.']] },
    { id: 'rst-tired', label: 'I’m behind because I’m worn out', lean: [['life-on-pause', 'Before you catch up, let some of it go. It sorts what can wait and tells people for you.'], ['reduced-service', 'Everyday jobs cut down to a size you can manage.']] },
  ] },
  study: { id: 'study', title: 'What are you working on?', answers: [
    { id: 'stu-exam', label: 'Exams', hear: / (exams?|revis\w+|gcses?|a levels?|finals) /, lean: [['exam-revision-sprint-timer', 'Sprints for learning, practice and review, with a countdown to each exam.'], ['body-double-focus-guardian', 'Revise with somebody at the next desk.']] },
    { id: 'stu-essay', label: 'An essay or dissertation', hear: / (essays?|dissertation|thesis) /, lean: [['writers-block-focus-timer', 'Freewrite first, edit later. It keeps the two apart, which is what gets essays moving.'], ['body-double-focus-guardian', 'Long sessions feel shorter with company.']] },
    { id: 'stu-book', label: 'A book or a story', hear: / (novel|my book|short stor\w+) /, lean: [['writers-block-focus-timer', 'Word counts, prompts and exercises made for the blank page.'], ['mists-focus-companion', 'A cosy timer with a creature who writes beside you.']] },
    { id: 'stu-notes', label: 'Mostly reading and taking notes', lean: [['inkbound', 'A handwriting notebook that never runs out of pages, with a sketch pad for diagrams.'], ['mists-focus-companion', 'Short, gentle sessions so reading doesn’t blur.']] },
  ] },

  // ─── Planning ─────────────────────────────────────────────────────────────
  newyear: { id: 'newyear', title: 'This time next year, what would you love to be true?', answers: [
    { id: 'new-order', label: 'My life runs without me chasing it', lean: [['audhd-life-os', 'Tasks, money, meals and goals in one place, planned by the energy you have.'], ['type-a-ultimate-dream-planner', 'If you love a system, it covers thirteen parts of life.']] },
    { id: 'new-money', label: 'I’m in charge of my money', lean: [['the-whole-picture', 'One safe number to spend, with bills and savings already set aside.'], ['budget-compass', 'One number for today, and a map of where the rest went.'], ['debt-payoff-guide-tracker', 'If it’s debt, see the date you’ll be free of it.']] },
    { id: 'new-finish', label: 'I finished something I started', lean: [['twelve-week-revival-planner', 'Three goals and twelve weeks. Short enough to reach the end.'], ['sidequest-planner', 'Big goals in stages you can finish, and a trophy shelf for when you do.']] },
    { id: 'new-dream', label: 'I’m closer to the life I daydream about', lean: [['vision-board-builder', 'Pin your own photos to a board for each part of life, so you see it every day.'], ['vision-board-journal', '139 pages to picture it, write about it and mark the milestones.']] },
    { id: 'new-rest', label: 'I’m not so tired', lean: [['burnout-recovery-blueprint', 'It starts from how much energy you have and builds up gently.'], ['reduced-service', 'It makes everyday life lighter, starting with the jobs that are always yours.']] },
  ] },
  whole: { id: 'whole', title: 'Which planner person are you?', answers: [
    { id: 'who-capacity', label: 'Some days I can do lots, some days nothing', lean: [['audhd-life-os', 'It plans around your capacity, with a separate Today page for low days.'], ['audhd-all-in-one-spreadsheet', 'The same idea as a spreadsheet, starting from one calm page.']] },
    { id: 'who-over', label: 'My head has 47 tabs open', hear: / (overthink\w*|(too|so) many tabs|tabs open|head is (too )?full|brain ?dump) /, lean: [['overthinkers-everything-planner', 'Thirteen sections, so every thought has somewhere to land, from renewals to films to watch.'], ['audhd-life-os', 'A brain dump inbox takes the lot, and you sort it when you’re ready.']] },
    { id: 'who-type', label: 'I love order, and a list for my lists', lean: [['type-a-ultimate-dream-planner', 'Calendar, projects, reviews and a list for everything, all in its place.'], ['audhd-all-in-one-spreadsheet', 'Rows, columns, and your whole life in them.']] },
    { id: 'who-pretty', label: 'It has to be beautiful or I won’t open it', lean: [['the-empress-full-life-planner', 'Jewel colours and a palace of rooms: the Court for your day, the Vault for money.'], ['bramble-and-ink-wildwood-almanac', 'A fairy-wood almanac, with bills in the Root Cellar and habits in the Wilds.']] },
    { id: 'who-sheet', label: 'Give me a spreadsheet', set: { format: 'sheet' }, lean: [['audhd-all-in-one-spreadsheet', 'Tasks, calendar, money and a brain dump, in one spreadsheet you can change as you like.']] },
  ] },
  goals: { id: 'goals', title: 'What usually happens to your goals?', answers: [
    { id: 'goa-forget', label: 'I forget them by February', lean: [['vision-board-builder', 'Pictures stick. Put your goals on a board you’ll want to look at.'], ['twelve-week-revival-planner', 'Twelve weeks at a time, with check-ins at weeks 4, 8 and 12.']] },
    { id: 'goa-big', label: 'They’re too big, so I never begin', lean: [['sidequest-planner', 'It breaks them into stages and hands you three small quests a day.'], ['kindling-life-quest-ledger', 'Climb your aims one rung at a time.']] },
    { id: 'goa-unsure', label: 'I’m not sure what I want', lean: [['vision-board-journal', 'Prompts for every part of life, for working out what you want before you plan it.'], ['vision-board-builder', 'Collect what you’re drawn to across 24 parts of life and see what repeats.']] },
    { id: 'goa-many', label: 'I have too many at once', lean: [['type-a-ultimate-dream-planner', 'Goals sorted across thirteen parts of life, with a regular review.'], ['twelve-week-revival-planner', 'You pick three. That’s the rule.']] },
  ] },
  game: { id: 'game', title: 'What sort of game would you play?', answers: [
    { id: 'gam-rpg', label: 'A big campaign, where I level up a hero', lean: [['life-quest-game-master-planner', 'You’re the hero: three quests a day, and campaigns with milestones for the big stuff.']] },
    { id: 'gam-pixel', label: 'Retro pixels and boss fights', lean: [['quest-log-planner', 'Your week in pixel art, with a boss fight and a quest board that resets.']] },
    { id: 'gam-cosy', label: 'Something gentle, with no pressure', lean: [['sidequest-planner', 'Small quests picked for you, and a seven-day reset for when life gets in the way.'], ['mists-focus-companion', 'A forest creature who works beside you.']] },
    { id: 'gam-story', label: 'A storybook I’m living in', lean: [['kindling-life-quest-ledger', 'Daily bounties written like a novel, and a chronicle of everything you’ve done.'], ['bramble-and-ink-wildwood-almanac', 'A full planner set in a fairy wood.']] },
    { id: 'gam-food', label: 'Make eating well the game', lean: [['plate-quest', 'Daily food quests, levels and badges, with a library of 775 foods to log from.']] },
  ] },
  daily: { id: 'daily', title: 'Why have other planners not lasted?', answers: [
    { id: 'dai-gaps', label: 'I miss a week, then feel I’ve ruined it', lean: [['audhd-daily-weekly-planner', 'Nothing’s dated, so there are no empty pages staring back at you.'], ['audhd-week-reset-system', 'It’s made for coming back, with a close to each week that has no blame in it.']] },
    { id: 'dai-much', label: 'Too many boxes to fill in', lean: [['audhd-week-reset-system', 'Seven tasks and a place to dump the rest.'], ['dopamine-daily-regulated-planner', 'One main task a day, with room for five more if you feel like it.']] },
    { id: 'dai-screen', label: 'I like a pen in my hand', hear: / (e ?ink|remarkable|boox|supernote|kindle scribe|stylus|by hand|hand ?writ\w*) /, set: { format: 'pen' }, then: 'eink', lean: [['audhd-daily-weekly-planner', 'Sixty weeks of undated pages you write on with a stylus.'], ['dopamine-daily-regulated-planner', 'Undated pages made for e-ink tablets.']] },
    { id: 'dai-energy', label: 'They pretend every day is the same', lean: [['audhd-life-os', 'Every task has an energy cost, and low days get their own page.'], ['audhd-daily-weekly-planner', 'Each page starts from your capacity that day.']] },
    { id: 'dai-bored', label: 'I got bored of it', lean: [['quest-log-planner', 'A weekly boss fight, new gear for your hero, and rest days that count.'], ['sidequest-planner', 'It picks three small quests for you, so each day is different.']] },
  ] },
  eink: { id: 'eink', title: 'Which kind of day do you need the most help with?', answers: [
    { id: 'ein-low', label: 'Low energy days', lean: [['dopamine-daily-low-spoon-day-planner', 'Made for the days when you haven’t got much to give.']] },
    { id: 'ein-high', label: 'Buzzing, all-over-the-place days', lean: [['dopamine-daily-dopamine-rush-planner', 'Made for high-energy days, with a launch pad for all the things you want to begin.']] },
    { id: 'ein-deep', label: 'Days I disappear into one thing', lean: [['dopamine-daily-hyperfocus-mode-planner', 'Made for deep focus, with a log for each dive.']] },
    { id: 'ein-night', label: 'Late nights, when I finally wake up', lean: [['dopamine-daily-dark-mode-brain-planner', 'Near-black pages, made for brains that come alive at 11pm.']] },
    { id: 'ein-slow', label: 'Slow days, while I recover', lean: [['dopamine-daily-burnout-recovery-planner', 'Made for recovering from burnout at your own pace.']] },
    { id: 'ein-plain', label: 'Ordinary ones', lean: [['dopamine-daily-regulated-planner', 'Made for steady days, so they stay steady.']] },
  ] },
  class: { id: 'class', title: 'What eats your evenings?', answers: [
    { id: 'cla-mark', label: 'Marking and grades', lean: [['teacher-planner', 'The gradebook works out averages, and there’s a focus room for getting through the marking.']] },
    { id: 'cla-plan', label: 'Planning lessons', lean: [['teacher-planner', 'See a week of lessons by subject, with notes on each student next to them.']] },
    { id: 'cla-rest', label: 'I’m wiped out by the time I get home', lean: [['reduced-service', 'It shrinks the evening jobs to something you can manage after a day of being needed.'], ['teacher-planner', 'Register, lessons and marking in one place, so there’s less to carry home in your head.'], ['social-battery-calculator', 'Thirty people a day is a lot. See what fills you back up.']] },
  ] },
  home: { id: 'home', title: 'What’s the problem at home?', answers: [
    { id: 'hom-mess', label: 'It’s a mess and I don’t know where to start', lean: [['gentle-home-reset', 'Say how much energy you’ve got and it gives you one job that fits.']] },
    { id: 'hom-fix', label: 'Repairs, services and appliances', hear: / (repairs?|boiler|appliances?|maintenance|plumber) /, lean: [['home-maintenance-tracker', 'Every repair, appliance and warranty in one log, with what it cost and photos.']] },
    { id: 'hom-landlord', label: 'My landlord', hear: / (landlord|letting agent|renting|tenant) /, lean: [['home-maintenance-tracker', 'Log each repair with photos as proof, and it writes the email to your landlord for you.']] },
    { id: 'hom-everyone', label: 'I’m the one who does it all', lean: [['reduced-service', 'It gives each of your jobs an easier version, and makes a handover sheet for someone else.'], ['gentle-home-reset', 'Small jobs you can hand out one at a time.']] },
  ] },
  reading: { id: 'reading', title: 'What’s your book trouble?', answers: [
    { id: 'rea-forget', label: 'I forget what I’ve read', lean: [['dog-eared-reading-log', 'Rate and review each one, and save the lines you loved on sticky notes.'], ['ex-libris-reading-tracker', 'Every book gets its place on the shelf, with your notes in the margin.']] },
    { id: 'rea-buy', label: 'I buy them faster than I read them', lean: [['dog-eared-reading-log', 'It shows what you own, what you’ve read and what your books have cost. Sorry in advance.'], ['ex-libris-reading-tracker', 'It adds up what your library has cost, by candlelight.']] },
    { id: 'rea-goal', label: 'I’d like to read more this year', lean: [['ex-libris-reading-tracker', 'Set a goal for the year and watch the shelf fill up.'], ['dog-eared-reading-log', 'A yearly goal, with a mixtape feel.']] },
    { id: 'rea-look', label: 'None. I want somewhere lovely to keep them', then: 'shelfstyle', lean: [['ex-libris-reading-tracker', 'An old library, lit by candles.'], ['dog-eared-reading-log', 'Cosy and a bit nostalgic, like a mixtape.']] },
  ] },
  shelfstyle: { id: 'shelfstyle', title: 'Which would you rather curl up in?', answers: [
    { id: 'shs-library', label: 'An old library by candlelight', lean: [['ex-libris-reading-tracker', 'Dark wood, candlelight and a shelf for every book you own.']] },
    { id: 'shs-mixtape', label: 'A bedroom floor covered in mixtapes', lean: [['dog-eared-reading-log', 'Cosy, nostalgic, and full of sticky notes.']] },
  ] },
  journal: { id: 'journal', title: 'What do you want to do in it?', answers: [
    { id: 'jou-draw', label: 'Draw and doodle', lean: [['luminafolio', 'Nine drawing tools, from charcoal to wash, behind a 3D cover.'], ['inkbound', 'A layered sketch pad next to your notebook.']] },
    { id: 'jou-write', label: 'Write pages and pages', lean: [['inkbound', 'Lined, dotted, grid or Cornell pages, and as many notebooks as you like.'], ['luminafolio', 'Write with rain or a café in the background.']] },
    { id: 'jou-feel', label: 'Get my feelings out', lean: [['vision-board-journal', 'Prompts for each part of life when a blank page is too blank.'], ['luminafolio', 'A handwritten journal with weather to match your mood.'], ['grounding-board', 'When words don’t work, there’s a sketchpad and a gentle walk through how you feel.']] },
    { id: 'jou-dream', label: 'Picture the life I want', lean: [['vision-board-journal', 'Photo boards, prompts and milestones for every part of life.'], ['vision-board-builder', 'Pin your photos and keep a journal for each board.']] },
    { id: 'jou-body', label: 'Keep track of my health', lean: [['haven-journal', 'Symptoms, treatment and how you’ve been, in one private place.']] },
  ] },

  // ─── Business ─────────────────────────────────────────────────────────────
  idea: { id: 'idea', title: 'Where has the idea got to?', answers: [
    { id: 'ide-good', label: 'I don’t know if it’s any good', lean: [['business-idea-validator', 'Six honest questions and a score out of 60, before you spend anything on it.']] },
    { id: 'ide-many', label: 'I’ve got about nine ideas', lean: [['business-idea-validator', 'Score each one the same way and see which comes out on top.'], ['decision-spinner', 'Spin, and see if you’re pleased or disappointed. That tells you a lot.']] },
    { id: 'ide-next', label: 'It’s good. I don’t know what to do next', lean: [['business-launch-checklist', 'Six phases from idea to after launch, so there’s always a next step.'], ['pricing-calculator', 'Find out what you’d need to charge.']] },
    { id: 'ide-help', label: 'I’d love someone to build it with me', custom: 'kickstart', lean: [['business-idea-validator', 'If you want to test it on your own first, start here.']] },
  ] },
  launch: { id: 'launch', title: 'What sort of business is it?', answers: [
    { id: 'lau-service', label: 'People book me or hire me', hint: 'Freelancing, tutoring, beauty, therapy', lean: [['freelance-business-starter', 'It works out your rate, then keeps your clients and invoices together.'], ['business-launch-checklist', 'Everything to do before you open, in order.'], ['client-onboarding-kit', 'So your first client gets a proper welcome.']] },
    { id: 'lau-clean', label: 'Cleaning', hear: / (cleaning (business|company)|cleaner) /, lean: [['cleaning-starter-kit', 'Made for it: quotes by type of clean, a job tracker and a setup checklist.'], ['business-launch-checklist', 'The wider list, for anything the kit doesn’t cover.']] },
    { id: 'lau-things', label: 'I sell things', lean: [['business-launch-checklist', 'Six phases, so you don’t open the doors and then remember the postage.'], ['pricing-calculator', 'Work out prices that cover your materials and your time.'], ['shop-website-template', 'A shop front for makers that you fill in yourself.']] },
    { id: 'lau-books', label: 'I write books', lean: [['author-launch-kit', 'Sixteen steps to launch day, and your royalties afterwards.']], then: 'booklaunch' },
    { id: 'lau-done', label: 'I’d like someone to set it all up for me', custom: 'kickstart', lean: [['business-launch-checklist', 'If you’d rather do it yourself, this is the order to do it in.']] },
  ] },
  clients: { id: 'clients', title: 'Where do things go wrong with clients?', answers: [
    { id: 'cli-lost', label: 'I lose track of who’s at what stage', lean: [['clientflow-tracker', 'Every client on one board, from first chat to done, with the invoice attached.'], ['cleared-for-landing-job-tracker', 'Each job stays in sight, with one card that says what to do now.']] },
    { id: 'cli-do', label: 'I know what’s due and can’t make myself do it', lean: [['clientflow-tandem', 'The client board with a focus room in it, so there’s someone typing beside you.'], ['body-double-focus-guardian', 'Company for the jobs you keep moving to tomorrow.']] },
    { id: 'cli-start', label: 'The beginning is always a scramble', lean: [['client-onboarding-kit', 'One checklist for every new client, so you never make it up as you go.']] },
    { id: 'cli-clean', label: 'I run a cleaning business', lean: [['cleaning-starter-kit', 'Clients, jobs and quotes, set up for how cleaning works.']] },
    { id: 'cli-pay', label: 'Getting paid', lean: [['clientflow-tracker', 'See what’s paid, overdue and still to come at a glance.'], ['freelance-business-starter', 'It has reminders you can copy and send without agonising over the wording.']] },
  ] },
  money: { id: 'money', title: 'What do you need to sort out first?', answers: [
    { id: 'mon-price', label: 'What to charge', hear: / (what to charge|pricing|undercharg\w*|how much (to|should i) charge) /, lean: [['pricing-calculator', 'Add your materials, fees and margin for a product, or work back from the income you want to an hourly rate.'], ['freelance-business-starter', 'Start from the income you want and get your hourly rate.']] },
    { id: 'mon-books', label: 'My books', hear: / (book ?keeping|accounts|accounting) /, lean: [['simple-bookkeeping', 'Income, expenses by category and where you stand.']] },
    { id: 'mon-many', label: 'I sell in several places', lean: [['multi-income-profit-tracker', 'It takes off each place’s fees and refunds, so you see which one is worth your time.']] },
    { id: 'mon-flow', label: 'Good months and awful months', lean: [['feast-and-famine-income-tracker', 'It shows how many weeks you’re covered for.'], ['over-the-hump-income-tracker', 'It gives you the date your money lasts until.'], ['business-life-planner-2026-2027', 'Monthly cash flow and a weekly takings log, inside a two-year planner.']] },
  ] },
  content: { id: 'content', title: 'What’s the hard part of posting?', answers: [
    { id: 'con-ideas', label: 'Knowing what to post', lean: [['content-calendar-generator', 'Tell it your topics and it plans weeks of posts, with ideas and formats.'], ['content-creator-planner', 'An idea bank with hooks and angles, ready for when you need one.']] },
    { id: 'con-keep', label: 'Keeping it going', lean: [['postplanned', 'Plan and queue posts for eight platforms, then see how they did.'], ['content-calendar-generator', 'It fills the weeks ahead in one go, so you aren’t starting from nothing.']] },
    { id: 'con-video', label: 'Scripts, brand deals and series', lean: [['content-creator-planner', 'A script worksheet for every week, and a page for what each brand deal pays.']] },
    { id: 'con-paper', label: 'I think better on paper', set: { format: 'pen' }, lean: [['content-creator-planner', 'A year of content pages you write on with your stylus.']] },
  ] },
  systems: { id: 'systems', title: 'What happens when you take a week off?', answers: [
    { id: 'sys-ask', label: 'Everyone messages to ask how things are done', lean: [['small-business-sop-tracker', 'Write each job down once, and they can look it up.']] },
    { id: 'sys-stop', label: 'It stops. I am the business', lean: [['small-business-sop-tracker', 'Start by writing down one job, so that one day someone else can do it.'], ['business-life-planner-2026-2027', 'Plan your weeks off in advance, with goals for each quarter.']] },
    { id: 'sys-clients', label: 'New clients get stuck waiting for me', lean: [['client-onboarding-kit', 'A set way to bring each client on, which anyone can follow.']] },
    { id: 'sys-off', label: 'What week off?', lean: [['business-life-planner-2026-2027', 'Two years of dated pages, so time off goes in before the work does.'], ['small-business-sop-tracker', 'Hand over one job at a time.'], ['reduced-service', 'A smaller version of your day, for when you can’t stop but can’t carry on like this.']] },
  ] },

  // ─── Online ───────────────────────────────────────────────────────────────
  coach: { id: 'coach', title: 'What should your website say about you?', answers: [
    { id: 'coa-calm', label: 'You’re in safe hands', lean: [['life-coach-website-template', 'Warm and clear, with your method in four steps and a way to book a call.']] },
    { id: 'coa-bold', label: 'I’m not like the others', lean: [['coach-bold-editorial-website-template', 'Bold and editorial, like a magazine about you.']] },
    { id: 'coa-clients', label: 'I’ve got the website. It’s what happens after they book', lean: [['client-onboarding-kit', 'A checklist that gives every new client the same good start.'], ['clientflow-tracker', 'Clients, sessions and invoices on one board.']] },
    { id: 'coa-built', label: 'I’d rather someone made it for me', custom: 'website', lean: [['life-coach-website-template', 'If you change your mind, you can fill this one in yourself, no code needed.']] },
  ] },
  author: { id: 'author', title: 'What do you write?', answers: [
    { id: 'aut-spicy', label: 'Dark or spicy romance', hear: / (spicy|dark romance|romantasy|erotic\w*|smut) /, lean: [['author-website-velvetheat-template', 'Dark and moody, with room for tropes and heat levels.']] },
    { id: 'aut-kids', label: 'Children’s books, or playful fantasy', hear: / (childrens?|kids|picture books?|middle grade) /, lean: [['author-whimsy-website-template', 'Colourful and playful, with a reader club to join.']] },
    { id: 'aut-series', label: 'I’ve got several books, or press to show', lean: [['author-premium-template', 'Six pages, with a bookshelf, events, reviews and a press kit to download.']] },
    { id: 'aut-other', label: 'Something else, or it’s my first book', lean: [['author-website-template', 'Simple and focused on readers, with books, events and a newsletter sign-up.']] },
  ] },
  booklaunch: { id: 'booklaunch', title: 'Which launch desk would you want to sit at?', answers: [
    { id: 'boo-dark', label: 'Candlelight and gold', hint: 'Romantasy, gothic, anything after dark', lean: [['author-launch-kit-midnight-romantasy', 'A 29-step plan dated from your launch day, by candlelight.']] },
    { id: 'boo-cosy', label: 'A notebook with washi tape', hint: 'Cosy, sweet, slice of life', lean: [['author-launch-kit-cosy-paper', 'Tabs, tape and a bit of handwriting around a full 29-step plan.']] },
    { id: 'boo-loud', label: 'Loud and bright', hint: 'You’re all over BookTok', lean: [['author-launch-kit-bold-booktok', 'Made for BookTok, with 13 launch posts filled in around your date.']] },
    { id: 'boo-plain', label: 'Plain. Just give me the steps', lean: [['author-launch-kit', 'Sixteen steps, your ARC readers and your royalties.']] },
  ] },
  authorpress: { id: 'authorpress', title: 'Pick the shelf your book sits on', answers: [
    { id: 'apr-romance', label: 'Romance', lean: [['author-press-kit-velvetheat', 'For the books people whisper about.'], ['author-press-kit-noir-blush-template', 'Moody with a soft side.'], ['author-press-kit-warm-paper-template', 'If yours is on the sweeter side.']] },
    { id: 'apr-fantasy', label: 'Fantasy or gothic', lean: [['author-press-kit-midnight-plum-template', 'Rich, dark plum, made for romantasy and gothic.'], ['author-press-kit-forest-ink-template', 'Deep greens and ink, for woods and old magic.']] },
    { id: 'apr-thriller', label: 'Thriller, crime or literary', lean: [['author-press-kit-editorial-noir-template', 'Stark black and white, with nothing to distract from the book.'], ['author-press-kit-fullbleed-editorial-template', 'Big magazine pages, if you have strong photos.']] },
    { id: 'apr-loud', label: 'Something with a loud personality', lean: [['author-press-kit-zine-collage-template', 'Cut-and-paste collage that won’t be mistaken for anyone else’s.'], ['author-press-kit-fullbleed-editorial-template', 'Your photos, edge to edge.']] },
    { id: 'apr-true', label: 'Non-fiction, memoir or a bit of everything', lean: [['author-press-kit-modern-minimal-template', 'Clean and simple, so your name and topic do the talking.'], ['author-press-kit-warm-paper-template', 'Warm and textured, for something more personal.']] },
  ] },
  speaker: { id: 'speaker', title: 'What are you like on stage?', answers: [
    { id: 'spe-polish', label: 'Polished', lean: [['speaker-website-template', 'Black, cream and gold, with your showreel up front.'], ['speaker-full-kit-bundle', 'The website with a media kit, one-sheet and bios to match.']] },
    { id: 'spe-joy', label: 'Loud and joyful', lean: [['speaker-maximalist-website-template', 'Big, bright and hard to forget.']] },
    { id: 'spe-rule', label: 'A bit of a rule breaker', lean: [['speaker-disruptor-website-template', 'Dark, high contrast, and it comes with matching Instagram templates.']] },
    { id: 'spe-have', label: 'I’ve already got a site to add to', hint: 'Squarespace, WordPress, Wix or GoDaddy', lean: [['speaker-codeblock-website-template', 'Paste it into the site you’ve already got.']] },
    { id: 'spe-all', label: 'I need everything', lean: [['speaker-full-kit-bundle', 'Website, media kit, one-sheet and bios, all together.']] },
  ] },
  speakerpress: { id: 'speakerpress', title: 'Who’s booking you?', answers: [
    { id: 'spr-corp', label: 'Companies', lean: [['speaker-press-kit-clean-corporate-template', 'Tidy and professional, the way corporate bookers like it.'], ['speaker-press-kit-obsidian-coral-template', 'Dark and sharp with a flash of coral, if you want to stand out in their inbox.']] },
    { id: 'spr-conf', label: 'Conferences and big stages', lean: [['speaker-press-kit-bold-authority-template', 'Big, confident type that says keynote.'], ['speaker-press-kit-split-portrait-template', 'Your photo takes half the page, so they know who they’re booking.']] },
    { id: 'spr-well', label: 'Wellbeing, community and schools', lean: [['speaker-press-kit-warm-grounded-template', 'Warm and human.'], ['speaker-press-kit-forest-amber-template', 'Forest green and amber, easy on the eye.']] },
    { id: 'spr-arts', label: 'Creative events and podcasts', lean: [['speaker-press-kit-brutalist-poster-template', 'Loud as a gig poster.'], ['speaker-press-kit-dusk-violet-template', 'Dusky violet, a bit more dreamy.']] },
    { id: 'spr-any', label: 'Anyone who asks for a bio, a one-sheet, a photo…', lean: [['speaker-media-kit-one-sheet-bio', 'Media kit, one-sheet and six bios from 50 to 500 words, so you’ve always got the right length.'], ['speaker-press-kit-template', 'One page with everything an organiser needs.']] },
  ] },
  fitness: { id: 'fitness', title: 'What do you need it to do?', answers: [
    { id: 'fit-start', label: 'Get my first clients', lean: [['personal-trainer-website-template', 'Your programmes, results and prices, with nothing extra to fill in.']] },
    { id: 'fit-brand', label: 'Look like the established brand I am', lean: [['personal-trainer-premium-template', 'More room for client stories, with your photo and booking button always in view.']] },
    { id: 'fit-own', label: 'It’s my own training I want to log', lean: [['gym-tracker', 'Sets, reps and personal bests, with five programmes to follow.']] },
  ] },
  podcast: { id: 'podcast', title: 'What does the podcast need?', answers: [
    { id: 'pod-home', label: 'A proper home', lean: [['podcast-website-template', 'Episodes, guests and listen links, on your own site.']] },
    { id: 'pod-listen', label: 'More people to find it', lean: [['content-calendar-generator', 'Turn each episode’s topics into weeks of posts.'], ['postplanned', 'Plan clips and posts for eight platforms in one place.']] },
    { id: 'pod-plan', label: 'Me to plan ahead', lean: [['content-creator-planner', 'Series goals, scripts and a map of the year.'], ['postplanned', 'See the month ahead, and fill it.']] },
  ] },
  stream: { id: 'stream', title: 'What does your stream look like?', answers: [
    { id: 'str-soft', label: 'Soft, sweet and pastel', lean: [['cosy-pastel-stream-overlay-pack', 'Pastel widgets for VTubers and cosy study streams.']] },
    { id: 'str-neon', label: 'Neon and sci-fi', lean: [['cyberpunk-stream-overlay-pack', 'A neon cyberdeck timer, task list and banner.']] },
    { id: 'str-dark', label: 'Candles and horror', lean: [['gothic-horror-stream-overlay-pack', 'A ritual timer, a quest ledger and a vigil banner.']] },
    { id: 'str-retro', label: 'Retro and groovy', lean: [['groovy-60s-stream-overlay-pack', 'A psychedelic timer and a gig-ticket banner.']] },
    { id: 'str-stars', label: 'Stars and space', lean: [['stargazer-stream-overlay-pack', 'An astrolabe timer and a star-chart task log.']] },
  ] },
  freelancer: { id: 'freelancer', title: 'What’s missing right now?', answers: [
    { id: 'fre-work', label: 'Work. I need to be found', lean: [['freelancer-website-template', 'Selected work, services and a book-a-call button, ready to fill in.']] },
    { id: 'fre-rate', label: 'A rate I’m confident about', lean: [['freelance-business-starter', 'Start from the income you want and it gives you the hourly rate.'], ['pricing-calculator', 'Check any price against what it costs you.']] },
    { id: 'fre-admin', label: 'Order. The admin is everywhere', lean: [['clientflow-tracker', 'Clients, projects and invoices on one board.'], ['cleared-for-landing-job-tracker', 'Every job in sight, with one thing to do now.'], ['freelance-business-starter', 'Rate, clients and invoices in one app.']] },
    { id: 'fre-dry', label: 'Money, in the gaps between jobs', lean: [['over-the-hump-income-tracker', 'It tells you the date your money lasts until.'], ['feast-and-famine-income-tracker', 'It turns each job into weeks you’re covered for.'], ['multi-income-profit-tracker', 'See which work pays you best once costs are off.']] },
  ] },
  va: { id: 'va', title: 'What would help you most this month?', answers: [
    { id: 'va-site', label: 'A site that explains what I do', lean: [['virtual-assistant-website-template', 'Three support packages and a clear list of what you take off people’s plates.']] },
    { id: 'va-start', label: 'Smoother starts with new clients', lean: [['client-onboarding-kit', 'The same tidy checklist for every client.']] },
    { id: 'va-juggle', label: 'Juggling several clients at once', lean: [['clientflow-tracker', 'All of them on one board, so nobody gets forgotten.'], ['clientflow-tandem', 'The same board, with company for the boring bits.']] },
  ] },
  shop: { id: 'shop', title: 'Where are you with selling?', answers: [
    { id: 'sho-site', label: 'I want my own shop front', lean: [['shop-website-template', 'Show your work and tell people who made it. You fill it in yourself.']] },
    { id: 'sho-price', label: 'I’m guessing my prices', lean: [['pricing-calculator', 'It counts your materials, packaging and platform fees, and shows the profit left on each one.']] },
    { id: 'sho-fees', label: 'I sell, but fees eat it', lean: [['multi-income-profit-tracker', 'It takes the fees off each place you sell, and shows what’s left.'], ['simple-bookkeeping', 'Costs by category, so you can see where it goes.']] },
    { id: 'sho-built', label: 'I want a full shop, built for me', custom: 'website', lean: [['shop-website-template', 'A smaller start you can do yourself.']] },
  ] },

  // ─── Health ───────────────────────────────────────────────────────────────
  gym: { id: 'gym', title: 'What would keep you going?', answers: [
    { id: 'gym-numbers', label: 'Seeing the numbers go up', lean: [['gym-tracker', 'Every set and personal best, and how far you’ve come.']] },
    { id: 'gym-told', label: 'Being told what to do', lean: [['gym-tracker', 'Pick one of five programmes and follow it.']] },
    { id: 'gym-eat', label: 'It’s the food side I struggle with', lean: [['fuel-log', 'Calories, protein and fibre by meal, against your own targets.'], ['plate-quest', 'If plain numbers bore you, this turns eating well into a game.']] },
    { id: 'gym-start', label: 'I can’t get myself out of the door', lean: [['the-executer', 'It gets you from the sofa to your shoes, one tiny step at a time.'], ['sidequest-planner', 'A walk counts as a quest.']] },
  ] },
  food: { id: 'food', title: 'How do you feel about counting?', answers: [
    { id: 'foo-yes', label: 'I like numbers and targets', lean: [['fuel-log', 'Calories, macros and fibre by meal, with your own recipes.']] },
    { id: 'foo-no', label: 'Please, no counting', lean: [['plate-quest', 'It’s a game first: quests, badges and a journal for how food makes you feel. Any targets are rough ones you set yourself.']] },
    { id: 'foo-what', label: 'I just never know what to eat', hear: / (whats for dinner|what to (eat|cook)|meal plan\w*) /, lean: [['decision-spinner', 'Put in your usual dinners and let it choose.'], ['audhd-life-os', 'Its meal planner fills in the shopping list for you.'], ['plate-quest', 'A small food quest each day gives you somewhere to start.']] },
  ] },
  health: { id: 'health', title: 'What do you need to keep track of?', answers: [
    { id: 'hea-doc', label: 'What to tell the doctor', lean: [['haven-journal', 'It turns your notes into a report you can print and take with you.'], ['burnout-recovery-blueprint', 'If it’s tiredness, a record of your energy helps you explain it.']] },
    { id: 'hea-pain', label: 'Pain or symptoms, and what sets them off', lean: [['haven-journal', 'A quick check-in each day, and it looks for links in your own numbers.']] },
    { id: 'hea-cycle', label: 'My cycle', hear: / (periods?|menstrua\w*|pmdd|cycle) /, lean: [['the-empress-full-life-planner', 'Cycle tracking with cramps, mood and sleep, inside a full planner.'], ['bramble-and-ink-wildwood-almanac', 'It tracks your cycle in the Wilds, next to your habits.'], ['haven-journal', 'If it’s painful, log it here and take a report to your appointment.']] },
    { id: 'hea-meds', label: 'Medication', hear: / (medication|meds|tablets|supplements) /, lean: [['haven-journal', 'Meds, supplements and therapy together in one care plan.'], ['audhd-daily-weekly-planner', 'A 31-day tracker for meds and body basics, on paper-style pages.']] },
  ] },

  // ─── Something coming up ──────────────────────────────────────────────────
  wedding: { id: 'wedding', title: 'What’s keeping you up at night?', answers: [
    { id: 'wed-money', label: 'The money', lean: [['wedding-budget-vendor-tracker', 'Every quote and payment in one place, with who you still owe.']] },
    { id: 'wed-day', label: 'The week itself', lean: [['wedding-week-planner', 'The last seven days, and the day itself hour by hour.']] },
    { id: 'wed-party', label: 'Bridesmaids, groomsmen and family', lean: [['bridal-party-coordinator', 'Jobs, outfits and speeches, each with a name next to it.']] },
    { id: 'wed-after', label: 'The honeymoon and everything after', lean: [['honeymoon-thank-you-wrap-up', 'Your itinerary, thank-you cards and name change list.']] },
  ] },
  hen: { id: 'hen', title: 'What’s your job in this?', answers: [
    { id: 'hen-host', label: 'I’m organising the whole thing', lean: [['hen-shower-planner', 'Guest list, budget, bookings and a plan for the day.']] },
    { id: 'hen-maid', label: 'I’m wrangling the bridal party too', lean: [['bridal-party-coordinator', 'Who’s doing, wearing and saying what.'], ['hen-shower-planner', 'And this one for the party itself.']] },
  ] },
  holidays: { id: 'holidays', title: 'Which part gets on top of you?', answers: [
    { id: 'hol-gifts', label: 'Gifts and what they add up to', lean: [['holiday-budget-gift-planner', 'Each gift from idea to wrapped, and the total does itself.'], ['holiday-planner-bundle', 'Gift lists in the app and on paper-style pages.']] },
    { id: 'hol-all', label: 'All of it, and I like writing things down', lean: [['holiday-planner-bundle', 'Write on the planner and let the app do the sums.'], ['holiday-planner-pdf', 'Just the pages, for your stylus.']] },
    { id: 'hol-host', label: 'I’m having people over', lean: [['merry-modern-party-invitation', 'A clean, modern invite you change in your browser and send.'], ['cozy-cabin-party-invitation', 'Warm and rustic, for a jumpers-and-mulled-wine sort of night.'], ['holiday-budget-gift-planner', 'It covers the food, decorations and the big day.']] },
    { id: 'hol-people', label: 'The people. I need a lie down', lean: [['social-battery-calculator', 'Plan the visits around how much charge you’ve got.'], ['reduced-service', 'An easier version of everything you normally do for everyone.'], ['do-not-disturb', 'Check in somewhere else for half an hour.']] },
  ] },
  party: { id: 'party', title: 'What’s the party?', answers: [
    { id: 'par-xmas', exact: true, label: 'Christmas', hear: / (christmas|xmas) /, then: 'xmasinvite', lean: [['merry-modern-party-invitation', 'Clean and modern.'], ['cozy-cabin-party-invitation', 'Warm and rustic.'], ['silent-night-party-invitation', 'Elegant and candlelit.']] },
    { id: 'par-hal', exact: true, label: 'Halloween, for grown-ups', hear: / halloween( \w+){0,5} (grown ups?|adults?) /, lean: [['wicked-soiree-party-invitation', 'Gothic and grown-up, ready to send once you’ve added the details.']] },
    { id: 'par-kids', exact: true, label: 'Halloween, for kids', hear: / (kids|childrens?|school)( \w+){0,3} halloween | halloween( \w+){0,5} (kids|children|school) /, lean: [['boo-crew-party-invitation', 'Fun spooky, not scary spooky.']] },
    { id: 'par-autumn', exact: true, label: 'An autumn get-together', lean: [['harvest-haunt-party-invitation', 'Rustic and golden, for an autumn table.']] },
    { id: 'par-hen', exact: true, label: 'A hen do or a shower', lean: [['hen-shower-planner', 'The whole party: guests, budget and a plan for the day.']] },
    { id: 'par-other', label: 'A birthday, or something else', lean: [], none: true, hear: / birthday / },
  ] },
  xmasinvite: { id: 'xmasinvite', title: 'What’s the mood?', answers: [
    { id: 'xma-modern', label: 'Smart and modern', lean: [['merry-modern-party-invitation', 'Clean lines, and you change the words in your browser.']] },
    { id: 'xma-cabin', label: 'Jumpers and a log fire', lean: [['cozy-cabin-party-invitation', 'Warm and rustic, like the party.']] },
    { id: 'xma-candle', label: 'Candles and carols', lean: [['silent-night-party-invitation', 'Elegant and candlelit.']] },
  ] },
  baby: { id: 'baby', title: 'What’s on your mind most?', answers: [
    { id: 'bab-body', label: 'The pregnancy itself', lean: [['bump-to-birth-planner', 'Week by week from 1 to 42, with your scans, questions and birth plan.']] },
    { id: 'bab-stuff', label: 'Everything we need to buy', lean: [['baby-prep-budget-planner', 'What to get and when, dated from your due date, with the budget added up.']] },
    { id: 'bab-money', label: 'Money and time off work', lean: [['baby-prep-budget-planner', 'Leave, gear and the nursery, with one budget across all of it.'], ['the-whole-picture', 'See how the monthly budget looks once baby’s here.']] },
    { id: 'bab-tired', label: 'I’m exhausted already', lean: [['reduced-service', 'An easier version of the jobs that are normally yours.'], ['bump-to-birth-planner', 'It breaks things down week by week, so you only look at the next bit.']] },
  ] },
};

// ─── Just curious ───────────────────────────────────────────────────────────
// For people who haven't come to buy anything. No questions about shopping:
// they tap the lines that are a bit true, and see what we'd pick because of them.

export type Theme = 'head' | 'home' | 'money' | 'work' | 'people' | 'fun' | 'rest' | 'dream' | 'body';
export type Line = Answer & { theme: Theme; needs: string[] };

export const LINES: Line[] = [
  // the first deal is the first of each theme
  { id: 'l-message', theme: 'people', needs: ['social'], label: 'There’s a message I’ve been meaning to answer for four days', lean: [['life-on-pause', 'About that message: it has kind ones already written, so you can send something and breathe out.'], ['social-battery-calculator', 'When replies pile up, your social battery is usually low. This shows you why.']] },
  { id: 'l-chair', theme: 'home', needs: ['home'], label: 'I own a chair that’s really a wardrobe', lean: [['gentle-home-reset', 'It’ll get to the chair. You say how much energy you’ve got and it gives you one small job.']] },
  { id: 'l-planners', theme: 'head', needs: ['daily'], label: 'I’ve bought a planner, used it for nine days, then bought another', lean: [['audhd-daily-weekly-planner', 'Nothing in it is dated, so day ten can be in March and you’ve still not wasted a page.'], ['audhd-week-reset-system', 'It expects you to vanish for a bit, and has a way back in.']] },
  { id: 'l-gone', theme: 'money', needs: ['overview'], label: 'I know what I earn. I couldn’t tell you where it goes', lean: [['the-whole-picture', 'It puts what you earn, your bills and your spending on one screen, so you finally find out.'], ['mindful-money-manager', 'It catches the small things, which is usually where it goes.']] },
  { id: 'l-idea', theme: 'work', needs: ['idea'], label: 'I’ve got a business idea I keep telling people about', lean: [['business-idea-validator', 'Six questions and a score out of 60. Then you’ll know if it’s worth more than telling people.'], ['business-launch-checklist', 'Six phases from “I’ve got this idea” to open.']] },
  { id: 'l-hands', theme: 'rest', needs: ['restless'], label: 'I can’t watch telly without doing something with my hands', lean: [['fidget-tin', 'Goo to stretch, zips to zip and sand to rake while you watch. There’s a sitar too, for the ad breaks.'], ['luminafolio', 'Charcoal and rain sounds, for doodling through the slow bits.']] },
  { id: 'l-books', theme: 'fun', needs: ['reading'], label: 'I own more unread books than I’d admit to', lean: [['dog-eared-reading-log', 'It counts them, and what they cost. You don’t have to tell anyone.'], ['ex-libris-reading-tracker', 'Give them a candlelit library of their own, unread ones included.']] },
  { id: 'l-daydream', theme: 'dream', needs: ['goals'], label: 'I’ve got a whole other life planned out in my head', lean: [['vision-board-builder', 'Get it out of your head and onto a board, with your own photos.'], ['sidequest-planner', 'It takes that other life and gives you three small steps towards it a day.']] },

  { id: 'l-start', theme: 'head', needs: ['start'], label: 'I know exactly what to do. I just can’t start', lean: [['the-executer', 'It doesn’t explain what to do, because you know. It gives you one tiny step and gets you moving.'], ['body-double-focus-guardian', 'Someone at the next desk makes starting far easier.']] },
  { id: 'l-tabs', theme: 'head', needs: ['whole'], label: 'I keep things open in tabs so I won’t forget them', lean: [['overthinkers-everything-planner', 'Thirteen places for thoughts to land, so you can close a few tabs.'], ['audhd-life-os', 'Tip the lot into its brain dump and sort it another day.']] },
  { id: 'l-late', theme: 'head', needs: ['time'], label: 'I’m either an hour early or ten minutes late', lean: [['timetrue', 'It works out when to leave, with the extra bit you always forget to count.']] },
  { id: 'l-decide', theme: 'head', needs: ['start'], label: 'Deciding what’s for dinner can finish me off', lean: [['decision-spinner', 'It decides. If you’re disappointed, you’ve found out what you really wanted.'], ['dopamine-menu', 'For the other question you can’t answer: what to do tonight.']] },
  { id: 'l-invisible', theme: 'home', needs: ['burnout'], label: 'If I stopped, nothing in this house would happen', lean: [['reduced-service', 'It’s for people like you: an easier version of each job, and a sheet for handing one over.'], ['gentle-home-reset', 'Small jobs that somebody else could do, for once.']] },
  { id: 'l-drawer', theme: 'home', needs: ['home'], label: 'I have no idea when the boiler was last serviced', lean: [['home-maintenance-tracker', 'Boiler, repairs, warranties and what it all cost, in one log.']] },
  { id: 'l-app', theme: 'money', needs: ['calm'], label: 'I check my bank balance with one eye closed', lean: [['budget-compass', 'It gives you one number for today, even if you haven’t looked in weeks.'], ['neurodivergent-budget-tracker', 'One calm number that’s safe to spend. You can keep both eyes open.']] },
  { id: 'l-parcel', theme: 'money', needs: ['calm'], label: 'A parcel turns up and I don’t remember ordering it', lean: [['mindful-money-manager', 'It gives you a pause before you buy: get it, wait or skip it. You’ll still get parcels, only ones you wanted.'], ['the-whole-picture', 'It has a cooling-off spot for things you want, so you can come back tomorrow.']] },
  { id: 'l-domain', theme: 'work', needs: ['freelancer'], label: 'My website has been “coming soon” for quite a while', lean: [['freelancer-website-template', 'It’s already built. You add your words and photos in your browser, then download a site that’s ready to publish.'], ['shop-website-template', 'If you sell things you make, this one is a shop front.']] },
  { id: 'l-under', theme: 'work', needs: ['money'], label: 'I told someone my price and then apologised for it', lean: [['pricing-calculator', 'See what the work costs you, and you’ll stop saying sorry for the price.'], ['freelance-business-starter', 'It turns the income you want into a rate you can say out loud.']] },
  { id: 'l-post', theme: 'work', needs: ['content'], label: 'I should post more, and I never know what', lean: [['content-calendar-generator', 'Give it a few topics and it fills weeks with ideas.'], ['postplanned', 'Plan a month in one sitting, then get on with your life.']] },
  { id: 'l-cancel', theme: 'people', needs: ['social'], label: 'Cancelled plans are my favourite plans', lean: [['social-battery-calculator', 'Check your charge before you say yes, and there’ll be fewer to cancel.'], ['rabbit-hole', 'For the evening you’ve just got back.']] },
  { id: 'l-replay', theme: 'people', needs: ['diagnosis'], label: 'I replay conversations on the way home', lean: [['audhd-relationships-playbook', 'It has words ready for the tricky ones, and a place to put the replays.'], ['unmasking-roadmap', 'If you’re replaying it, you may have been performing. This helps you see where.']] },
  { id: 'l-rabbit', theme: 'fun', needs: ['restless'], label: 'I recently learned far too much about something very specific', lean: [['rabbit-hole', 'It has 132 ways into any topic, keeps what you find, and nudges you when it’s time for tea.'], ['inkbound', 'A notebook that never runs out of pages, for the next one.']] },
  { id: 'l-game', theme: 'fun', needs: ['game'], label: 'I’d do the washing up if it gave me points', lean: [['quest-log-planner', 'It does give you points. Chores are side quests, and the job you’re avoiding is the boss fight.'], ['life-quest-game-master-planner', 'Three quests a day, and a hero who levels up when you do them.']] },
  { id: 'l-stationery', theme: 'fun', needs: ['journal'], label: 'I have beautiful notebooks I’m scared to write in', lean: [['inkbound', 'You can’t spoil this one. There’s always another page, and another notebook after that.'], ['luminafolio', 'A gorgeous cover, nine drawing tools, and no first page to be scared of.']] },
  { id: 'l-tired', theme: 'rest', needs: ['burnout'], label: 'I’m tired in a way sleep doesn’t fix', lean: [['life-on-pause', 'It helps you put things down: it sorts what can wait and tells people for you.'], ['burnout-recovery-blueprint', 'It looks at your energy a day at a time and keeps the plan small.']] },
  { id: 'l-loud', theme: 'rest', needs: ['overwhelm'], label: 'Some days the fridge is too loud', lean: [['aura-grounding-mixer', 'Cover it up with a sound you’ve mixed yourself.'], ['grounding-board', 'Tap how it feels and it takes you through settling down.']] },
  { id: 'l-relax', theme: 'rest', needs: ['restless'], label: 'I get bored about four minutes into relaxing', lean: [['do-not-disturb', 'It’s rest with things to look at: a hotel room, a view and room service.'], ['dopamine-menu', '146 nice things go by on a belt. Pick one before minute five.'], ['fidget-tin', 'Something for your hands, so the rest of you can stop.']] },
  { id: 'l-book-write', theme: 'dream', needs: ['study'], label: 'There’s a book in me and it’s been there a while', lean: [['writers-block-focus-timer', 'Short writing sessions with prompts, made for getting past the blank page.'], ['mists-focus-companion', 'Ten minutes with a creature who writes beside you.']] },
  { id: 'l-resolution', theme: 'dream', needs: ['newyear'], label: 'My New Year’s resolutions have never met February', lean: [['twelve-week-revival-planner', 'It only asks for twelve weeks, and you can start any Monday.'], ['sidequest-planner', 'Tiny quests instead of resolutions, and a reset for when you drop off.']] },
  { id: 'l-lunch', theme: 'body', needs: ['food'], label: 'Sometimes lunch is a biscuit over the sink', lean: [['plate-quest', 'It’s a game about eating a bit better, with badges and no telling off.'], ['fuel-log', 'If you like numbers, see how your day adds up.']] },
  { id: 'l-gym', theme: 'body', needs: ['gym'], label: 'I go to the gym and guess what I lifted last time', lean: [['gym-tracker', 'Last time’s sets and weights are waiting for you, and no subscription.']] },
  { id: 'l-doctor', theme: 'body', needs: ['health'], label: 'I forget every symptom the second I see the doctor', lean: [['haven-journal', 'Note things as they happen and print a one-page brief to hand over.']] },
];

// They read every line and none were true. Good for them: something just for fun.
const SORTED: Answer = { id: 'l-none', label: 'None of them', lean: [['rabbit-hole', 'With nothing to fix, you may as well get lost in something you love. It has 132 ways in.'], ['fidget-tin', 'No reason needed. There’s goo, dominoes and a sitar.'], ['dopamine-menu', '146 good things to do with all that peace.']] };

const ORDER: Theme[] = ['people', 'home', 'head', 'money', 'work', 'rest', 'fun', 'dream', 'body'];

/** The next lines to show: first a spread, then more of whatever rang true, plus something new. */
export function deal(live: Set<string>, seen: string[], tapped: string[], n = 9): Line[] {
  const left = LINES.filter(l => !seen.includes(l.id) && l.lean.some(([s]) => live.has(s)));
  const warm = new Set(LINES.filter(l => tapped.includes(l.id)).map(l => l.theme));
  const out: Line[] = [];
  const themes = [...ORDER].sort((a, b) => Number(warm.has(b)) - Number(warm.has(a)));
  while (out.length < n && out.length < left.length) {
    for (const t of themes) {
      const more = left.filter(l => l.theme === t && !out.includes(l)).slice(0, seen.length && warm.has(t) ? 2 : 1);
      out.push(...more);
    }
  }
  return out.slice(0, n);
}

// ─── Something useful, whether they buy or not ──────────────────────────────
// One thing to try today for each need. It has to work without any product.
export const TIPS: Record<string, string> = {
  debt: 'Write down each debt, what you owe and its interest rate. Pay the minimum on all of them, and put anything spare on the one with the highest rate. If you’re missing payments, a free debt charity can help, and it won’t judge you.',
  overview: 'Look at the last seven days only. Put each thing you spent in one of three piles: had to, glad I did, don’t remember. The third pile is where to start.',
  calm: 'Look at one number today, your balance, then close the app. That’s the whole job. Doing it tomorrow as well makes it smaller.',
  uneven: 'Work out the least you need to get through a month. Divide what you’ve got by that number, and you know how long you’re covered.',
  season: 'Add up what the last one really cost, food and travel included, then divide by twelve. That’s your monthly amount.',
  side: 'Open a second account just for the business, even a free personal one if your bank allows it. Half of bookkeeping is not having to untangle things later.',
  burnout: 'Pick one thing you were going to do today and don’t do it. If it affects someone, “I’m not able to do this today, sorry” is a full message.',
  overwhelm: 'Turn down one thing at a time: a light, a sound, a scratchy label. Then breathe out for longer than you breathe in, five times.',
  restless: 'Set a timer for ten minutes and do something with your hands that you can’t get wrong. Peel an orange, sort a drawer, draw spirals.',
  social: 'Before you say yes to anything, say “let me check and I’ll come back to you”. It buys you time to ask whether you want to go.',
  diagnosis: 'You don’t have to change anything this week. Start a note on your phone of things that suddenly make sense, and add to it when they turn up.',
  heat: 'Cool your wrists and the back of your neck with cold water, and shut the curtains before the sun reaches the room. If you’re confused or stop sweating, get medical help straight away.',
  start: 'Make the first step embarrassingly small. Not “do the tax return”, just “find the letter”. Stop there if you like. You often won’t.',
  stay: 'Keep a scrap of paper next to you. When a thought pulls at you, write three words of it down and carry on. It’ll still be there later.',
  time: 'Guess how long your next job will take, then time it. Do that for three jobs and you’ll know how much to add to your guesses.',
  reset: 'Don’t catch up. Choose three things that matter by Sunday, and move everything else to a list called “later”.',
  study: 'Work for 25 minutes, then close the book and write down what you remember. That sticks better than reading it again.',
  newyear: 'Pick one thing to stop doing before you pick anything to start. It frees up the time.',
  whole: 'Set a timer for ten minutes and write down everything in your head, in any order. Don’t sort it today.',
  goals: 'Finish this sentence three times: “I’d be proud of this year if…”. The one you’d mind losing is the real goal.',
  game: 'Give one dull job three points today and swap ten points for something you like. It works even when you know what you’re doing to yourself.',
  daily: 'Leave your planner open where you drink your first coffee or tea. Where it lives matters more than what’s in it.',
  class: 'Mark one question for the whole class before moving on to the next. It’s quicker than one pupil at a time, and fairer.',
  home: 'Take one bag round one room and only pick up rubbish. Stop when the bag’s full, or when you are.',
  reading: 'Put the book you’re reading on your pillow in the morning. You’ll have to pick it up at night to get into bed.',
  journal: 'Ruin the first page on purpose. Scribble on it. Now the rest of the book is safe to use.',
  idea: 'Ask three people who’d actually pay for it what they do about the problem now. Don’t mention your idea until the end.',
  launch: 'Tell one person who could buy from you that you’re open, today, before anything’s perfect. The first sale teaches you more than the logo.',
  clients: 'At the end of each day, write the next step beside each client’s name. If you can’t name one, that’s the client to message.',
  money: 'Take your last job, count every hour including the emails, and divide what you were paid by it. That’s your real rate.',
  content: 'Write down five questions customers have asked you. That’s five posts.',
  systems: 'Next time you do a job you hate, record your screen or talk it through on your phone. That recording is your first instruction sheet.',
  coach: 'Put one sentence at the top of your site: who you help, and what’s different for them afterwards. Leave your qualifications for lower down.',
  author: 'Make sure your site has one obvious place to join your email list. Readers who like one book want to know about the next.',
  booklaunch: 'Write to ten readers now and ask if they’d like an early copy in return for an honest review. Reviews take longest, so start there.',
  authorpress: 'Write your bio three ways: one line, fifty words and a hundred and fifty. You’ll be asked for all three.',
  speaker: 'Film your next talk, even on a phone at the back of the room. Organisers want to see you more than they want to read about you.',
  speakerpress: 'Name each talk after what the audience leaves with, not the subject. It’s easier to say yes to.',
  fitness: 'Ask your last three happy clients for one sentence about what changed. Put those above your prices.',
  podcast: 'Write each episode title as the question it answers. That’s what people type into search.',
  stream: 'Watch five minutes of your last stream with the sound off. If you can’t tell what’s going on, that’s the first thing to fix.',
  freelancer: 'Message two past clients and ask if there’s anything coming up. It’s the quickest work you’ll ever find.',
  va: 'List ten jobs you can take off someone’s hands this week. That list is your services page.',
  shop: 'Photograph one thing you make by a window, on a plain surface, in the morning. Better light sells more than more products.',
  gym: 'Write down today’s weights before you leave the gym. Next time, add one more rep. That’s the whole secret.',
  food: 'Add something before you take anything away. Any fruit or raw veg on the side counts.',
  health: 'Before an appointment, write down the three things you most want to say and hand over the paper if you freeze.',
  wedding: 'Each choose the one thing you’d hate to go wrong. Spend your time and money there, and let the rest be good enough.',
  hen: 'Agree the budget per person before anyone suggests an activity. It saves the awkward messages.',
  holidays: 'Decide the one thing that makes it feel special for you, and drop one thing you only do because you always have.',
  party: 'Send the date as soon as you’ve got it, and the details later. People keep a day free, not a plan.',
  baby: 'Keep one list on your phone called “ask the midwife”. The questions always turn up at 3am.',
};

// ─── Looking things up ──────────────────────────────────────────────────────

const ANSWERS = new Map<string, Answer & { question?: string; needs?: string[] }>([
  ...Object.values(QUESTIONS).flatMap(q => q.answers.map(a => [a.id, { ...a, question: q.id }] as const)),
  ...[SORTED, ...LINES].map(l => [l.id, l] as const),
]);
export const answerById = (id: string) => ANSWERS.get(id);
export const isLine = (id: string) => id.startsWith('l-');

/** A question with only the answers we have something for. Nothing if there's no real choice left. */
export function liveQuestion(id: string, live: Set<string>): Question | undefined {
  const q = QUESTIONS[id];
  if (!q) return undefined;
  const answers = q.answers.filter(a => a.none || a.custom || a.lean.some(([s]) => live.has(s)));
  const leads = new Set(answers.map(a => a.custom ?? a.lean.find(([s]) => live.has(s))?.[0]));
  return leads.size > 1 ? { ...q, answers } : undefined;
}

/** Take back an answer, and whatever was only asked because of it. */
export function without(answers: string[], id: string): string[] {
  const then = answerById(id)?.then;
  return answers.filter(x => x !== id && !(then && answerById(x)?.question === then));
}

/** The next question about their situation: whatever follows from the last answer, then the next thing they need. */
export function nextSpecific(ask: { needs: string[]; answers?: string[] }, asked: string[], live: Set<string>): Question | undefined {
  const given = (ask.answers ?? []).map(answerById);
  if (given.some(a => a && isLine(a.id))) return undefined;   // they've told us through the lines
  const follow = given.map(a => a?.then).filter((x): x is string => !!x);
  for (const id of [...follow, ...ask.needs]) {
    if (asked.includes(id)) continue;
    const q = liveQuestion(id, live);
    if (q) return q;
  }
  return undefined;
}

/** Answers someone already gave in their own words, so we never ask what they've just told us. */
export function heardAnswers(plainText: string, needs: string[], live: Set<string>): string[] {
  return needs.flatMap(n => {
    const hit = liveQuestion(n, live)?.answers.find(a => a.hear?.test(plainText));
    return hit ? [hit.id] : [];
  });
}

/** How strongly what they said points at each product, and the line to show for it. */
export function leaning(answers: string[] = [], live?: Set<string>): Map<string, { points: number; why: string }> {
  const out = new Map<string, { points: number; why: string; best: number }>();
  answers.forEach((id, i) => {
    const a = answerById(id);
    a?.lean.filter(([slug]) => !live || live.has(slug)).forEach(([slug, why], rank) => {
      const points = [24, 12, 8][rank] ?? 5;
      const had = out.get(slug);
      const follow = a.question && answers.slice(0, i).some(x => answerById(x)?.then === a.question);
      const p = points + (follow ? 10 : 0);   // the follow-up is the sharper of the two
      out.set(slug, { points: (had?.points ?? 0) + p, why: !had || p > had.best ? why : had.why, best: Math.max(had?.best ?? 0, p) });
    });
  });
  return out;
}
