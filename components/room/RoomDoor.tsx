import Link from 'next/link';
import { petOf, styleOf, type Room } from '@/lib/room';
import { PET_ART, PORTRAIT } from './Pets';
import './room.css';

/** The way into the members' room, at the top of the drawer: their own pet, walls and view. */
export default function RoomDoor({ room }: { room: Room }) {
  const { pet } = room, { wall, floor, curtain } = styleOf(room.style), coat = room.coats[pet] ?? petOf(pet).coats[0][0];
  const name = room.names[pet];
  return (
    <Link href="/shelf/drawer/room" className="rm-door">
      <span className="rm-door-scene" aria-hidden="true" style={{ background: `linear-gradient(${floor[3]}, ${floor[2]}) bottom / 100% 21% no-repeat, radial-gradient(90% 90% at 50% 20%, ${wall[3]}, ${wall[2]})` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className="rm-door-window" style={{ borderColor: curtain[2] }}><img src={`/room/views/${room.view}-day.webp`} alt="" /></span>
        <svg viewBox="-190 -372 380 392"><g transform={PORTRAIT[pet]}>{PET_ART[pet]({ coat, asleep: false, happy: false, quilt: room.quilt })}</g></svg>
      </span>
      <span className="rm-door-say">
        <strong>{name ? `${name} saved your seat` : 'There’s a room in here just for you'}</strong>
        <span>{name
          ? 'Your room is how you left it. There may be something new on the rug, and there’s always a game if you want one.'
          : 'Pick a pet, paint the walls and choose what’s outside the window. There are jigsaws, word puzzles, a sand garden, and lanterns to let go. No scores, no timers, no streaks.'}</span>
        <b className="btn-gold">{name ? 'Go in' : 'Pick my pet'}</b>
      </span>
    </Link>
  );
}
