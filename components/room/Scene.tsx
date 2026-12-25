import type { KeyboardEvent, ReactNode } from 'react';
import { findById, type Find, type Room } from '@/lib/room';
import Cat from './Cat';

// The drawing of the room. Everything sits in groups that are placed twice:
// once for wide screens and once for tall ones.
export type Sky = 'day' | 'dusk' | 'night';
const PLACES = {
  wide: { box: '0 0 1600 900', floor: 655, sign: [800, 96, 1], window: [300, 330, 1], shelf: [1300, 330, 1], lamp: [545, 800, 1], chair: [800, 812, 1], wool: [285, 806, 1], box2: [1300, 800, 1], find: [1050, 830, 1] },
  tall: { box: '0 0 800 1280', floor: 960, sign: [400, 78, 0.86], window: [190, 350, 0.86], shelf: [580, 350, 0.9], lamp: [118, 1010, 0.92], chair: [410, 1096, 1], wool: [128, 1215, 0.82], box2: [672, 1212, 0.82], find: [412, 1218, 1] },
} as const;
const SKIES: Record<Sky, [string, string, string]> = { day: ['#6FB6DE', '#CFE9F2', '#7FB08A'], dusk: ['#4B3B8F', '#F19A6B', '#4A5A6A'], night: ['#0D1238', '#33407F', '#1C2C45'] };

export function FindArt({ find, uid }: { find: Find; uid: string }) {
  return <g dangerouslySetInnerHTML={{ __html: find.art.replaceAll('#ID', `f-${uid}-${find.id}`) }} />;
}

function Thing({ label, onUse, children, className = '' }: { label: string; onUse: () => void; children: ReactNode; className?: string }) {
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onUse(); } };
  return <g className={`rm-thing ${className}`} role="button" tabIndex={0} aria-label={label} onClick={onUse} onKeyDown={key}>{children}</g>;
}

