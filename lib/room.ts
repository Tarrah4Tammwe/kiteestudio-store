// The members' room (/shelf/drawer/room): what each KiTee CommitTee member's
// room remembers, and the little finds the cat brings them.
export type Coat = 'ginger' | 'black' | 'grey' | 'white' | 'calico';
export const COATS: { id: Coat; label: string }[] = [
  { id: 'ginger', label: 'Ginger' },
  { id: 'black', label: 'Black' },
  { id: 'grey', label: 'Grey tabby' },
  { id: 'white', label: 'White' },
  { id: 'calico', label: 'Calico' },
];

/** One square of the blanket: shape, turn (0-3), main colour, second colour. */
export type Patch = [shape: number, turn: number, a: number, b: number];
export const QUILT = 8;
export const SHAPES = ['Plain', 'Corner', 'Curve', 'Spot', 'Stripes', 'Heart', 'Diamond', 'Paw'];
export const WOOLS = ['#F4E3C1', '#E9B949', '#D9703A', '#B8325A', '#7A2A6B', '#2F6F73', '#6FA38A', '#2E3A6B'];

export type Room = {
  cat: string;
  coat: Coat;
  /** Finds on the member's shelf, in the order they keep them. */
  things: string[];
  /** The last day (on the member's own clock) the cat brought something. */
  found: string;
  quilt: Patch[] | null;
};
export const EMPTY_ROOM: Room = { cat: '', coat: 'ginger', things: [], found: '', quilt: null };

