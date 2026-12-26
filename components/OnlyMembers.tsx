import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { COMMITTEE } from '@/lib/committee';
import { styleOf, type Room } from '@/lib/room';
import Bookend from './room/Bookend';
import ParcelCard from './room/ParcelCard';

/** What nobody else gets: the four things in the drawer that are only for members. */
export default function OnlyMembers({ room }: { room: Room }) {
  const { wall, floor, curtain } = styleOf(room.style), name = room.names[room.pet];
  const view = (sky: 'day' | 'dusk') => `/room/views/${room.view}-${sky}.webp`;
  const card = (href: string, title: string, line: string, go: string, art: ReactNode) => (
    <Link href={href} className="om"><span className="om-art" aria-hidden="true">{art}</span><span className="om-say"><strong>{title}</strong><span>{line}</span><b>{go}</b></span></Link>
  );
  /* eslint-disable @next/next/no-img-element -- already sized for the room */
  return (
    <section className="dw-band">
      <h2>Only for the {COMMITTEE}</h2>
      <p className="sh-lead">Nobody else gets these. They’re yours for as long as you’re here.</p>
      <div className="oms" style={{ '--om-wall': wall[2], '--om-wall2': wall[3], '--om-floor': floor[3], '--om-cloth': curtain[2] } as CSSProperties}>
        <ParcelCard opened={room.opened} />
        {card('/shelf/drawer/room?open=with-me', 'Do it with me', `${name || 'Your pet'} gets a laptop out and sits with you while you do the thing you’ve been putting off.`, 'Sit down together', (
          <span className="om-desk"><img src={view('dusk')} alt="" /><Bookend {...room} /><i /><u><svg viewBox="-32 -38 64 60" width="34"><path d="M0-6c14 0 26 14 26 25 0 9-9 11-26 7-17 4-26 2-26-7 0-11 12-25 26-25z" transform="translate(0 -8)" /><ellipse cx="-24" cy="-20" rx="8" ry="11" transform="rotate(-24 -24 -20)" /><ellipse cx="-9" cy="-30" rx="8" ry="11" /><ellipse cx="9" cy="-30" rx="8" ry="11" /><ellipse cx="24" cy="-20" rx="8" ry="11" transform="rotate(24 24 -20)" /></svg></u></span>
        ))}
        {card('/shelf/drawer/snowed-in', 'Snowed in', 'Nobody can get up the road. What a shame. There’s a stove, a bed and a very good blanket.', 'Go in', <img src="/snowed-in/cabin-s.jpg" alt="" />)}
        {card('/shelf/drawer/room?open=wallpaper', 'Your room, on your phone', `${name || 'Your pet'}, your walls and your view, saved as a wallpaper for your phone or computer.`, 'Make my wallpaper', (
          <span className="om-phone"><span><img src={view('day')} alt="" /><Bookend {...room} /></span></span>
        ))}
      </div>
    </section>
  );
}