export default function Scene({ tall, room, sky, rain, lamp, asleep, happy, find, onWool, onBlanket, onShelf, onFind, onLamp, onRain, onSign, onStroke, onStrokeEnd }: {
  tall: boolean; room: Room; sky: Sky; rain: boolean; lamp: boolean; asleep: boolean; happy: boolean; find: Find | null;
  onWool: () => void; onBlanket: () => void; onShelf: () => void; onFind: () => void; onLamp: () => void; onRain: () => void; onSign: () => void; onStroke: () => void; onStrokeEnd: () => void;
}) {
  const at = PLACES[tall ? 'tall' : 'wide'];
  const put = ([x, y, s]: readonly [number, number, number] | readonly number[]) => `translate(${x} ${y}) scale(${s})`;
  const [top, low, hill] = SKIES[sky], who = room.cat || 'the Chair';
  const shelf = room.things.slice(0, 12).map(findById).filter((f): f is Find => !!f);
  const starburst = 'M0-30l5 18 13-13-7 17 24-4-23 9 23 10-24-4 7 17-13-13-5 18-5-18-13 13 7-17-24 4 23-10-23-9 24 4-7-17 13 13z';
  return (
    <svg className={`rm-scene${lamp ? ' has-lamp' : ''}`} viewBox={at.box} preserveAspectRatio="xMidYMax meet" role="group" aria-label={`Your room. ${who} is in the armchair.`}>
      <defs>
        <pattern id="rm-paper" width="420" height="420" patternUnits="userSpaceOnUse">
          <rect width="420" height="420" fill="#5B1743" />
          <path d="M0 90C90 0 190 40 190 150S80 270 80 420M80 0C80 40 60 60 0 90M420 90C300 150 400 250 330 330S230 380 230 420M230 0C230 60 330 0 420 90" fill="none" stroke="#6B2050" strokeWidth="58" strokeLinejoin="round" />
          <path d={starburst} transform="translate(60 230) scale(.42)" fill="#C8A464" fillOpacity=".5" /><path d={starburst} transform="translate(268 220) scale(.42)" fill="#C8A464" fillOpacity=".5" />
        </pattern>
        <pattern id="rm-boards" width="260" height="60" patternUnits="userSpaceOnUse"><rect width="260" height="60" fill="#8A5230" /><path d="M0 1h260M0 31h260M80 0v30M200 30v30" stroke="#5E3219" strokeWidth="2.500" /><path d="M20 14h40M120 18h90M30 46h110" stroke="#9E6440" strokeWidth="2" /></pattern>
        <linearGradient id="rm-shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#14041A" stopOpacity=".5" /><stop offset=".45" stopColor="#14041A" stopOpacity="0" /></linearGradient>
        <linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient>
        <linearGradient id="rm-velvet" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2F9486" /><stop offset=".55" stopColor="#16655F" /><stop offset="1" stopColor="#0B3F40" /></linearGradient>
        <linearGradient id="rm-seat" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3AA493" /><stop offset="1" stopColor="#125A55" /></linearGradient>
        <linearGradient id="rm-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F6DC8C" /><stop offset=".5" stopColor="#C8973A" /><stop offset="1" stopColor="#8F6110" /></linearGradient>
        <linearGradient id="rm-wood" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#B4733D" /><stop offset="1" stopColor="#6E3E1C" /></linearGradient>
        <radialGradient id="rm-glow"><stop stopColor="#FFE3A0" stopOpacity=".62" /><stop offset=".45" stopColor="#FFC46B" stopOpacity=".22" /><stop offset="1" stopColor="#FFC46B" stopOpacity="0" /></radialGradient>
        <radialGradient id="rm-rug"><stop stopColor="#D9476D" /><stop offset=".62" stopColor="#A31F4F" /><stop offset=".64" stopColor="#E9B949" /><stop offset=".72" stopColor="#E9B949" /><stop offset=".74" stopColor="#2E3A6B" /><stop offset="1" stopColor="#232C55" /></radialGradient>
        <radialGradient id="rm-ball" cx=".35" cy=".3"><stop stopColor="#fff" stopOpacity=".4" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#16041A" stopOpacity=".45" /></radialGradient>
        <clipPath id="rm-pane"><path d="M-130 190V-60A130 130 0 0 1 130-60V190z" /></clipPath>
      </defs>

      <rect x="-1600" y="-900" width="4800" height={900 + at.floor} fill="url(#rm-paper)" />
      <rect x="-1600" y="-900" width="4800" height={900 + at.floor} fill="url(#rm-shade)" />
      <rect x="-1600" y={at.floor} width="4800" height="1400" fill="url(#rm-boards)" />
      <rect x="-1600" y={at.floor} width="4800" height="70" fill="#14041A" fillOpacity=".28" />
      <path d={`M-1600 ${at.floor - 46}h4800v46h-4800z`} fill="#3E0F2E" /><path d={`M-1600 ${at.floor - 46}h4800M-1600 ${at.floor - 4}h4800`} stroke="#C8A464" strokeWidth="4" />
      <ellipse cx={at.chair[0]} cy={at.chair[1] + 8} rx="430" ry="88" fill="#14041A" fillOpacity=".35" />
      <ellipse cx={at.chair[0]} cy={at.chair[1]} rx="425" ry="84" fill="url(#rm-rug)" />

      <Thing label={rain ? 'Stop the rain' : 'Make it rain'} onUse={onRain}>
        <g transform={put(at.window)}>
          <path d="M-152 212V-60A152 152 0 0 1 152-60V212z" fill="url(#rm-gold)" />
          <path d="M-138 198V-60A138 138 0 0 1 138-60V198z" fill="#4A2A18" />
          <g clipPath="url(#rm-pane)">
            <rect x="-140" y="-200" width="280" height="400" fill="url(#rm-sky)" />
            {sky === 'day' ? <circle cx="58" cy="-96" r="30" fill="#FFE9A8" /> : <><circle cx="58" cy="-96" r="28" fill="#FFF3CF" /><circle cx="47" cy="-103" r="25" fill={top} /></>}
            {sky === 'night' && [[-90, -120], [-50, -160], [-20, -70], [-100, -30], [10, -150], [96, -30], [30, -20], [-60, 10]].map(([x, y], i) => <circle key={i} className="rm-star" cx={x} cy={y} r={i % 3 ? 2 : 3} fill="#FFF3CF" style={{ animationDelay: `${i * 0.7}s` }} />)}
            {rain && <rect x="-140" y="-200" width="280" height="400" fill="#26304A" fillOpacity={sky === 'day' ? 0.5 : 0.35} />}
            <path d="M-140 110q70-60 150-20t140-30v150h-290z" fill={hill} /><path d="M-140 150q90-40 170-10t120-20v90h-290z" fill={hill} style={{ filter: 'brightness(.75)' }} />
            <g fill="#2B1B33"><path d="M34 108h40v44H34zM30 110l24-24 24 24z" /></g><rect x="46" y="120" width="13" height="13" fill={sky === 'day' ? '#DCEFF4' : '#FFD36E'} />
            {rain && <g className="rm-rain" stroke="#E4F1FA" strokeOpacity=".6" strokeWidth="2.500" strokeLinecap="round">{Array.from({ length: 44 }, (_, i) => <path key={i} d={`M${-136 + ((i * 67) % 280)} ${-230 + ((i * 113) % 420)}l-4 24`} style={{ animationDelay: `${-((i * 37) % 100) / 100}s` }} />)}</g>}
          </g>
          <path d="M0-198V198M-130 40H130" stroke="#C8973A" strokeWidth="9" /><path d="M-130-60a130 130 0 0 1 260 0" fill="none" stroke="#C8973A" strokeWidth="5" />
          <path d="M-176 198h352v20h-352z" fill="url(#rm-gold)" />
          <path d="M-186-206q60 20 52 160t-44 262h-34zM186-206q-60 20-52 160t44 262h34z" fill="#C98A2B" /><path d="M-172-190q34 80 6 400M-154-180q36 90 0 380M172-190q-34 80-6 400M154-180q-36 90 0 380" stroke="#8F5A12" strokeWidth="5" fill="none" strokeOpacity=".7" />
          <rect x="-206" y="-221" width="412" height="13" rx="6" fill="url(#rm-gold)" /><circle cx="-210" cy="-214" r="13" fill="url(#rm-gold)" /><circle cx="210" cy="-214" r="13" fill="url(#rm-gold)" />
        </g>
      </Thing>

      <Thing label="Hear from the Chair" onUse={onSign}>
        <g transform={put(at.sign)}>
          <path d="M-120-46L0-84l120 38" fill="none" stroke="#C8A464" strokeWidth="3" /><circle cx="0" cy="-84" r="6" fill="#F6DC8C" />
          <rect x="-196" y="-48" width="392" height="96" rx="14" fill="url(#rm-gold)" /><rect x="-186" y="-38" width="372" height="76" rx="9" fill="#34092A" />
          <text textAnchor="middle" y="0" fill="#F6DC8C" fontSize="37" fontWeight="700" fontFamily="var(--font-display, Georgia, serif)">KiTee CommitTee</text>
          <text textAnchor="middle" y="25" fill="#EBD9BC" fontSize="17" fontFamily="var(--font-body, sans-serif)">Now in session, sort of</text>
        </g>
      </Thing>

      <Thing label={`Your shelf. ${room.things.length} ${room.things.length === 1 ? 'thing' : 'things'} on it.`} onUse={onShelf}>
        <g transform={put(at.shelf)}>
          <path d="M-190 200V-60A190 164 0 0 1 190-60V200z" fill="#2A0820" stroke="url(#rm-gold)" strokeWidth="12" />
          {[-52, 68, 188].map((y, r) => (
            <g key={y}>
              {shelf.slice(r * 4, r * 4 + 4).map((f, i) => <g key={f.id} transform={`translate(${-160 + i * 82} ${y - 74}) scale(.74)`}><FindArt find={f} uid="s" /></g>)}
              <rect x="-184" y={y} width="368" height="15" rx="3" fill="url(#rm-wood)" /><path d={`M-184 ${y + 2}h368`} stroke="#E0A468" strokeWidth="2.500" />
            </g>
          ))}
          {!shelf.length && <text textAnchor="middle" y="28" fill="#D8BF9A" fontSize="26" fontFamily="var(--font-display, Georgia, serif)" fontWeight="600">Your shelf</text>}
        </g>
      </Thing>

      <Thing label={lamp ? 'Turn the lamp off' : 'Turn the lamp on'} onUse={onLamp}>
        <g transform={put(at.lamp)}>
          <ellipse cx="0" cy="2" rx="60" ry="13" fill="#8F6110" /><ellipse cx="0" cy="-3" rx="60" ry="12" fill="url(#rm-gold)" />
          <rect x="-6" y="-330" width="12" height="326" fill="url(#rm-gold)" />
          <path d="M34-318v58" stroke="#F6DC8C" strokeWidth="3" /><circle cx="34" cy="-256" r="7" fill="#F6DC8C" />
          <path d="M-54-452h108l44 136H-98z" fill={lamp ? '#FFD98A' : '#B78A55'} /><path d="M-54-452h108M-98-316H98" stroke="#8F5A12" strokeWidth="6" strokeLinecap="round" /><path d="M-28-450l-20 132M28-450l20 132M0-450v132" stroke="#8F5A12" strokeOpacity=".28" strokeWidth="4" />
          {[-84, -60, -36, -12, 12, 36, 60, 84].map(x => <circle key={x} cx={x} cy="-306" r="5" fill="#E9B949" />)}
        </g>
      </Thing>

      <g transform={put(at.chair)}>
        <path d="M-150 10l-12-44h34l-4 44zM150 10l12-44h-34l4 44z" fill="#4A2412" />
        <path d="M-176-60V-330A176 186 0 0 1 176-330V-60z" fill="url(#rm-velvet)" stroke="#0B3537" strokeWidth="4" />
        <path d="M-152-80V-326A152 160 0 0 1 152-326V-80" fill="none" stroke="url(#rm-gold)" strokeWidth="5" strokeDasharray="1 11" strokeLinecap="round" />
        <path d={starburst} transform="translate(0 -440) scale(1.05)" fill="url(#rm-gold)" />
        <path d="M-160-150h320v70h-320z" fill="#0E4C4A" />
        <rect x="-158" y="-136" width="316" height="66" rx="26" fill="url(#rm-seat)" /><path d="M-138-124q138-16 276 0" stroke="#7FD3C2" strokeOpacity=".45" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g className="rm-thing rm-cat" role="button" tabIndex={0} aria-label={`Stroke ${who}`} onPointerMove={onStroke} onPointerDown={onStroke} onPointerLeave={onStrokeEnd} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onStroke(); } }}>
          <g transform="translate(0 -112) scale(.98)"><Cat coat={room.coat} asleep={asleep} happy={happy} quilt={room.quilt} /></g>
        </g>
        {[-1, 1].map(s => <g key={s} transform={`scale(${s} 1)`}><path d="M142-30V-186q0-42 44-42t44 42V-18q0 14-18 14h-56q-14 0-14-26z" fill="url(#rm-velvet)" stroke="#0B3537" strokeWidth="4" /><circle cx="186" cy="-184" r="27" fill="#1B7A71" stroke="url(#rm-gold)" strokeWidth="5" /><circle cx="186" cy="-184" r="7" fill="url(#rm-gold)" /></g>)}
        <path d="M-146-72h292v52q0 16-18 16h-256q-18 0-18-16z" fill="url(#rm-velvet)" stroke="#0B3537" strokeWidth="4" />
        <g><rect x="-104" y="-58" width="208" height="42" rx="7" fill="url(#rm-gold)" /><rect x="-99" y="-53" width="198" height="32" rx="4" fill="none" stroke="#7A4F0C" strokeOpacity=".55" strokeWidth="2" /><text textAnchor="middle" y="-28" fill="#3A1F05" fontSize={room.cat.length > 15 ? 17 : 25} fontWeight="700" fontFamily="var(--font-display, Georgia, serif)">{room.cat ? `${room.cat}${room.cat.length > 15 ? '' : ', Chair'}` : 'The Chair'}</text></g>
      </g>

      <Thing label="Untangle the wool" onUse={onWool}>
        <g transform={put(at.wool)}>
          <ellipse cx="0" cy="6" rx="140" ry="20" fill="#14041A" fillOpacity=".4" />
          {[[-52, -98, 50, '#E9B949'], [42, -106, 56, '#B8325A'], [0, -146, 46, '#6FA38A'], [84, -78, 38, '#F4E3C1']].map(([x, y, r, c], i) => <g key={i} transform={`translate(${x} ${y}) scale(${(r as number) / 50})`}><circle r="50" fill={c as string} /><path d="M-44-20Q0-50 44-20M-49 0Q0-34 49 0M-44 22Q0-10 44 22M-20-44Q-50 0-20 44M0-49Q-28 0 4 49" fill="none" stroke="#2A0820" strokeOpacity=".32" strokeWidth="4" /><circle r="50" fill="url(#rm-ball)" /></g>)}
          <path d="M-122-84h244l-24 84q-4 10-16 10h-164q-12 0-16-10z" fill="#C08A4A" /><g stroke="#7A4F22" strokeWidth="4" fill="none"><path d="M-116-62h232M-110-40h220M-104-18h208" />{[-90, -60, -30, 0, 30, 60, 90].map(x => <path key={x} d={`M${x}-84L${x * 0.84} 8`} />)}</g><path d="M-128-88h256" stroke="#E0B06C" strokeWidth="15" strokeLinecap="round" />
          <path d="M-98-88q-60 10-52 56t46 30 58 16" fill="none" stroke="#E9B949" strokeWidth="6" strokeLinecap="round" />
        </g>
      </Thing>

      <Thing label="Make a blanket" onUse={onBlanket}>
        <g transform={put(at.box2)}>
          <ellipse cx="0" cy="6" rx="140" ry="20" fill="#14041A" fillOpacity=".4" />
          {['#B8325A', '#F4E3C1', '#2F6F73', '#E9B949'].map((c, i) => <g key={c}><rect x={-104 + (i % 2) * 8} y={-96 - i * 27} width={200 - i * 9} height="29" rx="13" fill={c} /><path d={`M${-90 + (i % 2) * 8} ${-81 - i * 27}h${172 - i * 9}`} stroke="#2A0820" strokeOpacity=".25" strokeWidth="3" strokeDasharray="8 8" /></g>)}
          <rect x="-124" y="-72" width="248" height="78" rx="10" fill="#7A2A6B" /><rect x="-124" y="-72" width="248" height="20" rx="8" fill="#96408A" /><path d="M-124-22h248" stroke="#5B1743" strokeWidth="3" /><circle cx="0" cy="-34" r="13" fill="url(#rm-gold)" /><path d="M-104-10h208" stroke="#E9B949" strokeWidth="4" strokeDasharray="10 9" />
          <circle cx="94" cy="-194" r="21" fill="#D9476D" /><path d="M94-194l16-24M94-194l-4-29M94-194l-20-17" stroke="#EFE6EA" strokeWidth="3" /><circle cx="110" cy="-218" r="5" fill="#F6DC8C" /><circle cx="90" cy="-223" r="5" fill="#7FD3C2" /><circle cx="74" cy="-211" r="5" fill="#fff" />
        </g>
      </Thing>

      {!lamp && <rect x="-1600" y="-900" width="4800" height="2900" fill="#0C0626" fillOpacity={sky === 'day' ? 0.1 : sky === 'dusk' ? 0.3 : 0.46} pointerEvents="none" />}
      {lamp && <circle cx={at.lamp[0]} cy={at.lamp[1] - 370} r="560" fill="url(#rm-glow)" pointerEvents="none" />}

      {find && (
        <Thing label={`${who} has brought you something. Have a look.`} onUse={onFind} className="rm-gift">
          <g transform={put(at.find)}><ellipse cx="0" cy="2" rx="52" ry="10" fill="#14041A" fillOpacity=".45" /><circle cy="-48" r="86" fill="url(#rm-glow)" /><g className="rm-bob" ><g transform="translate(-48 -98) scale(.96)"><FindArt find={find} uid="g" /></g></g></g>
        </Thing>
      )}
    </svg>
  );
}