const g = (a: string, b: string, id: string) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const shine = (d: string, o = 0.55) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="4" stroke-linecap="round"/>`;

/** Every find is drawn in a 100 x 100 box and stands on its bottom edge. `#ID` is swapped for a unique id. */
export type Find = { id: string; name: string; line: string; art: string };
export const FINDS: Find[] = [
  { id: 'button', name: 'A good button', line: 'From a coat nobody can remember. The Chair has ruled that it is yours now.',
    art: `${g('#F07A9B', '#9C2350', '#ID')}<circle cx="50" cy="60" r="38" fill="url(##ID)"/><circle cx="50" cy="60" r="28" fill="none" stroke="#7E1A3E" stroke-opacity=".5" stroke-width="4"/><g fill="#4A0E25"><circle cx="41" cy="51" r="5"/><circle cx="59" cy="51" r="5"/><circle cx="41" cy="69" r="5"/><circle cx="59" cy="69" r="5"/></g><path d="M41 51L59 69M59 51L41 69" stroke="#F6D27A" stroke-width="4"/>${shine('M22 46Q30 30 46 27')}` },
  { id: 'acorn', name: 'An acorn', line: 'Carried in from outside with enormous care, then dropped in a shoe.',
    art: `${g('#D99A4E', '#8A4B17', '#ID')}<path d="M24 46h52q2 34-26 52Q22 80 24 46z" fill="url(##ID)"/><path d="M16 46Q18 20 50 20t34 26q-34 12-68 0z" fill="#6B4423"/><path d="M26 34l12 12M42 26l16 22M60 26l12 18M74 34L62 48M58 24L42 50M40 26L28 46" stroke="#4A2C12" stroke-width="2.500"/><path d="M50 22q-2-10 6-16" stroke="#4A2C12" stroke-width="6" fill="none" stroke-linecap="round"/>${shine('M34 56q0 14 8 24')}` },
  { id: 'marble', name: 'A marble with weather in it', line: 'Hold it to the light. The Chair watched it roll for eleven minutes.',
    art: `<radialGradient id="#ID" cx=".35" cy=".3"><stop stop-color="#D8F6F4"/><stop offset=".45" stop-color="#4FB2B8"/><stop offset="1" stop-color="#12475C"/></radialGradient><circle cx="50" cy="66" r="32" fill="url(##ID)"/><path d="M26 74Q42 44 54 66t22-10" fill="none" stroke="#F5C451" stroke-width="7" stroke-linecap="round"/><path d="M30 84q18-20 40-2" fill="none" stroke="#F07A9B" stroke-width="5" stroke-linecap="round"/><ellipse cx="38" cy="50" rx="9" ry="6" fill="#fff" fill-opacity=".85" transform="rotate(-35 38 50)"/>` },
  { id: 'key', name: 'A key to something', line: 'It fits nothing in this building. We checked. Twice.',
    art: `${g('#F6DC8C', '#A97A1C', '#ID')}<g fill="none" stroke="url(##ID)" stroke-width="9"><circle cx="50" cy="26" r="17"/><path d="M50 43v51M50 90h18M50 74h14" stroke-linecap="round"/></g>${shine('M39 18q5-7 12-7', 0.8)}` },
  { id: 'feather', name: 'A blue feather', line: 'Nobody was harmed. The Chair would like that in writing.',
    art: `${g('#8FD0EE', '#2A4F9C', '#ID')}<path d="M30 98Q12 48 62 4q26 30 2 62-14 20-30 24z" fill="url(##ID)"/><path d="M28 99Q38 50 64 8" stroke="#EAF7FF" stroke-width="3" fill="none"/><path d="M40 62l-12-8M46 46L32 38M54 32L42 24M42 66l22-4M49 48l22-6M56 32l16-6" stroke="#EAF7FF" stroke-opacity=".6" stroke-width="2"/>` },
  { id: 'shell', name: 'A shell', line: 'The nearest beach is a long way off. No further questions.',
    art: `${g('#FFE2D2', '#E08D7B', '#ID')}<path d="M50 98L38 90Q2 72 14 44 28 18 50 18t36 26q12 28-24 46z" fill="url(##ID)"/><path d="M50 96V20M46 94L28 26M42 92L14 46M54 94L72 26M58 92L86 46" stroke="#B85F55" stroke-opacity=".55" stroke-width="3" fill="none"/>` },
  { id: 'sock', name: 'One sock', line: 'The other sock is under investigation.',
    art: `<path d="M34 8h30v44q0 8 10 12l12 6q8 6 4 16-4 12-20 12H52Q34 98 34 80z" fill="#6FA38A"/><path d="M34 8h30v12H34z" fill="#F4E3C1"/><path d="M34 28h30v8H34zM34 44h30v8H34z" fill="#E9B949"/><path d="M90 86q-4 12-20 12h-6q0-18 18-24 12 2 8 12zM34 72q14 0 16 26-16 0-16-18z" fill="#F4E3C1"/>` },
  { id: 'teabag', name: 'A lucky teabag', line: 'Unused. It is saving itself for a better mug.',
    art: `<path d="M28 44L50 32l22 12 8 54H20z" fill="#F3E6C8"/><path d="M27 62h46l5 34H22z" fill="#A9713A"/><path d="M50 34Q56 10 74 16" stroke="#C9B98F" stroke-width="3" fill="none"/><rect x="66" y="6" width="26" height="24" rx="3" fill="#B8325A" transform="rotate(10 79 18)"/><path d="M79 24c-9-7-5-12 0-8 5-4 9 1 0 8z" fill="#FBE3EA"/>` },
  { id: 'leaf', name: 'The best leaf', line: 'There were many. This was the best one.',
    art: `${g('#F4A93C', '#B93A1E', '#ID')}<path d="M50 6l9 18 16-6-3 20 20 2-13 16 9 14-22 2-10 10-12-10-22-2 9-14L18 40l20-2-3-20 10 6z" transform="translate(-4 4)" fill="url(##ID)"/><path d="M46 98V34M46 62L28 48M46 62l20-14" stroke="#7E2410" stroke-width="3.500" fill="none" stroke-linecap="round"/>` },
  { id: 'pebble', name: 'A pebble with a stripe', line: 'Lucky, if you ask the Chair. You did not ask, but still.',
    art: `${g('#A9B4BE', '#57636F', '#ID')}<path d="M10 82Q6 54 38 48t52 26q4 24-40 24T10 82z" fill="url(##ID)"/><path d="M30 49q14 22 8 48l10 1q6-26-8-50z" fill="#F2F0EA"/>${shine('M20 66q6-8 14-10', 0.4)}` },
  { id: 'bell', name: 'A small bell', line: 'It fell off a collar. The Chair says it was pushed.',
    art: `${g('#FBE08F', '#B57F14', '#ID')}<circle cx="50" cy="60" r="36" fill="url(##ID)"/><path d="M15 58q35 14 70 0v9q-35 14-70 0z" fill="#8F6110"/><circle cx="50" cy="80" r="6" fill="#4A3005"/><path d="M48 80h4v17h-4z" fill="#4A3005"/><path d="M40 24q0-14 10-14t10 14" fill="none" stroke="#B57F14" stroke-width="6"/>${shine('M27 46q6-11 17-13', 0.8)}` },
  { id: 'envelope', name: 'A very small letter', line: 'It says: you are doing better than you think. Signed with a paw.',
    art: `<rect x="8" y="42" width="84" height="56" rx="5" fill="#FBF1DA"/><path d="M8 94l32-28h20l32 28q0 4-6 4H14q-6 0-6-4z" fill="#EBDAB4"/><path d="M8 46l42 32 42-32q-1-4-6-4H14q-5 0-6 4z" fill="#F6E7C4" stroke="#CDB681" stroke-width="2"/><circle cx="50" cy="74" r="11" fill="#B8325A"/><path d="M50 81c-9-7-5-13 0-9 5-4 9 2 0 9z" fill="#F8CBD6"/>` },
  { id: 'crayon', name: 'The good crayon', line: 'Everyone had a favourite. This was it.',
    art: `<g transform="rotate(14 50 60)"><path d="M34 26l10-20h12l10 20z" fill="#D9703A"/><rect x="34" y="26" width="32" height="70" fill="#E8864D"/><rect x="34" y="38" width="32" height="46" fill="#F4E3C1"/><path d="M34 44h32M34 78h32" stroke="#D9703A" stroke-width="3"/><path d="M40 61q5-8 10 0t10 0" stroke="#D9703A" stroke-width="4" fill="none"/><path d="M36 26h6v70h-6z" fill="#fff" fill-opacity=".28"/></g>` },
  { id: 'seaglass', name: 'Sea glass', line: 'It was broken once. Look at it now.',
    art: `${g('#C6F0DC', '#3F9A82', '#ID')}<path d="M18 92L10 66 34 40l36 6 20 28-12 22z" fill="url(##ID)" stroke="#E6FBF2" stroke-width="3" stroke-linejoin="round"/><path d="M34 42l8 26 36 26M42 68L18 90" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none"/>` },
  { id: 'thimble', name: 'A thimble', line: 'Also a hat, for someone.',
    art: `${g('#F1F3F5', '#8892A0', '#ID')}<path d="M26 92l8-54q2-14 16-14t16 14l8 54z" fill="url(##ID)"/><path d="M20 88h60v10H20z" fill="#A7B0BC"/><g fill="#5D6875" fill-opacity=".7"><circle cx="42" cy="38" r="2.500"/><circle cx="52" cy="36" r="2.500"/><circle cx="61" cy="40" r="2.500"/><circle cx="40" cy="50" r="2.500"/><circle cx="51" cy="50" r="2.500"/><circle cx="62" cy="52" r="2.500"/><circle cx="38" cy="62" r="2.500"/><circle cx="50" cy="63" r="2.500"/><circle cx="63" cy="64" r="2.500"/></g>` },
  { id: 'ticket', name: 'Half a ticket', line: 'Admit one. It does not say to what.',
    art: `<g transform="rotate(-8 50 70)"><path d="M10 48h80v12a8 8 0 000 16v14H10V76a8 8 0 000-16z" fill="#E9B949"/><path d="M20 55h50v28H20z" fill="none" stroke="#9C5B12" stroke-width="2.500"/><path d="M45 60l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#9C5B12"/><path d="M78 50v40" stroke="#9C5B12" stroke-width="2.500" stroke-dasharray="4 4"/></g>` },
  { id: 'mushroom', name: 'A wooden mushroom', line: 'Not a real one. The Chair was told.',
    art: `${g('#E8544A', '#8E1C25', '#ID')}<path d="M38 56h24l5 36q-17 10-34 0z" fill="#F3E3C6"/><path d="M8 60Q12 18 50 18t42 42q-42 14-84 0z" fill="url(##ID)"/><g fill="#FFF3E0"><circle cx="34" cy="38" r="7"/><circle cx="58" cy="30" r="6"/><circle cx="72" cy="48" r="7"/><circle cx="48" cy="52" r="5"/></g>` },
  { id: 'candle', name: 'A birthday candle', line: 'Nobody here will tell anyone how old you are.',
    art: `<path d="M50 2q12 14 0 24-12-10 0-24z" fill="#F9B233"/><path d="M50 12q6 7 0 13-6-6 0-13z" fill="#FFF1B8"/><path d="M50 24v10" stroke="#4A2C12" stroke-width="3"/><rect x="39" y="33" width="22" height="65" rx="3" fill="#F4E3C1"/><path d="M39 48l22-12v11L39 59zM39 72l22-12v11L39 83zM39 95l22-11v11l-5 3H39z" fill="#B8325A"/>` },
  { id: 'boat', name: 'A paper boat', line: 'Made from an old agenda. A much better use of it.',
    art: `<path d="M50 24L26 70h48z" fill="#F7F2E6"/><path d="M50 24v46h24z" fill="#DDD3BC"/><path d="M6 64l22 34h44l22-34-24 8H30z" fill="#FBF8EF"/><path d="M50 72h20l24-8-22 34H50z" fill="#E4DBC6"/><path d="M34 82h14M34 88h10" stroke="#9AA6C4" stroke-width="2.500"/>` },
  { id: 'star', name: 'A gold star', line: 'For turning up. That counts here.',
    art: `${g('#FBE38E', '#C28A17', '#ID')}<path d="M50 6l8 28 24-16-15 25 29 7-29 7 15 25-24-16-8 28-8-28-24 16 15-25L4 50l29-7-15-25 24 16z" fill="url(##ID)"/>` },
  { id: 'conker', name: 'A conker', line: 'Polished on somebody’s jumper. It was worth it.',
    art: `<radialGradient id="#ID" cx=".35" cy=".3"><stop stop-color="#C5723A"/><stop offset="1" stop-color="#4A170A"/></radialGradient><path d="M12 68q0-32 36-34t40 32q0 32-38 32T12 68z" fill="url(##ID)"/><path d="M34 36q22-10 38 6-14 14-38-6z" fill="#EBD2A6"/>${shine('M23 62q4-10 12-14', 0.6)}` },
  { id: 'domino', name: 'A double-six', line: 'The highest one. The Chair does not carry the others.',
    art: `<rect x="28" y="6" width="44" height="92" rx="8" fill="#211827"/><rect x="31" y="9" width="38" height="86" rx="6" fill="none" stroke="#54415F" stroke-width="2"/><path d="M34 52h32" stroke="#C8A464" stroke-width="3"/><g fill="#FBF1DA">${[18, 30, 42, 62, 74, 86].map(y => `<circle cx="41" cy="${y}" r="4.500"/><circle cx="59" cy="${y}" r="4.500"/>`).join('')}</g>` },
  { id: 'fish', name: 'A tin fish', line: 'A gift, from someone who finds this harder to part with than it looks.',
    art: `${g('#A8E0E2', '#2F6F73', '#ID')}<path d="M8 66q22-32 56-10l26-16q-6 24 2 48L64 76Q30 98 8 66z" fill="url(##ID)"/><path d="M36 52q10 14 0 30M48 52q9 14 0 28" stroke="#174B52" stroke-width="3" fill="none"/><circle cx="22" cy="63" r="4.500" fill="#12333B"/><path d="M66 60l20-8M66 66h22M66 72l20 6" stroke="#174B52" stroke-opacity=".6" stroke-width="2.500"/>` },
  { id: 'bottle', name: 'A tiny bottle of sky', line: 'Collected on a good evening. Do not open indoors.',
    art: `<linearGradient id="#ID" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3B2A7A"/><stop offset=".55" stop-color="#C65C93"/><stop offset="1" stop-color="#F8B45C"/></linearGradient><rect x="42" y="6" width="16" height="14" rx="3" fill="#B98A55"/><path d="M42 18h16v16q22 10 22 34v18q0 12-12 12H32q-12 0-12-12V68q0-24 22-34z" fill="#DDEBF2" fill-opacity=".6"/><path d="M26 64q24-8 48 0v22q0 7-8 7H34q-8 0-8-7z" fill="url(##ID)"/><circle cx="40" cy="70" r="1.800" fill="#fff"/><circle cx="58" cy="73" r="1.500" fill="#fff"/>${shine('M30 56q3-10 12-15', 0.8)}` },
  { id: 'bird', name: 'A bird made of a napkin', line: 'Origami. The Chair is letting it live.',
    art: `<path d="M8 40l34 14 14-40 8 44 30 6-32 14-8 20-16-20z" fill="#F7C9D6"/><path d="M42 54l14-40 8 44-26 20z" fill="#E68CA7"/><path d="M8 40l34 14-4 24z" fill="#FBE1E8"/><path d="M64 58l30 6-32 14z" fill="#D46A8C"/>` },
  { id: 'spool', name: 'The last of the gold thread', line: 'Enough to mend one thing. Choose well, or not at all.',
    art: `<rect x="22" y="22" width="56" height="13" rx="4" fill="#A9713A"/><rect x="22" y="85" width="56" height="13" rx="4" fill="#8A5727"/><path d="M30 35h40v50H30z" fill="#E9B949"/><path d="M30 42l40-4M30 50l40-4M30 58l40-4M30 66l40-4M30 74l40-4M30 82l40-4" stroke="#A97A1C" stroke-width="2.500"/><path d="M70 66q20 4 14 28" stroke="#E9B949" stroke-width="3" fill="none"/>` },
  { id: 'cactus', name: 'A cactus that thrives on being forgotten', line: 'Finally, someone who gets it.',
    art: `<path d="M28 72h44l-6 26H34z" fill="#D9703A"/><path d="M24 66h52v10H24z" fill="#E8864D"/><path d="M38 66V32q0-14 12-14t12 14v34z" fill="#4E9470"/><path d="M38 54H28q-8 0-8-8v-6q0-5 5-5t5 5v4h8zM62 48h8v-8q0-5 5-5t5 5v8q0 9-9 9h-9z" fill="#4E9470"/><path d="M46 26v36M54 26v36" stroke="#CDE9D6" stroke-width="2" stroke-dasharray="2 6"/><circle cx="50" cy="16" r="7" fill="#F07A9B"/><circle cx="50" cy="16" r="3" fill="#F9D36B"/>` },
  { id: 'compass', name: 'A compass that points at snacks', line: 'Calibrated by the Chair. Surprisingly accurate.',
    art: `${g('#F6DC8C', '#9A6B14', '#ID')}<circle cx="50" cy="60" r="38" fill="url(##ID)"/><circle cx="50" cy="60" r="29" fill="#FBF6E8"/><path d="M50 38l7 22-7 22-7-22z" fill="#2E3A6B" transform="rotate(38 50 60)"/><path d="M50 38l7 22H43z" fill="#B8325A" transform="rotate(38 50 60)"/><circle cx="50" cy="60" r="3.500" fill="#F6DC8C"/><path d="M43 22v-8q0-6 7-6t7 6v8" fill="none" stroke="#B98A2A" stroke-width="5"/>` },
  { id: 'jam', name: 'A thimbleful of jam', line: 'Evidence of a breakfast you were not invited to.',
    art: `<path d="M24 42h52v44q0 12-12 12H36q-12 0-12-12z" fill="#A31F45"/><path d="M24 42h52v10H24z" fill="#D9476D"/><path d="M18 26h64l4 18q-6 6-12 0-6 6-12 0-6 6-12 0-6 6-12 0-6 6-12 0-6 6-12 0z" fill="#F4E3C1"/><path d="M26 28l-4 16M40 28l-2 16M54 28v16M68 28l3 16M19 35h65" stroke="#D9703A" stroke-width="2.500"/><rect x="34" y="60" width="32" height="22" rx="3" fill="#FBF6E8"/><path d="M50 78c-10-8-6-14 0-10 6-4 10 2 0 10z" fill="#B8325A"/>${shine('M30 56v26', 0.4)}` },
  { id: 'gavel', name: 'A spare gavel', line: 'In case you ever need to say: that is enough for today.',
    art: `${g('#B9783F', '#5E3213', '#ID')}<g transform="rotate(-32 50 50)"><rect x="45" y="40" width="10" height="60" rx="5" fill="#8A5727"/><rect x="20" y="16" width="60" height="28" rx="6" fill="url(##ID)"/><path d="M29 16h6v28h-6zM65 16h6v28h-6z" fill="#E9B949"/></g><rect x="6" y="88" width="46" height="10" rx="4" fill="#5E3213"/>` },
];
const IDS = new Set(FINDS.map(f => f.id));
export const findById = (id: string) => FINDS.find(f => f.id === id);

