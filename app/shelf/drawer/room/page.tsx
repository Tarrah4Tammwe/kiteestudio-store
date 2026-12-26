import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SavedRoom from '@/components/room/SavedRoom';
import { COMMITTEE_NAME } from '@/lib/committee';
import { SUB_COOKIE, loadRoom, loadRug, subscriberFromToken } from '@/lib/drawer';

export const metadata: Metadata = { title: `The ${COMMITTEE_NAME} room`, robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

// What a link can open straight away: /shelf/drawer/room?open=parcel
const DOORS = ['parcel', 'with-me', 'wallpaper'] as const;

// Only for confirmed members: everyone else goes to the drawer's front door.
export default async function RoomPage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  const sub = await subscriberFromToken((await cookies()).get(SUB_COOKIE)?.value);
  if (!sub) redirect('/shelf/drawer');
  // The room still opens if the shared rug can't be read.
  const [room, rug] = await Promise.all([loadRoom(sub.id), loadRug(sub.id).catch(() => null)]);
  return (
    <div style={{ paddingTop: 'var(--nav-h)' }}>
      <h1 className="sr-only">The {COMMITTEE_NAME} room</h1>
      <SavedRoom initial={room} rug={rug} member={sub.firstName ?? ''} start={DOORS.find(d => d === open)} />
    </div>
  );
}
