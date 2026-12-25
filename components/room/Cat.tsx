import type { Patch } from '@/lib/room';
import QuiltArt from './QuiltArt';

type Coat = 'ginger' | 'black' | 'grey' | 'white' | 'calico';
const FUR: Record<Coat, { a: string; b: string; dark: string; belly: string; line: string }> = {
  ginger: { a: '#F2A65A', b: '#CB6F2B', dark: '#B45A1E', belly: '#FCE7CB', line: '#5B2A0E' },
  black: { a: '#4B4256', b: '#241D2E', dark: '#17111F', belly: '#5D5369', line: '#0E0914' },
  grey: { a: '#A9AFBC', b: '#6D7485', dark: '#4C5365', belly: '#E9ECF1', line: '#2B3040' },
  white: { a: '#FFFFFF', b: '#DDD3D6', dark: '#EADFE1', belly: '#FFFFFF', line: '#6A5560' },
  calico: { a: '#FFFAF2', b: '#E3D5C9', dark: '#DB8038', belly: '#FFFFFF', line: '#4C332C' },
};

/** The Chair. Sits with its feet at 0,0, about 300 wide and 330 tall. */
export default function Cat({ coat, asleep, happy, quilt }: { coat: string; asleep: boolean; happy: boolean; quilt: Patch[] | null }) {
  const c = FUR[coat as Coat] ?? FUR.ginger, eye = coat === 'black' ? '#F4C542' : coat === 'white' ? '#5FA9CF' : '#6E9B45';
  const tabby = coat === 'ginger' || coat === 'grey';
  return (
    <g>
      <defs>
        <radialGradient id="rm-fur" cx=".42" cy=".25" r=".85"><stop stopColor={c.a} /><stop offset="1" stopColor={c.b} /></radialGradient>
        <radialGradient id="rm-head" cx=".42" cy=".28" r=".8"><stop stopColor={c.a} /><stop offset="1" stopColor={c.b} /></radialGradient>
        <clipPath id="rm-lap"><path d="M-128-78Q-70-122 0-116t128 38q24 44 14 96-10 26-34 14-20-12-38 2-24 16-46 2-20-12-44 2-24 12-46-2-22-12-40 0-24 10-34-14-10-54 12-100z" /></clipPath>
        <clipPath id="rm-bodyclip"><path d="M-62-208Q-128-150-134-60-136 4-90 4H90q46 0 44-64-6-90-72-148z" /></clipPath>
      </defs>
      <g className="rm-breathe">
        <path d="M-62-208Q-128-150-134-60-136 4-90 4H90q46 0 44-64-6-90-72-148z" fill="url(#rm-fur)" />
        <g clipPath="url(#rm-bodyclip)">
          {tabby && <path d="M-136-70q30-4 44 10M-128-104q30-4 42 10M-112-136q24-2 34 10M136-70q-30-4-44 10M128-104q-30-4-42 10M112-136q-24-2-34 10" fill="none" stroke={c.dark} strokeWidth="11" strokeLinecap="round" />}
          {coat === 'calico' && <><path d="M-140-150q60 0 62 60 0 60-70 60z" fill="#DB8038" /><path d="M150-180Q70-160 86-96q12 40 70 30z" fill="#3A2C33" /></>}
          <path d="M-50-190q50 34 100 0 26 60 12 122-60 34-124 0-14-62 12-122z" fill={c.belly} />
        </g>
        <path d="M-60 6q-8-66 6-96M60 6q8-66-6-96" fill="none" stroke={c.line} strokeOpacity=".22" strokeWidth="4" strokeLinecap="round" />
        {[-40, 40].map(x => <g key={x}><ellipse cx={x} cy="-8" rx="40" ry="21" fill={coat === 'black' ? c.b : c.belly} stroke={c.line} strokeOpacity=".2" strokeWidth="2" /><path d={`M${x - 12}-16v14M${x + 12}-16v14`} stroke={c.line} strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" /></g>)}
      </g>
      {quilt && (
        <g>
          <g clipPath="url(#rm-lap)">
            <g transform="translate(-160 -124) scale(4)"><QuiltArt quilt={quilt} id="rm-q" /></g>
            <path d="M-80-120q10 70-14 150M-10-120q14 70 0 150M66-116q-6 70 18 150" stroke="#1B0A1E" strokeOpacity=".16" strokeWidth="16" fill="none" />
            <path d="M-46-120q8 70-10 150M34-120q8 70 12 150" stroke="#fff" strokeOpacity=".14" strokeWidth="14" fill="none" />
          </g>
          <path d="M-128-78Q-70-122 0-116t128 38" fill="none" stroke="#FBF1DA" strokeOpacity=".85" strokeWidth="6" strokeLinecap="round" strokeDasharray="9 9" />
        </g>
      )}
      <g className="rm-tail">
        <path d="M112-34Q142 22 78 18T-26 12" fill="none" stroke={c.line} strokeOpacity=".22" strokeWidth="35" strokeLinecap="round" />
        <path d="M112-34Q142 22 78 18T-26 12" fill="none" stroke={coat === 'calico' ? c.dark : c.b} strokeWidth="31" strokeLinecap="round" />
        <path d="M2 14L-26 12" fill="none" stroke={coat === 'calico' ? '#3A2C33' : c.belly} strokeWidth="31" strokeLinecap="round" />
      </g>
      <g className={`rm-head${asleep ? ' is-asleep' : ''}`}>
        {[-1, 1].map(s => (
          <g key={s} className="rm-ear" transform={`scale(${s} 1)`}>
            <path d="M22-286q26-70 66-82 22 34 14 116z" fill={coat === 'calico' ? (s < 0 ? '#DB8038' : '#3A2C33') : c.b} />
            <path d="M42-292q18-40 40-50 10 26 6 66z" fill="#E9A0A6" fillOpacity={coat === 'black' ? 0.45 : 0.85} />
          </g>
        ))}
        <path d="M0-314q104 0 108 76 0 74-108 76-108-2-108-76 4-76 108-76z" fill="url(#rm-head)" />
        {coat === 'calico' && <><path d="M-12-313Q-104-312-107-238q34 20 62-8 26-24 33-67z" fill="#DB8038" /><path d="M30-311q74 8 78 72-34 8-52-20-18-26-26-52z" fill="#3A2C33" /></>}
        {tabby && <path d="M0-312v34M-22-309l4 26M22-309l-4 26M-106-232l30 2M-103-212l28-4M106-232l-30 2M103-212l-28-4" stroke={c.dark} strokeWidth="9" strokeLinecap="round" />}
        <ellipse cx="-22" cy="-190" rx="32" ry="25" fill={c.belly} /><ellipse cx="22" cy="-190" rx="32" ry="25" fill={c.belly} />
        {asleep || happy ? (
          <g fill="none" stroke={coat === 'black' ? '#F0E4C4' : c.line} strokeWidth="6" strokeLinecap="round">
            <path d={happy ? 'M-66-234q20-22 40 0M26-234q20-22 40 0' : 'M-66-238q20 18 40 0M26-238q20 18 40 0'} />
          </g>
        ) : (
          <g className="rm-eyes">
            {[-46, 46].map(x => <g key={x}><ellipse cx={x} cy="-236" rx="21" ry="19" fill={eye} stroke={c.line} strokeWidth="4" /><ellipse cx={x} cy="-236" rx="8" ry="15" fill="#120A16" /><circle cx={x + 6} cy="-243" r="5" fill="#fff" /></g>)}
          </g>
        )}
        <path d="M-10-208h20q3 9-10 14-13-5-10-14z" fill="#D9707E" />
        <path d="M0-194v8q-6 12-22 8M0-186q6 12 22 8" fill="none" stroke={coat === 'black' ? '#E6DCEB' : c.line} strokeOpacity=".75" strokeWidth="4" strokeLinecap="round" />
        <path d="M-50-196l-66-12M-50-186l-68 4M50-196l66-12M50-186l68 4" stroke={coat === 'black' ? '#D9CFE2' : '#fff'} strokeOpacity=".85" strokeWidth="2.500" strokeLinecap="round" />
        <path d="M-58-168q58 26 116 0" fill="none" stroke="#B8325A" strokeWidth="13" strokeLinecap="round" />
        <circle cx="0" cy="-146" r="15" fill="#E9B949" stroke="#9A6B14" strokeWidth="2.500" /><path d="M0-155l2.500 6.500 6.500 2.500-6.500 2.500L0-137l-2.500-6.500L-9-146l6.500-2.500z" fill="#7A2A6B" />
      </g>
    </g>
  );
}
