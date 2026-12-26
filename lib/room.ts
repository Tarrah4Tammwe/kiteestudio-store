// The members' room (/shelf/drawer/room): what each KiTee CommitTee member's
// room remembers, and the little finds their pet brings them.
export type PetId = 'cat' | 'dog' | 'rabbit' | 'gecko' | 'axolotl' | 'parrot' | 'pig' | 'chicken' | 'snake';
/** Coats are [id, label, two colours for its swatch]. The drawings are in components/room/Pets.tsx. */
export const PETS: { id: PetId; label: string; home: string; stroke: string; coats: [string, string, string, string][] }[] = [
  { id: 'cat', label: 'Cat', home: 'An armchair, naturally', stroke: 'Stroke', coats: [['ginger', 'Ginger', '#E08A3E', '#FCE7CB'], ['black', 'Black', '#241D2E', '#4B4256'], ['grey', 'Grey tabby', '#9AA1B0', '#5B6375'], ['white', 'White', '#FFFFFF', '#DDD3D6'], ['calico', 'Calico', '#DB8038', '#3A2C33']] },
  { id: 'dog', label: 'Dog', home: 'The good spot by the fire', stroke: 'Stroke', coats: [['golden', 'Golden', '#E5B066', '#B97A33'], ['chocolate', 'Chocolate', '#7A4A30', '#C99870'], ['black', 'Black', '#25212C', '#77707F'], ['spotty', 'Spotty', '#FFFFFF', '#3A3038'], ['grey', 'Grey', '#98A2AF', '#EEF1F4']] },
  { id: 'rabbit', label: 'Rabbit', home: 'A hutch full of hay, with its own garden', stroke: 'Stroke', coats: [['sand', 'Sandy', '#DDB780', '#FFF6E4'], ['white', 'White', '#FFFFFF', '#F0B4BB'], ['grey', 'Grey', '#959BAA', '#EFF1F5'], ['brown', 'Brown', '#8C5E3E', '#E9CFAF'], ['dutch', 'Black and white', '#2A2530', '#FFFFFF']] },
  { id: 'gecko', label: 'Gecko', home: 'A warm vivarium with a good branch', stroke: 'Tickle', coats: [['leopard', 'Spotted', '#F6CB52', '#5A3512'], ['crested', 'Flame', '#EF8A4C', '#7E2A17'], ['green', 'Green', '#8FCB5A', '#D9573F'], ['blue', 'Blue', '#6CC7D6', '#F2B13C'], ['cream', 'Cream', '#F7E9CF', '#B98558']] },
  { id: 'axolotl', label: 'Axolotl', home: 'A tank with plants and bubbles', stroke: 'Wave at', coats: [['pink', 'Pink', '#FBD3DC', '#E0476E'], ['gold', 'Gold', '#FBE3A1', '#E37A4C'], ['white', 'White', '#FFFFFF', '#F07A9B'], ['wild', 'Wild', '#7C7F62', '#9B4B6B'], ['blue', 'Blue', '#A9C4EA', '#7B4FB0']] },
  { id: 'parrot', label: 'Parrot', home: 'A perch with a view, and the cage door always open', stroke: 'Scratch', coats: [['green', 'Green', '#6CC04A', '#F4C531'], ['scarlet', 'Scarlet', '#EF4B3E', '#2864B8'], ['blue', 'Blue', '#3FA0E0', '#F8BF2F'], ['grey', 'Grey', '#B9BFCA', '#C62F3B'], ['white', 'White', '#FFFFFF', '#F9E48A']] },
  { id: 'pig', label: 'Pig', home: 'A sty with deep straw and a tin roof', stroke: 'Scratch', coats: [['pink', 'Pink', '#F8BFC6', '#E88A9B'], ['spotty', 'Spotty', '#F8CFC9', '#4A3B44'], ['ginger', 'Ginger', '#D98A4E', '#9C5226'], ['black', 'Black', '#4A4350', '#262029'], ['belted', 'Belted', '#3B3440', '#F8CFC9']] },
  { id: 'chicken', label: 'Chicken', home: 'A coop, with the best nest in it', stroke: 'Stroke', coats: [['russet', 'Russet', '#C8703A', '#8A3F1D'], ['white', 'White', '#FFFFFF', '#E3DCD6'], ['black', 'Black', '#3B3645', '#2F6F73'], ['gold', 'Gold', '#EDB955', '#C07F2A'], ['speckled', 'Speckled', '#F1EDEE', '#5B5563']] },
  { id: 'snake', label: 'Snake', home: 'A heated tank with a flat rock to lie on', stroke: 'Admire', coats: [['corn', 'Corn', '#EE8B4A', '#B7352B'], ['green', 'Green', '#7CC35E', '#2F7D45'], ['royal', 'Royal', '#B98A4E', '#3E2A22'], ['pearl', 'Pearl', '#FBF3E2', '#F0C04C'], ['blue', 'Blue', '#6BA9DD', '#28508F']] },
];
export const petOf = (id: PetId) => PETS.find(p => p.id === id)!;

