import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { petOf, type Patch, type Room } from '@/lib/room';
import QuiltArt from './QuiltArt';
import { PET_ART } from './Pets';

// Where each pet lives. Stands on the floor at 0,0 and is about 440 wide and
// 520 tall. The wood, gold and velvet colours are defined once, in Scene.
const STAR = 'M0-30l5 18 13-13-7 17 24-4-23 9 23 10-24-4 7 17-13-13-5 18-5-18-13 13 7-17-24 4 23-10-23-9 24 4-7-17 13 13z';

const Plate = ({ y, name, unnamed = 'The Chair' }: { y: number; name?: string; unnamed?: string }) => (
  <g transform={`translate(0 ${y})`}><rect x="-104" y="-21" width="208" height="42" rx="7" fill="url(#rm-gold)" /><rect x="-99" y="-16" width="198" height="32" rx="4" fill="none" stroke="#7A4F0C" strokeOpacity=".55" strokeWidth="2" /><text textAnchor="middle" y="9" fill="#3A1F05" fontSize={name && name.length > 15 ? 17 : name && name.length > 10 ? 21 : 25} fontWeight="700" fontFamily="var(--font-display, Georgia, serif)">{name ? `${name}${name.length > 15 ? '' : ', Chair'}` : unnamed}</text></g>
);

/** The blanket hung over the front of something: a cabinet, a table. */
function Cloth({ quilt, x, y, w, h }: { quilt: Patch[]; x: number; y: number; w: number; h: number }) {
  const s = w / 80;
  return <g><defs><clipPath id="rm-cloth"><path d={`M${x} ${y}h${w}v${h - 12}q${-w / 8} 22 ${-w / 4} 0t${-w / 4} 0 ${-w / 4} 0 ${-w / 4} 0z`} /></clipPath></defs><g clipPath="url(#rm-cloth)"><g transform={`translate(${x} ${y}) scale(${s})`}><QuiltArt quilt={quilt} id="rm-c" /></g><path d={[1, 3, 5, 7].map(k => `M${x + (w / 8) * k} ${y}v${h + 20}`).join('')} stroke="#1B0A1E" strokeOpacity=".16" strokeWidth={w / 14} /></g></g>;
}

type Props = { room: Room; asleep: boolean; happy: boolean; touch: (pet: ReactNode) => ReactNode };

/** One layer of a home. Only the middle one moves, so the browser draws the other two once. */
export default function Home({ part, ...props }: Props & { part: 'back' | 'pet' | 'front' }) {
  const all = Children.toArray(drawn(props).props.children), moves = all.map(k => isValidElement<{ 'data-moves'?: boolean }>(k) && !!k.props['data-moves']);
  const from = moves.indexOf(true), to = moves.lastIndexOf(true) + 1;
  return <>{part === 'back' ? all.slice(0, from) : part === 'pet' ? all.slice(from, to) : all.slice(to)}</>;
}

