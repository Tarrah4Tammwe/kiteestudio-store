// The small free tools on "made for you" pages (/shelf/for/<who>, lib/people.ts).
// All words, no code: components/PeopleTool.tsx turns them into something to fill in.
//
// In the wording: {id} is what they typed (or the example until they do), {id^} the same
// with a capital, {id~} puts “a” or “an” in front, {id|this} says “this” if they left it empty, and [[ … {id} … ]] only appears once that box is filled in.
// Every result has more than one wording, so two people don't end up saying the same thing.
// None of these is a cut-down copy of something the shop sells.

export type Field = { id: string; label: string; ph: string; opt?: true; long?: true };
export type Blanks = { kind: 'blanks'; fields: Field[]; outs: { t: string; x: string[] }[] };
export type Messages = { kind: 'messages'; ask: string; fields: Field[]; list: { id: string; group: string; label: string; warm: string; direct: string }[] };
export type Ticks = { kind: 'ticks'; fields: Field[]; start: string[]; groups: { name: string; ticks: [label: string, line: string][] }[]; open: string[]; close: string[]; numbered?: true; most?: string };
export type Spread = {
  kind: 'spread'; by: 'weekend' | 'day'; date: string; list: string; ph: string; example: string[];
  /** Days (or weekends) before the date to leave empty, and how often to leave one free on the way. */
  clear: number; rest: number; twice?: true; free: string; last: string; again?: string;
};
export type Minutes = { kind: 'minutes' };
export type Tool = Blanks | Messages | Ticks | Spread | Minutes;
export type Tab = { id: string; label: string; tool: Tool };

const NAME: Field = { id: 'name', label: 'Who is it to? (optional)', ph: 'Their name', opt: true };
const business = (ph: string): Field => ({ id: 'me', label: 'Your name or business (optional)', ph, opt: true });
const ME: Field = { id: 'me', label: 'Your name (optional)', ph: 'How you sign off', opt: true };

