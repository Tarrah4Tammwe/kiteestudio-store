// Reads what someone typed into Help me choose ("I'm shattered and my house is
// a tip, under £20") and turns it into needs, a budget, a format, a feel and
// an energy level. It all happens in the visitor's own browser: the words are
// never sent anywhere or saved.
//
// The same phrases read a product's own words too (lib/suggest.ts), so a new
// product finds its place before anyone adds it to lib/productFinder.ts.

import type { FormatId, StyleId } from './productFinder';

export type RealFormat = Exclude<FormatId, 'any'>;
export type RealStyle = Exclude<StyleId, 'any'>;
export type Heard = {
  needs: string[];            // strongest first
  format?: RealFormat;
  style?: RealStyle;
  energy?: 1;                 // running low: only tools that are ready to go
  budget?: number;            // GBP, the most they want to spend
  avoid: RealFormat[];        // "not another spreadsheet"
  fallback?: string;          // "a planner", when nothing more exact was said
  words: string[];            // everything else worth matching on ("fairy", "pixel")
  crisis: boolean;            // they may be thinking about harming themselves
};

/** Lower case, no apostrophes or accents, single spaces. */
export const plain = (s: string) => ` ${s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['’‘`]/g, '').replace(/[^a-z0-9£$€.]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim()} `;

// Phrases are written against plain() text: no apostrophes, words split by one space.
const HEAR: Record<string, RegExp> = {
  // money
  debt: / (debts?|owe|owing|credit cards?|loans?|overdraft|klarna|repay\w*|arrears|collections) /,
  overview: / (where (all )?my money goes|budget(s|ing)?|(sort|track|manage|organi[sz]e|understand|see) (out )?(all )?(my )?(money|finances|spending|bills)|bills|overspend\w*|spend too much|impulse (buy\w*|spend\w*)|my spending|finances|savings?|save money|payday) /,
  calm: / ((money|bills|finances|bank|banking)( \w+){0,5} (anxi\w*|scar\w*|stress\w*|panic\w*|avoid\w*|dread\w*|worr\w*|terrif\w*)|(anxi\w*|scared|stressed|panic|avoid\w*|dread\w*|worr\w*|terrified|afraid)( \w+){0,5} (money|bills|finances|bank|banking)|dont open my (bills|post|letters)) /,
  season: / (christmas (gifts?|presents?|money|budget|shopping|spending|list)|gift (budget|list|spending|shopping)|present (list|budget)) /,
  side: / (side (hustles?|gigs?|jobs?)|(several|multiple|different|few) (incomes?|jobs|income streams)|income streams?|profits?) /,
  uneven: / ((irregular|uneven|unpredictable|variable|inconsistent|unsteady|lumpy) (income|pay|money|earnings|wages?|work)|(income|pay|earnings|money) (goes up and down|is (irregular|uneven|unpredictable|different every month|all over the place)|comes in lumps)|feast (and|or) famine|(late|slow) (payers?|paying clients?|payments?)|clients? (who )?(pays?|paying) late|set (money )?aside for tax|between (jobs|gigs|contracts)) /,
  // energy
  burnout: / (burn(t|ed|ing)? ?out|burnouts?|cant cope|exhaust\w*|shattered|knackered|drained|running on empty|on empty|crash(ed|ing)?|shut ?downs?|no spoons|low spoons?|run ?down|worn out|completely done|fried|cant do (this|it|anything) (anymore|any more)|cant get out of bed|need (a )?rest|always tired|low energy|so tired|too tired|no energy) /,
  overwhelm: / (overwhelm\w*|overstimulat\w*|over stimulat\w*|sensory|overload\w*|meltdowns?|anxi\w*|panic\w*|calm (me )?down|too (much|loud|noisy)|ground(ing|ed)?|regulat\w*|dysregulat\w*|sooth\w*|stress(ed|ful)?) /,
  restless: / (restless|(for|with) my hands|hands busy|bored|boredom|fidget\w*|stim(s|ming)?|cant (settle|sit still|relax|switch off)|understimulat\w*|under stimulat\w*|dopamine|doomscroll\w*|doom scroll\w*|on my phone too much|nothing to do|something to do) /,
  social: / (social(i[sz]ing| battery)?|people (drain|exhaust|tire)\w*|friendships?|parties|saying no|say no|introvert\w*|mask(s|ing)?|unmask\w*|relationships?|partner|communicat\w*) /,
  diagnosis: / (diagnos\w*|undiagnosed|(am i|might be|may be|think im|just found out im|found out i am) (autistic|adhd|audhd|neurodivergent)|late diagnosed|assessment) /,
  heat: / (heat|heat ?waves?|hot (days?|weather|nights?)|too hot|summer) /,
  // getting things done
  start: / ((cant|cannot|struggle to|hard to|trouble|help|never|difficulty) (get )?(start\w*|begin\w*|going|motivated)|starting (things|tasks|anything)|get started|procrastinat\w*|paralys\w*|paralyz\w*|task paralysis|executive (dys)?function|motivation|motivated|unmotivated|put(ting)? (things|everything|stuff|it) off|cant (decide|choose)|decisions?|indecisi\w*|stuck) /,
  stay: / (focus\w*|concentrat\w*|distract\w*|attention|body doubl\w*|stay on task|finish(ing)? (things|tasks|anything)|never finish|deep work|hyper ?focus\w*|pomodoro|timer) /,
  time: / (time ?blind\w*|always late|running late|lose track of time|late for everything|time (slips|disappears|gets away|management)|no sense of time|where the time goes|manage my time) /,
  reset: / ((week|weeks)( has| have| is)? (got|gotten|gone|fell|fallen|getting)? ?(away|off the rails|apart|messy|chaos|chaotic)|behind on everything|(so|really|always) behind|catch up|catching up|start over|all over the place|fallen behind|reset my week|weekly reset) /,
  study: / (stud(y|ies|ying)|exams?|revis(e|ion|ing)|university|uni|college|school ?work|homework|gcses?|a levels?|finals|dissertation|thesis|essays?|student|writers block|write my (book|novel|thesis|essay)) /,
  // planning
  newyear: / (new years?( resolutions?)?|resolutions?|fresh start|2027|new start|turn(ing)? (things|my life) around) /,
  whole: / (whole life|everything in one place|all in one( place)?|full life|life planner|organi[sz]e my (whole )?(life|everything)|life admin|sort (out )?my life|get my life together|my life is a mess|too many apps|braindump|brain dump|head is (too )?full|(too|so) many tabs|tabs open|second brain) /,
  goals: / (goals?|vision ?boards?|manifest\w*|dream life|ambitions?|the life i want|where im going|purpose) /,
  game: / (gamif\w*|(like|into|it|as) a game|quests?|rpgs?|gamers?|video games?|dungeons?|d d|dnd|pixel( art)?|level up|xp) /,
  daily: / (routines?|daily (planner|plan|pages?|life)|day to day|to ?do lists?|plan my (day|days|week|weeks)|habits?|structure|keep forgetting|forget (everything|things)|forgetful|remember (things|everything)|schedule|organi[sz]ed) /,
  class: / (teach(er|ers|ing)?|lesson plan\w*|lessons|marking|classroom|my (class|classes|pupils|students)) /,
  home: / (clean(ing)?( my| the)? (house|home|flat|kitchen|room|apartment)|cleaning(?! (business|company|jobs?|clients?))|house ?work|chores?|tid(y|ying)|messy (house|home|flat|room|kitchen)|(house|home|flat|kitchen|room|apartment)( \w+){0,2} (a )?(mess|tip|disaster|state|bomb|filthy|dirty|messy)|clutter\w*|declutter\w*|laundry|dishes|washing up|landlord|repairs?|home maintenance|housekeeping) /,
  reading: / (read(ing|er)?|books|tbr|goodreads|bookworm|book (log|tracker|lover|club)|library) /,
  journal: / (journal\w*|diary|doodl\w*|sketch\w*|draw(ing)?|notebooks?|take notes|note taking|handwritten notes) /,
  // business
  idea: / ((business|startup|start up|product) ideas?|idea for a (business|shop|product|app)|will my idea work|validate|should i start a business) /,
  launch: / ((start|starting|started|launch|launching|open|opening|set|setting)( up)? (a |my |my own |our |an )?(\w+ )?(business|company|shop|studio|agency)|going self employed|self employed|new business|going freelance) /,
  clients: / (clients?|customers?|projects?|invoices?|invoicing|onboard\w*|crm|cleaning business) /,
  money: / (pricing|what to charge|how much (to|should i) charge|undercharg\w*|book ?keeping|accounts|accounting|tax(es)?|expenses|cash ?flow|self assessment) /,
  content: / (content|social media|instagram|tiktok|posting|posts|scheduler?|influencer|creator|captions?) /,
  'built-app': / (custom (app|tool|software|system)|(app|tool|software|system) (made|built|built just) for (me|us|my)|bespoke (app|tool|software)|build me an? (app|tool|system)) /,
  systems: / (sops?|processes|standard operating|delegate|delegat\w*|run(s)? without me|my team|staff|hire|hiring|va to) /,
  // online
  coach: / ((life|business|health|career|wellness|mindset)? ?coach(es)?( website| site)?|coaching|therapist|counsell?or) /,
  author: / ((author|writer|book|novelist)s? (web ?site|site|page|web page)|(website|site)( \w+){0,4} (author|book|books|novels?|writer)) /,
  booklaunch: / ((launch|publish|release|market|promot)\w* (my |a |our )?(\w+ )?(books?|novels?|series)|book (launch|release|marketing)|royalt\w*|booktok|self publish\w*|indie author|im an author|(?<!(write|writing|finish|finishing) )my (new )?(book|novel)|author) /,
  authorpress: / ((author|book) (press|media) ?kits?|(press|media) kits?( \w+){0,4} (author|book|novel|books)) /,
  speaker: / (speakers?|public speaking|keynotes?|speaking gigs?) /,
  speakerpress: / (speaker( \w+){0,5} (press|media) ?kits?|(press|media) ?kits?( \w+){0,4} (speaker|talks?|keynotes?)|one ?sheets?|speaker bio) /,
  fitness: / (personal trainers?|fitness (coach|business|website|instructor)|im a pt|pt (website|site|business)|gym owner) /,
  podcast: / (podcast\w*) /,
  stream: / (stream(er|ers|ing|s)?|twitch|vtuber|obs|overlays?) /,
  freelancer: / (freelanc\w*|portfolio( website| site)?) /,
  va: / (virtual assistants?|im a va|va business|va website) /,
  shop: / ((web ?site|site|online shop|online store|store ?front)( \w+){0,5} (sell|shop|crafts?|handmade|products|candles|jewell?ery|art|prints)|sell (things i make|my (art|crafts?|work|products))|handmade|etsy|online (shop|store)|craft\w*|artisan) /,
  'built-site': / ((build|make|design|create) (me |us )?(a |my |our )?(web ?site|site)( for me| for us)|(someone|somebody) (to |else to )?(build|make|do|design)|done for (me|you)|web ?site built|custom web ?site|bespoke web ?site|hire (a|someone)( \w+)? (web|website)?) /,
  // body
  gym: / (gym|lift(s|ing)?|work ?outs?|weights|training|strength|muscle|exercise|personal best|get fit|fitter) /,
  food: / (eat(ing)?|meals?|food|macros?|calories?|protein|diet|nutrition|cook(ing)?|dinners?|lose weight|weight loss) /,
  health: / (symptoms?|chronic\w*|pain|illness|appointments?|doctors?|treatment|medication|meds|fibromyalgia|endometriosis|me cfs|migraines?|periods?|menstrua\w*|\w*menopaus\w*|pmdd|flare ?ups?|ivf|cancer) /,
  // events
  wedding: / (wedding|getting married|engaged|bride|groom|venue|honeymoon) /,
  hen: / (hen (do|party|weekend|night)|bachelorette|bridal shower|baby shower|maid of honou?r|bridesmaids?) /,
  holidays: / (christmas|xmas|holiday season|the holidays|festive|hanukkah|thanksgiving) /,
  party: / (party|invit(e|es|ation|ations)|halloween|birthday) /,
  baby: / (bab(y|ies)|pregnan\w*|expecting|due date|new (mum|mom|dad|parent)|newborn|trimester) /,
};

// Someone who only says "a website" or "a press kit" hasn't told us what they
// do yet, so the page asks (see WEB_ONLY in ProductFinder).
export const saysWebsite = (text: string) => / (web ?site|site|web page|landing page|online presence) /.test(plain(text));

// When a sharper need is heard, the broad one it sits inside only adds noise.
const COVERS: [string, string[]][] = [
  ['calm', ['overwhelm', 'overview']], ['uneven', ['overview', 'side', 'clients']], ['debt', ['overview']], ['season', ['holidays', 'overview']],
  ['authorpress', ['booklaunch', 'reading']], ['author', ['booklaunch', 'reading']], ['booklaunch', ['reading', 'launch']],
  ['speakerpress', ['speaker']], ['wedding', ['party', 'overview', 'daily']], ['hen', ['party', 'baby', 'wedding']], ['baby', ['overview', 'daily']],
  ['class', ['study']], ['stream', ['content']], ['fitness', ['gym']], ['built-app', ['clients']],
  ['built-site', ['coach', 'author', 'speaker', 'fitness', 'podcast', 'freelancer', 'va', 'shop', 'launch', 'booklaunch', 'stream']],
  ['game', ['daily']], ['whole', ['daily']], ['reset', ['start']], ['clients', ['daily']], ['heat', ['restless']],
  ['launch', ['start', 'clients']], ['idea', ['launch', 'start']],
];

const VOCAB = 'burnout burnt overwhelmed exhausted anxiety anxious budget budgeting money finances spreadsheet spreadsheets procrastinate procrastinating procrastination motivation focus concentrate distracted planner journal website business freelance client clients wedding christmas pregnant pregnancy author speaker podcast teacher coach revision studying cleaning cleaned messy routine routines goals diagnosed diagnosis autistic spending christmas halloween invitation fidget restless bored reading symptoms calories protein workout training pricing bookkeeping instagram therapist decision decide paralysis meltdown shutdown sensory debts kitchen laundry housework dopamine relationships masking'.split(' ');
const VOCAB_SET = new Set(VOCAB);

/** One slip away: a missing, extra, wrong or swapped letter. */
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const ra = a.slice(i), rb = b.slice(i);
  return ra.slice(1) === rb || ra === rb.slice(1) || ra.slice(1) === rb.slice(1) || (ra.length > 1 && ra[0] === rb[1] && ra[1] === rb[0] && ra.slice(2) === rb.slice(2));
}
const COMMON = new Set('money honey monkey focused clean cleaner client coaches teach pregnancy reads study author authors plan planned planners journals goal bore cored house couch debit debut'.split(' '));
const fixWord = (w: string) => (w.length < 5 || VOCAB_SET.has(w) || COMMON.has(w) ? w : VOCAB.find(v => v.length >= 5 && near(w, v)) ?? w);

const CRISIS = / (suicid\w*|kill(ing)? my ?self|end(ing)? (my (own )?life|it all)|take my (own )?life|(want|wish) (to die|i was dead|i were dead)|wanna die|dont want to (be here|be alive|live|wake up|exist)|cant go on( (any ?more|like this|living|much longer))? $|no (reason|point) (to|in) liv\w*|self ?harm\w*|hurt(ing)? my ?self|harm(ing)? my ?self|cut(ting)? my ?self|better off (without me|dead)|overdose) /;

const FORMAT_WORDS: [RealFormat, string][] = [
  ['sheet', '(spread ?sheets?|excel|google sheets|sheets)'],
  ['pen', '(e ?ink|eink|remarkable|boox|supernote|kindle scribe|stylus|apple pencil|goodnotes|notability|pdfs?|hand ?writ\\w*|by hand|(with|using) a pen|write (on|with|it) \\w*|printables?|ipad planners?)'],
  ['app', '(apps?|on my (phone|laptop|computer|mobile|desktop))'],
];
const NO = '(?:no|not|without|hate|hates|dont (?:want|like|do|need|use)|cant stand|sick of|fed up (?:of|with)|tired of|anything but|never)(?: (?:an?|any|another|more|using|the|yet|to|use|do)){0,3}';

const STYLE_WORDS: [RealStyle, RegExp][] = [
  ['cosy', / (cosy|cozy|cute|pretty|beautiful|gorgeous|lovely|aesthetic|fairy\w*|cottage ?core|whimsical|magical|soft) /],
  ['playful', / (fun|funny|playful|gam(e|es|ified|ify|ing)|colou?rful|silly|exciting) /],
  ['calm', / (calm(ing)?|simple|minimal\w*|plain|clear|neat|no clutter|low demand|gentle|peaceful) /],
];

const SHORT = new Set(['car', 'mot', 'diy', 'tv', 'cv']);
const STOP = new Set('plan plans planning reminder reminders remember friend friends track tracks tracker trackers tracking simple calm pretty cute cosy cozy playful weekly daily monthly start starting putting without another everyday lovely beautiful gentle pages page app log list a an and the i im ive id my me we our you your it its is am are was be been being do does did done to of in on at for with from about as by or but so if then than that this these those there here have has had having get got getting gets go going goes want wants wanted need needs needed help helps would could should can cant cannot will wont just really very much many more most some any all every everything anything something nothing thing things stuff please thanks hi hello like likes love feel feeling feels keep keeps make makes making find finding know think trying try not no dont doesnt isnt always never when what which who how why where up out off over under down into also too bit lot lots way one day days time work working life new old good bad best better thats because someone friend partner mum mom dad sister brother daughter son wife husband looking buy present gift around less max less budget cheap free app apps website site tool tools planner planners uk us using use uses other same own even still only lately currently right now today tonight adhd audhd autistic autism neurodivergent brain write writing energy money under pounds budget spend'.split(' '));

const RATE: Record<string, number> = { '£': 1, $: 0.76, '€': 0.86 };

function budgetIn(t: string): number | undefined {
  const m = t.match(/ (?:under|below|less than|max|maximum|up to|no more than|budget of|budget is|only have|only got|around|about|within) (?:of )?([£$€])? ?(\d{1,4}(?:\.\d+)?) ?(£|\$|€|quid|pounds?|gbp|dollars?|usd|bucks|euros?|eur)? /)
    ?? t.match(/ ([£$€]) ?(\d{1,4}(?:\.\d+)?)()/)
    ?? t.match(/ ()(\d{1,4}) ?(quid|pounds?|gbp|dollars?|usd|bucks|euros?|eur) /);
  if (m) {
    const word = m[3] ?? '';
    // "around 20 clients" is not a budget
    if (!m[1] && !word && !/ (spend|budget|cost|price|under|less than|max|maximum|up to|no more than) /.test(t)) return undefined;
    const unit = m[1] ?? (/dollar|usd|buck|\$/.test(word) ? '$' : /eur|€/.test(word) ? '€' : '£');
    const n = Math.round(Number(m[2]) * (RATE[unit] ?? 1));
    return n >= 5 ? n : undefined;
  }
  return / (cheap(er|est)?|tight budget|low budget|not much money|cant afford much|skint|inexpensive|affordable) /.test(t) ? 20 : undefined;
}

export function hear(text: string): Heard {
  const raw = plain(text.slice(0, 600));
  const t = ` ${raw.trim().split(' ').map(fixWord).join(' ')} `;
  const crisis = CRISIS.test(raw);

  // "not burnt out, just bored": take out the thing they said they're not.
  const avoid = FORMAT_WORDS.filter(([, w]) => new RegExp(` ${NO} ${w} `).test(t)).map(([f]) => f);
  const affirmed = t.replace(new RegExp(` ${NO.replace('|never', '')} ${'(?:burnt out|a coach|a teacher|an author|pregnant|spread ?sheets?|excel|apps?|gam\\w+|cute|pretty|fun|journal\\w*)'} `, 'g'), ' ');

  const format = FORMAT_WORDS.find(([f, w]) => !avoid.includes(f) && new RegExp(` ${w} `).test(affirmed))?.[0];
  const style = STYLE_WORDS.find(([, re]) => re.test(affirmed))?.[0];
  const energy = / (exhaust\w*|shattered|knackered|drained|no energy|low energy|no spoons|low spoons?|so tired|too tired|always tired|on empty|burn(t|ed) out|cant cope|quick(ly)?|easy|straight away|low effort) /.test(affirmed) ? 1 as const : undefined;

  let needs = needsIn(affirmed);
  for (const [sharp, broad] of COVERS) if (needs.includes(sharp)) needs = needs.filter(n => !broad.includes(n));

  if (needs.includes('party') && / invit/.test(t)) needs = ['party', ...needs.filter(n => n !== 'party' && n !== 'hen')];

  // A holiday abroad is a trip, not Christmas.
  const trip = / (abroad|beach|trips?|travel\w*|vacation|packing|suitcase|flights?|summer|family|book(ing)? a) /.test(affirmed);
  const words = [...new Set(affirmed.trim().split(' ').map(w => trip && /^holidays?$/.test(w) ? 'travel' : w))].filter(w => (w.length > 3 || SHORT.has(w)) && !STOP.has(w) && !/\d/.test(w));
  return { needs: needs.slice(0, 4), fallback: / planners? /.test(affirmed) ? 'daily' : undefined, format, style, energy, budget: budgetIn(raw), avoid, words, crisis };
}

/** Needs named in a piece of text, in the order they come up. */
export function needsIn(plainText: string): string[] {
  return Object.entries(HEAR)
    .map(([id, re]) => ({ id, at: plainText.search(re) }))
    .filter(x => x.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map(x => x.id);
}
