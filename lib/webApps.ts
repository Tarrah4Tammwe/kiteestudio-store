// Apps a buyer can also open at kiteestudio.com/open/<slug>, because iPhones
// and iPads won't run a downloaded web page. Two ways in:
//   1. The link in the purchase email, checked against the order.
//   2. No link (Etsy buyers): they pick the file they bought. It's checked
//      against `files` below and opened on their device; nothing is uploaded.
// Either way the app then lives on the device and works without the internet.
// To add an app, or after changing one: docs/WEB-APPS.md.
export type WebApp = {
  slug: string;
  name: string;
  line: string;          // what the waiting screen says while the app arrives
  colours: { back: string; text: string; accent: string; onAccent: string };
  files: string[];       // SHA-256 of every version of the .html we've sold, newest first
};

export const WEB_APPS: Record<string, WebApp> = {
  'do-not-disturb': {
    slug: 'do-not-disturb',
    name: 'Do Not Disturb',
    line: 'Making up your room',
    colours: { back: '#1E0810', text: '#FFEBDD', accent: '#F0B84A', onAccent: '#2A0A14' },
    files: ['4c8aec85397c7926e3f307695a865d6fda5acf80d48e0579e6edd06121ac643d', '1eb925478198c007eb66addca366cc0705fb446f597cb9a313b86839445589e0', '9b237e8f1c3b91b5f31889e63f69d496c9d5f6ac0569ff91f059054c3ab202d6'],
  },
};

export const webApp = (slug?: string | null): WebApp | null =>
  slug && Object.prototype.hasOwnProperty.call(WEB_APPS, slug) ? WEB_APPS[slug] : null;

// Only a token of the right shape is ever written into a page or a manifest.
export const cleanToken = (t: string | null): string => (t && t.length < 400 && /^[\w-]+\.[\w-]+$/.test(t) ? t : '');
