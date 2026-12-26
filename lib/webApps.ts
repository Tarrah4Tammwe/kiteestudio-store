// Products a buyer can also open at kiteestudio.com/open/<slug>, because
// iPhones and iPads won't run a downloaded web page. Two ways in:
//   1. The link in the purchase email, checked against the order.
//   2. No link (Etsy buyers): they pick the file they bought. It's checked
//      against `files` and opened on their device; nothing is uploaded.
// Either way the app then lives on the device and works without the internet.
// To add a product, or after changing one's file: docs/WEB-APPS.md.
import { PRODUCTS } from './products';
import FILES from './webAppFiles.json';

export type WebApp = {
  slug: string;
  name: string;
  line: string;          // what the waiting screen says while the app arrives
  colours: { back: string; text: string; accent: string; onAccent: string };
  picture: string;
  icons: { small: string; big: string };   // 180px and 512px
  fonts: { head: string; body: string };
  files: string[];       // SHA-256 of every version of the .html we've sold, newest first
  pages?: Record<string, string>;          // only when a ZIP holds several: file name -> what we call it
  rename?: Record<string, string>;         // two products using one database name would share a customer's data here
  editor: boolean;       // people edit it and download a finished page, so nothing of ours may stay in it
};

type Listed = Pick<WebApp, 'files' | 'pages' | 'rename'>;
const LISTED = FILES as Record<string, Listed>;

const DO_NOT_DISTURB: WebApp = {
  slug: 'do-not-disturb',
  name: 'Do Not Disturb',
  line: 'Making up your room',
  colours: { back: '#1E0810', text: '#FFEBDD', accent: '#F0B84A', onAccent: '#2A0A14' },
  picture: '/open-app/do-not-disturb/front.jpg',
  icons: { small: '/open-app/do-not-disturb/180.png', big: '/open-app/do-not-disturb/512.png' },
  fonts: { head: '/open-app/do-not-disturb/head.woff2', body: '/open-app/do-not-disturb/body.woff2' },
  files: ['9b237e8f1c3b91b5f31889e63f69d496c9d5f6ac0569ff91f059054c3ab202d6'],
  editor: false,
};

export const webAppSlugs = (): string[] => ['do-not-disturb', ...Object.keys(LISTED)];

export function webApp(slug?: string | null): WebApp | null {
  if (slug === 'do-not-disturb') return DO_NOT_DISTURB;
  if (!slug || !Object.prototype.hasOwnProperty.call(LISTED, slug)) return null;
  const p = PRODUCTS.find(x => x.slug === slug);
  if (!p) return null;
  return {
    slug,
    name: p.name,
    line: 'Getting it ready',
    colours: { back: '#330B26', text: '#FBF1E2', accent: '#E3B84E', onAccent: '#2A0A1F' },
    picture: p.image,
    icons: { small: `/open-app/icons/${slug}-180.png`, big: `/open-app/icons/${slug}-512.png` },
    fonts: { head: '/open-app/head.woff2', body: '/open-app/body.woff2' },
    ...LISTED[slug],
    editor: p.productType === 'template' || p.category === 'invitations',
  };
}

// Only a token of the right shape is ever written into a page or a manifest.
export const cleanToken = (t: string | null): string => (t && t.length < 400 && /^[\w-]+\.[\w-]+$/.test(t) ? t : '');
