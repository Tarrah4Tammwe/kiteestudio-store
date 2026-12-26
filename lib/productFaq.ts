// "Before you buy" on every product page: what it opens on, where your work is
// kept, how you get it, and what happens if it doesn't work. The answers depend
// on what kind of file it is. Keep them in step with app/terms and app/refunds.
import { isPressKit, sectionsOf } from './sections';
import type { Product } from './products';
import { webApp } from './webApps';

export type Faq = { q: string; a: string; link?: { href: string; label: string } };
type Kind = 'app' | 'tablet-pdf' | 'eink' | 'sheet' | 'invitation' | 'website' | 'press-kit' | 'overlay' | 'code' | 'mixed';

function kindOf(p: Product): Kind {
  if (p.slug === 'speaker-codeblock-website-template') return 'code';
  if (p.slug === 'speaker-media-kit-one-sheet-bio' || p.slug === 'holiday-planner-bundle') return 'mixed';
  if (p.slug === 'speaker-full-kit-bundle') return 'website';
  if (/stream-overlay/.test(p.slug)) return 'overlay';
  if (isPressKit(p)) return 'press-kit';
  if (p.productType === 'template') return 'website';
  if (p.category === 'invitations') return 'invitation';
  const at = sectionsOf(p);
  if (at.includes('planners/eink-planners')) return 'eink';
  if (at.includes('planners/ipad-planners')) return 'tablet-pdf';
  if (at.includes('planners/spreadsheets')) return 'sheet';
  return 'app';
}

const GET: Faq = {
  q: 'How do I get it?',
  a: 'Your download button appears as soon as you’ve paid, and we email you the same link. The link works for 12 months and up to 10 downloads.',
};
const BROKEN: Faq = {
  q: 'What if it doesn’t work for me?',
  a: 'Tell us what went wrong and what device you’re using. A real person replies within 2 working days. If it’s faulty, we fix it or replace it, and refund you if we can’t.',
  link: { href: '/refunds', label: 'Read the refund policy' },
};
const ON_IPHONE = 'On an iPhone or iPad, use the iPhone and iPad button you get after paying. It opens in your browser, and we show you how to keep it on your Home Screen, where it works without the internet.';
const NO_IPHONE = 'iPhones and iPads can’t open this one.';
const iphone = (p: Product) => (webApp(p.slug) ? ON_IPHONE : NO_IPHONE);
const editOn = (p: Product, small: string) => `Edit it in any up-to-date browser. ${small} ${iphone(p)}`;
const ROOMY = 'A computer or tablet gives you the most room.';
const ANYWHERE = 'A phone is fine.';

export function productFaq(p: Product): Faq[] {
  switch (kindOf(p)) {
    case 'app': return [
      { q: 'What does it work on?', a: `Windows, Mac, Chromebook and Linux computers, and Android phones and tablets, in any up-to-date browser. ${iphone(p)}` },
      { q: 'Where is my information kept?', a: 'On your own device. Nothing you type is sent to us, and there’s no account. Save a backup file now and then, so clearing your browser can’t take your work with it.' },
      { q: 'Do I need the internet?', a: 'Only to get it the first time. After that it opens and works without Wi-Fi.' },
      GET,
      { q: 'Can I use it on more than one device?', a: 'Yes, on any of your own devices. What you type stays on the device you typed it on, so use a backup file to move it across.' },
      BROKEN,
    ];
    case 'tablet-pdf': return [
      { q: 'What do I open it in?', a: 'Any app that lets you write on a PDF. GoodNotes works on iPad and Android tablets, and Notability works on iPad. It’s a PDF, so it opens on Windows tablets and computers too.' },
      { q: 'Do I need a stylus?', a: 'It’s nicest with one. Without one, you can type in the text boxes your PDF app gives you.' },
      GET, { q: 'Can I use it on more than one device?', a: 'Yes, on any of your own devices. Keep a clean copy of the file, so you can start again whenever you like.' }, BROKEN,
    ];
    case 'eink': return [
      { q: 'Which tablets is it for?', a: 'E-ink tablets such as reMarkable, Boox and Kindle Scribe. It’s a PDF, so it opens in other PDF apps too.' },
      { q: 'What if I miss a week?', a: 'It’s undated, so there are no empty pages with last week’s date on. Pick it up wherever you left it.' },
      GET, { q: 'Can I use it on more than one device?', a: 'Yes, on any of your own devices. Keep a clean copy of the file, so you can start again whenever you like.' }, BROKEN,
    ];
    case 'sheet': return [
      { q: 'What do I open it in?', a: 'Excel or Google Sheets. Google Sheets is free, you only need a Google account.' },
      { q: 'Do I need to know formulas?', a: 'No. They’re already in there. You type your numbers and the sums happen by themselves.' },
      GET, { q: 'Can you see my numbers?', a: 'No. The file is yours, and it lives wherever you save it.' }, BROKEN,
    ];
    case 'invitation': return [
      { q: 'How do I change the words?', a: `Open the file and click the line you want to change. No Canva or design app needed. ${editOn(p, ANYWHERE)}` },
      { q: 'How do I send it?', a: 'Save the finished invitation, then message it, email it or print it.' },
      GET, BROKEN,
    ];
    case 'website': return [
      { q: 'Do I need to know any code?', a: `No. Open the file, click any words or photo, and change them. ${editOn(p, ROOMY)}` },
      { q: 'How do I put it online?', a: 'Download your finished site from the editor, then upload it to a web host. Free ones work too. Your own web address is separate, and you buy that from any domain shop.' },
      { q: 'Can I use it for a client?', a: 'Yes. Buy one copy for each client’s site.', link: { href: '/terms', label: 'Read the licence' } },
      GET,
      { q: 'What if I’d rather not do it myself?', a: 'KiTee Studio can build it for you, or take over any part you’re stuck on.', link: { href: '/custom', label: 'See custom work' } },
      BROKEN,
    ];
    case 'press-kit': return [
      { q: 'Do I need design software?', a: `No. Open the file, click any words or photo, and change them. ${editOn(p, ROOMY)}` },
      { q: 'How do I send it?', a: 'Download your finished kit from the editor, then send it with your pitch or put it on your website.' },
      GET, BROKEN,
    ];
    case 'overlay': return [
      { q: 'What does it work with?', a: 'OBS Studio and Streamlabs. You add each piece as a Browser Source, from the file on your own computer.' },
      GET, BROKEN,
    ];
    case 'code': return [
      { q: 'What does it work with?', a: 'Websites you already have on Squarespace, Wix, WordPress or GoDaddy. You paste the code into a page and keep your builder.' },
      GET, BROKEN,
    ];
    case 'mixed': return [
      { q: 'What do I open it in?', a: p.slug === 'holiday-planner-bundle'
        ? 'The PDF planner opens in GoodNotes, Notability or any PDF app. The interactive planner opens in a browser on a computer or an Android phone or tablet. ' + ON_IPHONE
        : 'Word for the one-sheet and bios. The media kit and one-sheet editors open in a browser. ' + ROOMY + ' ' + ON_IPHONE },
      GET, BROKEN,
    ];
  }
}
