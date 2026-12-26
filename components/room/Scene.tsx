import type { KeyboardEvent, ReactNode } from 'react';
import { FROM_PARCEL, findById, petOf, type Find, type Room, type Rug, type Sky } from '@/lib/room';
import Home from './Home';
import { FairyLights, ParcelArt, RecordPlayer } from './Festoon';
import { Square } from './QuiltArt';
import type { Plan } from './Walls';

// The furniture. Each piece stands on 0,0 and is put in place by `layout`, which
// spreads everything across whatever shape of screen there is.
type Spot = [number, number, number];
export type Layout = Plan & { chair: Spot; sign: Spot; lantern: Spot; stand: Spot; wool: Spot; box2: Spot; scope: Spot; find: Spot; parcel: Spot; table: Spot | null; shelf: Spot | null; rug: number };

export function layout(w: number, h: number): Layout {
  if (w / h < 1.08) return {
    box: [800, 1300], floor: 984, glass: [62, 158, 738, 590], spring: 262, drape: 78, hem: 640, lamp: [92, 678, 0.92], rug: 1,
    sign: [400, 66, 0.8], shelf: null, table: null, stand: [92, 1030, 0.92], lantern: [716, 300, 0.6], chair: [404, 1118, 1], scope: [706, 1066, 0.84], wool: [128, 1236, 0.82], box2: [672, 1240, 0.82], find: [404, 1250, 1], parcel: [404, 1262, 1.1],
  };
  const W = Math.round(Math.max(1250, Math.min(2300, (900 * w) / h))), s = Math.max(0.8, Math.min(1.06, W / 1650)), narrow = W < 1480;
  const x1 = Math.round(Math.min(1010, W * 0.485)), side = narrow ? 0.78 : 0.92, chair = Math.round(W * (narrow ? 0.605 : 0.632)), right = W - 26 - 196 * side;
  return {
    box: [W, 900], floor: 672, glass: [136, 74, x1, 584], spring: 190, drape: 92, hem: 648, lamp: [106, 416, 1.02], rug: Math.max(0.84, Math.min(1.3, W / 1650)),
    sign: [chair, 92, narrow ? 0.76 : 0.9], shelf: [right, narrow ? 276 : 268, side], table: [right, 806, side], stand: [106, 806, 1.02],
    lantern: narrow ? [x1 - 74, 196, 0.56] : [(chair + 180 + right - 196 * side) / 2 + 4, 190, 0.62],
    chair: [chair, 818, narrow ? 0.9 : 0.98], wool: [Math.round(116 + W * 0.115), 826, s], box2: [Math.round(116 + W * 0.255), 836, s], scope: [Math.round((116 + W * 0.255 + chair) / 2 - (narrow ? 62 : 40) * s), 792, s * 1.04],
    find: [(chair + 200 + right - 130 * side) / 2, 846, 1], parcel: [(chair + 200 + right - 130 * side) / 2 + 22, 866, narrow ? 1 : 1.15],
  };
}

export function FindArt({ find, uid }: { find: Find; uid: string }) {
  return <g dangerouslySetInnerHTML={{ __html: find.art.replaceAll('#ID', `f-${uid}-${find.id}`) }} />;
}

function Thing({ label, onUse, children, className = '' }: { label: string; onUse: () => void; children: ReactNode; className?: string }) {
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onUse(); } };
  return <g className={`rm-thing ${className}`} role="button" tabIndex={0} aria-label={label} onClick={onUse} onKeyDown={key}>{children}</g>;
}

type On = Record<'wool' | 'blanket' | 'shelf' | 'find' | 'lamp' | 'window' | 'sign' | 'rug' | 'lanterns' | 'stars' | 'music' | 'sand' | 'jigsaw' | 'stroke' | 'strokeEnd' | 'parcel' | 'lights' | 'record', () => void>;

