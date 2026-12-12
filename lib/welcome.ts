import { sbAdmin } from './adminData';

// A short, per-product "start here" shown in the download email and on the
// thank-you page. First drafts live below; Tarrah edits them in Admin and the
// edits are stored in site_settings under "welcome:<slug>".
export type Welcome = { greeting: string; steps: string[]; tip: string };
export const WELCOME_PREFIX = 'welcome:';

const app = (name: string) => `Unzip the download and open ${name} in Chrome, Safari or Edge. No install, no account.`;
const bookmark = 'Bookmark it, or add it to your home screen, so it’s one tap away when you need it.';
const site = (file: string) => `Open ${file} in your browser. The SiteFill™ editor loads by itself, so you can click any text or photo to change it.`;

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
    greeting: 'Welcome. Let’s see where your money actually goes, without the spreadsheet.',
    steps: [app('Budget Compass'), 'Add this week’s spending. Rough numbers are fine.', 'Look at the category breakdown and jot one thought in the journal tab.'],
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
    steps: [site('the EDITABLE file'), 'Add your hero video, services, FAQs and transformations.', 'Download your finished site and put it online.'],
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
