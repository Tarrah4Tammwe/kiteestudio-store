import Link from 'next/link';
import { petOf, styleOf, type Room } from '@/lib/room';
import { PET_ART, PORTRAIT } from './Pets';
import './room.css';

/** The way into the members' room, at the top of the drawer. */
export default function RoomDoor({ room }: { room: Room }) {
  const { pet } = room, { fabric } = styleOf(room.style), coat = room.coats[pet] ?? petOf(pet).coats[0][0];
  return (
    <Link href="/shelf/drawer/room" className="rm-door">
      <svg viewBox="-190 -372 380 392" aria-hidden="true">
        <path d="M-176 16V-190a176 176 0 0 1 352 0V16z" fill={fabric[2]} stroke="#C8973A" strokeWidth="8" />
        <g transform={PORTRAIT[pet]}>{PET_ART[pet]({ coat, asleep: false, happy: false, quilt: room.quilt })}</g>
      </svg>
      <span>
        <strong>{room.names[pet] ? `${room.names[pet]} saved your seat` : 'There’s a room in here just for you'}</strong>
        <span>Pick a pet, paint the walls, choose what’s outside the window, and stay as long as you like. There are jigsaws, word puzzles, a sand garden, lanterns to let go, and a rug we’re all making together. No scores, no timers, no streaks.</span>
        <b className="btn-gold">Go in</b>
      </span>
    </Link>
  );
}
