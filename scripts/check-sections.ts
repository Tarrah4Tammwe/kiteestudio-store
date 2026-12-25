// Checks lib/sections.ts against the catalogue: `npm run check:sections`.
import { DEPARTMENTS, inSection } from '../lib/catalog';
import { PRODUCTS } from '../lib/products';
import { SECTIONS_OF, sectionsOf } from '../lib/sections';
import { searchProducts } from '../lib/shopSearch';

const problems: string[] = [];
const slugs = new Set(PRODUCTS.map(p => p.slug));
const paths = new Set(DEPARTMENTS.flatMap(d => d.categories.map(c => `${d.id}/${c.id}`)));

for (const p of PRODUCTS) {
  const placed = sectionsOf(p);
  for (const s of placed) if (!paths.has(s)) problems.push(`${p.slug}: "${s}" is not a section`);
  if (new Set(placed).size !== placed.length) problems.push(`${p.slug}: listed twice in one section`);
  if (p.productType !== 'template' && p.category !== 'invitations' && !SECTIONS_OF[p.slug]) problems.push(`${p.slug}: add it to lib/sections.ts`);
  // Searching a product's own name must bring it up first.
  if (searchProducts(p.name, PRODUCTS).found[0]?.slug !== p.slug) problems.push(`${p.slug}: searching "${p.name}" doesn't show it first`);
}
for (const slug of Object.keys(SECTIONS_OF)) if (!slugs.has(slug)) problems.push(`${slug}: not a product in the shop`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
for (const d of DEPARTMENTS) for (const c of d.categories) console.log(`${d.id}/${c.id}: ${PRODUCTS.filter(p => inSection(p, d.id, c.id)).length}`);