/** What the cat has today: nothing if it already brought something, or once everything is on the shelf. */
export function todaysFind(room: Room, today: string, seed = Math.random()): Find | null {
  if (room.found === today) return null;
  const left = FINDS.filter(f => !room.things.includes(f.id));
  return left.length ? left[Math.floor(seed * left.length)] : null;
}

/** Only ever keep a well-formed room, whatever a browser sends. */
export function cleanRoom(x: unknown): Room {
  const r = (x && typeof x === 'object' ? x : {}) as Partial<Record<keyof Room, unknown>>;
  const int = (v: unknown, max: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < max;
  const patch = (p: unknown): p is Patch => Array.isArray(p) && p.length === 4 && int(p[0], SHAPES.length) && int(p[1], 4) && int(p[2], WOOLS.length) && int(p[3], WOOLS.length);
  return {
    cat: typeof r.cat === 'string' ? r.cat.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 24) : '',
    coat: COATS.some(c => c.id === r.coat) ? (r.coat as Coat) : 'ginger',
    things: Array.isArray(r.things) ? [...new Set(r.things.filter((t): t is string => IDS.has(t as string)))] : [],
    found: typeof r.found === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.found) ? r.found : '',
    quilt: Array.isArray(r.quilt) && r.quilt.length === QUILT * QUILT && r.quilt.every(patch) ? (r.quilt as Patch[]) : null,
  };
}

/** What the Chair has to say. Never the same one twice in a row. */
export const MINUTES = [
  'Motion to do nothing for a bit. Seconded. Carried.',
  'Any other business? No. Good.',
  'The agenda has been sat on.',
  'Apologies received from: the other sock.',
  'The Chair recognises the member on the sofa.',
  'Item one was postponed. So was item two. Lovely meeting.',
  'All those in favour of a snack, say nothing.',
  'The Chair has reviewed your day and finds it acceptable.',
  'This meeting could have been a nap. It now is.',
  'The minutes of the last meeting were eaten.',
  'Decision: you can come back to it tomorrow.',
  'The Chair would like it noted that you came.',
  'Point of order: your shoulders. Down a bit. There.',
  'The budget has been spent on wool.',
  'No action points were assigned to you.',
  'The Chair abstains, on principle, from Mondays.',
  'Proposal to be louder was defeated.',
  'A vote was held. The warm spot won.',
  'The committee found your email. It can wait.',
  'Matters arising: one cat, slowly.',
  'The Chair has heard both sides and is going back to sleep.',
  'Resolved: half done is a kind of done.',
  'You have the floor. The Chair has the chair.',
  'Attendance is optional. It always was.',
];
