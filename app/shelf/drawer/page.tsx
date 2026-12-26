import { COMMITTEE } from '@/lib/committee';
import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import OnlyMembers from '@/components/OnlyMembers';
import RoomDoor from '@/components/room/RoomDoor';
import { DrawerCode, DrawerExtras, DrawerName, DrawerLeave, DrawerLinkForm, DrawerReasons, DrawerVote } from '@/components/ShelfDrawer';
import CommitteeJoin from '@/components/CommitteeJoin';
import ProductCard from '@/components/ProductCard';
import DrawerShelves from '@/components/DrawerShelves';
import Bookend from '@/components/room/Bookend';
import { sectionLabel } from '@/lib/catalog';
import { getLiveProducts } from '@/lib/db';
import { SUB_COOKIE, drawerState, loadKept, loadRoom, myVote, subscriberFromToken } from '@/lib/drawer';
import { freeFor, productsFor, reasonsInWords, reasonsOf } from '@/lib/forYou';
import { EMPTY_ROOM } from '@/lib/room';
import { pickOnShelf } from '@/lib/shelf';
import { livePicks } from '@/lib/shelfStore';
import { boughtBy, welcomeCodeLeft } from '@/lib/subscribers';
import '../shelf.css';

export const metadata: Metadata = { title: `Your ${COMMITTEE} drawer`, robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' });

export default async function DrawerPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const { link } = await searchParams;
  const sub = await subscriberFromToken((await cookies()).get(SUB_COOKIE)?.value);

  if (!sub) {
    return (
      <div className="sh-page"><div className="container dw">
        <nav className="bc" aria-label="Breadcrumb"><Link href="/shelf">The Shelf</Link> › {COMMITTEE} drawer</nav>
        <h1>The {COMMITTEE} drawer</h1>
        <div className="dw-card dw-in">
          <div>
            <h2>Already on the {COMMITTEE}?</h2>
            <p className="sh-lead" style={{ marginTop: 8 }}>{link === 'old' ? 'That link didn’t open the drawer. Ask for a new one here.' : 'Your drawer opens with a private link. We’ll email you yours.'}</p>
          </div>
          <DrawerLinkForm />
        </div>
        <CommitteeJoin source="drawer" />
      </div></div>
    );
  }

  const [{ items, vote }, products, room, code, owned, keptIds, books] = await Promise.all([
    drawerState(), getLiveProducts(), loadRoom(sub.id).catch(() => null), welcomeCodeLeft(sub).catch(() => null), boughtBy(sub).catch(() => []), loadKept(sub.id).catch(() => []), livePicks(),
  ]);
  const reasons = reasonsOf(sub);
  const { yours, rest } = freeFor(sub, items);
  const things = new Map([...yours, ...rest, ...books.map(pickOnShelf)].map(i => [i.id, i]));
  const kept = keptIds.map(id => things.get(id)).filter(i => !!i);
  const early = products.filter(p => p.earlyUntil);
  const bySlug = new Map(products.map(p => [p.slug, p]));
  const picks = productsFor(reasons, products, { owned });
  const picked = vote?.open ? await myVote(vote.id, sub.id) : null;

  return (
    <div className="sh-page dw dw-member">
      <div className="container">
        <nav className="bc" aria-label="Breadcrumb"><Link href="/shelf">The Shelf</Link> › Your drawer</nav>
        <div className="dw-hi"><h1>{sub.firstName ? `${sub.firstName}’s drawer` : 'Your drawer'}</h1><DrawerName key={sub.firstName} name={sub.firstName ?? ''} /></div>
        <DrawerReasons picked={sub.interests ?? []} />

        <div className="dw-top" style={vote?.open || code ? undefined : { gridTemplateColumns: '1fr' }}>
          {room && <RoomDoor room={room} />}
          <div className="dw-side">
            {vote?.open && <section className="dw-card"><h2>{vote.question}</h2><DrawerVote vote={vote} picked={picked} /></section>}
            {code && (
              <section className="dw-card dw-code">
                <h2>{code.percent}% off your first order</h2>
                <code>{code.code}</code><DrawerCode code={code.code} />
                <p>Works once, until {day(code.ends)}.</p>
              </section>
            )}
          </div>
        </div>

        <OnlyMembers room={room ?? EMPTY_ROOM} />

        {early.length > 0 && (
          <section className="dw-band">
            <h2>Yours a week early</h2>
            <p className="sh-lead">Nobody outside the {COMMITTEE} can buy {early.length > 1 ? 'these' : 'this'} yet.</p>
            <div className="product-grid">{early.map(p => <ProductCard key={p.slug} product={p} note={{ tag: `Opens to everyone on ${day(p.earlyUntil!)}`, why: p.tagline }} />)}</div>
          </section>
        )}
      </div>

      <div className="sh-case dw-band"><div className="container">
        <DrawerShelves yours={yours} rest={rest} kept={kept} pet={<Bookend {...(room ?? EMPTY_ROOM)} />}
          line={rest.length ? `Yours to use and keep${reasons.length ? `, chosen for ${reasonsInWords(reasons)}` : ''}.` : 'Everything free we’ve made so far. Yours to use and keep.'} />
      </div></div>

      <div className="container">
        {picks.length > 0 && (
          <section className="dw-band">
            <h2>From the shop, for you</h2>
            <p className="sh-lead">{owned.length ? 'These change every month, and leave out what you already have.' : 'These change every month.'}</p>
            <div className="product-grid">{picks.map(k => { const p = bySlug.get(k.slug)!; return <ProductCard key={p.slug} product={p} note={{ tag: sectionLabel(p), why: k.why }} />; })}</div>
          </section>
        )}
        <section className="dw-foot">
          <div><h2>Your emails</h2><DrawerExtras on={!!sub.extras} /></div>
          <DrawerLeave />
        </section>
      </div>
    </div>
  );
}
