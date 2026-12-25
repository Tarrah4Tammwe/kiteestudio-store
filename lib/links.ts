// The missing link: one word that finishes the first and starts the second,
// like rain BOW tie. Everyone on the CommitTee gets the same three each day.
export const LINKS: [string, string, string][] = `rain bow tie|sun flower pot|book worm hole|moon light house|butter fly wheel|foot ball room|hand bag pipe|pan cake walk|finger nail polish|door bell tower|star fish tank|pop corn field|pillow case study|honey moon stone|key board game|day dream catcher|sand paper clip|cross word play|head band stand|black bird song
over night owl|bath time table|candle stick figure|week end game|wind mill stone|fire place mat|grape vine yard|horse shoe lace|ginger bread crumb|snail mail box|pine apple pie|hedge hog wash|life boat house|sea side walk|rocking chair lift|wheel chair person|tooth brush stroke|dragon fly paper|tree top hat|cup cake tin
door step ladder|ear ring master|sweet heart beat|green house plant|coffee table cloth|tennis court yard|car pet shop|short bread stick|news paper back|sky light switch|tip toe nail|wrist watch dog|pea nut shell|pocket money box|sponge cake stand|bed room mate|bed rock star|air craft fair|air line dance|cat walk way
cat nap time|dog bone dry|out side kick|sun set back|birth day light|pin wheel barrow|foot step sister|foot note book|hour glass slipper|fairy light bulb|jelly fish bowl|jelly bean bag|lime stone wall|match box office|mud pie chart|sauce pan pipes|silver ware house|space ship yard|tea pot luck|tea leaf blower
thunder storm cloud|under cover story|waist coat hanger|egg plant pot|egg shell fish|wish bone china|pop star light|rocking horse radish|book shelf life|snow man kind|snow shoe box|rain coat rack|rain check mate|lamp post card|stop gap year|time piece meal|day time travel|home work shop|home sick note|home page turner
hot spot light|sweet corn dog|sweet tooth fairy|gold fish finger|gold rush hour|gold mine field|super market place|super power nap|clock work load|dance floor lamp|double bass line|drum roll call|field mouse trap|flower bed time|frost bite size|full stop watch|garden gate way|ground nut cracker|heart string bean|high way side
hop scotch egg|key hole punch|letter head phones|motor cycle path|nut shell suit|open air port|pan handle bar|pepper mint tea|pig tail wind|pig pen pal|post office chair|quick sand castle|road side show|saw dust bin|sea horse power|sea weed killer|shoe string quartet|slow motion sickness|small talk show|sun screen play
table top secret|toad stool pigeon|tug boat race|turtle neck lace|wall flower girl|wall paper round|whirl pool table|whirl wind screen|wood land mark|paper back pack`.split(/[|\n]/).map(t => t.trim().split(' ') as [string, string, string]);

export const PER_DAY = 3;
/** Today's three. Steps through the whole list before any come round again. */
export function linksFor(day: string): number[] {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000);
  // 77 shares no factor with the length, so neighbours in the list don't land on the same day.
  return Array.from({ length: PER_DAY }, (_, k) => ((n * PER_DAY + k) * 77) % LINKS.length);
}
export const SOLVED = ['Seconded.', 'Carried.', 'The Chair is impressed, and hiding it.', 'Noted in the minutes.', 'Unanimous.', 'That was a good one.', 'So moved.', 'Linked. Lovely.', 'The CommitTee applauds, in its way.'];
