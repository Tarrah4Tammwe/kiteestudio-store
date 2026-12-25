'use client';
import type { Room } from '@/lib/room';
import MembersRoom from './MembersRoom';

const CLIPS = { purr: '/room/purr.mp3', rain: '/room/rain.mp3' };

// Saves go one at a time, and only the newest waits, so an older room never lands last.
let waiting: Room | null = null, running: Promise<boolean> | null = null;
async function run() {
  let ok = true;
  while (waiting) {
    const room = waiting; waiting = null;
    ok = await fetch('/api/shelf/room', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(room), keepalive: true }).then(r => r.ok, () => false);
  }
  running = null;
  return ok;
}
const save = (room: Room) => { waiting = room; return (running ??= run()); };

/** The room, kept with the member's place on the list so it's the same on every device. */
export default function SavedRoom({ initial }: { initial: Room }) {
  return <MembersRoom initial={initial} save={save} clips={CLIPS} />;
}