export const VIEWS = [['hills', 'Hills'], ['sea', 'The sea'], ['woods', 'Woods'], ['city', 'City'], ['snow', 'Snow'], ['lake', 'A lake'], ['north', 'The far north']] as const;
export type View = (typeof VIEWS)[number][0];
export type Sky = 'day' | 'dusk' | 'night';
export const SOUNDS = [['rain', 'Rain on the glass'], ['thunder', 'Far-off thunder'], ['fire', 'A fire'], ['waves', 'Waves'], ['wind', 'Wind'], ['birds', 'Birdsong'], ['crickets', 'Crickets'], ['stream', 'A stream'], ['train', 'A night train'], ['city', 'The city below'], ['record', 'The record player']] as const;
/** Things that only turn up in a parcel (lib/parcels.ts), and which one. */
export const FROM_PARCEL: Record<string, string> = { lights: '2026-12', north: '2027-01', record: '2027-02' };
/** Colours for the fairy lights. The first is off. */
export const LIGHTS = [[], ['#FFD98A'], ['#FFD777', '#FF8FA9', '#8FD3FF', '#B9F2B0', '#D7A6FF'], ['#FF9CC2', '#FFD9E6'], ['#9FD8FF', '#E6F4FF']] as const;
export type SoundId = (typeof SOUNDS)[number][0];
/** How loud each sound is, 0 to 10. A sound that isn't there is off. */
export type Mix = Partial<Record<SoundId, number>>;
export const MOODS: { label: string; view: View; mix: Mix }[] = [
  { label: 'Storm by the sea', view: 'sea', mix: { rain: 6, thunder: 5, waves: 6, wind: 3 } },
  { label: 'Cabin in the woods', view: 'woods', mix: { fire: 7, wind: 3, crickets: 3 } },
  { label: 'Snowed in', view: 'snow', mix: { fire: 8, wind: 5 } },
  { label: 'First thing in spring', view: 'hills', mix: { birds: 7, stream: 5 } },
  { label: 'Still water', view: 'lake', mix: { stream: 3, crickets: 4, wind: 2 } },
  { label: 'Night train', view: 'city', mix: { train: 8, rain: 4 } },
  { label: 'Top floor, raining', view: 'city', mix: { rain: 8, city: 4 } },
];

/** One square of the blanket: shape, turn (0-3), main colour, second colour. */
export type Patch = [shape: number, turn: number, a: number, b: number];
export const QUILT = 8;
export const SHAPES = ['Plain', 'Corner', 'Curve', 'Spot', 'Stripes', 'Heart', 'Diamond', 'Paw'];
export const WOOLS = ['#F4E3C1', '#E9B949', '#D9703A', '#B8325A', '#7A2A6B', '#2F6F73', '#6FA38A', '#2E3A6B'];