function drawn({ room, asleep, happy, touch }: Props): ReactElement<{ children: ReactNode }> {
  const { pet, quilt } = room, name = room.names[pet], coat = room.coats[pet] ?? petOf(pet).coats[0][0];
  const art = touch(PET_ART[pet]({ coat, asleep, happy, quilt }));

  if (pet === 'cat') return (
    <g>
      <path d="M-150 10l-12-44h34l-4 44zM150 10l12-44h-34l4 44z" fill="#4A2412" />
      <path d="M-176-60V-330A176 186 0 0 1 176-330V-60z" fill="url(#rm-velvet)" stroke="var(--fabric-edge)" strokeWidth="4" />
      <path d="M-152-80V-326A152 160 0 0 1 152-326V-80" fill="none" stroke="#C8973A" strokeWidth="5" strokeDasharray="1 11" strokeLinecap="round" />
      <path d={STAR} transform="translate(0 -440) scale(1.05)" fill="url(#rm-gold)" />
      <path d="M-160-150h320v70h-320z" fill="var(--fabric-deep)" /><rect x="-158" y="-136" width="316" height="66" rx="26" fill="url(#rm-seat)" /><path d="M-138-124q138-16 276 0" stroke="#fff" strokeOpacity=".28" strokeWidth="5" fill="none" strokeLinecap="round" />
      <g transform="translate(0 -112) scale(.98)" data-moves>{art}</g>
      {[-1, 1].map(s => <g key={s}><g transform={`scale(${s} 1)`}><path d="M142-30V-186q0-42 44-42t44 42V-18q0 14-18 14h-56q-14 0-14-26z" fill="url(#rm-velvet)" stroke="var(--fabric-edge)" strokeWidth="4" /><circle cx="186" cy="-184" r="27" fill="var(--fabric)" stroke="#C8973A" strokeWidth="5" /><circle cx="186" cy="-184" r="7" fill="url(#rm-gold)" /></g></g>)}
      <path d="M-146-72h292v52q0 16-18 16h-256q-18 0-18-16z" fill="url(#rm-velvet)" stroke="var(--fabric-edge)" strokeWidth="4" />
      <Plate y={-37} name={name} />
    </g>
  );

  if (pet === 'dog') return (
    <g>
      <path d="M-232-20V-452h464V-20z" fill="#8E3B32" />
      <g stroke="#6B2823" strokeWidth="4">{Array.from({ length: 13 }, (_, r) => <path key={r} d={`M-232 ${-452 + r * 34}h464${Array.from({ length: 8 }, (_, k) => `M${-232 + ((r % 2) * 29) + k * 58} ${-452 + r * 34}v34`).join('')}`} />)}</g>
      <path d="M-196-20V-262A196 160 0 0 1 196-262V-20z" fill="#2A0D12" stroke="#C8973A" strokeWidth="9" />
      <ellipse cx="0" cy="-170" rx="186" ry="230" fill="url(#rm-glow)" />
      <g className="rm-flames" data-moves>{[[-146, 0.95, '#E8542B', -0.8], [146, 1, '#E8542B', -0.2], [-108, 1.3, '#E8542B', 0], [110, 1.24, '#E8542B', -0.6], [-128, 0.82, '#F7B53A', -0.3], [130, 0.86, '#F7B53A', -0.9], [-102, 0.6, '#FFE9A0', -0.5], [106, 0.6, '#FFE9A0', -0.1]].map(([x, s, c, d], i) => <path key={i} transform={`translate(${x} -60) scale(${s})`} fill={c as string} d="M0 0q-46-8-40-56 6-34 26-60 0 26 14 34 8-34 0-62 44 38 42 88-2 46-42 56z"><animate attributeName="d" dur={`${1.5 + i * 0.13}s`} begin={`${d}s`} repeatCount="indefinite" values="M0 0q-46-8-40-56 6-34 26-60 0 26 14 34 8-34 0-62 44 38 42 88-2 46-42 56z;M0 0q-44-10-42-52 10-30 20-68 6 30 20 40 2-38-10-70 52 40 52 92-4 44-40 58z;M0 0q-46-8-40-56 6-34 26-60 0 26 14 34 8-34 0-62 44 38 42 88-2 46-42 56z" /></path>)}</g>
      <path d="M-150-58l300 28M150-58L-150-30" stroke="#5A3018" strokeWidth="26" strokeLinecap="round" /><circle cx="-150" cy="-58" r="13" fill="#C98F55" /><circle cx="150" cy="-58" r="13" fill="#C98F55" />
      <path d="M-188-24V-206q188-46 376 0V-24M-188-160q188-34 376 0M-188-96q188-18 376 0M-141-216V-24M-94-223V-24M94-223V-24M141-216V-24" stroke="#E9B949" strokeWidth="5" strokeLinejoin="round" fill="none" />
      <path d="M-262-492h524v46h-524z" fill="url(#rm-wood)" /><path d="M-262-488h524" stroke="#E0A468" strokeWidth="4" />
      <g transform="translate(-196 -492)"><rect x="-17" y="-62" width="34" height="62" rx="4" fill="#F4E3C1" /><path d="M0-62v-10" stroke="#3A1F05" strokeWidth="3" /><path className="rm-flick2" d="M0-96q11 14 0 26-11-12 0-26z" fill="#FFC44D" /></g><g transform="translate(196 -492)"><rect x="-17" y="-44" width="34" height="44" rx="4" fill="#F4E3C1" /><path d="M0-44v-10" stroke="#3A1F05" strokeWidth="3" /><path className="rm-flick2" d="M0-78q11 14 0 26-11-12 0-26z" fill="#FFC44D" /></g>
      <ellipse cx="0" cy="0" rx="214" ry="34" fill="#14041A" fillOpacity=".4" />
      <path d="M-206-76q0-22 206-22t206 22v40H-206z" fill="#5C2340" /><ellipse cx="0" cy="-74" rx="182" ry="22" fill="#F4E3C1" />
      <g transform="translate(0 -66) scale(.86)" data-moves>{art}</g>
      <path d="M-212-72q14-22 34-6 60 26 178 26t178-26q20-16 34 6 10 82-40 82h-344q-50 0-40-82z" fill="url(#rm-bed)" stroke="#4A1230" strokeWidth="4" /><Plate y={-22} name={name} />
    </g>
  );

  if (pet === 'rabbit') return (
    <g>
      <path d="M-206-40V-292L0-470l206 178V-40z" fill="url(#rm-wood)" /><path d="M-240-276L0-490l240 214-20 24L0-450l-220 198z" fill="#5E8F6B" stroke="#33593F" strokeWidth="4" /><path d="M-176-300l40 32M-116-352l40 32M-56-406l40 32M176-300l-40 32M116-352l-40 32M56-406l-40 32" stroke="#33593F" strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" />
      <path d="M-206-92h412M-206-146h412M-206-200h412M-206-254h412" stroke="#5E3219" strokeOpacity=".6" strokeWidth="4" />
      <path d="M-162-40V-236A162 150 0 0 1 162-236V-40z" fill="#3B1D12" stroke="#C8973A" strokeWidth="8" /><path d="M-154-46v-60q40-34 78-14t76-8 80 6 74 20v56z" fill="#D9A942" /><path d="M-140-96l20-24M-104-100l10-28M-60-104l24-20M60-106l-14-24M98-104l22-18M132-96l8-30M-20-108l-8-20M20-108l18-20" stroke="#F3D27A" strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(0 -54) scale(.9)" data-moves>{art}</g>
      <path d="M-226-52h452l-14 60h-424z" fill="url(#rm-bed2)" stroke="#33200F" strokeWidth="4" />
      {[-186, -150, 148, 188].map((x, i) => <g key={x} transform={`translate(${x} -52)`}><path d="M0 0q-12-30-22-40M0 0q0-34 0-50M0 0q12-30 22-40" stroke="#5FA35B" strokeWidth="6" strokeLinecap="round" fill="none" />{i % 2 ? <path d="M-11-2h22L0 22z" fill="#EE7F33" /> : <g><circle cy="-50" r="13" fill="#fff" /><circle cy="-50" r="6" fill="#F4C531" /></g>}</g>)}
      <Plate y={-22} name={name} />
    </g>
  );

  if (pet === 'parrot') return (
    <g>
      <g fill="none" stroke="#D9AE4A" strokeWidth="6"><path d="M-196-90V-316A196 196 0 0 1 196-316V-90" strokeWidth="9" />{[-130, -66, 0, 66, 130].map(x => <path key={x} d={`M${x}-90V${-316 - Math.sqrt(196 * 196 - x * x) * 0.98}`} strokeOpacity=".5" />)}<path d="M-196-300h392M-196-190h392" strokeOpacity=".5" /><path d="M0-512v-24" strokeWidth="7" /><circle cx="0" cy="-546" r="13" /></g>
      <path d="M196-120q60-10 62-92V-350q-6-40-62-20" fill="none" stroke="#D9AE4A" strokeWidth="7" /><path d="M214-126V-366M236-146V-372" stroke="#D9AE4A" strokeOpacity=".6" strokeWidth="5" />
      {[[-232, -150, -38], [-246, -240, -14], [-222, -330, 16]].map(([x, y, r]) => <path key={y} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 40Q-62 20-54-40-20-64 0-44 34-62 54-34 60 22 0 40zM0 40V-30" fill="#3E8F5C" stroke="#1F5A39" strokeWidth="4" />)}<path d="M-222-300Q-262-140-226-20" stroke="#1F5A39" strokeWidth="7" fill="none" /><path d="M-272-60h84l-12 66h-60z" fill="#D9703A" /><path d="M-278-70h96v20h-96z" fill="#E8864D" />
      <rect x="-11" y="-196" width="22" height="110" fill="url(#rm-wood)" />
      <g transform="translate(0 -196) scale(.8)" data-moves>{art}</g>
      <rect x="-128" y="-206" width="256" height="20" rx="10" fill="#A9713A" /><path d="M-116-201h232" stroke="#E0A468" strokeWidth="4" strokeLinecap="round" />
      {[-20, 20].map(x => <path key={x} d={`M${x - 13}-186q-3-26 7-26t7 26q0-26 7-26t7 26`} fill="none" stroke="#5D4B47" strokeWidth="9" strokeLinecap="round" />)}
      <g transform="translate(96 -186)"><path d="M0 0v26" stroke="#8F6110" strokeWidth="4" /><path d="M-13 26h26l5 24h-36z" fill="#E9B949" /><circle cy="53" r="5" fill="#8F6110" /></g>
      <path d="M-184-92h368l-18 98h-332z" fill="url(#rm-wood)" />{quilt && <Cloth quilt={quilt} x={-178} y={-92} w={356} h={92} />}<rect x="-204" y="-106" width="408" height="20" rx="8" fill="#B4733D" /><path d="M-198-102h396" stroke="#E0A468" strokeWidth="4" /><Plate y={-40} name={name} />
    </g>
  );

  if (pet === 'pig') return (
    <g>
      <path d="M-214-20V-300h428v280z" fill="#8F8A94" /><g stroke="#6A6470" strokeWidth="5" fill="none">{[0, 1, 2, 3, 4, 5].map(r => <path key={r} d={`M-214 ${-300 + r * 48}h428${[0, 1, 2, 3, 4].map(k => `M${-190 + (r % 2) * 44 + k * 90} ${-300 + r * 48}v48`).join('')}`} />)}</g>
      <path d="M-246-292L-176-452H176L246-292z" fill="#A9B4BE" stroke="#66717C" strokeWidth="5" strokeLinejoin="round" /><path d={Array.from({ length: 13 }, (_, k) => `M${-156 + k * 26}-448L${-216 + k * 36}-296`).join('')} stroke="#7F8B96" strokeWidth="6" /><path d="M-172-446h344" stroke="#DCE4EA" strokeWidth="6" strokeLinecap="round" />
      <path d="M-170-20V-250A170 130 0 0 1 170-250V-20z" fill="#2E1A1C" stroke="#B4733D" strokeWidth="13" />
      <path d="M-162-24v-70q36-30 70-12t60-10 66 8 62-8 66 22v70z" fill="#D9A942" /><path d="M-150-90l18-28M-116-100l14-24M-88-104l-8-22M88-104l12-26M118-100l-10-26M146-92l14-22" stroke="#F3D27A" strokeWidth="6" strokeLinecap="round" />
      <g transform="translate(0 -50) scale(.98)" data-moves>{art}</g>
      <path d="M-236-60h472v66h-472z" fill="url(#rm-wood)" /><path d="M-236-28h472" stroke="#5E3219" strokeWidth="4" /><path d="M-236-57h472" stroke="#E0A468" strokeWidth="4" />{[-222, 222].map(x => <g key={x}><rect x={x - 15} y="-128" width="30" height="138" rx="5" fill="#8A5230" stroke="#5E3219" strokeWidth="3" /><path d={`M${x - 15}-128l15-16 15 16z`} fill="#B4733D" /></g>)}
      <g transform="translate(-192 -96)"><path d="M-26 0h52l-7 38h-38z" fill="#7F8B96" stroke="#4E5862" strokeWidth="3" /><circle cx="-12" cy="-6" r="13" fill="#D8313F" /><circle cx="10" cy="-8" r="14" fill="#7CBB4A" /><path d="M10-22q2-8 8-10M-12-19q0-8 5-11" stroke="#5A3018" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
      <Plate y={-28} name={name} />
    </g>
  );

  if (pet === 'chicken') return (
    <g>
      <path d="M-150-40v52M150-40v52" stroke="#6E3E1C" strokeWidth="20" strokeLinecap="round" />
      <path d="M-196-60V-318L0-452l196 134V-60z" fill="#C93B4C" /><path d={Array.from({ length: 11 }, (_, k) => `M${-164 + k * 33}-56V${-340 - (164 - Math.abs(-164 + k * 33)) * 0.68}`).join('')} stroke="#97243A" strokeWidth="4" />
      <path d="M-232-300L0-468l232 168-20 28L0-424l-212 152z" fill="#FBF1DA" stroke="#C9B084" strokeWidth="4" strokeLinejoin="round" />
      <path d={STAR} transform="translate(0 -494) scale(1.1)" fill="url(#rm-gold)" />
      <path d="M-156-60V-224A156 148 0 0 1 156-224V-60z" fill="#3B1420" stroke="#FBF1DA" strokeWidth="13" />
      <g transform="translate(0 -86) scale(.92)" data-moves>{art}</g>
      <path d="M-160-112q18 20 40 8t44 10 40-4 40 4 42-8 44 6 40-14q4 30-4 48h-312q-10-18-4-50z" fill="#D9A942" /><path d="M-150-92l34 20M-104-90l30 24M-50-84l26 22M46-84l-24 24M100-90l-28 26M150-96l-36 26M-130-60l40 6M130-60l-40 8" stroke="#F3D27A" strokeWidth="6" strokeLinecap="round" />
      {[[-122, -92, -14], [122, -90, 12], [92, -80, -8]].map(([x, y, r], i) => <ellipse key={x} transform={`translate(${x} ${y}) rotate(${r})`} rx="18" ry="23" fill={['#F6E0C4', '#FFFFFF', '#E8B98C'][i]} stroke="#A9713A" strokeOpacity=".5" strokeWidth="2.500" />)}
      {quilt && <Cloth quilt={quilt} x={-140} y={-62} w={280} h={64} />}
      <path d="M-206-70h412v22h-412z" fill="url(#rm-wood)" /><path d="M-202-67h404" stroke="#E0A468" strokeWidth="4" />
      <path d="M150-52l84 60h-50l-66-60z" fill="#A9713A" /><path d="M150-38h34M168-24h34M186-10h34" stroke="#5E3219" strokeWidth="5" />
      <Plate y={-26} name={name} unnamed="The Chairhen" />
    </g>
  );

  const water = pet === 'axolotl', desert = pet === 'snake';
  return (
    <g>
      <path d="M-196-150h392V4h-392z" fill="url(#rm-wood)" /><path d="M-180 4h26v14h-26zM154 4h26v14h-26z" fill="#4A2412" />
      <g fill="none" stroke="#5E3219" strokeWidth="4"><rect x="-180" y="-134" width="172" height="122" rx="6" /><rect x="8" y="-134" width="172" height="122" rx="6" /></g><circle cx="-24" cy="-70" r="8" fill="url(#rm-gold)" /><circle cx="24" cy="-70" r="8" fill="url(#rm-gold)" />
      {quilt && <Cloth quilt={quilt} x={-150} y={-152} w={300} h={118} />}
      <rect x="-212" y="-164" width="424" height="20" rx="7" fill="#B4733D" /><path d="M-206-160h412" stroke="#E0A468" strokeWidth="4" />
      <defs><clipPath id="rm-tank"><path d="M-190-164V-380A190 130 0 0 1 190-380V-164z" /></clipPath></defs>
      <g clipPath="url(#rm-tank)" data-moves>
        <rect x="-200" y="-520" width="400" height="360" fill={water ? 'url(#rm-water)' : desert ? 'url(#rm-dry)' : 'url(#rm-viv)'} />
        {water ? <>
          <path className="rm-rays" d="M-120-520l-60 360h70l40-360zM20-520L0-160h70l10-360zM130-520l30 360h50l-30-360z" fill="#fff" fillOpacity=".1" />
          <path d="M-200-190q60-22 130-8t140-4 140 6v40h-410z" fill="#E7C98E" /><g fill="#B98A55">{[-150, -96, -30, 40, 88, 150].map((x, i) => <ellipse key={x} cx={x} cy={-178 + (i % 2) * 6} rx={10 + (i % 3) * 4} ry="6" />)}</g>
          {[[-160, 150, '#3FA06B'], [-134, 210, '#2F8558'], [-108, 120, '#56B57F'], [152, 230, '#2F8558'], [128, 150, '#3FA06B']].map(([x, h, c], i) => <path key={i} className="rm-weed" style={{ transformOrigin: `${x}px -180px`, animationDelay: `${-i * 0.9}s` }} d={`M${x}-180q-22-${(h as number) / 4} 0-${(h as number) / 2}t0-${(h as number) / 2}`} fill="none" stroke={c as string} strokeWidth="15" strokeLinecap="round" />)}
          <path d="M40-186q-8-64 44-70 52 2 52 70z" fill="#8A7A92" /><path d="M66-186q0-34 24-36 24 2 24 36z" fill="#1F2C4C" />
          {[[-60, 0], [-52, -2.4], [104, -1.2], [98, -3.6], [10, -4.4]].map(([x, d], i) => <circle key={i} className="rm-bub" style={{ animationDelay: `${d}s` }} cx={x} cy="-190" r={4 + (i % 3) * 2} fill="#fff" fillOpacity=".4" stroke="#fff" strokeOpacity=".7" strokeWidth="1.500" />)}
          <g transform="translate(8 -310) scale(.92)">{art}</g>
          <rect x="-200" y="-452" width="400" height="6" fill="#fff" fillOpacity=".45" />
        </> : desert ? <>
          <ellipse cx="-80" cy="-440" rx="210" ry="180" fill="url(#rm-glow)" />
          <path d="M-200-290q70-60 130-20t120-24 150 30v140h-400z" fill="#D9824E" fillOpacity=".55" /><path d="M-200-240q90-50 190-14t210-22v120h-400z" fill="#C2683C" fillOpacity=".6" />
          <path d="M146-190V-330M146-262h-26q-12 0-12-14v-24M146-240h22q12 0 12-14v-22" stroke="#4E9470" strokeWidth="25" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M146-196V-326" stroke="#7FC49B" strokeWidth="4" strokeDasharray="3 11" strokeLinecap="round" /><circle cx="146" cy="-346" r="11" fill="#E8607A" />
          <path d="M-200-200q70-16 140-4t140-4 120 6v42h-400z" fill="#EBC07E" /><path d="M-190-182q90-10 180 0t190-2" stroke="#C7935A" strokeWidth="5" fill="none" />
          <path d="M-168-180q-8-40 60-46 100-12 190 4 44 12 34 42z" fill="#9A8E99" /><path d="M-140-216q100-20 216 2" stroke="#C5BBC4" strokeWidth="8" strokeLinecap="round" fill="none" />
          <g transform="translate(-18 -212) scale(.98)">{art}</g>
          <path d="M-184-176q2-22 26-22t26 22z" fill="#7D727D" /><path d="M160-172q-14-24-26-28M160-172q0-28 4-36M160-172q12-18 24-20" stroke="#5E8F6B" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M-110-520h60l22 44H-132z" fill="#4A4552" /><ellipse cx="-80" cy="-474" rx="44" ry="9" fill="#FFE9A0" />
        </> : <>
          <ellipse cx="80" cy="-440" rx="200" ry="170" fill="url(#rm-glow)" />
          {[[-160, -210, 1.3, '#2F7A4C'], [-108, -190, 1, '#3E9A5F'], [150, -200, 1.35, '#2F7A4C'], [104, -186, 0.9, '#4DAF6E']].map(([x, y, s, c], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill={c as string}>{[-60, -30, 0, 30, 60].map(r => <path key={r} transform={`rotate(${r})`} d="M0 10q-18-50 0-100 18 50 0 100z" />)}</g>)}
          <path d="M-200-196q60-18 130-6t140-2 140 4v40h-410z" fill="#C7935A" /><path d="M-200-180q100-12 200 0t210-4" stroke="#A9713A" strokeWidth="5" fill="none" />
          <path d="M66-186q4-50 56-52 48 6 50 52z" fill="#8C8791" /><path d="M84-206q16-22 40-22" stroke="#B9B4BE" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M-206-262Q-60-292 60-268t160-46" fill="none" stroke="#6E4324" strokeWidth="30" strokeLinecap="round" /><path d="M-196-270Q-60-298 60-276t150-44" fill="none" stroke="#9A6438" strokeWidth="8" strokeLinecap="round" /><path d="M116-292q30-60 20-112" fill="none" stroke="#6E4324" strokeWidth="15" strokeLinecap="round" /><path d="M134-396q-30-20-44 0 22 16 44 0zM136-400q26-26 44-6-18 20-44 6zM130-350q24-18 38 2-18 16-38-2z" fill="#5DBB72" />
          <g transform="translate(20 -300) scale(.93)">{art}</g>
          <path d="M60-520h60l22 44H38z" fill="#4A4552" /><ellipse cx="90" cy="-474" rx="44" ry="9" fill="#FFE9A0" />
        </>}
        <path d="M-160-190V-370Q-150-440-96-470" stroke="#fff" strokeOpacity=".38" strokeWidth="13" strokeLinecap="round" fill="none" /><path d="M-134-250v-90" stroke="#fff" strokeOpacity=".26" strokeWidth="8" strokeLinecap="round" />
      </g>
      <path d="M-190-164V-380A190 130 0 0 1 190-380V-164z" fill="none" stroke="#C8973A" strokeWidth="11" /><path d={STAR} transform="translate(0 -512) scale(.9)" fill="url(#rm-gold)" />
      <Plate y={-36} name={name} />
    </g>
  );
}