export default function Scene({ at, member, room, rug, sky, lamp, asleep, happy, find, picture, parcel = false, playing = false, on }: {
  at: Layout; member: string; room: Room; rug: Rug | null; sky: Sky; lamp: boolean; asleep: boolean; happy: boolean; find: Find | null;
  /** What's on the lid of the jigsaw box. */
  picture: string;
  /** A parcel's waiting; the record's turning. */
  parcel?: boolean; playing?: boolean; on: On;
}) {
  const [x0, y0, x1, y1] = at.glass, [W, H] = at.box;
  const put = ([x, y, s]: Spot) => `translate(${x} ${y}) scale(${s})`;
  const pet = petOf(room.pet), who = room.names[room.pet] || 'the Chair', count = `${room.things.length} ${room.things.length === 1 ? 'thing' : 'things'}`;
  const shelf = room.things.slice(0, 12).map(findById).filter((f): f is Find => !!f);
  const strung = room.opened.includes(FROM_PARCEL.lights), record = room.opened.includes(FROM_PARCEL.record);
  const layer = { className: 'rm-scene', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMax meet' };
  // With the lamp off, the furniture sits in the same half-light as the walls.
  const lit = { ...layer, style: lamp || sky === 'day' ? undefined : { filter: sky === 'dusk' ? 'brightness(.76)' : 'brightness(.52) saturate(.85)' } };
  const home = (part: 'back' | 'pet' | 'front') => (
    <g transform={put(at.chair)} className={part === 'pet' ? undefined : 'rm-solid'}>
      <Home part={part} key={room.pet} room={room} asleep={asleep} happy={happy} touch={art => (
        <g className="rm-thing rm-pet" role="button" tabIndex={0} aria-label={`${pet.stroke} ${who}`} onPointerMove={on.stroke} onPointerDown={on.stroke} onPointerLeave={on.strokeEnd} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on.stroke(); } }}>{art}</g>
      )} />
    </g>
  );
  return (
    <div role="group" aria-label={`Your room. ${who} is at home.`}>
      <svg {...lit}>
        <defs>
          <radialGradient id="rm-alcove" cx=".5" cy=".25" r=".9"><stop stopColor="var(--mid)" /><stop offset="1" stopColor="var(--dark)" /></radialGradient>
          <linearGradient id="rm-velvet" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--fabric-light)" /><stop offset=".55" stopColor="var(--fabric)" /><stop offset="1" stopColor="var(--fabric-deep)" /></linearGradient>
          <linearGradient id="rm-seat" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--fabric-light)" /><stop offset="1" stopColor="var(--fabric-deep)" /></linearGradient>
          <linearGradient id="rm-bed" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--fabric-light)" /><stop offset="1" stopColor="var(--fabric-deep)" /></linearGradient>
          <linearGradient id="rm-bed2" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#A9713A" /><stop offset="1" stopColor="#5E3219" /></linearGradient>
          <linearGradient id="rm-water" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8FE0E6" /><stop offset="1" stopColor="#1F6F93" /></linearGradient>
          <linearGradient id="rm-viv" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#F3D79A" /><stop offset="1" stopColor="#4F7F58" /></linearGradient>
          <linearGradient id="rm-dry" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#F6C98A" /><stop offset="1" stopColor="#E49A62" /></linearGradient>
          <linearGradient id="rm-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F6DC8C" /><stop offset=".5" stopColor="#C8973A" /><stop offset="1" stopColor="#8F6110" /></linearGradient>
          <linearGradient id="rm-brass" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8F6110" /><stop offset=".22" stopColor="#FFF0B8" /><stop offset=".5" stopColor="#D3A03C" /><stop offset="1" stopColor="#6B4508" /></linearGradient>
          <linearGradient id="rm-wood" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#B4733D" /><stop offset="1" stopColor="#6E3E1C" /></linearGradient>
          <linearGradient id="rm-shade" x1="0" y1="0" x2="1" y2="0"><stop stopColor={lamp ? '#F0B45C' : '#8F6A3E'} /><stop offset=".45" stopColor={lamp ? '#FFEBB4' : '#C49A64'} /><stop offset="1" stopColor={lamp ? '#EBA94E' : '#85603A'} /></linearGradient>
          <linearGradient id="rm-sand" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F3E0B8" /><stop offset="1" stopColor="#D2B27C" /></linearGradient>
          <radialGradient id="rm-glow"><stop stopColor="#FFE3A0" stopOpacity=".62" /><stop offset=".45" stopColor="#FFC46B" stopOpacity=".22" /><stop offset="1" stopColor="#FFC46B" stopOpacity="0" /></radialGradient>
          <radialGradient id="rm-shadow"><stop stopColor="#14041A" stopOpacity=".5" /><stop offset="1" stopColor="#14041A" stopOpacity="0" /></radialGradient>
          <radialGradient id="rm-under"><stop stopColor="#0A0208" stopOpacity=".78" /><stop offset=".6" stopColor="#0A0208" stopOpacity=".4" /><stop offset="1" stopColor="#0A0208" stopOpacity="0" /></radialGradient>
          <radialGradient id="rm-ball" cx=".35" cy=".3"><stop stopColor="#fff" stopOpacity=".4" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#16041A" stopOpacity=".45" /></radialGradient>
          <clipPath id="rm-round"><ellipse rx="404" ry="80" /></clipPath>
          {/* Rounds the edge of every solid piece, lit from the lamp's side, and drops a soft shadow. */}
          <filter id="rm-form" filterUnits="userSpaceOnUse" x="-330" y="-640" width="660" height="880" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b" />
            <feDiffuseLighting in="b" surfaceScale="8" diffuseConstant="1.2" lightingColor="#fff" result="l"><feDistantLight azimuth="222" elevation="56" /></feDiffuseLighting>
            <feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.02" result="c" />
            <feOffset in="b" dx="4" dy="7" result="o" /><feColorMatrix in="o" values="0 0 0 0 .05 0 0 0 0 .01 0 0 0 0 .04 0 0 0 .42 0" result="s" />
            <feMerge><feMergeNode in="s" /><feMergeNode in="c" /></feMerge>
          </filter>
        </defs>

        <ellipse cx={at.chair[0]} cy={at.chair[1] + 10} rx={440 * at.rug} ry={98 * at.rug ** 0.4} fill="url(#rm-under)" />
        <Thing label="The big rug that every member adds to" onUse={on.rug}>
          <g transform={`translate(${at.chair[0]} ${at.chair[1]}) scale(${at.rug} ${at.rug ** 0.4})`}>
            <ellipse rx="425" ry="90" fill="#E9B949" /><ellipse rx="415" ry="86" fill="#7A2A6B" />
            <g clipPath="url(#rm-round)">
              <rect x="-410" y="-82" width="820" height="164" fill="#A31F4F" />
              <g transform="translate(-405 -81) scale(8.1 1.62)">{rug?.squares.map((p, i) => p && <g key={i} transform={`translate(${(i % 10) * 10} ${Math.floor(i / 10) * 10})`}><Square p={p} /></g>)}</g>
              <path d="M-405-64.800h810M-405-48.600h810M-405-32.400h810M-405-16.200h810M-405 0h810M-405 16.200h810M-405 32.400h810M-405 48.600h810M-405 64.800h810" stroke="#2A0820" strokeOpacity=".28" strokeWidth="2.500" strokeDasharray="7 6" />
            </g>
            <ellipse rx="425" ry="90" fill="url(#rm-shadow)" />
          </g>
        </Thing>

        <Thing label="Draw on the steamed-up window" onUse={on.window} className="rm-pane"><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="60" fill="#fff" fillOpacity="0" /></Thing>

        {at.shelf ? <Thing label={`Your shelf. ${count} on it.`} onUse={on.shelf}>
          <g transform={put(at.shelf)}>
            <path d="M-190 200V-60A190 164 0 0 1 190-60V200z" fill="url(#rm-alcove)" />
            <path d="M-184 200V-60A184 158 0 0 1 184-60v26A184 158 0 0 0-154-34V200z" fill="#000" fillOpacity=".34" />
            {[-52, 68, 188].map((y, r) => (
              <g key={y}>
                {shelf.slice(r * 4, r * 4 + 4).map((f, i) => <g key={f.id} transform={`translate(${-160 + i * 82} ${y - 74}) scale(.74)`}><ellipse cx="54" cy="99" rx="42" ry="6" fill="#000" fillOpacity=".45" /><FindArt find={f} uid="s" /></g>)}
                <rect x="-184" y={y + 13} width="368" height="26" fill="url(#rm-shadow)" /><rect x="-184" y={y} width="368" height="15" rx="3" fill="url(#rm-wood)" /><path d={`M-184 ${y + 2}h368`} stroke="#E0A468" strokeWidth="2.500" />
              </g>
            ))}
            {!shelf.length && <text textAnchor="middle" y="28" fill="#D8BF9A" fontSize="26" fontFamily="var(--font-display, Georgia, serif)" fontWeight="600">Your shelf</text>}
            <g className="rm-solid"><path d="M-190 206V-60A190 164 0 0 1 190-60V206z" fill="none" stroke="url(#rm-gold)" strokeWidth="15" /></g>
          </g>
        </Thing> : !!shelf.length && (
          <Thing label={`Your shelf. ${count} on it.`} onUse={on.shelf}>
            {shelf.slice(0, record ? 5 : 7).map((f, i) => <g key={f.id} transform={`translate(${x0 + 34 + i * 92} ${y1 - 68}) scale(.72)`}><ellipse cx="50" cy="100" rx="40" ry="5" fill="#14041A" fillOpacity=".4" /><FindArt find={f} uid="s" /></g>)}
          </Thing>
        )}

        {record && <Thing label={playing ? 'Lift the needle off the record' : 'Put the record on'} onUse={on.record}><g transform={`translate(${at.shelf ? x0 + (x1 - x0) * 0.24 : x1 - 100} ${y1 + 4}) scale(${at.shelf ? 0.92 : 0.86})`}><rect x="-84" y="-76" width="168" height="80" fill="#fff" fillOpacity="0" /><RecordPlayer playing={playing} /></g></Thing>}

        <Thing label={lamp ? 'Turn the lamp off' : 'Turn the lamp on'} onUse={on.lamp}>
          <g transform={put(at.stand)}>
            <ellipse cx="6" cy="6" rx="92" ry="17" fill="url(#rm-under)" />
            <g className="rm-solid"><path d="M-62-4q0-13 62-13t62 13q0 14-62 14T-62-4z" fill="url(#rm-brass)" /><path d="M-22-14q22-6 22-26 0 20 22 26z" fill="url(#rm-gold)" /></g>
            <path d="M0-20V-330" stroke="#6B4508" strokeWidth="13" /><path d="M-1-20V-330" stroke="#D3A03C" strokeWidth="9" /><path d="M-2.500-20V-330" stroke="#FFF0B8" strokeWidth="2.500" />
            <path d="M34-318v58" stroke="#F6DC8C" strokeWidth="3" /><circle cx="34" cy="-256" r="7" fill="#F6DC8C" />
            <path d="M-54-452h108l44 136H-98z" fill="url(#rm-shade)" /><path d={Array.from({ length: 15 }, (_, i) => `M${-49 + i * 7}-450L${-89 + i * 12.7}-318`).join('')} stroke="#7A4A0C" strokeOpacity=".2" strokeWidth="3" />
            <path d="M-54-452h108M-98-316H98" stroke="url(#rm-gold)" strokeWidth="6" strokeLinecap="round" />
            {[-84, -60, -36, -12, 12, 36, 60, 84].map(x => <circle key={x} cx={x} cy="-306" r="5" fill="#E9B949" />)}
          </g>
        </Thing>

        <Thing label="Look at the stars through the telescope" onUse={on.stars}>
          <g transform={put(at.scope)}>
            <ellipse cx="4" cy="6" rx="100" ry="15" fill="url(#rm-under)" />
            <g className="rm-solid">
              <path d="M-4-196L-78 4l12 2L8-190zM4-196L78 4 66 6-8-190zM-6-190h12v178H-6z" fill="url(#rm-wood)" /><path d="M-46-70h92v7h-92z" fill="url(#rm-brass)" />
              <path d="M-20-214h40l-8 30h-24z" fill="url(#rm-gold)" />
              <g transform="translate(0 -230) rotate(33)"><rect x="-128" y="-25" width="122" height="50" rx="5" fill="url(#rm-brass)" /><rect x="-20" y="-19" width="88" height="38" fill="#4A2412" /><rect x="-20" y="-15" width="88" height="8" fill="#9A6438" /><rect x="60" y="-13" width="42" height="26" rx="3" fill="url(#rm-brass)" /><rect x="98" y="-8" width="20" height="16" rx="3" fill="#2A1A14" /><rect x="-142" y="-30" width="22" height="60" rx="6" fill="url(#rm-brass)" /><rect x="-30" y="-27" width="14" height="54" rx="4" fill="url(#rm-gold)" /><rect x="-70" y="-42" width="76" height="11" rx="5" fill="url(#rm-brass)" /></g>
              <circle cy="-222" r="12" fill="url(#rm-gold)" />
            </g>
          </g>
        </Thing>

        {at.table && <g transform={put(at.table)}>
          <ellipse cx="4" cy="4" rx="186" ry="20" fill="url(#rm-under)" />
          <g className="rm-solid"><path d="M-150-178h20l-6 184h-10zM150-178h-20l6 184h10z" fill="url(#rm-wood)" /><rect x="-146" y="-46" width="292" height="16" rx="4" fill="url(#rm-wood)" /></g>
          <Thing label="Do a jigsaw" onUse={on.jigsaw}>
            <g transform="translate(-22 -46)">
              <g className="rm-solid"><path d="M-82-84h146v84H-82z" fill="#7A2A3A" /></g><image href={picture} x="-77" y="-79" width="136" height="74" preserveAspectRatio="xMidYMid slice" />
              <path d="M-77-42q22-12 34 0t34 0 34 0 34 0M-32-79q12 18 0 37t0 37M16-79q-12 18 0 37t0 37" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="2.500" /><path d="M-82-84h146v7H-82z" fill="#fff" fillOpacity=".2" />
              <g className="rm-solid"><path d="M82-24h13q-4-14 6-14t6 14h13v24H82z" fill="#E9B949" /></g>
            </g>
          </Thing>
          <g className="rm-solid"><path d="M-168-194h336l10 18h-356z" fill="url(#rm-wood)" /><path d="M-150-176h300v22h-300z" fill="url(#rm-wood)" /><circle cy="-165" r="6" fill="url(#rm-gold)" /></g>
          <Thing label="Rake the sand garden" onUse={on.sand}>
            <g transform="translate(-76 -190)">
              <rect x="-80" y="-60" width="160" height="66" fill="#fff" fillOpacity="0" /><ellipse cy="2" rx="86" ry="9" fill="url(#rm-under)" />
              <g className="rm-solid"><path d="M-58-34H58L80-4v10H-80V-4z" fill="#4A2412" /></g><path d="M-52-30H52L69-5H-69z" fill="url(#rm-sand)" />
              <path d="M-56-24q28-6 54 0t58 0M-60-18q30-6 60 0t60 0M-64-12q34-6 64 0t64 0" stroke="#B08E58" strokeWidth="2" fill="none" /><ellipse cx="26" cy="-17" rx="17" ry="11" fill="#5E5A66" /><path d="M14-22q8-7 20-3" stroke="#B4B0BC" strokeWidth="3" strokeLinecap="round" fill="none" /><ellipse cx="46" cy="-13" rx="8" ry="6" fill="#8F877E" />
              <path d="M-44-12l-16-40" stroke="#C98F55" strokeWidth="4.500" strokeLinecap="round" /><path d="M-56-8l24-7" stroke="#C98F55" strokeWidth="6" strokeLinecap="round" />
            </g>
          </Thing>
          <Thing label="Play the music box" onUse={on.music}>
            <g transform="translate(86 -186)">
              <rect x="-62" y="-116" width="136" height="122" fill="#fff" fillOpacity="0" /><ellipse cy="1" rx="74" ry="9" fill="url(#rm-under)" />
              <g className="rm-solid"><path d="M-50-52L-58-112H58L50-52z" fill="#6E2A20" /></g><path d="M-44-54l-6-51H50l-6 51z" fill="url(#rm-velvet)" /><path d={'M0-30l5 18 13-13-7 17 24-4-23 9 23 10-24-4 7 17-13-13-5 18-5-18-13 13 7-17-24 4 23-10-23-9 24 4-7-17 13 13z'} transform="translate(0 -80) scale(.5)" fill="url(#rm-gold)" />
              <path d="M-52-58H52v14H-52z" fill="#1A0904" /><rect x="-38" y="-61" width="64" height="15" rx="4" fill="url(#rm-brass)" /><path d="M-32-58h2M-20-54h2M-10-58h2M0-54h2M10-58h2M18-54h2" stroke="#4A2E04" strokeWidth="2.500" strokeLinecap="round" /><path d="M32-60v14M37-60v14M42-60v14M47-60v14" stroke="#D8DEE4" strokeWidth="2.500" />
              <g className="rm-solid"><path d="M-58-46H58V2H-58z" fill="#8A3A28" /></g><path d="M-48-37h96v30h-96z" fill="none" stroke="#E9B949" strokeWidth="2.500" /><path d="M-26-22q13-14 26 0t26 0" fill="none" stroke="#E9B949" strokeWidth="3" strokeLinecap="round" />
              <path d="M58-22h12v-18" fill="none" stroke="#D3A03C" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="70" cy="-43" r="6" fill="url(#rm-gold)" />
            </g>
          </Thing>
        </g>}
        <ellipse cx={at.chair[0]} cy={at.chair[1] + 2} rx={262 * at.chair[2]} ry="34" fill="url(#rm-under)" />
        {home('back')}
      </svg>

      {strung && <svg {...layer}><Thing label="Change the fairy lights" onUse={on.lights}><FairyLights plan={at} colour={room.lights} /></Thing></svg>}

      <svg {...lit}>
        <Thing label="Let a lantern go" onUse={on.lanterns}>
          <g transform={put(at.lantern)}><g className="rm-hang"><path d="M0-2600V-62" stroke="#C8A464" strokeWidth="3" /><circle r="130" fill="url(#rm-glow)" /><rect x="-20" y="-66" width="40" height="10" rx="4" fill="url(#rm-gold)" /><path d="M-22-56h44q30 24 30 56t-30 56h-44q-30-24-30-56t30-56z" fill="url(#rm-paper)" /><path d="M-12-56q-16 56 0 112M12-56q16 56 0 112M-47-24h94M-52 0H52M-47 24h94" stroke="#FFD08A" strokeOpacity=".75" strokeWidth="3" fill="none" /><rect x="-20" y="55" width="40" height="9" rx="4" fill="url(#rm-gold)" /><path d="M0 64v34M-6 66v24M6 66v24" stroke="#E9B949" strokeWidth="4" strokeLinecap="round" /></g></g>
        </Thing>
        <defs><radialGradient id="rm-paper"><stop stopColor="#FFE3A0" /><stop offset=".45" stopColor="#F99A54" /><stop offset="1" stopColor="#C74A24" /></radialGradient></defs>
        <Thing label="Hear from the Chair" onUse={on.sign}>
          <g transform={put(at.sign)}>
            <path d="M-120-46L0-84l120 38" fill="none" stroke="#C8A464" strokeWidth="3" /><circle cx="0" cy="-84" r="6" fill="#F6DC8C" />
            <g className="rm-solid"><rect x="-196" y="-48" width="392" height="96" rx="14" fill="url(#rm-gold)" /></g><rect x="-186" y="-38" width="372" height="76" rx="9" fill="var(--deep)" />
            <text textAnchor="middle" y="0" fill="#F6DC8C" fontSize="37" fontWeight="700" fontFamily="var(--font-display, Georgia, serif)">KiTee CommitTee</text>
            <text textAnchor="middle" y="25" fill="#EBD9BC" fontSize="17" fontFamily="var(--font-body, sans-serif)">{member ? `${member}’s room` : 'Now in session, sort of'}</text>
          </g>
        </Thing>
        {home('pet')}
      </svg>

      <svg {...lit}>
        {home('front')}
        <Thing label="Untangle the wool" onUse={on.wool}>
          <g transform={put(at.wool)}>
            <ellipse cx="4" cy="6" rx="152" ry="22" fill="url(#rm-under)" />
            <g className="rm-solid">
              {[[-52, -98, 50, '#E9B949'], [42, -106, 56, '#B8325A'], [0, -146, 46, '#6FA38A'], [84, -78, 38, '#F4E3C1']].map(([x, y, r, c], i) => <g key={i} transform={`translate(${x} ${y}) scale(${(r as number) / 50})`}><circle r="50" fill={c as string} /><path d={Array.from({ length: 9 }, (_, k) => `M${-46 + k * 2} ${-22 + k * 7}Q0 ${-56 + k * 9} ${46 - k * 2} ${-22 + k * 7}`).join('')} fill="none" stroke="#2A0820" strokeOpacity=".22" strokeWidth="2.200" /><path d="M-20-44Q-50 0-20 44M0-49Q-28 0 4 49M-32-38Q-58 4-30 38M-9-48Q-40 0-8 48" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="2.500" /><circle r="50" fill="url(#rm-ball)" /></g>)}
              <g><path d="M-122-84h244l-24 84q-4 10-16 10h-164q-12 0-16-10z" fill="#9A6630" />{[0, 1, 2, 3, 4].map(r => Array.from({ length: 13 - r }, (_, k) => <rect key={`${r}-${k}`} x={-119 + r * 5.5 + k * ((238 - r * 11) / (13 - r))} y={-82 + r * 18} width={(238 - r * 11) / (13 - r) - 2.5} height="15" rx="6" fill={(r + k) % 2 ? '#D9A765' : '#B98042'} />))}</g>
              <path d="M-128-88h256" stroke="#E0B06C" strokeWidth="16" strokeLinecap="round" /><path d="M-124-88h248" stroke="#8A5A2A" strokeWidth="16" strokeDasharray="3 11" strokeOpacity=".5" />
            </g>
            <path d="M-98-88q-60 10-52 56t46 30 58 16" fill="none" stroke="#A97F1E" strokeWidth="7" strokeLinecap="round" /><path d="M-98-90q-60 10-52 56t46 30 58 16" fill="none" stroke="#F0C660" strokeWidth="4" strokeLinecap="round" />
          </g>
        </Thing>
        <Thing label="Make a blanket" onUse={on.blanket}>
          <g transform={put(at.box2)}>
            <ellipse cx="4" cy="6" rx="152" ry="22" fill="url(#rm-under)" />
            <g className="rm-solid">
              {['#B8325A', '#F4E3C1', '#2F6F73', '#E9B949'].map((c, i) => <g key={c}><path d={`M${-92 + (i % 2) * 8} ${-96 - i * 27}h${176 - i * 9}q13 2 12 15t-12 14h-${176 - i * 9}q-13-1-12-14t12-15z`} fill={c} /><path d={`M${-90 + (i % 2) * 8} ${-81 - i * 27}q50 4 90-1t${82 - i * 9} 1`} stroke="#2A0820" strokeOpacity=".3" strokeWidth="2.500" fill="none" /><path d={`M${-86 + (i % 2) * 8} ${-74 - i * 27}h${164 - i * 9}`} stroke="#fff" strokeOpacity=".4" strokeWidth="2" strokeDasharray="6 6" /></g>)}
              <rect x="-124" y="-72" width="248" height="78" rx="9" fill="url(#rm-wood)" /><rect x="-128" y="-74" width="256" height="20" rx="6" fill="#B4733D" />
              <circle cx="94" cy="-194" r="21" fill="#D9476D" />
            </g>
            <path d="M-120-34q60 6 110-1t126 2M-120-14q70-6 120 1t116-3" stroke="#4A2412" strokeOpacity=".4" strokeWidth="2.500" fill="none" /><circle cx="0" cy="-36" r="12" fill="url(#rm-gold)" />
            <path d="M94-194l16-24M94-194l-4-29M94-194l-20-17" stroke="#EFE6EA" strokeWidth="3" /><circle cx="110" cy="-218" r="5" fill="#F6DC8C" /><circle cx="90" cy="-223" r="5" fill="#7FD3C2" /><circle cx="74" cy="-211" r="5" fill="#fff" />
          </g>
        </Thing>
        {lamp && <circle cx={at.lamp[0]} cy={at.lamp[1]} r="420" fill="url(#rm-glow)" fillOpacity={sky === 'day' ? 0.3 : 0.62} />}
      </svg>

      {parcel && <svg {...layer}>
        <Thing label="There’s a parcel for you. Open it." onUse={on.parcel} className="rm-gift">
          <g transform={put(at.parcel)}><circle cy="-40" r="120" fill="url(#rm-glow)" /><ParcelArt /></g>
        </Thing>
      </svg>}

      {find && <svg {...layer}>
        <Thing label={`${who} has brought you something. Have a look.`} onUse={on.find} className="rm-gift">
          <g transform={put(parcel ? [at.find[0] - 112, at.find[1] + 26, 0.8] : at.find)}><ellipse cx="0" cy="2" rx="52" ry="10" fill="#14041A" fillOpacity=".45" /><circle cy="-48" r="86" fill="url(#rm-glow)" /><g className="rm-bob"><g transform="translate(-48 -98) scale(.96)"><FindArt find={find} uid="g" /></g></g></g>
        </Thing>
      </svg>}
    </div>
  );
}
