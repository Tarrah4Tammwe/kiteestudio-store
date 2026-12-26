// Feels Like (/shelf/feelings-wheel): a feelings wheel you can start from your body.
// Eight parts of the wheel, six words in each. The two that other wheels leave out,
// "Too much" and "My body needs something", are the ones our people ask for.
// Print version: scripts/freebies/feelings-wheel.mts reads this file, so run it after a change.

export type Feeling = { id: string; word: string; like: string; say: string; help: string };
export type Family = { id: string; name: string; short: string[]; colour: string; words: Feeling[] };

const f = (id: string, word: string, like: string, say: string, help: string): Feeling => ({ id, word, like, say, help });

export const FAMILIES: Family[] = [
  { id: 'good', name: 'Good', short: ['Good'], colour: '#FFC93C', words: [
    f('excited', 'Excited', 'Buzzing, can’t sit still, want to tell someone about it. It can feel a lot like nerves.', 'I’m really excited and I can’t sit still!', 'Tell someone who’ll enjoy it, or let your hands and feet have their moment.'),
    f('proud', 'Proud', 'Taller, warm in the chest, and maybe a bit embarrassed to say so.', 'I did something hard and I’m proud of it.', 'Write it down before your brain files it under “nothing special”.'),
    f('interested', 'Absorbed', 'Everything else has faded out, and there’s one more thing to look up.', 'I’m deep in something and loving it. Can I come back to you later?', 'Enjoy it. A drink within reach never hurts.'),
    f('loved', 'Loved', 'Soft, safe, shoulders down. Somebody gets it.', 'That made me feel really cared for. Thank you.', 'Stay in it a minute longer than you normally would.'),
    f('hopeful', 'Hopeful', 'A little lift, as if things could go right.', 'I think this might work out.', 'Nothing needed. You’re allowed to look forward to it.'),
    f('amused', 'Tickled', 'A grin you can’t put away.', 'I can’t stop laughing at this. Look!', 'Send it to the person who’ll find it just as funny.'),
  ] },
  { id: 'calm', name: 'Calm', short: ['Calm'], colour: '#8ED1B2', words: [
    f('content', 'Content', 'Nothing to fix. This is fine, and fine is lovely.', 'I’m happy just as we are.', 'Notice what’s around you, so you can find your way back here.'),
    f('relieved', 'Relieved', 'A big breath out, then suddenly tired.', 'It’s over and I can breathe again.', 'You might be sleepy or tearful now. That’s the tension leaving.'),
    f('safe', 'Safe', 'You don’t have to watch anything or anyone.', 'I feel comfortable here.', 'Remember who and what’s here. It’s useful information.'),
    f('rested', 'Rested', 'Sounds are softer and jobs look smaller.', 'I’ve got a bit of energy back.', 'Keep some of it. It doesn’t all need spending today.'),
    f('clear', 'Clear-headed', 'One thought at a time, and they’re in order.', 'I can think properly right now, so let’s talk.', 'A good moment for the one thing that needs your brain.'),
    f('okay', 'Okay', 'Not good, not bad. Just here.', 'I’m okay. Not much to report.', '“Okay” is a real answer. You don’t have to find a bigger one.'),
  ] },
  { id: 'sad', name: 'Sad', short: ['Sad'], colour: '#7FB2E5', words: [
    f('disappointed', 'Disappointed', 'A small drop, like missing a step.', 'I was looking forward to that, and I’m disappointed.', 'It can matter even if it was “only” a small thing.'),
    f('lonely', 'Lonely', 'An ache for someone, even with people around.', 'I’m a bit lonely. Could we talk, or just sit together?', 'One message to one person is plenty. Company without talking counts.'),
    f('hurt', 'Hurt', 'A sting that keeps replaying what they said.', 'What you said hurt, and I’d like to talk about it when I’m ready.', 'You can wait for the sting to settle before you reply.'),
    f('grieving', 'Grieving', 'Heavy, then fine, then heavy again. It can be for a person, a plan or a version of you.', 'I’m missing something I’ve lost, and it comes in waves.', 'There isn’t a right order or a right speed for this.'),
    f('left-out', 'Left out', 'On the wrong side of the glass.', 'I felt left out, and I’d have liked to be asked.', 'Check whether it’s a fact or a guess, if you’ve got the energy to.'),
    f('hopeless', 'Hopeless', 'As if nothing will change, and there’s no point trying.', 'Things feel really dark at the moment and I could do with some company, please.', 'Please don’t carry this one by yourself. Tell someone you trust, or a listening line.'),
  ] },
  { id: 'worried', name: 'Worried', short: ['Worried'], colour: '#C3A6EC', words: [
    f('anxious', 'Anxious', 'Your body’s ready to run, and there’s nothing to run from.', 'I’m anxious and I’m not totally sure why.', 'Longer breaths out than in. Then one small thing you can control.'),
    f('dread', 'Dread', 'Something’s coming and your stomach already knows.', 'I’m dreading this. Could you help me with the first bit, please?', 'Shrink it. What’s the very first minute of it?'),
    f('on-edge', 'On edge', 'Listening out for the next thing, jumping at noises.', 'I’m a bit jumpy today, so please don’t surprise me.', 'A corner seat, a familiar sound, fewer people if you can.'),
    f('unsure', 'Unsure', 'Going round the same options and landing nowhere.', 'I can’t decide yet. Can I have some more time, please?', 'Ask what you’d pick if nobody would ever know.'),
    f('embarrassed', 'Embarrassed', 'Hot face, and a wish to be a lamp for a while.', 'I’m embarrassed. Please could we move on?', 'You’ll remember this far longer than anyone else will.'),
    f('rejected', 'Rejected', 'Sudden, sharp and huge, from something that might have been small.', 'I think I’ve taken that hard. Are we okay?', 'It’s real, and it often shrinks. Give it an hour before you decide anything.'),
  ] },
  { id: 'angry', name: 'Angry', short: ['Angry'], colour: '#F0705E', words: [
    f('irritated', 'Irritated', 'Everything’s a bit too loud, too close or too slow.', 'I’m a bit snappy, and it’s not about you.', 'Often hunger, noise or tiredness wearing a hat. Check those first.'),
    f('frustrated', 'Frustrated', 'You know what you want to happen, and it won’t.', 'I’m stuck and it’s winding me up. Can you help, please?', 'Walk away from it for ten minutes. It’ll still be there.'),
    f('furious', 'Furious', 'Hot, loud and fast, all the way to your hands.', 'I’m too angry to talk well right now. I’ll come back to this.', 'Move something heavy, stamp, shout into a pillow. Reply later.'),
    f('unfair', 'Wronged', 'It’s not right, and you can’t let go of it.', 'That wasn’t fair, and it matters to me.', 'Write it all down with no intention of sending it.'),
    f('resentful', 'Resentful', 'You said yes, and you’ve been cross ever since.', 'I’ve taken on too much. I need to hand some of it back, please.', 'It usually points at a “no” that hasn’t been said yet.'),
    f('disgusted', 'Disgusted', 'Nose wrinkled, get it away. It works for smells and for behaviour.', 'I really can’t be near that, sorry.', 'You don’t need a good reason. Move away from it.'),
  ] },
  { id: 'much', name: 'Too much', short: ['Too', 'much'], colour: '#FF9A5A', words: [
    f('overwhelmed', 'Overwhelmed', 'Too many things, all first in the queue.', 'I’m overwhelmed. One thing at a time, please.', 'Put it all on paper, then hide the paper and do one.'),
    f('overstimulated', 'Overstimulated', 'Lights, sounds, labels in your clothes. Your skin’s had enough.', 'It’s too loud and bright for me. I’m going somewhere calmer for a bit.', 'Turn one thing off. Ears first, usually.'),
    f('meltdown', 'About to blow', 'It’s coming up and out, whether you like it or not.', 'I need to get out of here now, please.', 'Get somewhere safe and let it pass. Explaining can wait.'),
    f('frozen', 'Frozen', 'You want to move, and you’re still sitting there.', 'I’m stuck. Could you sit with me while I start, please?', 'Wiggle a toe. Honestly. Then a foot.'),
    f('restless', 'Restless', 'Nothing’s right, nothing’s interesting, and you can’t settle.', 'I can’t settle. Fancy doing something?', 'Your brain may just want something new. Change the room, the music or the snack.'),
    f('masked-out', 'Peopled out', 'You’ve been “on” all day and your face is tired.', 'I’ve run out of talking for today. It’s not you.', 'No more faces, no more small talk. Comfy clothes.'),
  ] },
  { id: 'nothing', name: 'Nothing much', short: ['Nothing', 'much'], colour: '#A9B4C2', words: [
    f('numb', 'Numb', 'You know there should be a feeling, and there isn’t.', 'I can’t feel much right now, so I might seem distant.', 'It may be your brain turning the volume down. Warmth, food and rest first.'),
    f('shutdown', 'Shut down', 'Words are hard, moving is hard, and everything’s far away.', 'I can’t talk right now. I’m okay, I just need time.', 'Lie down, dim the lights. Nodding and typing count as talking.'),
    f('burnt-out', 'Burnt out', 'Tired in a way that sleep hasn’t touched for weeks.', 'I’m burnt out and I need to do a lot less for a while.', 'Take things off the list before you add anything helpful to it.'),
    f('foggy', 'Foggy', 'Thoughts through cotton wool.', 'My brain’s foggy today. Could you write it down for me, please?', 'Not the day for big decisions. Water, then something easy.'),
    f('bored', 'Bored', 'Flat and itchy at once.', 'I’m bored out of my skull. Got anything?', 'Boredom can hurt, and it’s not laziness. Try something with your hands.'),
    f('dont-know', 'I don’t know', 'Something’s going on in there. No label on it yet.', 'I’m feeling something and I can’t name it yet.', 'You don’t have to solve it today. Try your body’s signs, or come back later.'),
  ] },
  { id: 'body', name: 'My body needs something', short: ['My body', 'needs', 'something'], colour: '#6FC7D6', words: [
    f('hungry', 'Hungry', 'Cross, shaky or tearful, and it’s been hours.', 'I need to eat something before I can talk about this.', 'Whatever’s easiest. Toast is a meal if you say it is.'),
    f('thirsty', 'Thirsty', 'Headachy, dry and a bit dim.', 'Two minutes, I need a drink.', 'A few sips now, and take the glass with you.'),
    f('tired', 'Tired', 'Everything’s sadder than it was this morning.', 'I’m too tired to be fair about this. Can we do it tomorrow, please?', 'Very few things need deciding tonight.'),
    f('hot-cold', 'Too hot or too cold', 'Fidgety and fed up, and it’s crept up on you.', 'I need to cool down or warm up. Back in a minute.', 'Change one layer, or hold something cold or warm.'),
    f('toilet', 'Need the toilet', 'Tense, distracted and somehow annoyed at everyone.', 'Back in a minute!', 'Go now. The thing you’re doing will wait.'),
    f('sore', 'In pain', 'Short-tempered, and holding part of you very still.', 'I’m sore today, so I’ll be slower than usual.', 'Pain uses up energy. Count it, and see to it if you can.'),
  ] },
];