// ---- Making the room your own. Each choice is [id, label, colour, second colour].
export const WALLS = [['plum', 'Plum', '#4B1036', '#671B4B'], ['forest', 'Forest', '#1E4236', '#2B5A49'], ['midnight', 'Midnight', '#19224F', '#28356F'], ['charcoal', 'Charcoal', '#2C2A33', '#3D3A47'], ['terracotta', 'Terracotta', '#96492F', '#AF5F41'], ['ochre', 'Ochre', '#B47C2A', '#C99444'], ['sage', 'Sage', '#849C80', '#9BB196'], ['sky', 'Sky', '#82ABC2', '#9DC0D2'], ['lilac', 'Lilac', '#927EBE', '#A896D0'], ['blush', 'Blush', '#D49AA1', '#E2B2B7'], ['cream', 'Cream', '#DDCDB0', '#EBDFC8']] as const;
export const PAPERS = [['swirl', 'Swirls'], ['leaf', 'Leaves'], ['stripe', 'Stripes'], ['star', 'Gold stars'], ['panel', 'Panelling'], ['plain', 'Plain']] as const;
export const FLOORS = [['oak', 'Oak', '#351809', '#7B4420'], ['walnut', 'Walnut', '#1D0E08', '#4B2A18'], ['honey', 'Honey', '#7A4A20', '#C48B4C'], ['pale', 'Pale ash', '#A48A6B', '#DBC6A6'], ['grey', 'Driftwood', '#5B5752', '#99938A'], ['white', 'Painted white', '#C2BDB4', '#EFEBE3']] as const;
/** For the curtains, and for whatever your pet sits on. */
export const CLOTHS = [['gold', 'Gold', '#CE8A24'], ['rust', 'Rust', '#B4502A'], ['raspberry', 'Raspberry', '#B52F58'], ['rose', 'Rose', '#D993A0'], ['plum', 'Plum', '#74296A'], ['lilac', 'Lilac', '#A08CC8'], ['navy', 'Navy', '#2B3A75'], ['teal', 'Teal', '#1E7C74'], ['forest', 'Forest', '#2E6246'], ['cream', 'Cream', '#E6D8BC'], ['grey', 'Grey', '#8A8893']] as const;
export type Style = { wall: (typeof WALLS)[number][0]; paper: (typeof PAPERS)[number][0]; floor: (typeof FLOORS)[number][0]; curtain: (typeof CLOTHS)[number][0]; fabric: (typeof CLOTHS)[number][0] };
const look = (wall: Style['wall'], paper: Style['paper'], floor: Style['floor'], curtain: Style['curtain'], fabric: Style['fabric']): Style => ({ wall, paper, floor, curtain, fabric });
export const THEMES: { label: string; style: Style }[] = [
  { label: 'KiTee', style: look('plum', 'swirl', 'oak', 'gold', 'teal') },
  { label: 'Deep forest', style: look('forest', 'leaf', 'walnut', 'cream', 'rust') },
  { label: 'Midnight library', style: look('midnight', 'panel', 'walnut', 'raspberry', 'gold') },
  { label: 'Sunday morning', style: look('cream', 'stripe', 'pale', 'forest', 'rose') },
  { label: 'By the sea', style: look('sky', 'panel', 'white', 'cream', 'navy') },
  { label: 'Old postcard', style: look('terracotta', 'star', 'honey', 'cream', 'forest') },
  { label: 'Rose tea', style: look('blush', 'leaf', 'pale', 'raspberry', 'plum') },
  { label: 'Moonstone', style: look('charcoal', 'star', 'grey', 'grey', 'lilac') },
  { label: 'Lavender hour', style: look('lilac', 'swirl', 'honey', 'plum', 'cream') },
  { label: 'Greenhouse', style: look('sage', 'panel', 'honey', 'cream', 'forest') },
  { label: 'Marmalade', style: look('ochre', 'stripe', 'walnut', 'navy', 'raspberry') },
  { label: 'Treehouse', style: look('forest', 'plain', 'honey', 'gold', 'cream') },
];
export const styleOf = (s: Style) => { const get = <T extends readonly (readonly string[])[]>(list: T, id: string) => list.find(x => x[0] === id)! as T[number]; return { wall: get(WALLS, s.wall), floor: get(FLOORS, s.floor), curtain: get(CLOTHS, s.curtain), fabric: get(CLOTHS, s.fabric) }; };

