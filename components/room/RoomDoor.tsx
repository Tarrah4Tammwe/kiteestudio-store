import Link from 'next/link';
import { type Room } from '@/lib/room';
import Cat from './Cat';
import './room.css';

/** The way into the members' room, at the top of the drawer. */
export default function RoomDoor({ room }: { room: Room }) {
  return (
    <Link href="/shelf/drawer/room" className="rm-door">
      <svg viewBox="-190 -372 380 392" aria-hidden="true">
        <path d="M-176 16V-190a176 176 0 0 1 352 0V16z" fill="#16655F" stroke="#C8973A" strokeWidth="8" />
        <g transform="translate(0 6) scale(.94)"><Cat coat={room.coat} asleep={false} happy={false} quilt={room.quilt} /></g>
      </svg>
      <span>
        <strong>{room.cat ? `${room.cat} saved your seat` : 'There’s a room in here just for you'}</strong>
        <span>A cat to stroke, wool to untangle, blankets to make, and a shelf that fills with small finds. No scores, no timers, no streaks.</span>
        <b className="btn-gold">Go in</b>
      </span>
    </Link>
  );
}
