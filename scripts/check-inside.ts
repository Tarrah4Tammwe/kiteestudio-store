// Checks lib/inside.ts against the catalogue: `npm run check:inside`.
import { INSIDE, PARTS, holds, type PartId } from '../lib/inside';
import { PRODUCTS } from '../lib/products';

// Finished products that are tagged before they reach the shop.
const NOT_IN_SHOP_YET = ['beat-the-kettle', 'the-house-manual', 'whats-for-dinner'];
const MAX = 90;

const problems: string[] = [];
const slugs = new Set(PRODUCTS.map(p => p.slug));

for (const slug of slugs) if (!INSIDE[slug]?.length) problems.push(`${slug}: no tags yet`);

for (const [slug, parts] of Object.entries(INSIDE)) {
  if (!slugs.has(slug) && !NOT_IN_SHOP_YET.includes(slug)) problems.push(`${slug}: not a product in the shop`);
  const seen = new Set<string>();
  for (const { part, what } of parts) {
    if (seen.has(part)) problems.push(`${slug}: "${part}" is listed twice`);
    seen.add(part);
    if (!what.trim() || what.length > MAX) problems.push(`${slug}: "${part}" needs 1 to ${MAX} characters, has ${what.length}`);
    if (/\bquiet/i.test(what)) problems.push(`${slug}: "${part}" says "quiet"`);
  }
  if (!parts.some(p => p.size !== 'small')) problems.push(`${slug}: nothing bigger than a small part`);
}

for (const part of Object.keys(PARTS) as PartId[]) if (!holds(part).length) problems.push(`${part}: no product holds it`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`${slugs.size} products tagged, ${Object.keys(PARTS).length} kinds of part. Book trackers: ${holds('reading-log').join(', ')}`);
