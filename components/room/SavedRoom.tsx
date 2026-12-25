'use client';
import type { Patch, Room, Rug } from '@/lib/room';
import MembersRoom from './MembersRoom';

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

const addSquare = (cell: number, patch: Patch): Promise<{ ok: boolean; rug: Rug | null }> =>
  fetch('/api/shelf/rug', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cell, patch }) })
    .then(async r => ({ ok: r.ok, rug: (await r.json()).rug ?? null })).catch(() => ({ ok: false, rug: null }));

/** The room, kept with the member's place on the list so it's the same on every device. */
export default function SavedRoom({ initial, rug }: { initial: Room; rug: Rug | null }) {
  return <MembersRoom initial={initial} save={save} sounds="/room" rug={rug} addSquare={addSquare} />;
}
