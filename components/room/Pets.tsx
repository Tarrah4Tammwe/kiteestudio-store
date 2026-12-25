import type { ReactNode } from 'react';
import type { Patch, PetId } from '@/lib/room';
import QuiltArt from './QuiltArt';
import Cat from './Cat';

// Every pet sits with its feet at 0,0 and is about 300 wide and 330 tall.
type Look = { a: string; b: string; dark: string; belly: string; line: string };
export type PetProps = { coat: string; asleep: boolean; happy: boolean; quilt: Patch[] | null };

const DOGS: Record<string, Look> = {
  golden: { a: '#F3C983', b: '#CE9040', dark: '#A8692A', belly: '#FFF0D2', line: '#5A3413' },
  chocolate: { a: '#9A6241', b: '#5E3521', dark: '#3F2115', belly: '#C99870', line: '#2B150C' },
  black: { a: '#4A4552', b: '#25212C', dark: '#17141C', belly: '#77707F', line: '#0D0B12' },
  spotty: { a: '#FFFFFF', b: '#E2DCDC', dark: '#3A3038', belly: '#FFFFFF', line: '#4C4048' },
  grey: { a: '#B9C0CA', b: '#77818F', dark: '#535C69', belly: '#EEF1F4', line: '#2C323B' },
};
const RABBITS: Record<string, Look> = {
  sand: { a: '#EBCDA0', b: '#C69A62', dark: '#A67A45', belly: '#FFF6E4', line: '#5D4022' },
  white: { a: '#FFFFFF', b: '#E1DADF', dark: '#D3C9CF', belly: '#FFFFFF', line: '#6B5963' },
  grey: { a: '#B2B7C3', b: '#767D8E', dark: '#5B6172', belly: '#EFF1F5', line: '#2F3442' },
  brown: { a: '#A97650', b: '#6F452A', dark: '#54311C', belly: '#E9CFAF', line: '#2E190D' },
  dutch: { a: '#4C4552', b: '#2A2530', dark: '#211C26', belly: '#FFFFFF', line: '#17131B' },
};
const GECKOS: Record<string, [string, string, string]> = {
  leopard: ['#F6CB52', '#D9902B', '#5A3512'], crested: ['#EF8A4C', '#C2502B', '#7E2A17'], green: ['#8FCB5A', '#4C9440', '#D9573F'], blue: ['#6CC7D6', '#2F86A6', '#F2B13C'], cream: ['#F7E9CF', '#D9BE95', '#B98558'],
};
const AXOLOTLS: Record<string, [string, string, string]> = {
  pink: ['#FBD3DC', '#EFA0B4', '#E0476E'], gold: ['#FBE3A1', '#EDB955', '#E37A4C'], wild: ['#7C7F62', '#4E5442', '#9B4B6B'], blue: ['#A9C4EA', '#6C8CC9', '#7B4FB0'], white: ['#FFFFFF', '#DCE4EC', '#F07A9B'],
};
const PARROTS: Record<string, [string, string, string, string]> = {
  green: ['#6CC04A', '#2F8A3C', '#F4C531', '#2D62B5'], scarlet: ['#EF4B3E', '#B71F2B', '#F6C233', '#2864B8'], blue: ['#3FA0E0', '#1D5FAE', '#F8BF2F', '#134178'], grey: ['#B9BFCA', '#7D8594', '#DDE1E8', '#C62F3B'], white: ['#FFFFFF', '#DCE0E8', '#F9E48A', '#C9D0DC'],
};
const look = <T,>(set: Record<string, T>, coat: string) => set[coat] ?? Object.values(set)[0];

function Eyes({ x, y, r, line, iris, asleep, happy, pale }: { x: number; y: number; r: number; line: string; iris: string; asleep: boolean; happy: boolean; pale?: boolean }) {
  if (asleep || happy) return (
    <g fill="none" stroke={pale ? '#F2E8D8' : line} strokeWidth="6" strokeLinecap="round">
      {[-x, x].map(c => <path key={c} d={happy ? `M${c - r}${y + 4}q${r}-${r * 1.2} ${r * 2} 0` : `M${c - r} ${y}q${r} ${r} ${r * 2} 0`} />)}
    </g>
  );
  return <g className="rm-eyes" style={{ transformOrigin: `0 ${y}px` }}>{[-x, x].map(c => <g key={c}><circle cx={c} cy={y} r={r} fill={iris} stroke={line} strokeWidth="3" /><circle cx={c + r * 0.3} cy={y - r * 0.35} r={r * 0.3} fill="#fff" /><circle cx={c - r * 0.35} cy={y + r * 0.35} r={r * 0.15} fill="#fff" fillOpacity=".7" /></g>)}</g>;
}

