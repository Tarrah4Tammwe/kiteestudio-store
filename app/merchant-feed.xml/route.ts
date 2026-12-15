import { getLiveProducts } from '@/lib/db';

// Google Merchant Center product feed (free Shopping-tab listings).
// Add https://kiteestudio.com/merchant-feed.xml as a scheduled feed in
// Merchant Center → Products → Feeds. Only live products with a real price
// are included — £0 or coming-soon items would be rejected by Google.

// Instant digital delivery, free, to every country we sell to.
const SHIPPING = ['GB', 'US', 'CA', 'AU', 'NZ']
  .map(c => `<g:shipping><g:country>${c}</g:country><g:price>0.00 GBP</g:price></g:shipping>`)
  .join('');

export const revalidate = 3600;

const BASE = 'https://kiteestudio.com';
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!));

export async function GET() {
  const products = (await getLiveProducts()).filter(p => p.status === 'live' && p.price > 0);

  const items = products.map(p => {
    const extra = (p.gallery || []).filter(g => g !== p.image).slice(0, 10)
      .map(g => `<g:additional_image_link>${esc(BASE + g)}</g:additional_image_link>`).join('');
    const type = p.productType === 'template' ? 'Website Templates'
      : p.productType === 'planner' ? 'Digital Planners & Printables' : 'Digital Apps';
    return `<item>
<g:id>${esc(p.slug)}</g:id>
<g:title>${esc((p.seoTitle || p.name).slice(0, 150))}</g:title>
<g:description>${esc((p.seoDescription ? `${p.seoDescription} ${p.description}` : p.description).slice(0, 5000))}</g:description>
<g:link>${BASE}/products/${esc(p.slug)}</g:link>
<g:image_link>${esc(BASE + p.image)}</g:image_link>${extra}
<g:availability>in_stock</g:availability>
<g:price>${p.price.toFixed(2)} GBP</g:price>
<g:condition>new</g:condition>
<g:brand>KiTee Studio</g:brand>
<g:identifier_exists>no</g:identifier_exists>
<g:product_type>${esc(`${type} > ${p.categoryLabel}`)}</g:product_type>
${SHIPPING}
</item>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>KiTee Studio</title>
<link>${BASE}</link>
<description>Downloadable apps and website templates. Buy once, own forever.</description>
${items}
</channel>
</rss>`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
