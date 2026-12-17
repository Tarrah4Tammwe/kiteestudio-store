import { getLiveProducts } from '@/lib/db';
import { getBundle } from '@/lib/bundles';
import BundleOfferCard from '@/components/BundleOfferCard';

// Drop-in for server pages (quiz results, guides): <BundleOffer id="burnout-recovery-pair" />.
// Shows nothing unless every product in the bundle is live and priced.
// Client components: use <BundleOfferCard bundle={...} products={...} /> instead.
export default async function BundleOffer({ id, heading }: { id: string; heading?: string }) {
  const bundle = getBundle(id);
  if (!bundle) return null;
  const all = await getLiveProducts();
  const products = bundle.slugs.map(s => all.find(p => p.slug === s));
  if (products.some(p => !p || p.status !== 'live' || !(p.price > 0))) return null;
  return <BundleOfferCard bundle={bundle} products={products as NonNullable<(typeof products)[number]>[]} heading={heading} />;
}
