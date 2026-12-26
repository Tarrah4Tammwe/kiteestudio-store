import { PEOPLE, personPath } from '@/lib/people';
import type { MetadataRoute } from 'next';
import { getLiveProducts } from '@/lib/db';
import { COLLECTIONS, DEPARTMENTS, sectionsIn } from '@/lib/catalog';
import { LISTED_FREEBIES } from '@/lib/freebies';
import { publishedGuides } from '@/lib/guides';
import { getPublicShowcase } from '@/lib/showcase';

// Next.js writes video titles and descriptions into the XML as they are, so
// escape them here. One "&" in a product name breaks the whole sitemap.
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// Rebuilt hourly (and when a project is switched on), not only at deploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = 'https://kiteestudio.com';
  const products = await getLiveProducts();
  const { work } = await getPublicShowcase();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/shop`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/help-me-choose`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/custom`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/custom/kickstart`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/custom/kickstart/cleaning-business`, changeFrequency: 'monthly', priority: 0.8 },
    ...['services', 'services/seo', 'services/copywriting'].map(path => ({ url: `${base}/${path}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
    { url: `${base}/custom/estimate`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/custom/referrals`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    ...work.map(w => ({ url: `${base}/custom/work/${w.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    { url: `${base}/shelf`, changeFrequency: 'weekly', priority: 0.8 },
    ...PEOPLE.map(p => ({ url: `${base}${personPath(p.id)}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...['feelings-wheel', 'say-it-for-me', 'say-what-you-do', 'proof-jar'].map(t => ({ url: `${base}/shelf/${t}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    { url: `${base}/free/burnout-stage-check`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/adhd-burnout-tools`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/spoons`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/guides`, changeFrequency: 'weekly', priority: 0.8 },
    ...publishedGuides().map(g => ({ url: `${base}/guides/${g.slug}`, lastModified: new Date(g.updated || g.published), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...LISTED_FREEBIES.map(f => ({ url: `${base}/free/${f.id}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...['contact', 'refunds', 'terms', 'privacy', 'custom/terms'].map(path => ({
      url: `${base}/${path}`,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
  ];

  // Department, category and collection pages (only those with something in them)
  const shopRoutes: MetadataRoute.Sitemap = [
    ...DEPARTMENTS.flatMap(d => {
      const inDept = products.filter(d.has);
      if (inDept.length === 0) return [];
      return [
        { url: `${base}/shop/${d.id}`, changeFrequency: 'weekly' as const, priority: 0.85 },
        ...sectionsIn(d, products)
          .map(c => ({ url: `${base}${c.href}`, changeFrequency: 'weekly' as const, priority: 0.75 })),
      ];
    }),
    { url: `${base}/shop/collections`, changeFrequency: 'monthly' as const, priority: 0.6 },
    ...COLLECTIONS.map(c => ({ url: `${base}/shop/collections/${c.id}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];

  const productRoutes: MetadataRoute.Sitemap = products
    .filter(p => p.status === 'live')
    .map(p => ({
      url: `${base}/products/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      // Image + video sitemap entries so Google can index the listing images
      // and the demo clip for each product page.
      images: [p.image, p.imageWide, ...(p.gallery || [])].filter((i): i is string => !!i).map(i => `${base}${i}`),
      ...(p.video && {
        videos: [{
          title: xml(`${p.name} demo`),
          thumbnail_loc: `${base}${p.image}`,
          description: xml(p.seoDescription || p.tagline || ''),
          content_loc: `${base}${p.video}`,
        }],
      }),
    }));

  return [...staticRoutes, ...shopRoutes, ...productRoutes];
}