/** The hue of the wall, and how strong it is, for the bar and the panels. */
export function tint(hex: string): [number, string] {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  const hue = !d ? 0 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  const sat = d ? Math.min(0.58, d / (1 - Math.abs(2 * l - 1))) : 0;
  // Dark yellow turns to mud, so those walls get a warm brown instead.
  return hue > 28 && hue < 75 ? [22, `${Math.round(sat * 72)}%`] : [Math.round(hue), `${Math.round(sat * 100)}%`];
}

/** A made-up constellation: its stars as [right ascension, declination] on a 0 to 65535 scale, and which are joined. */
export type OwnSky = { name: string; stars: [number, number][]; joins: [number, number][] };
export const OWN = { skies: 12, stars: 40, joins: 60, name: 30 };

export type Room = {
  pet: PetId;
  /** Each pet keeps its own name and coat, so swapping never loses one. */
  names: Partial<Record<PetId, string>>;
  coats: Partial<Record<PetId, string>>;
  /** Finds on the member's shelf, in the order they keep them. */
  things: string[];
  /** The last day (on the member's own clock) their pet brought something. */
  found: string;
  quilt: Patch[] | null;
  view: View;
  mix: Mix;
  style: Style;
  /** Constellations they've joined up, which stay lit. */
  lit: string[];
  /** Constellations they've made up themselves. */
  own: OwnSky[];
  /** The monthly parcels they've opened, and the colour of the fairy lights (LIGHTS). */
  opened: string[];
  lights: number;
};
export const EMPTY_ROOM: Room = { pet: 'cat', names: {}, coats: {}, things: [], found: '', quilt: null, view: 'hills', mix: {}, style: THEMES[0].style, lit: [], own: [], opened: [], lights: 1 };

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
  { id: 'envelope', name: 'A very small letter', line: 'It says: you are doing better than you think. Signed by the Chair.',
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

/** What the pet has today: nothing if it already brought something, or once everything is on the shelf. */
export function todaysFind(room: Room, today: string, seed = Math.random()): Find | null {
  if (room.found === today) return null;
  const left = FINDS.filter(f => !room.things.includes(f.id));
  return left.length ? left[Math.floor(seed * left.length)] : null;
}

const int = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < max;
export const isPatch = (p: unknown): p is Patch => Array.isArray(p) && p.length === 4 && int(p[0], SHAPES.length) && int(p[1], 4) && int(p[2], WOOLS.length) && int(p[3], WOOLS.length);
const dict = (v: unknown) => ({ ...(v && typeof v === 'object' ? v : {}) }) as Record<string, unknown>;

const tidy = (v: unknown, most: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, most) : '');

