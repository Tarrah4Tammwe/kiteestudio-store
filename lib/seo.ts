import type { Metadata } from 'next';

export const SITE = 'https://kiteestudio.com';
export const DEFAULT_SHARE_IMAGE = `${SITE}/images/brand/kitee-cover.jpg`;

type Share = {
  title: string;
  description: string;
  /** Path on the site, e.g. "/custom". */
  path: string;
  /** Site path or full URL of the picture shown when the page is shared. */
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
};

/**
 * Open Graph + Twitter tags for one page.
 *
 * Next.js replaces the layout's openGraph object as a whole when a page sets
 * its own, and a page that sets none inherits the home page's title and URL.
 * So every public page should spread this in, which gives it its own title,
 * its own URL and a picture (Pinterest, Facebook, LinkedIn, iMessage and
 * WhatsApp all show the picture; without one a shared link is a bare line).
 */
export function share(s: Share): Pick<Metadata, 'openGraph' | 'twitter'> {
  const url = `${SITE}${s.path === '/' ? '' : s.path}`;
  const image = !s.image ? DEFAULT_SHARE_IMAGE : s.image.startsWith('http') ? s.image : `${SITE}${s.image}`;
  const images = [{ url: image, alt: s.imageAlt || s.title }];
  return {
    openGraph: {
      title: s.title,
      description: s.description,
      url,
      siteName: 'KiTee Studio',
      locale: 'en_GB',
      type: s.type || 'website',
      images,
      ...(s.type === 'article' && {
        publishedTime: s.publishedTime,
        modifiedTime: s.modifiedTime || s.publishedTime,
        authors: [`${SITE}/about`],
      }),
    },
    twitter: { card: 'summary_large_image', title: s.title, description: s.description, images: [image] },
  };
}