/** The blanket over a sitting pet's lap. */
function Lap({ quilt }: { quilt: Patch[] }) {
  return (
    <g>
      <defs><clipPath id="rm-lap2"><path d="M-128-78Q-70-122 0-116t128 38q24 44 14 96-10 26-34 14-20-12-38 2-24 16-46 2-20-12-44 2-24 12-46-2-22-12-40 0-24 10-34-14-10-54 12-100z" /></clipPath></defs>
      <g clipPath="url(#rm-lap2)"><g transform="translate(-160 -124) scale(4)"><QuiltArt quilt={quilt} id="rm-q2" /></g><path d="M-80-120q10 70-14 150M-10-120q14 70 0 150M66-116q-6 70 18 150" stroke="#1B0A1E" strokeOpacity=".16" strokeWidth="16" fill="none" /><path d="M-46-120q8 70-10 150M34-120q8 70 12 150" stroke="#fff" strokeOpacity=".14" strokeWidth="14" fill="none" /></g>
      <path d="M-128-78Q-70-122 0-116t128 38" fill="none" stroke="#FBF1DA" strokeOpacity=".85" strokeWidth="6" strokeLinecap="round" strokeDasharray="9 9" />
    </g>
  );
}
const Collar = ({ y, w = 54 }: { y: number; w?: number }) => <><path d={`M${-w} ${y}q${w} 26 ${w * 2} 0`} fill="none" stroke="#B8325A" strokeWidth="13" strokeLinecap="round" /><circle cx="0" cy={y + 23} r="15" fill="#E9B949" stroke="#9A6B14" strokeWidth="2.500" /><path d={`M0 ${y + 14}l2.500 6.500 6.500 2.500-6.500 2.500L0 ${y + 32}l-2.500-6.500-6.500-2.500 6.500-2.500z`} fill="#7A2A6B" /></>;