/** Only ever keep a well-formed room, whatever a browser sends. */
export function cleanRoom(x: unknown): Room {
  const r = dict(x), names = dict(r.names), coats = dict(r.coats), mix = dict(r.mix);
  const out: Room = { ...EMPTY_ROOM, names: {}, coats: {}, mix: {} };
  // The first version of the room only had a cat.
  names.cat ??= r.cat; coats.cat ??= r.coat;
  if (PETS.some(p => p.id === r.pet)) out.pet = r.pet as PetId;
  for (const p of PETS) {
    const t = tidy(names[p.id], 24); if (t) out.names[p.id] = t;
    if (p.coats.some(c => c[0] === coats[p.id])) out.coats[p.id] = coats[p.id] as string;
  }
  if (Array.isArray(r.things)) out.things = [...new Set(r.things.filter((t): t is string => IDS.has(t as string)))];
  if (typeof r.found === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.found)) out.found = r.found;
  if (Array.isArray(r.quilt) && r.quilt.length === QUILT * QUILT && r.quilt.every(isPatch)) out.quilt = r.quilt;
  if (VIEWS.some(v => v[0] === r.view)) out.view = r.view as View;
  for (const [id] of SOUNDS) { const v = mix[id]; if (int(v, 11) && v > 0) out.mix[id] = v; }
  if (Array.isArray(r.lit)) out.lit = [...new Set(r.lit.filter((l): l is string => typeof l === 'string' && /^[a-z]{2,16}$/.test(l)))].slice(0, 60);
  if (Array.isArray(r.own)) out.own = r.own.slice(0, OWN.skies).flatMap(o => {
    const { name, stars, joins } = dict(o), pairs = (v: unknown, most: number, max: number): v is [number, number][] => Array.isArray(v) && v.length > 0 && v.length <= most && v.every(p => Array.isArray(p) && p.length === 2 && int(p[0], max) && int(p[1], max));
    return pairs(stars, OWN.stars, 65536) && pairs(joins, OWN.joins, stars.length) ? [{ name: tidy(name, OWN.name) || 'Mine', stars, joins }] : [];
  });
  if (Array.isArray(r.opened)) out.opened = [...new Set(r.opened.filter((o): o is string => typeof o === 'string' && /^\d{4}-\d{2}$/.test(o)))].slice(-240);
  if (int(r.lights, LIGHTS.length)) out.lights = r.lights;
  const st = dict(r.style), pick = <T extends string>(list: readonly (readonly [T, ...unknown[]])[], id: unknown, or: T): T => list.find(x => x[0] === id)?.[0] ?? or, kt = THEMES[0].style;
  out.style = { wall: pick(WALLS, st.wall, kt.wall), paper: pick(PAPERS, st.paper, kt.paper), floor: pick(FLOORS, st.floor, kt.floor), curtain: pick(CLOTHS, st.curtain, kt.curtain), fabric: pick(CLOTHS, st.fabric, kt.fabric) };
  return out;
}

/** The rug every member adds to, one square a day. */
export const RUG = 10;
export type Rug = { number: number; squares: (Patch | null)[]; mine: number[]; canAdd: boolean };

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
  'Matters arising: one Chair, slowly.',
  'The Chair has heard both sides and is going back to sleep.',
  'Resolved: half done is a kind of done.',
  'You have the floor. The Chair has the chair.',
  'Attendance is optional. It always was.',
];

/** Lines for a member who has told us what to call them. */
export const NAME_LINES: ((name: string) => string)[] = [
  n => `The Chair recognises ${n}.`,
  n => `Let the record show that ${n} sat down.`,
  n => `Motion to leave ${n} in peace. Carried.`,
  n => `${n} has been excused from everything else today.`,
  n => `Item one: ${n}. Item two: snacks.`,
  n => `The Chair has saved ${n} the good end of the rug.`,
  n => `${n} seconds the nap.`,
  n => `Present: ${n}. Correct.`,
];

/** And what it says when it's a particular sort of Chair. */
export const PET_LINES: Record<PetId, string[]> = {
  cat: ['The Chair knocked item three off the table. Dealt with.', 'The Chair asked to be let out, then in, then noted.', 'Purr-suant to the last meeting, nothing has changed.'],
  dog: ['The Chair moves to go for a walk. The Chair moves again, nearer the door.', 'These are ruff minutes. Tidy them later.', 'Every member present was a good member.'],
  rabbit: ['Any other bunny business?', 'The Chair has eaten the agenda, and some of the table.', 'The Chair is all ears.'],
  gecko: ['The Chair is holding on to its position. By the toes.', 'Motion stuck. So is the Chair, to the glass.', 'A small tail of success was shared.'],
  axolotl: ['Proposal to grow up: declined, for life.', 'You can ask a lot of an axolotl.', 'Water under the Chair.'],
  parrot: ['Could you repeat that? Could you repeat that?', 'The Chair polly-tely declines.', 'The Chair has been winging it. It went well.'],
  pig: ['Pigs in blankets is a way of life, not a snack.', 'The Chair is hogging the floor.', 'Sty as long as you like.'],
  chicken: ['The Chair is brooding on it.', 'Several good ideas are currently being sat on.', 'The Chair did not cross the road. It had a meeting.'],
  snake: ['The minutes are a bit long. So is the Chair.', 'Hiss-tory will be kind to this meeting.', 'Fangs for coming.'],
};