export const ALL_FEELINGS = FAMILIES.flatMap(fam => fam.words.map(w => ({ ...w, family: fam })));
export const feeling = (id: string) => ALL_FEELINGS.find(w => w.id === id);

/** What someone can notice in their body, and the words it often goes with, likeliest first. */
export const SIGNS: { area: string; signs: { id: string; label: string; words: string[] }[] }[] = [
  { area: 'Head and face', signs: [
    { id: 'hot-face', label: 'Hot face or ears', words: ['embarrassed', 'furious', 'hot-cold', 'excited'] },
    { id: 'jaw', label: 'Tight jaw', words: ['frustrated', 'irritated', 'anxious', 'resentful', 'sore'] },
    { id: 'eyes', label: 'Prickly eyes', words: ['hurt', 'tired', 'overwhelmed', 'relieved', 'grieving'] },
    { id: 'headache', label: 'Achy head', words: ['thirsty', 'overstimulated', 'tired', 'hungry', 'irritated'] },
    { id: 'racing', label: 'Racing thoughts', words: ['anxious', 'overwhelmed', 'excited', 'unsure', 'on-edge'] },
    { id: 'wool', label: 'Can’t think', words: ['foggy', 'burnt-out', 'overwhelmed', 'hungry', 'shutdown'] },
  ] },
  { area: 'Chest and throat', signs: [
    { id: 'heart', label: 'Fast heart', words: ['anxious', 'excited', 'furious', 'on-edge', 'meltdown'] },
    { id: 'tight-chest', label: 'Tight chest', words: ['anxious', 'overwhelmed', 'dread', 'hurt', 'resentful'] },
    { id: 'lump', label: 'Lump in my throat', words: ['hurt', 'grieving', 'rejected', 'loved', 'disappointed'] },
    { id: 'words', label: 'Words won’t come', words: ['shutdown', 'masked-out', 'overwhelmed', 'frozen', 'dont-know'] },
    { id: 'warm', label: 'Warm chest', words: ['loved', 'proud', 'content', 'hopeful', 'safe'] },
    { id: 'sigh', label: 'Sighing a lot', words: ['frustrated', 'bored', 'relieved', 'disappointed', 'tired'] },
  ] },
  { area: 'Tummy', signs: [
    { id: 'butterflies', label: 'Butterflies', words: ['excited', 'anxious', 'hopeful', 'hungry', 'dread'] },
    { id: 'knot', label: 'A knot', words: ['dread', 'anxious', 'resentful', 'unsure', 'toilet'] },
    { id: 'sick', label: 'Feeling sick', words: ['dread', 'disgusted', 'overstimulated', 'hungry', 'hot-cold'] },
    { id: 'drop', label: 'A sudden drop', words: ['rejected', 'disappointed', 'embarrassed', 'left-out', 'dread'] },
    { id: 'empty', label: 'Hollow or empty', words: ['hungry', 'lonely', 'grieving', 'numb', 'hopeless'] },
  ] },
  { area: 'Arms, legs and skin', signs: [
    { id: 'fists', label: 'Tight fists', words: ['furious', 'frustrated', 'unfair', 'meltdown', 'on-edge'] },
    { id: 'fidget', label: 'Can’t keep still', words: ['restless', 'excited', 'toilet', 'anxious', 'bored'] },
    { id: 'heavy', label: 'Heavy limbs', words: ['tired', 'burnt-out', 'hopeless', 'frozen', 'grieving'] },
    { id: 'stuck', label: 'Can’t make myself move', words: ['frozen', 'shutdown', 'overwhelmed', 'burnt-out', 'dread'] },
    { id: 'skin', label: 'Clothes feel horrible', words: ['overstimulated', 'hot-cold', 'irritated', 'meltdown', 'masked-out'] },
    { id: 'shaky', label: 'Shaky', words: ['hungry', 'anxious', 'relieved', 'furious', 'hot-cold'] },
  ] },
  { area: 'All of me', signs: [
    { id: 'hide', label: 'Want to hide', words: ['masked-out', 'embarrassed', 'overstimulated', 'rejected', 'burnt-out'] },
    { id: 'far', label: 'Everything’s far away', words: ['shutdown', 'numb', 'foggy', 'overstimulated', 'tired'] },
    { id: 'loud', label: 'Everything’s too loud', words: ['overstimulated', 'irritated', 'meltdown', 'on-edge', 'tired'] },
    { id: 'light', label: 'Light and loose', words: ['content', 'relieved', 'amused', 'rested', 'hopeful'] },
    { id: 'blank', label: 'Nothing at all', words: ['numb', 'okay', 'shutdown', 'burnt-out', 'dont-know'] },
  ] },
];

/** The words that fit the signs someone tapped, best first. */
export function wordsFor(signIds: string[], most = 5): string[] {
  const score = new Map<string, number>();
  for (const s of SIGNS.flatMap(a => a.signs)) if (signIds.includes(s.id)) s.words.forEach((w, i) => score.set(w, (score.get(w) ?? 0) + 10 - i));
  return [...score].sort((a, b) => b[1] - a[1]).slice(0, most).map(([w]) => w);
}