export const PEOPLE_TOOLS: Record<string, Tab[]> = {
  // ─── Newly diagnosed ───────────────────────────────────────────────────────
  'late-diagnosed': [{ id: 'terms', label: 'Terms and conditions (of me)', tool: {
    kind: 'ticks', numbered: true, most: 'Five or six is plenty. People remember a short list.',
    fields: [{ id: 'me', label: 'What people call you (optional)', ph: 'Your name', opt: true }],
    start: ['Text me before you ring', 'Tell me the plan early', 'Say it plainly', 'If I go off to be on my own'],
    open: ['The terms and conditions of {me|me}. Please read before use.', 'A few things that make me easier to be around, and make life easier for me too.', 'I’ve been learning how I work. Here’s the short version.'],
    close: ['Thank you for reading to the end. Hardly anyone does with terms and conditions.', 'Nothing here is about you. It’s how I get to be more myself around you.', 'These may change as I work more of it out. Please ask me anything.'],
    groups: [
      { name: 'Getting hold of me', ticks: [
        ['Text me before you ring', 'Please text before you ring. A surprise phone call takes me an hour to recover from.'],
        ['I reply late, and I still like you', 'I sometimes reply days late. It’s never a sign of how much I like you.'],
        ['One question at a time', 'One question per message works best. If you send four, I’ll answer the last one and feel bad about the rest.'],
        ['Voice notes are fine', 'Voice notes are very welcome, long ones included.'],
      ] },
      { name: 'Plans', ticks: [
        ['Tell me the plan early', 'I like to know the plan early: where, who, how long, and what we’re eating.'],
        ['Changes need a warning', 'If a plan changes, tell me as soon as you know. I can do new plans. I can’t do surprise ones.'],
        ['I might leave early', 'I may leave before the end. It means I had enough of a good time.'],
        ['Ask me again next time', 'If I say no, please still ask me next time.'],
      ] },
      { name: 'Talking', ticks: [
        ['Say it plainly', 'Say it plainly, please. I miss hints, and I’d much rather be told.'],
        ['I may not look at you', 'If I’m not looking at you, I’m probably listening harder.'],
        ['Interrupting means I’m interested', 'I interrupt when I’m excited. Hold up a hand and carry on, I won’t mind.'],
        ['Let me finish the tangent', 'My stories go round the houses. They do arrive.'],
      ] },
      { name: 'When it’s too much', ticks: [
        ['If I go off to be on my own', 'If I disappear into another room, I’m resetting. Twenty minutes and I’m usually back.'],
        ['Noise and lights', 'Loud rooms and bright lights wear me out fast. Sitting at the edge helps, and so do headphones.'],
        ['Don’t ask what’s wrong', 'When I’m overwhelmed I can’t explain it. “Do you want company or space?” is a question I can answer.'],
        ['Movement helps', 'If I’m tapping, pacing or fiddling with something, it’s helping. Please leave me to it.'],
      ] },
    ],
  } }],

  // ─── Authors ───────────────────────────────────────────────────────────────
  authors: [
    { id: 'story', label: 'It’s a story', tool: {
      kind: 'blanks',
      fields: [
        { id: 'hero', label: 'Who is it about, in a few words?', ph: 'a night-shift nurse called Nia' },
        { id: 'want', label: 'What do they want?', ph: 'one ordinary summer' },
        { id: 'trouble', label: 'What goes wrong?', ph: 'her missing sister walks into the ward under someone else’s name' },
        { id: 'choice', label: 'What might they have to do?', ph: 'break every rule she works by' },
        { id: 'stakes', label: 'And if they don’t?', ph: 'lose her sister twice' },
        { id: 'love', label: 'For readers who love… (optional)', ph: 'small towns and big secrets', opt: true },
        { id: 'title', label: 'The title (optional)', ph: 'Your title', opt: true },
      ],
      outs: [
        { t: 'For the back of the book', x: [
          'All {hero} wants is {want}.\n\nThen {trouble}.\n\nNow it’s a choice: {choice}, or {stakes}.[[\n\nFor readers who love {love}.]]',
          '{hero^} wants {want}. It isn’t much to ask.\n\nBut {trouble}, and nothing about it adds up.\n\nThe only way through is to {choice}. The other way is to {stakes}.[[\n\nMade for anyone who loves {love}.]]',
          '{trouble^}.\n\nThat’s how it begins for {hero}, who only ever wanted {want}. How it ends depends on one thing: whether to {choice}, or {stakes}.[[\n\nIf you love {love}, start here.]]',
        ] },
        { t: 'For a post or an email', x: [
          'What would you do: {choice}, or {stakes}?\n\nThat’s the choice waiting for {hero}[[ in {title}]].',
          'My book, in one breath: {hero} wants {want}. Then {trouble}.',
          'I kept asking one question while I wrote[[ {title}]]: what if {trouble}?',
        ] },
        { t: 'When someone asks what it’s about', x: [
          'It’s about {hero}. Then {trouble}, and it’s either {choice} or {stakes}.',
          'You know when all you want is {want}? It’s about {hero}, who nearly gets it. Then {trouble}.',
        ] },
      ],
    } },
    { id: 'fact', label: 'It’s non-fiction', tool: {
      kind: 'blanks',
      fields: [
        { id: 'reader', label: 'Who is it for?', ph: 'people who’ve just been put in charge of their friends' },
        { id: 'stuck', label: 'What are they stuck on?', ph: 'how to give feedback without losing sleep' },
        { id: 'after', label: 'What can they do once they’ve read it?', ph: 'have the hard conversation on a Tuesday and still enjoy Wednesday' },
        { id: 'how', label: 'What’s inside?', ph: 'short chapters, real scripts and a page for bad days' },
        { id: 'you', label: 'Why you? (optional)', ph: 'fifteen years of managing people, badly at first', opt: true },
        { id: 'title', label: 'The title (optional)', ph: 'Your title', opt: true },
      ],
      outs: [
        { t: 'For the back of the book', x: [
          'This book is for {reader}.\n\nIf you’re stuck on {stuck}, you don’t need another lecture. You need {how}.\n\nBy the last page, you’ll be able to {after}.[[\n\nWritten from {you}.]]',
          'Nobody tells you {stuck}.\n\n[[{title^} does. ]]It’s written for {reader}, with {how}, so you can {after}.[[\n\nIt comes from {you}.]]',
        ] },
        { t: 'For a post or an email', x: [
          'I wrote the book I wish somebody had handed me. It’s for {reader}, and it’s about {stuck}.',
          'If you’ve ever wondered {stuck}, I’ve got {how} for you.',
        ] },
        { t: 'When someone asks what it’s about', x: [
          'It helps {reader} {after}.',
          'It’s about {stuck}. Mostly it’s {how}.',
        ] },
      ],
    } },
  ],

  // ─── Speakers and podcasters ───────────────────────────────────────────────
  speakers: [
    { id: 'minutes', label: 'How long is my script?', tool: { kind: 'minutes' } },
    { id: 'intro', label: 'Introduce me', tool: {
      kind: 'blanks',
      fields: [
        { id: 'name', label: 'Your name', ph: 'Amara Cole' },
        { id: 'does', label: 'What do you do?', ph: 'helps small charities raise money without burning out' },
        { id: 'known', label: 'One thing you’re proud of', ph: 'ran a food bank from a garage for six years' },
        { id: 'topic', label: 'What are you talking about today?', ph: 'how to ask for money without feeling awful' },
        { id: 'human', label: 'Something human (optional)', ph: 'owns more teapots than anyone needs', opt: true },
      ],
      outs: [
        { t: 'For the host to read out', x: [
          'Our next guest {does}. Before that, {name} {known}.[[ {name} also {human}.]] Here to talk about {topic}, please welcome {name}.',
          'If you’ve ever wondered {topic}, you’re in the right room. {name} {known}, and now {does}.[[ I’m told {name} {human}.]] Please welcome {name}.',
        ] },
        { t: 'For the event page or show notes', x: [
          '{name} {does}, and {known}. In this session: {topic}.[[ {name} {human}.]]',
          '{topic^}: a talk by {name}, who {does}. {name} {known}[[, and {human}]].',
        ] },
        { t: 'For you to say yourself', x: [
          'Hi, I’m {name}. Today is about {topic}, and I promise it’s useful.',
          'I’m {name}. I want you to leave here knowing {topic}. Let’s start.',
        ] },
      ],
    } },
  ],

  // ─── Service businesses ─────────────────────────────────────────────────────
  // “Any service” comes first, so nobody lands on somebody else’s trade.
  'service-businesses': [
    { id: 'any', label: 'Any service', tool: {
      kind: 'ticks', numbered: true, most: 'Four or five is plenty. You can ask the rest once they’ve said yes.',
      fields: [NAME, business('Your business name')],
      start: ['What do you need?', 'Where?', 'When by?', 'What’s the budget?'],
      open: ['{hi}\n\nThank you for getting in touch. A few quick questions so I can give you a fair price first time:', '{hi}\n\nI’d love to help. Could you please tell me a little more, so I don’t have to guess:', '{hi}\n\nThank you for thinking of me. Short answers are completely fine:'],
      close: ['Once I have these I’ll send you a price and the dates I’ve got.[[\n\n{me}]]', 'If typing is a pain, please send me a voice note instead. I’ll reply with a price and when I’m free.[[\n\n{me}]]'],
      groups: [
        { name: 'The job', ticks: [
          ['What do you need?', 'What do you need doing, in a sentence or two?'],
          ['What does done look like?', 'How will you know it’s gone well?'],
          ['Tried before?', 'Has anyone worked on this before? If so, what did you like, and what would you change?'],
          ['Photos or examples', 'Do you have any photos or examples you could send me?'],
        ] },
        { name: 'Where and when', ticks: [
          ['Where?', 'Where are you, or would online work for you?'],
          ['When by?', 'Is there a date it has to be done by?'],
          ['One-off or regular?', 'Is this a one-off, or something you’d like regularly?'],
          ['Best days and times', 'Which days and times usually suit you?'],
        ] },
        { name: 'Making it easy', ticks: [
          ['What’s the budget?', 'Do you have a rough budget in mind? It helps me suggest the right thing.'],
          ['Who decides?', 'Is there anyone else who needs to agree before we book it in?'],
          ['How to reach you', 'What’s the best way to reach you: text, email or a call?'],
          ['Anything I should know', 'Is there anything that would make this easier for you?'],
        ] },
      ],
    } },
    { id: 'therapy', label: 'Therapy and wellbeing', tool: {
      kind: 'ticks', numbered: true, most: 'Keep it light. The rest can wait until you meet.',
      fields: [NAME, business('Your practice name')],
      start: ['What brings you here?', 'Online or in person?', 'Days and times', 'Making it comfortable'],
      open: ['{hi}\n\nThank you for getting in touch. I know the first message can be the hardest one. Before we book anything, could you please tell me:', '{hi}\n\nI’m glad you wrote. There are no wrong answers here, and one line for each is plenty:', '{hi}\n\nThank you for your message. A few small questions so that our first session is easy to get to and easy to be in:'],
      close: ['Please don’t feel you need to explain everything here. We’ll have time for that when we meet. I’ll reply with some times and what a session costs.[[\n\n{me}]]', 'Answer as many as you like and leave the rest. I’ll come back to you with a couple of times, the price, and what to expect on the day.[[\n\n{me}]]'],
      groups: [
        { name: 'Finding a fit', ticks: [
          ['What brings you here?', 'In a line or two, what would you like some help with? Only share what you’re happy to put in a message.'],
          ['Seen someone before?', 'Have you seen anyone for this before? If so, is there anything you’d like more of, or less of?'],
          ['Who is it for?', 'Is this for you, or are you getting in touch for someone else?'],
          ['What are you hoping for?', 'What would you like to feel different in a few months?'],
        ] },
        { name: 'Getting here', ticks: [
          ['Online or in person?', 'Would you rather meet online, in person, or by phone?'],
          ['Days and times', 'Which days and times are easiest for you?'],
          ['How often?', 'Do you have a feel for how often you’d like to meet? It’s fine not to know yet.'],
          ['How you’re paying', 'Will you be paying yourself, or through insurance or an employer?'],
        ] },
        { name: 'Being comfortable', ticks: [
          ['Making it comfortable', 'Is there anything that would make the room easier for you, like lower lights, something to fiddle with, or a break halfway?'],
          ['Getting in and out', 'Do you need step-free access, or anything else to get in and out easily?'],
          ['How to contact you', 'Is it all right to text or email you, and is there anywhere you’d rather I didn’t leave a message?'],
          ['If it’s urgent', 'I can’t answer urgent messages. If you don’t feel safe, please call your local emergency number or a crisis line now, rather than waiting for me.'],
        ] },
      ],
    } },
    { id: 'beauty', label: 'Hair and beauty', tool: {
      kind: 'ticks', numbered: true, most: 'Ask what changes the time or the price. Save the chat for the chair.',
      fields: [NAME, business('Studio Nine')],
      start: ['What would you like?', 'A photo of now', 'Allergies', 'When?'],
      open: ['{hi}\n\nThank you for getting in touch! So I can book you the right amount of time, could you please tell me:', '{hi}\n\nI’d love to have you in. A few quick ones first:', '{hi}\n\nThank you for your message. Answer these and I’ll tell you how long it takes and what it costs:'],
      close: ['As soon as I have these I’ll send you a price, how long to allow, and the times I’ve got free.[[\n\n{me}]]', 'Photos are really helpful, and no, it doesn’t need to look nice in them. That’s my job.[[\n\n{me}]]'],
      groups: [
        { name: 'The look', ticks: [
          ['What would you like?', 'What are you hoping to have done?'],
          ['A picture you love', 'Do you have a picture of something you love? One you don’t like helps too.'],
          ['A photo of now', 'Could you send me a photo of how it is now, in daylight if you can?'],
          ['Special occasion', 'Is it for something special? If so, what’s the date?'],
        ] },
        { name: 'Before I start', ticks: [
          ['Last time', 'When did you last have it done, and what was used?'],
          ['Allergies', 'Do you have any allergies, sensitive skin, or a reaction you’ve had before?'],
          ['Patch test', 'Could you come in for a quick patch test a couple of days before?'],
        ] },
        { name: 'Being comfortable', ticks: [
          ['When?', 'Which days and times suit you?'],
          ['Come to you?', 'Would you like to come to me, or shall I come to you?'],
          ['Chatty or not', 'Would you like a chatty appointment or a silent one? Both are lovely.'],
          ['Smells and noise', 'Are there any smells, sounds or lights that bother you? I can plan around them.'],
        ] },
      ],
    } },
    { id: 'cleaning', label: 'Cleaning', tool: {
      kind: 'ticks', numbered: true, most: 'Pick what you need to price it. You can ask the rest on the day.',
      fields: [NAME, business('Bright & Early Cleaning')],
      start: ['How big is it?', 'When was it last cleaned properly?', 'Who lives there?', 'How often?'],
      open: ['{hi}\n\nThank you for getting in touch. A few quick questions so I can give you a fair price first time:', '{hi}\n\nI’d love to help. So the price I give you is the price you pay, could you please tell me:', '{hi}\n\nThank you for asking me. Short answers are fine:'],
      close: ['As soon as I have these I’ll send you a price. A few photos would help too, if you don’t mind. Please don’t tidy up first![[\n\n{me}]]', 'I’ll come back to you with a price the same day. If it’s easier, send me a quick video walk-round instead.[[\n\n{me}]]'],
      groups: [
        { name: 'The place', ticks: [
          ['How big is it?', 'How many bedrooms and bathrooms are there?'],
          ['When was it last cleaned properly?', 'Roughly when did it last have a deep clean? No judgement, it only tells me how long to allow.'],
          ['Who lives there?', 'Who lives there, pets included?'],
          ['Floors and surfaces', 'Are there any floors or surfaces that need special care, like wood, marble or natural stone?'],
        ] },
        { name: 'The job', ticks: [
          ['How often?', 'Would you like a one-off clean, or weekly, fortnightly or monthly?'],
          ['What matters most?', 'If I only had time for one room, which would you want done?'],
          ['Extras', 'Would you like any extras, such as the inside of the oven, the fridge or the windows?'],
          ['Moving out', 'Is it for a move? If so, what date do the keys go back?'],
        ] },
        { name: 'On the day', ticks: [
          ['Keys and access', 'Will you be in, or should we arrange keys?'],
          ['Parking', 'Is there somewhere to park close by?'],
          ['Products', 'Are you happy for me to bring my own products, or are there allergies or favourites I should know about?'],
          ['Things to leave alone', 'Is there anything you’d like me to leave exactly where it is?'],
        ] },
      ],
    } },
    { id: 'repairs', label: 'Repairs and gardens', tool: {
      kind: 'ticks', numbered: true, most: 'Photos answer half of these on their own, so ask for those first.',
      fields: [NAME, business('Your business name')],
      start: ['What needs doing?', 'Photos', 'Is it urgent?', 'Getting to it'],
      open: ['{hi}\n\nThank you for getting in touch. So I turn up with the right tools, could you please tell me:', '{hi}\n\nI can probably help with that. A few questions before I give you a price:', '{hi}\n\nThank you for the message. Quick answers are fine, I only need the gist:'],
      close: ['Once I’ve had a look at these I’ll tell you a price, or say if I need to see it first.[[\n\n{me}]]', 'I’ll let you know what it’s likely to cost and when I can come. If it’s a job for someone else, I’ll say so.[[\n\n{me}]]'],
      groups: [
        { name: 'The job', ticks: [
          ['What needs doing?', 'What needs doing, and when did it start?'],
          ['Photos', 'Could you send two photos please, one close up and one from further back?'],
          ['How big?', 'Roughly how big is it? Counting your steps is close enough.'],
          ['Has anyone had a go?', 'Has anyone had a go at fixing it already? I won’t tell.'],
        ] },
        { name: 'When', ticks: [
          ['Is it urgent?', 'Is it urgent, or can it wait for a dry day and a free morning?'],
          ['One-off or regular visits?', 'Is it a one-off, or would you like me to come back through the year?'],
          ['When are you in?', 'When is somebody in to let me through the door or gate?'],
        ] },
        { name: 'On the day', ticks: [
          ['Getting to it', 'Is there anything in the way: stairs, a narrow gate, parked cars?'],
          ['Pets and children', 'Are there any pets or little ones I should watch out for?'],
          ['Materials', 'Have you bought any materials, or would you like me to?'],
          ['Taking it away', 'Would you like me to take the rubbish away with me?'],
          ['Whose place?', 'Do you own the place, or do we need to check with the landlord first?'],
        ] },
      ],
    } },
    { id: 'lessons', label: 'Lessons', tool: {
      kind: 'ticks', numbered: true, most: 'Start with what they want and when. You’ll learn the rest in the first lesson.',
      fields: [NAME, business('Your name or school')],
      start: ['Who is it for?', 'What do they want?', 'Where are they now?', 'Which times?'],
      open: ['{hi}\n\nThank you for getting in touch. So the first lesson is a good one, could you please tell me:', '{hi}\n\nI’d love to teach you, or whoever this is for. A few things first:', '{hi}\n\nThank you for asking. These help me plan something that isn’t a waste of anyone’s Tuesday:'],
      close: ['I’ll reply with my price, some times, and what we’d do first.[[\n\n{me}]]', 'If you’re not sure about any of them, leave it blank. That’s what the first lesson is for.[[\n\n{me}]]'],
      groups: [
        { name: 'The learner', ticks: [
          ['Who is it for?', 'Who are the lessons for, and how old are they?'],
          ['What do they want?', 'What would you like to be able to do by the end?'],
          ['Where are they now?', 'Where are things now? “Total beginner” is a great answer.'],
          ['How they learn', 'What helps things stick: seeing it, hearing it, doing it, or moving about? Anything that really doesn’t work?'],
        ] },
        { name: 'The plan', ticks: [
          ['Which times?', 'Which days and times could work every week?'],
          ['Online or together?', 'Would you like lessons online or face to face?'],
          ['Is there an exam?', 'Is there an exam, a show or a date we’re working towards?'],
          ['How long?', 'How long is a comfortable lesson? Half an hour is fine.'],
        ] },
        { name: 'Good to know', ticks: [
          ['What they’ve got', 'What do you have already, like books, software or an instrument?'],
          ['What went wrong last time', 'If you’ve had lessons before, what put you off?'],
          ['Something they love', 'What are they really into? I’ll sneak it in.'],
        ] },
      ],
    } },
    { id: 'pets', label: 'Pets', tool: {
      kind: 'ticks', numbered: true, most: 'Safety first, then the funny habits.',
      fields: [NAME, business('Your business name')],
      start: ['Who am I looking after?', 'What do you need?', 'Other dogs and people', 'Health and medicine'],
      open: ['{hi}\n\nThank you for getting in touch. I can’t wait to meet them. Could you please tell me:', '{hi}\n\nI’d love to help. A few questions about the boss of the house:', '{hi}\n\nThank you for your message. So they’re safe and happy with me:'],
      close: ['Please send a photo too. It isn’t strictly necessary, I just want one. I’ll reply with a price and when I’m free.[[\n\n{me}]]', 'I’ll come back to you with a price and a time to say hello first, so nobody is a stranger on day one.[[\n\n{me}]]'],
      groups: [
        { name: 'Them', ticks: [
          ['Who am I looking after?', 'What’s their name, what kind of animal are they, and how old?'],
          ['Other dogs and people', 'How are they with other animals, children and strangers?'],
          ['Scared of', 'Is there anything that frightens them? Bins, bikes and men in hats are all common.'],
          ['Tricks up their sleeve', 'Do they have any habits I should know about, like slipping a collar or eating socks?'],
        ] },
        { name: 'What you need', ticks: [
          ['What do you need?', 'Do you need walks, visits, overnight stays or a groom?'],
          ['Which days?', 'Which days and times, and from when?'],
          ['More than one?', 'Is it only them, or is there a whole gang?'],
        ] },
        { name: 'Keeping them safe', ticks: [
          ['Health and medicine', 'Do they have any health problems, allergies or medicine to take?'],
          ['Vet and emergency contact', 'Who is their vet, and who should I ring if I can’t reach you?'],
          ['Off the lead', 'Are you happy for them to be off the lead, or should they stay on?'],
          ['Getting in', 'How do I get in, and is there an alarm?'],
        ] },
      ],
    } },
    { id: 'events', label: 'Events', tool: {
      kind: 'ticks', numbered: true, most: 'The date comes first. If you’re not free, nothing else matters.',
      fields: [NAME, business('Your business name')],
      start: ['The date', 'Where is it?', 'How many people?', 'What’s the budget?'],
      open: ['{hi}\n\nThank you for getting in touch, and congratulations if that’s in order! Could you please tell me:', '{hi}\n\nWhat a lovely thing to be asked. A few details so I can check I’m free and give you a proper price:', '{hi}\n\nThank you for thinking of me for this. It’s fine if some of it isn’t decided yet:'],
      close: ['I’ll check the date first and come straight back to you, then we can work out the rest together.[[\n\n{me}]]', 'Once I have these I’ll send you a price and what’s included. I’ll hold the date for you while you think.[[\n\n{me}]]'],
      groups: [
        { name: 'The day', ticks: [
          ['The date', 'What’s the date, and is there any wiggle room?'],
          ['Where is it?', 'Where is it, and is it indoors or out?'],
          ['How many people?', 'Roughly how many people are you expecting?'],
          ['What time?', 'What time does it start, and when would you need me to be ready?'],
        ] },
        { name: 'What you’d like', ticks: [
          ['What’s the occasion?', 'What are you celebrating?'],
          ['What do you want from me?', 'What would you like me to do, make or bring?'],
          ['The feel of it', 'Give me three words for how you’d like it to feel.'],
          ['Definitely not', 'Is there anything you definitely don’t want?'],
        ] },
        { name: 'The practical bits', ticks: [
          ['What’s the budget?', 'Do you have a rough budget? I’d rather suggest something that fits.'],
          ['Diets and access', 'Does anyone have allergies, a special diet or access needs?'],
          ['Who’s in charge?', 'Who should I speak to on the day, so I’m not asking you?'],
        ] },
      ],
    } },
  ],

  // ─── Coaches and personal trainers ─────────────────────────────────────────
  coaches: [{ id: 'checkin', label: 'Client check-in', tool: {
    kind: 'ticks', most: 'Three questions get answered. Ten get saved for later and forgotten.',
    fields: [NAME, ME],
    start: ['How was the week?', 'What got in the way?', 'One thing for next week'],
    open: ['{hi}\n\nTime for our check-in. Short answers are perfect, and a voice note is fine too.', '{hi}\n\nHow are you doing? A few quick questions, and there are no wrong answers.', '{hi}\n\nChecking in on you. Please answer whichever of these you can.'],
    close: ['Thank you! I’ll read it before we next speak.[[\n\n{me}]]', 'If this week went sideways, please tell me that instead. We’ll work with it.[[\n\n{me}]]', 'No rush. Any time before our next session is great.[[\n\n{me}]]'],
    groups: [
      { name: 'For anyone', ticks: [
        ['How was the week?', 'If this week was weather, what was it?'],
        ['What went well?', 'What’s one thing that went better than you expected?'],
        ['What got in the way?', 'What got in the way, if anything did?'],
        ['One thing for next week', 'What’s the one thing you’d like next week to have in it?'],
        ['What do you need from me?', 'What would help most from me: a nudge, a plan, or a listening ear?'],
      ] },
      { name: 'Personal training', ticks: [
        ['Energy and sleep', 'How have you been sleeping, and what’s your energy like by the afternoon?'],
        ['Aches or niggles', 'Is anything sore in a way that doesn’t feel like training?'],
        ['Sessions done', 'Which sessions happened? If some didn’t, was it time, energy or not fancying it?'],
        ['Food, without the guilt', 'How has eating felt this week: easy, patchy or hard?'],
      ] },
      { name: 'Life and business coaching', ticks: [
        ['A decision they’re sitting on', 'Is there a decision you keep walking round?'],
        ['Something they avoided', 'What did you avoid? I’m asking out of interest, not to tell you off.'],
        ['What felt like them', 'When did you feel most like yourself this week?'],
      ] },
    ],
  } }],

  // ─── Freelancers and virtual assistants ────────────────────────────────────
  freelancers: [{ id: 'awkward', label: 'The awkward client email', tool: {
    kind: 'messages', ask: 'What do you need to say?',
    fields: [NAME, { id: 'what', label: 'The job or invoice (optional)', ph: 'invoice 042 for the website copy', opt: true }, ME],
    list: [
      { id: 'due', group: 'Getting paid', label: 'It’s due soon', warm: '{hi}\n\nJust a friendly heads-up that {what|my invoice} is due in the next few days. If you need anything from me to get it paid, please let me know.\n\nThank you, I’ve enjoyed working on this.', direct: '{hi}\n\nA reminder that {what|my invoice} is due this week. Please let me know if you need anything from me.\n\nThank you' },
      { id: 'late', group: 'Getting paid', label: 'It’s a day or two late', warm: '{hi}\n\nI hope your week’s going well. I can’t see a payment for {what|my invoice} yet, so I wanted to check it hadn’t slipped down the pile. Could you please let me know when it’s on its way?\n\nThank you!', direct: '{hi}\n\nPayment for {what|my invoice} was due and hasn’t reached me. Please could you send it today, or tell me the date it will be paid?\n\nThank you' },
      { id: 'weeks', group: 'Getting paid', label: 'It’s weeks late', warm: '{hi}\n\nI’m coming back to you about {what|my invoice}, which is now a few weeks overdue. I know things get busy. I do need to get this settled, so please could you pay it by Friday? If something’s wrong with the invoice, tell me and I’ll fix it today.\n\nThank you.', direct: '{hi}\n\n{what^|My invoice} is now several weeks overdue. Please pay it by Friday. I’ve paused further work until it’s settled.\n\nThank you' },
      { id: 'final', group: 'Getting paid', label: 'Last reminder', warm: '{hi}\n\nI’ve written a few times about {what|my invoice} and haven’t heard back, so this is my last reminder before I look at other ways to recover it. I’d much rather sort it out between us. Please could you pay it within seven days, or call me so we can agree a plan?\n\nThank you.', direct: '{hi}\n\nThis is my final reminder about {what|my invoice}. Please pay it within seven days. After that I’ll start the process of recovering it.\n\nRegards' },
      { id: 'deposit', group: 'Getting paid', label: 'Ask for a deposit first', warm: '{hi}\n\nI’m really looking forward to this. I hold your dates once the deposit is paid, so please could you send that over when you’re ready? As soon as it’s in, you’re in the diary.\n\nThank you!', direct: '{hi}\n\nI start once the deposit is paid. Please send it over and I’ll confirm your dates the same day.\n\nThank you' },
      { id: 'extra', group: 'Holding the line', label: 'That wasn’t in the quote', warm: '{hi}\n\nI like this idea. It’s outside what we agreed for {what|this project}, so I’d price it as a small extra. Would you like me to send you a cost, or shall we save it for the next round?\n\nEither is completely fine.', direct: '{hi}\n\nHappy to do this. It’s outside the original quote, so I’ll send a price for it first. Please say yes to that before I start.\n\nThank you' },
      { id: 'cheaper', group: 'Holding the line', label: 'Can you do it cheaper?', warm: '{hi}\n\nThank you for being upfront about your budget. I can’t do all of it for less, and I’d never want to do half a job without telling you. What I can do is take something out. Which part matters most to you?', direct: '{hi}\n\nI can’t lower the price for the same work. I can take something out to fit your budget. Please tell me which parts you need most.' },
      { id: 'call', group: 'Holding the line', label: 'Could this call be an email?', warm: '{hi}\n\nCould we do this one over email, please? I think better in writing, and you’ll get a proper answer from me instead of a quick one. Send me your questions and I’ll reply by tomorrow.', direct: '{hi}\n\nPlease could you email me the questions instead of a call? I’ll answer them all by tomorrow.' },
      { id: 'raise', group: 'Holding the line', label: 'My prices are going up', warm: '{hi}\n\nI wanted to tell you before anyone else: my prices go up from the start of next month. You’ve been lovely to work with, so anything you book before then stays at the old price. Please ask me if you’d like the details.\n\nThank you for sticking with me.', direct: '{hi}\n\nMy prices go up from the start of next month. Anything booked before then stays at the current price. Please let me know if you’d like to book.' },
      { id: 'gone', group: 'Holding the line', label: 'They’ve stopped replying', warm: '{hi}\n\nI haven’t heard from you in a little while, so I hope all’s well. I’ve got everything ready for {what|our project} and I’m stuck without your answer. Could you please send me a yes, a no or a “not yet”? Any of the three helps.', direct: '{hi}\n\nI can’t carry on with {what|our project} until I hear from you. Please reply this week, or I’ll pause it and give your slot to someone else.\n\nThank you' },
    ],
  } }],

  // ─── Makers and small shops ────────────────────────────────────────────────
  makers: [{ id: 'describe', label: 'Describe my product', tool: {
    kind: 'blanks',
    fields: [
      { id: 'thing', label: 'What is it?', ph: 'stoneware mug' },
      { id: 'how', label: 'How is it made, or what from?', ph: 'thrown by hand and glazed twice in sea green' },
      { id: 'who', label: 'Who is it for?', ph: 'people who let their tea go cold' },
      { id: 'use', label: 'When would they use it?', ph: 'the first cup of the day, before anyone else is up' },
      { id: 'size', label: 'Size or details', ph: '10 cm tall, holds a proper 350 ml, dishwasher safe' },
      { id: 'odd', label: 'What makes each one different? (optional)', ph: 'the glaze runs its own way, so no two match', opt: true },
    ],
    outs: [
      { t: 'The title', x: ['{thing^}, {how}', '{thing^} for {who}'] },
      { t: 'The description', x: [
        '{thing~^} for {use}.\n\nIt’s {how}, for {who}.[[ And {odd}.]]\n\nThe details: {size}.',
        'Made for {who}.\n\nPicture it: {use}. That’s what this {thing} is for. It’s {how}.[[\n\nEach one is a little different: {odd}.]]\n\nSize and care: {size}.',
        'Some things you use every day should be nice to hold. This {thing} is {how}, and it’s at its best for {use}.[[\n\nGood to know: {odd}.]]\n\n{size^}.',
      ] },
      { t: 'For a post', x: [
        'For {who}: {thing~}, {how}. Tag the person you thought of.',
        'Tell me about {use}. I made {thing~} for it.',
        'New on the bench: {thing~}, {how}.[[ {odd^}.]]',
      ] },
    ],
  } }],

  // ─── Content creators ──────────────────────────────────────────────────────
  creators: [{ id: 'one-idea', label: 'One idea, a week of posts', tool: {
    kind: 'blanks',
    fields: [
      { id: 'idea', label: 'Your one idea', ph: 'a short list beats a perfect plan' },
      { id: 'who', label: 'Who needs to hear it?', ph: 'people with six half-used planners' },
      { id: 'wrong', label: 'What do most people do instead?', ph: 'buy another planner in January' },
      { id: 'try', label: 'What could they try today?', ph: 'write three things on the back of an envelope' },
      { id: 'story', label: 'When did you learn this? (optional)', ph: 'the week I lost my planner and got everything done', opt: true },
    ],
    outs: [
      { t: 'Monday: a short video', x: ['Say first: “Please don’t {wrong}.”\nThen: why {idea}.\nShow them how to {try}.\nEnd on: “Try it today and tell me how it goes.”', 'Say first: “This one’s for {who}.”\nThen: “You’ve probably been told to {wrong}. I think {idea}.”\nEnd on: “Today, {try}. That’s it.”'] },
      { t: 'Tuesday: a question', x: ['Honest question for {who}: do you {wrong}? What happens next?', 'Agree or disagree: {idea}. I’ll read every answer.'] },
      { t: 'Wednesday: slides or a carousel', x: ['1. {idea^}\n2. What most of us do: {wrong}\n3. Why it doesn’t stick\n4. What to do today: {try}\n5. Save this for the next time you’re tempted', '1. For {who}\n2. You don’t have to {wrong}\n3. {idea^}\n4. Start here: {try}\n5. Send this to someone who needs it'] },
      { t: 'Thursday: the story behind it', x: ['[[I learnt this the hard way: {story}. ]]I used to {wrong}, like everyone else. Now I think {idea}.', '[[It started with {story}. ]]That’s when it clicked for me: {idea}.'] },
      { t: 'Friday: one line on its own', x: ['{idea^}.', 'A reminder for {who}: {idea}.'] },
      { t: 'The weekend: an email', x: ['Subject: before you {wrong}\n\nHi,\n\nI’ve been thinking about {who}, because I’ve been one of them. Here’s what I’d tell myself: {idea}.\n\nIf you do one thing this weekend, {try}. Then hit reply and tell me how it went, please. I read them all.', 'Subject: {idea}\n\nHi,\n\nA small thing to try this weekend: {try}.\n\nThat’s the whole email. It beats having to {wrong}, and it takes about a minute.'] },
    ],
  } }],

  // ─── Planning a wedding ────────────────────────────────────────────────────
  weddings: [{ id: 'awkward', label: 'The awkward wedding message', tool: {
    kind: 'messages', ask: 'What do you need to tell them?',
    fields: [NAME, { id: 'me', label: 'From (optional)', ph: 'Both your names', opt: true }],
    list: [
      { id: 'kids', group: 'The guest list', label: 'We’re not having children there', warm: '{hi}\n\nWe’re so happy you’re coming. We’ve had to make a tricky decision and keep the day to adults only, which I know means finding someone to look after the little ones. I’m telling you early so you’ve got as long as possible. Please don’t worry if it makes things difficult. We’d understand, and we’d still want to celebrate with you another day.', direct: '{hi}\n\nOur wedding is adults only, so we can’t include children on the day. I wanted to tell you early so you have time to arrange things. We’d love you to be there.' },
      { id: 'plus', group: 'The guest list', label: 'No plus-one, sorry', warm: '{hi}\n\nThank you for asking about bringing someone. We’ve got a small number of seats and we’ve had to say no to plus-ones for everybody, so it isn’t only you. You’ll be sitting with people you’ll like, I’ve made sure of it. I really hope you’ll still come.', direct: '{hi}\n\nWe can’t offer plus-ones, as the venue has a limit and we’ve reached it. It’s the same for everyone. I hope you’ll still come.' },
      { id: 'uninvited', group: 'The guest list', label: 'We couldn’t invite you', warm: '{hi}\n\nI’d rather you heard this from me. We’re having a very small wedding and we couldn’t invite everyone we love, and I’m sorry that includes you. It says nothing about what you mean to me. Can I take you out afterwards and tell you all about it, please?', direct: '{hi}\n\nI wanted to tell you myself: the wedding is very small, and we couldn’t invite everyone we wanted to. I’m sorry. I’d love to celebrate with you after.' },
      { id: 'rsvp', group: 'The guest list', label: 'Please reply to the invitation', warm: '{hi}\n\nI’m doing the seating plan, so this is a very glamorous message about chairs. Could you please let me know by Sunday whether you can make it? A no is completely fine. I only need to know how many dinners to order.', direct: '{hi}\n\nPlease could you tell us by Sunday if you’re coming? We have to give the venue final numbers.' },
      { id: 'money', group: 'The day itself', label: 'We’d prefer money to gifts', warm: '{hi}\n\nThank you for asking what we’d like! Having you there is plenty. If you did want to give something, a little towards the honeymoon would mean a lot, as our kitchen can’t take another toaster. Please don’t feel you have to.', direct: '{hi}\n\nThank you for asking. We don’t need gifts. If you’d like to give something, a contribution to our honeymoon would be lovely.' },
      { id: 'phones', group: 'The day itself', label: 'No phones during the ceremony', warm: '{hi}\n\nOne small ask for the day: please could you keep phones away during the ceremony? We’d love to look up and see your faces. Take as many pictures as you like afterwards, and send us the bad ones too.', direct: '{hi}\n\nPlease keep phones and cameras away during the ceremony. Photos are very welcome afterwards.' },
      { id: 'social', group: 'The day itself', label: 'Please don’t post it before we do', warm: '{hi}\n\nCould you do us a favour, please, and wait until we’ve shared a photo before you post any of yours? We’d like to tell a few people ourselves first. After that, post away.', direct: '{hi}\n\nPlease don’t post any photos until we’ve shared ours. Thank you.' },
      { id: 'opinions', group: 'Keeping the peace', label: 'Thank you, we’ve decided', warm: '{hi}\n\nI know you’re saying this because you care about the day, and I love that. We’ve talked it through and we’re happy with what we’ve chosen. What would really help is if you’d take on one job for us. Can I tell you what it is?', direct: '{hi}\n\nThank you for the suggestion. We’ve made our decision on this one, and we’re happy with it.' },
      { id: 'bridal', group: 'Keeping the peace', label: 'I didn’t pick you for the bridal party', warm: '{hi}\n\nI want you to hear this from me and not from a photo. We’ve kept the bridal party tiny, and it was horrible choosing. You’re one of the people I most want near me that day. Would you get ready with us in the morning, please?', direct: '{hi}\n\nWe’ve kept the bridal party very small, so I haven’t been able to ask everyone I’d like to. I wanted to tell you myself. I’d still love you with me that morning.' },
    ],
  } }],

  // ─── Baby on the way ───────────────────────────────────────────────────────
  'parents-to-be': [{ id: 'weekends', label: 'Weekends left', tool: {
    kind: 'spread', by: 'weekend', date: 'Your due date', list: 'What would you like done before then? One on each line.',
    ph: 'Paint the small bedroom', example: ['Clear out the small room', 'Put the cot together', 'Wash the tiny clothes', 'Pack the hospital bag', 'Cook things for the freezer', 'See friends, properly'],
    clear: 4, rest: 3, free: 'Nothing. Feet up.', last: 'From here on, nothing is planned. Babies don’t read calendars, and some come early.',
  } }],

  // ─── Studying ──────────────────────────────────────────────────────────────
  students: [{ id: 'backwards', label: 'Work back from the exam', tool: {
    kind: 'spread', by: 'day', date: 'The day of the exam', list: 'What’s on it? One topic on each line, with the ones you like least at the top.',
    ph: 'The one you’ve been avoiding', example: ['Cell biology', 'Genetics', 'Ecology', 'Enzymes', 'Past papers'],
    clear: 1, rest: 4, twice: true, again: 'Again, from memory:', free: 'Day off. It’s part of the plan.', last: 'The day before: an hour of the easy bits, pack your bag, early night.',
  } }],

  // ─── Money that goes up and down ───────────────────────────────────────────
  money: [{ id: 'words', label: 'Money, in words', tool: {
    kind: 'messages', ask: 'What do you need to say?',
    fields: [NAME, { id: 'what', label: 'What it’s for (optional)', ph: 'my electricity bill, account 1234', opt: true }, ME],
    list: [
      { id: 'time', group: 'To a company', label: 'I need more time to pay', warm: '{hi}\n\nI’m writing about {what|my account}. My income changes from month to month, and I can’t pay the full amount by the due date. I do want to pay it. Could you please give me a few more weeks, and confirm in writing that there won’t be extra charges while I catch up?\n\nThank you for your help.', direct: '{hi}\n\nI can’t pay {what|my bill} in full by the due date. Please could you move the date by a few weeks, pause any charges, and confirm this in writing?\n\nThank you' },
      { id: 'plan', group: 'To a company', label: 'Can I pay in smaller amounts?', warm: '{hi}\n\nI’d like to sort out {what|what I owe}, and I can’t do it in one go. Could we please agree a payment plan? I’d rather promise an amount I can keep to than one that looks good on paper. Please send me what we agree in writing, as I take things in better that way.\n\nThank you.', direct: '{hi}\n\nPlease could you set up a payment plan for {what|what I owe}? Please send me the options in writing, including any charges.\n\nThank you' },
      { id: 'cancel', group: 'To a company', label: 'Cancel this, please', warm: '{hi}\n\nPlease could you cancel {what|my subscription} from today and confirm the date it ends? I don’t need any offers to stay, thank you. If there’s anything left to pay, please tell me the exact amount.\n\nThank you for sorting it.', direct: '{hi}\n\nPlease cancel {what|my subscription} today and confirm the end date in writing. I don’t want any offers.\n\nThank you' },
      { id: 'refund', group: 'To a company', label: 'I’d like my money back', warm: '{hi}\n\nI’m hoping you can help. There’s a problem with {what|my order}, and I’d like a refund, please. I can send photos or the receipt if you need them. Could you tell me when to expect the money?\n\nThank you.', direct: '{hi}\n\nI’d like a refund for {what|my order}, please. Tell me what you need from me and when the money will arrive.\n\nThank you' },
      { id: 'skint', group: 'To people you like', label: 'I can’t afford that this month', warm: '{hi}\n\nI’d love to see you, and money’s a bit thin this month. Could we do something cheaper, please? Your sofa and a pot of tea would be perfect. If the plan’s already set, go and have a brilliant time and tell me everything.', direct: '{hi}\n\nI can’t afford it this month. Could we do something free instead, please? I still want to see you.' },
      { id: 'split', group: 'To people you like', label: 'Can we pay for what we had?', warm: '{hi}\n\nLooking forward to dinner! One small thing: could we each pay for what we order this time, please? I’m keeping an eye on things this month, and it means I can relax and enjoy it.', direct: '{hi}\n\nCould we each pay for our own this time, please? I’m on a budget this month.' },
      { id: 'owed', group: 'To people you like', label: 'You owe me some money', warm: '{hi}\n\nSlightly awkward one, so I’ll just ask. Could you please send over the money for {what|the other day} when you get a chance? If this month’s tight for you, tell me and we’ll work something out.', direct: '{hi}\n\nPlease could you send me the money for {what|the other day} this week? Thank you.' },
      { id: 'gifts', group: 'To people you like', label: 'Shall we skip presents?', warm: '{hi}\n\nCan I suggest something? Let’s skip presents this year, or set a tiny limit and make it silly. I’d much rather have a proper catch-up with you than either of us spending money we need. What do you think?', direct: '{hi}\n\nCould we skip presents this year, please? I’d rather spend the time together.' },
    ],
  } }],
};
