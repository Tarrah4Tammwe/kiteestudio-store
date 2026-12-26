import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SnowedIn from '@/components/snowed/SnowedIn';
import { COMMITTEE_NAME } from '@/lib/committee';
import { getLiveProducts } from '@/lib/db';
import { SUB_COOKIE, subscriberFromToken } from '@/lib/drawer';

export const metadata: Metadata = { title: `Snowed in, for the ${COMMITTEE_NAME}`, robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

// One whole place out of Do Not Disturb, for confirmed members.
export default async function SnowedInPage() {
  const sub = await subscriberFromToken((await cookies()).get(SUB_COOKIE)?.value);
  if (!sub) redirect('/shelf/drawer');
  const full = (await getLiveProducts().catch(() => [])).find(p => p.slug === 'do-not-disturb');
  return <SnowedIn name={sub.firstName ?? ''} full={full ? `/products/${full.slug}` : undefined} />;
}
