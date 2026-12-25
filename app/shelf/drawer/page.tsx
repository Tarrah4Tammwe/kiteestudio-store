import { COMMITTEE, COMMITTEE_NAME } from '@/lib/committee';
import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import RoomDoor from '@/components/room/RoomDoor';
import { DrawerLeave, DrawerExtras, DrawerLinkForm, DrawerVote } from '@/components/ShelfDrawer';
import SignupForm from '@/components/SignupForm';
import { WELCOME_PERCENT } from '@/lib/offers';
import { getLiveProducts } from '@/lib/db';
import { SUB_COOKIE, drawerState, loadRoom, myVote, subscriberFromToken } from '@/lib/drawer';
import '../shelf.css';

export const metadata: Metadata = { title: `Your ${COMMITTEE} drawer`, robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' });

export default async function DrawerPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const { link } = await searchParams;
  const sub = await subscriberFromToken((await cookies()).get(SUB_COOKIE)?.value);

  if (!sub) {
    return (
      <div className="sh-page"><div className="container sh-tool">
        <nav className="bc" aria-label="Breadcrumb"><Link href="/shelf">The Shelf</Link> › {COMMITTEE} drawer</nav>
        <h1>The {COMMITTEE} drawer</h1>
        <p className="sh-lead">{link === 'old' ? 'That link didn’t open the drawer. Ask for a new one below.' : 'It opens with the private link in your emails.'}</p>
        <div className="sh-panel">
          <h2 style={{ marginTop: 0 }}>Already on the {COMMITTEE}?</h2>
          <DrawerLinkForm />
        </div>
        <div className="sh-panel">
          <h2 style={{ marginTop: 0 }}>New here?</h2>
          <p className="sh-lead" style={{ margin: '0 0 20px' }}>Join the {COMMITTEE_NAME} free. You get a room of your own with a pet and soothing games, new tools first, a vote on what’s made next, and {WELCOME_PERCENT}% off your first order.</p>
          <SignupForm source="drawer" button="Save me a seat" ask={false} />
        </div>
      </div></div>
    );
  }

  const [{ items, vote }, products, room] = await Promise.all([drawerState(), getLiveProducts(), loadRoom(sub.id).catch(() => null)]);
  const early = products.filter(p => p.earlyUntil);
  const mine = items.filter(i => i.live);
  const picked = vote?.open ? await myVote(vote.id, sub.id) : null;

  return (
    <div className="sh-page"><div className="container sh-tool">
      <nav className="bc" aria-label="Breadcrumb"><Link href="/shelf">The Shelf</Link> › Your drawer</nav>
      <h1>{sub.firstName ? `${sub.firstName.split(' ')[0]}’s drawer` : 'Your drawer'}</h1>
      <p className="sh-lead">Everything here is for the {COMMITTEE_NAME}. It stays open on this device.</p>

      {room && <RoomDoor room={room} />}

      {early.length > 0 && <>
        <h2>Yours a week early</h2>
        <div className="sh-dr">{early.map(p => (
          <div key={p.slug} className="sh-panel">
            <h3>{p.name}</h3><p>{p.tagline}</p>
            <p className="sh-small">Opens to everyone on {day(p.earlyUntil!)}.</p>
            <Link className="btn-gold" href={`/products/${p.slug}`}>See it first</Link>
          </div>
        ))}</div>
      </>}

      <h2>Free for you</h2>
      {mine.length === 0 && <p className="sh-lead" style={{ marginTop: 0 }}>Nothing in here yet. We’ll email you when the first one lands.</p>}
      <div className="sh-dr">{mine.map(i => (
        <div key={i.id} className="sh-panel">
          {i.month && <p className="sh-small">{i.month}</p>}
          <h3>{i.title}</h3><p>{i.line}</p>
          {i.file ? <a className="btn-gold" href={`/api/shelf/drawer/${i.id}`}>Download it</a> : <a className="btn-gold" href={i.url} target="_blank" rel="noopener noreferrer">Open it</a>}
        </div>
      ))}</div>

      {vote?.open && <><h2>{vote.question}</h2><DrawerVote vote={vote} picked={picked} /></>}

      <h2>Your emails</h2>
      <DrawerExtras on={!!sub.extras} />
      <DrawerLeave />
    </div></div>
  );
}