function Dog({ coat, asleep, happy, quilt }: PetProps) {
  const c = look(DOGS, coat), dark = coat === 'black' || coat === 'chocolate';
  return (
    <g>
      <defs><radialGradient id="rm-dog" cx=".42" cy=".25" r=".85"><stop stopColor={c.a} /><stop offset="1" stopColor={c.b} /></radialGradient></defs>
      <g className={`rm-wag${happy ? ' is-happy' : ''}`}><path d="M112-40q54-14 56-84" fill="none" stroke={c.b} strokeWidth="30" strokeLinecap="round" /><path d="M165-104q4-10 3-20" stroke={c.belly} strokeWidth="24" strokeLinecap="round" /></g>
      <g className="rm-breathe">
        <path d="M-66-212Q-122-150-130-60-132 4-90 4H90q42 0 40-64-8-90-64-152z" fill="url(#rm-dog)" />
        <path d="M-46-196q46 30 92 0 26 68 10 132-56 34-112 0-16-64 10-132z" fill={c.belly} />
        <path d="M-30-120q8 14 16 2 8 14 16 2 8 14 16 0" fill="none" stroke={c.b} strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
        {coat === 'spotty' && <g fill={c.dark}><ellipse cx="-96" cy="-66" rx="18" ry="24" /><ellipse cx="92" cy="-104" rx="15" ry="20" /><ellipse cx="102" cy="-40" rx="13" ry="13" /><ellipse cx="-74" cy="-134" rx="10" ry="12" /></g>}
        <path d="M-60 6q-8-66 6-96M60 6q8-66-6-96" fill="none" stroke={c.line} strokeOpacity=".22" strokeWidth="4" strokeLinecap="round" />
        {[-42, 42].map(x => <g key={x}><ellipse cx={x} cy="-8" rx="43" ry="22" fill={dark ? c.a : c.belly} stroke={c.line} strokeOpacity=".25" strokeWidth="2" /><path d={`M${x - 13}-16v14M${x + 13}-16v14`} stroke={c.line} strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" /></g>)}
      </g>
      {quilt && <Lap quilt={quilt} />}
      <g className={`rm-head${asleep ? ' is-asleep' : ''}`}>
        <Collar y={-172} />
        <path d="M0-326q92 0 96 80 2 78-96 80-98-2-96-80 4-80 96-80z" fill="url(#rm-dog)" />
        {coat === 'spotty' ? <path d="M12-325q80 2 84 78-6 26-34 24-40-10-50-102z" fill={c.dark} /> : <path d="M0-324q-14 40-12 88h24q2-48-12-88z" fill={c.belly} fillOpacity=".75" />}
        {[-1, 1].map(s => <path key={s} className="rm-ear" transform={`scale(${s} 1)`} d="M62-314q58-4 66 58 6 66-26 88-26 4-30-40 0-60-10-106z" fill={coat === 'golden' ? '#B97A33' : c.dark} />)}
        <path d="M0-250q54 0 56 40-4 38-56 40-52-2-56-40 2-40 56-40z" fill={c.belly} />
        <Eyes x={40} y={-262} r={14} line={c.line} iris="#2A160C" asleep={asleep} happy={happy} pale={dark || coat === 'spotty'} />
        {!asleep && !happy && <path d="M-56-288q14-10 28-4M56-288q-14-10-28-4" fill="none" stroke={dark ? c.belly : c.dark} strokeWidth="6" strokeLinecap="round" />}
        {happy && <path d="M-15-196q15 8 30 0 4 40-15 42-19-2-15-42z" fill="#EC7488" stroke={c.line} strokeOpacity=".3" strokeWidth="2" />}
        <path d="M0-208v10q-10 14-30 6M0-198q10 14 30 6" fill="none" stroke={c.line} strokeWidth="4.500" strokeLinecap="round" />
        <path d="M-22-238q22-12 44 0 4 24-22 32-26-8-22-32z" fill="#241A20" /><path d="M-10-234q8-5 16-2" stroke="#fff" strokeOpacity=".6" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
}

function Rabbit({ coat, asleep, happy, quilt }: PetProps) {
  const c = look(RABBITS, coat);
  return (
    <g>
      <defs><radialGradient id="rm-rab" cx=".42" cy=".25" r=".85"><stop stopColor={c.a} /><stop offset="1" stopColor={c.b} /></radialGradient></defs>
      <g className="rm-breathe">
        <circle cx="116" cy="-34" r="30" fill={c.belly} />
        <path d="M-58-190Q-124-140-128-60-130 4-88 4H88q42 0 40-64-4-80-70-130z" fill="url(#rm-rab)" />
        <path d="M-46-180q46 26 92 0 30 60 12 118-58 36-116 0-18-58 12-118z" fill={c.belly} />
        <path d="M-124-40q20-56 70-34M124-40q-20-56-70-34" fill="none" stroke={c.line} strokeOpacity=".2" strokeWidth="4" strokeLinecap="round" />
        {[-52, 52].map(x => <ellipse key={x} cx={x} cy="-6" rx="54" ry="20" fill={c.belly} stroke={c.line} strokeOpacity=".22" strokeWidth="2" />)}
        {[-20, 20].map(x => <ellipse key={x} cx={x} cy="-104" rx="17" ry="24" fill={coat === 'dutch' ? '#fff' : c.a} stroke={c.line} strokeOpacity=".2" strokeWidth="2" />)}
      </g>
      {quilt && <Lap quilt={quilt} />}
      <g className={`rm-head${asleep ? ' is-asleep' : ''}`}>
        {[-1, 1].map(s => <g key={s} className={s > 0 ? 'rm-ear rm-flick' : 'rm-ear'} transform={asleep ? `rotate(${s * 22} ${s * 30} -270) scale(${s} 1)` : `scale(${s} 1)`}><path d="M16-272q-10-110 34-142 40 20 22 146z" fill={c.b} /><path d="M29-280q-6-86 22-112 22 26 8 112z" fill="#F0B4BB" /></g>)}
        <Collar y={-164} w={48} />
        <path d="M0-304q84 2 90 74 0 68-90 72-90-4-90-72 6-72 90-74z" fill="url(#rm-rab)" />
        {coat === 'dutch' && <path d="M0-303q-10 50-34 80-20 40 34 62 54-22 34-62-24-30-34-80z" fill="#fff" />}
        <ellipse cx="-56" cy="-198" rx="17" ry="11" fill="#F2A3AF" fillOpacity=".5" /><ellipse cx="56" cy="-198" rx="17" ry="11" fill="#F2A3AF" fillOpacity=".5" />
        <Eyes x={48} y={-232} r={16} line={c.line} iris={coat === 'white' ? '#7C4A66' : '#2B1712'} asleep={asleep} happy={happy} pale={coat === 'dutch'} />
        <ellipse cx="-16" cy="-190" rx="23" ry="18" fill={c.belly} /><ellipse cx="16" cy="-190" rx="23" ry="18" fill={c.belly} />
        <path d="M-9-180h18v15q-9 5-18 0z" fill="#fff" stroke={c.line} strokeOpacity=".4" strokeWidth="2" /><path d="M0-180v15" stroke={c.line} strokeOpacity=".4" strokeWidth="2" />
        <path className="rm-sniff" d="M-11-208h22q2 9-11 14-13-5-11-14z" fill="#E27F92" /><path d="M0-194v6q-8 10-20 6M0-188q8 10 20 6" fill="none" stroke={c.line} strokeOpacity=".7" strokeWidth="3.500" strokeLinecap="round" />
        <path d="M-40-192l-56-8M-40-184l-54 6M40-192l56-8M40-184l54 6" stroke={coat === 'white' ? '#A493A0' : '#fff'} strokeOpacity=".8" strokeWidth="2.500" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Lies along a branch: the branch runs through 0,0. */
function Gecko({ coat, asleep, happy }: PetProps) {
  const [a, b, spot] = look(GECKOS, coat);
  const foot = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y}) scale(${s} 1)`} fill={a}>{[-50, -18, 14, 46].map(r => <g key={r} transform={`rotate(${r})`}><path d="M-3 0h6v19h-6z" /><circle cy="21" r="6.500" /></g>)}<circle r="9" /></g>;
  return (
    <g>
      <defs><linearGradient id="rm-gec" x1="0" y1="0" x2="0" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <path className="rm-gtail" d="M92-26q62-4 66 46 0 46-40 42-30-6-20-32 14-16 26-2" fill="none" stroke={b} strokeWidth="24" strokeLinecap="round" />
      <g className="rm-breathe">
        <path d="M66-20L96 22M-46-20l-20 44" stroke={b} strokeWidth="19" strokeLinecap="round" />
        <path d="M-84-44Q-20-72 60-52q58 14 46 36-20 26-92 20-70-2-98-22z" fill="url(#rm-gec)" />
        <path d="M-70-10q70 20 150-2" stroke="#fff" strokeOpacity=".3" strokeWidth="7" strokeLinecap="round" fill="none" />
        <g fill={spot} fillOpacity=".78">{[[-40, -42, 7], [-14, -50, 9], [16, -46, 8], [46, -44, 9], [74, -32, 7], [-26, -26, 6], [4, -28, 7], [34, -24, 6], [60, -18, 6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
        <path d="M44-10l12 40M-62-14l-34 36" stroke={a} strokeWidth="19" strokeLinecap="round" />
      </g>
      {foot(98, 24, 1)}{foot(56, 32, 1)}{foot(-66, 26, -1)}{foot(-98, 24, -1)}
      <g className={`rm-ghead${asleep ? ' is-asleep' : ''}`}>
        <path d="M-60-54q-10-46-66-50-66 0-74 44 2 40 66 42 62 0 74-36z" fill="url(#rm-gec)" />
        <g fill={spot} fillOpacity=".7"><circle cx="-112" cy="-90" r="6" /><circle cx="-94" cy="-80" r="5" /><circle cx="-128" cy="-78" r="5" /><circle cx="-84" cy="-62" r="5" /></g>
        <path d={happy ? 'M-196-50q50 32 104 0' : 'M-194-46q50 18 100-2'} fill="none" stroke="#3B1C12" strokeOpacity=".75" strokeWidth="4.500" strokeLinecap="round" />
        <circle cx="-190" cy="-64" r="2.500" fill="#3B1C12" />
        {happy && <path className="rm-lick" d="M-190-40q-26 12-22-14" fill="none" stroke="#EE7C93" strokeWidth="9" strokeLinecap="round" />}
        {[[-166, -92], [-112, -84]].map(([x, y]) => asleep ? <g key={x}><circle cx={x} cy={y} r="20" fill={a} stroke={b} strokeWidth="4" /><path d={`M${x - 13} ${y + 2}q13 10 26 0`} fill="none" stroke="#3B1C12" strokeWidth="4.500" strokeLinecap="round" /></g>
          : <g key={x}><circle cx={x} cy={y} r="21" fill={a} stroke={b} strokeWidth="4" /><circle cx={x} cy={y} r="15.500" fill="#F7E6A8" /><ellipse cx={x} cy={y} rx={happy ? 8 : 4} ry="13" fill="#170C0A" /><circle cx={x + 5} cy={y - 6} r="4" fill="#fff" /></g>)}
      </g>
    </g>
  );
}

/** Swims around 0,0. */
function Axolotl({ coat, asleep, happy }: PetProps) {
  const [a, b, frill] = look(AXOLOTLS, coat), ink = '#3A1F2B';
  return (
    <g className={asleep ? undefined : 'rm-swim'}>
      <defs><radialGradient id="rm-axo" cx=".4" cy=".25" r=".9"><stop stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient></defs>
      <g className="rm-atail"><path d="M40-6q60-46 122-20 18 22-6 34-58 28-116 14z" fill={b} fillOpacity=".75" /><path d="M36 0q56-10 108 0" stroke={a} strokeWidth="20" strokeLinecap="round" fill="none" /></g>
      <path d="M58 22l22 34M-12 26l-6 36" stroke={b} strokeWidth="15" strokeLinecap="round" />
      <ellipse cx="14" cy="4" rx="72" ry="36" fill="url(#rm-axo)" />
      <path d="M34 24l8 36M-36 26l-24 30" stroke={a} strokeWidth="15" strokeLinecap="round" />
      {[-1, 1].map(s => <g key={s} transform={`translate(-72 -12) scale(${s} 1)`}><g className="rm-frill" stroke={frill} strokeLinecap="round" fill="none">{[[-34, 76, -54], [-10, 90, -18], [14, 80, 22]].map(([y, dx, dy]) => <g key={y}><path d={`M44 ${y}q${dx / 2} ${dy / 2 - 12} ${dx - 24} ${dy}`} strokeWidth="11" />{[0.3, 0.55, 0.8].map(t => <path key={t} d={`M${44 + (dx - 24) * t} ${y + dy * t - 7}l4-14M${44 + (dx - 24) * t} ${y + dy * t - 3}l8 13`} strokeWidth="5" />)}</g>)}</g></g>)}
      <path d="M-72-62q66 2 68 48-2 44-68 46-66-2-68-46 2-46 68-48z" fill="url(#rm-axo)" />
      <ellipse cx="-114" cy="4" rx="11" ry="7" fill={frill} fillOpacity=".4" /><ellipse cx="-30" cy="4" rx="11" ry="7" fill={frill} fillOpacity=".4" />
      {asleep || happy ? <path d={happy ? 'M-116-14q8-12 16 0M-44-14q8-12 16 0' : 'M-116-16q8 9 16 0M-44-16q8 9 16 0'} fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" /> : <g className="rm-eyes" style={{ transformOrigin: '0 -14px' }}><circle cx="-108" cy="-14" r="8" fill={ink} /><circle cx="-36" cy="-14" r="8" fill={ink} /><circle cx="-105" cy="-17" r="3" fill="#fff" /><circle cx="-33" cy="-17" r="3" fill="#fff" /></g>}
      <path d={happy ? 'M-96 4q24 26 48 0z' : 'M-96 6q24 16 48 0'} fill={happy ? '#B8325A' : 'none'} stroke={ink} strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Stands on a perch that runs through 0,0. */
function Parrot({ coat, asleep, happy }: PetProps) {
  const [a, b, c, d] = look(PARROTS, coat);
  return (
    <g>
      <defs><radialGradient id="rm-par" cx=".4" cy=".2" r=".95"><stop stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient></defs>
      <path d="M-18-10L-34 128q10 16 22 0L4 6zM18-10l16 132q-10 16-22 0L-4 6z" fill={d} /><path d="M-9-10v144q9 14 18 0V-10z" fill={coat === 'grey' ? d : b} />
      <g className="rm-breathe">
        <path d="M0-232q78 6 82 112 0 118-82 126-82-8-82-126 4-106 82-112z" fill="url(#rm-par)" />
        <path d="M0-150q46 8 46 66-4 74-46 80-42-6-46-80 0-58 46-66z" fill={c} />
        <path d="M-26-104q9 11 18 0 9 11 18 0 9 11 18 0M-26-76q9 11 18 0 9 11 18 0 9 11 18 0M-18-48q9 11 18 0 9 11 18 0" fill="none" stroke={b} strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
      </g>
      {[-1, 1].map(s => <g key={s} className={`rm-wing${happy ? ' is-happy' : ''}`} style={{ transformOrigin: `${s * 60}px -150px` }}><g transform={`scale(${s} 1)`}><path d="M58-164q46 24 40 92-8 58-40 84-22-60-20-112 2-46 20-64z" fill={b} /><path d="M62-100q26 4 34 22-4 44-36 86-16-54 2-108z" fill={d} /><path d="M60-92l22 12M58-64l28 10M58-36l20 8" stroke="#fff" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" /></g></g>)}
      {[-24, 24].map(x => <path key={x} d={`M${x - 14} 4q0-16 7-16t7 14q0-16 7-16t7 18`} fill="none" stroke="#5D4B47" strokeWidth="9" strokeLinecap="round" />)}
      <g className={`rm-phead${asleep ? ' is-asleep' : ''}${happy ? ' is-happy' : ''}`}>
        <path d="M-8-318q-22-30-6-50 10 22 18 30-2-24 16-40-2 28 0 40 10-14 26-16-14 20-26 38z" fill={coat === 'white' ? '#F7D64A' : a} />
        <path d="M0-326q76 2 78 68-2 66-78 66t-78-66q2-66 78-68z" fill="url(#rm-par)" />
        <ellipse cx="-39" cy="-262" rx="27" ry="25" fill="#FFF8EA" /><ellipse cx="39" cy="-262" rx="27" ry="25" fill="#FFF8EA" />
        <Eyes x={39} y={-264} r={12} line="#2A1A16" iris="#2A1512" asleep={asleep} happy={happy} />
        <path d="M-24-256q24-24 48 0 6 34-24 58-30-24-24-58z" fill={coat === 'green' || coat === 'scarlet' ? '#F2E3C2' : '#3A3138'} stroke="#2A1A16" strokeOpacity=".35" strokeWidth="2.500" /><path d="M-13-250q8-9 16-9" stroke="#fff" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M-9-214q9 6 18 0-2 16-9 18-7-2-9-18z" fill="#3A3138" />
      </g>
    </g>
  );
}

const PIGS: Record<string, Look> = {
  pink: { a: '#FBCBD0', b: '#E88A9B', dark: '#DB7488', belly: '#FFE6E4', line: '#7A2F42' },
  spotty: { a: '#FAD9D3', b: '#EBA79F', dark: '#4A3B44', belly: '#FFEDE8', line: '#6A3440' },
  ginger: { a: '#E5A067', b: '#B4622F', dark: '#8A431C', belly: '#F6CFA6', line: '#5A2710' },
  black: { a: '#5A5262', b: '#2E2833', dark: '#1F1A24', belly: '#857B8C', line: '#120E16' },
  belted: { a: '#4C4452', b: '#28222D', dark: '#1F1A24', belly: '#FAD9D3', line: '#1A141E' },
};
const HENS: Record<string, [string, string, string]> = {
  russet: ['#D5834B', '#9A4A22', '#5E2811'], white: ['#FFFFFF', '#DCD3CE', '#C9BCB8'], black: ['#524B5E', '#26212E', '#2F6F73'], gold: ['#F3C76B', '#CF8F35', '#9A6120'], speckled: ['#F4F0F1', '#C9C3CB', '#4C4654'],
};
const SNAKES: Record<string, [string, string, string]> = {
  corn: ['#F29A5A', '#CF5F2E', '#A62A25'], green: ['#8CD06C', '#3F9350', '#F4DE7A'], royal: ['#CFA266', '#8A5E30', '#3A251D'], pearl: ['#FFF8E9', '#E6D3AC', '#F0B93C'], blue: ['#7DB9EA', '#356CAE', '#1D3F78'],
};

function Pig({ coat, asleep, happy, quilt }: PetProps) {
  const c = look(PIGS, coat), dark = coat === 'black' || coat === 'belted';
  return (
    <g>
      <defs><radialGradient id="rm-pig" cx=".42" cy=".22" r=".9"><stop stopColor={c.a} /><stop offset="1" stopColor={c.b} /></radialGradient></defs>
      <path className={`rm-wag${happy ? ' is-happy' : ''}`} d="M128-70q34-4 28-28t-24-8 6 26 34 2" fill="none" stroke={c.b} strokeWidth="11" strokeLinecap="round" />
      <g className="rm-breathe">
        <path d="M-70-200Q-146-150-146-64-146 4-96 4H96q50 0 50-68 0-86-76-136z" fill="url(#rm-pig)" />
        {coat === 'belted' && <path d="M-124-128q124 46 248 0 18 28 21 52-145 50-290 0 3-26 21-52z" fill={c.belly} />}
        {coat === 'spotty' && <g fill={c.dark}><ellipse cx="-104" cy="-60" rx="24" ry="30" /><ellipse cx="102" cy="-106" rx="22" ry="26" /><ellipse cx="78" cy="-34" rx="16" ry="14" /></g>}
        <ellipse cx="0" cy="-66" rx="76" ry="62" fill={c.belly} fillOpacity={coat === 'belted' ? 0 : 0.75} />
        {[-62, 62].map(x => <g key={x}><path d={`M${x - 32} 0q-6-52 32-54 38 2 32 54z`} fill={c.a} stroke={c.line} strokeOpacity=".2" strokeWidth="2.500" /><path d={`M${x - 32} 4q-2-20 10-24l22 12 22-12q12 4 10 24z`} fill={c.dark} /></g>)}
      </g>
      {quilt && <Lap quilt={quilt} />}
      <g className={`rm-head${asleep ? ' is-asleep' : ''}`}>
        <path d="M0-330q112 4 116 88-4 88-116 90-112-2-116-90 4-84 116-88z" fill="url(#rm-pig)" />
        {coat === 'spotty' && <path d="M34-326q70 10 80 72-20 24-50 8-34-24-30-80z" fill={c.dark} />}
        {[-1, 1].map(s => <g key={s} className="rm-ear" transform={`scale(${s} 1)`}><path d="M46-312q22-58 78-48 8 52-22 92-34-8-56-44z" fill={c.b} /><path d="M66-310q18-32 46-32 0 34-16 56-20-6-30-24z" fill={dark ? '#C98A94' : '#F6AEB6'} /></g>)}
        {!dark && <><ellipse cx="-76" cy="-216" rx="19" ry="12" fill="#E8607A" fillOpacity=".35" /><ellipse cx="76" cy="-216" rx="19" ry="12" fill="#E8607A" fillOpacity=".35" /></>}
        <Eyes x={56} y={-254} r={13} line={c.line} iris="#2B1218" asleep={asleep} happy={happy} pale={dark || coat === 'spotty'} />
        <path d={happy ? 'M-34-180q34 34 68 0z' : 'M-24-182q24 16 48 0'} fill={happy ? '#A8324E' : 'none'} stroke={c.line} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <g className="rm-sniff"><ellipse cx="0" cy="-220" rx="46" ry="34" fill={dark ? '#D4929C' : '#F2A0AC'} stroke={c.line} strokeOpacity=".35" strokeWidth="3" /><ellipse cx="-16" cy="-220" rx="8" ry="12" fill={c.line} /><ellipse cx="16" cy="-220" rx="8" ry="12" fill={c.line} /><path d="M-26-241q26-12 52 0" stroke="#fff" strokeOpacity=".45" strokeWidth="5" strokeLinecap="round" fill="none" /></g>
      </g>
    </g>
  );
}

function Chicken({ coat, asleep, happy }: PetProps) {
  const [a, b, d] = look(HENS, coat);
  return (
    <g>
      <defs><radialGradient id="rm-hen" cx=".4" cy=".2" r=".95"><stop stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient></defs>
      <g className={`rm-wag${happy ? ' is-happy' : ''}`}>{[-34, -14, 8, 28].map((r, i) => <path key={r} transform={`translate(98 -96) rotate(${r})`} d="M-14 10Q-6-90 30-118 44-60 20 14z" fill={i % 2 ? b : d} />)}</g>
      <g className="rm-breathe">
        <path d="M-40-214q-22 60-76 86-34 26-26 78 14 54 142 54t140-60q6-60-44-84-54-18-60-74z" fill="url(#rm-hen)" />
        <path d="M-52-120q12 14 24 0 12 14 24 0 12 14 24 0 12 14 24 0M-66-90q12 14 24 0 12 14 24 0 12 14 24 0 12 14 24 0 12 14 24 0M-52-60q12 14 24 0 12 14 24 0 12 14 24 0 12 14 24 0" fill="none" stroke={d} strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
        {coat === 'speckled' && <g fill={d}>{[[-104, -70], [-84, -34], [-30, -30], [20, -24], [-20, -150], [22, -166], [60, -112]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="7" ry="5" />)}</g>}
      </g>
      {[-1, 1].map(s => <g key={s} className={`rm-wing${happy ? ' is-happy' : ''}`} style={{ transformOrigin: `${s * 84}px -120px` }}><g transform={`scale(${s} 1)`}><path d="M74-128q58 8 66 62-2 44-40 52-10-14-22-14-6-14-18-18-14-52 14-82z" fill={b} stroke={d} strokeOpacity=".4" strokeWidth="3" /><path d="M86-104q30 8 36 36M80-76q20 6 28 28" stroke={d} strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" fill="none" /></g></g>)}
      <g className={`rm-phead${asleep ? ' is-asleep' : ''}${happy ? ' is-happy' : ''}`}>
        <path d="M-34-292q-26-22-14-44 16-10 24 8 0-34 24-34t24 34q8-18 24-8 12 22-14 44z" fill="#D8313F" stroke="#96182A" strokeWidth="3" />
        <path d="M0-308q66 2 66 62-4 58-66 58t-66-58q0-60 66-62z" fill="url(#rm-hen)" />
        <Eyes x={33} y={-256} r={11} line="#2A1A16" iris="#2A1512" asleep={asleep} happy={happy} pale={coat === 'black'} />
        <path d="M-13-206q-10 26 0 36 13 6 13-14 0 20 13 14 10-10 0-36z" fill="#D8313F" stroke="#96182A" strokeWidth="2.500" />
        <path d="M-22-236Q0-256 22-236L0-206z" fill="#F4B53A" stroke="#9A6114" strokeWidth="3" strokeLinejoin="round" /><path d="M-20-234q20 9 40 0" stroke="#9A6114" strokeWidth="3" fill="none" />
      </g>
    </g>
  );
}

/** Coiled on a flat rock at 0,0. */
function Snake({ coat, asleep, happy }: PetProps) {
  const [a, b, d] = look(SNAKES, coat);
  const coil = (y: number, rx: number, ry: number, k: number) => (
    <g key={y}>
      <ellipse cx="0" cy={y} rx={rx} ry={ry} fill="url(#rm-snk)" stroke={b} strokeWidth="3" />
      {Array.from({ length: 7 }, (_, i) => { const t = (0.12 + i * 0.127) * Math.PI, x = -Math.cos(t) * (rx - 15), yy = y + Math.sin(t) * (ry - 13); return <path key={i} transform={`translate(${x} ${yy}) rotate(${(i - 3) * -9 + k})`} d="M-15 0q15-15 30 0-15 15-30 0z" fill={d} fillOpacity=".85" />; })}
      <path d={`M${-rx * 0.7} ${y - ry * 0.42}q${rx * 0.7} ${-ry * 0.62} ${rx * 1.4} 0`} stroke="#fff" strokeOpacity=".28" strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  );
  return (
    <g>
      <defs><linearGradient id="rm-snk" x1="0" y1="0" x2="0" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <path d="M96-18q52 10 66-14" fill="none" stroke={b} strokeWidth="19" strokeLinecap="round" /><path d="M150-24q14-6 18-16" fill="none" stroke={d} strokeWidth="9" strokeLinecap="round" />
      <g className="rm-breathe">{coil(-26, 124, 34, 0)}{coil(-60, 98, 30, 3)}{coil(-90, 70, 25, -2)}</g>
      <g className={`rm-sway${asleep ? ' is-asleep' : ''}`}>
        <path d="M34-96q22-40-8-68-22-20-16-34" fill="none" stroke={b} strokeWidth="42" strokeLinecap="round" /><path d="M34-98q20-38-8-66-22-20-16-34" fill="none" stroke={a} strokeWidth="34" strokeLinecap="round" />
        {[[38, -122], [30, -150], [14, -174]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y}) rotate(${70 - x})`} d="M-12 0q12-12 24 0-12 12-24 0z" fill={d} fillOpacity=".85" />)}
        <path className={`rm-tongue${happy ? ' is-happy' : ''}`} d="M4-190v30l-9 13M4-160l9 13" stroke="#D8314F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M4-262q52 2 56 40-6 36-56 46-50-10-56-46 4-38 56-40z" fill="url(#rm-snk)" stroke={b} strokeWidth="3" /><path d="M4-260q16 14 0 34-16-20 0-34z" fill={d} />
        <g transform="translate(4 0)"><Eyes x={32} y={-222} r={11} line="#2A1A16" iris={happy ? '#2A1512' : '#33180F'} asleep={asleep} happy={happy} /></g>
        <path d={happy ? 'M-26-196q30 20 60 0' : 'M-20-194q24 10 48 0'} fill="none" stroke="#3B1C12" strokeWidth="4.500" strokeLinecap="round" /><circle cx="-4" cy="-207" r="2.500" fill="#3B1C12" /><circle cx="12" cy="-207" r="2.500" fill="#3B1C12" />
      </g>
    </g>
  );
}

export const PET_ART: Record<PetId, (p: PetProps) => ReactNode> = {
  cat: p => <Cat {...p} />, dog: p => <Dog {...p} />, rabbit: p => <Rabbit {...p} />, gecko: p => <Gecko {...p} />, axolotl: p => <Axolotl {...p} />, parrot: p => <Parrot {...p} />,
  pig: p => <Pig {...p} />, chicken: p => <Chicken {...p} />, snake: p => <Snake {...p} />,
};
/** Where each pet sits when it's shown as a portrait in a 380 x 392 frame. */
export const PORTRAIT: Record<PetId, string> = {
  cat: 'translate(0 6) scale(.94)', dog: 'translate(0 6) scale(.94)', rabbit: 'translate(0 6) scale(.84)', gecko: 'translate(18 -110) scale(1)', axolotl: 'translate(20 -140) scale(1)', parrot: 'translate(0 -40) scale(.86)',
  pig: 'translate(0 6) scale(.94)', chicken: 'translate(0 4) scale(.98)', snake: 'translate(0 -30) scale(1.12)',
};
