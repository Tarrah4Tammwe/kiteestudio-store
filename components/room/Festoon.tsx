import { LIGHTS } from '@/lib/room';
import type { Plan } from './Walls';

/** Fairy lights looped round the top of the window: December 2026's parcel. */
export function FairyLights({ plan, colour }: { plan: Plan; colour: number }) {
  const [x0, y0, x1] = plan.glass, cx = (x0 + x1) / 2, rx = (x1 - x0) / 2 - 4, ry = plan.spring - y0 - 4, set = LIGHTS[colour], loops = Math.max(6, Math.round(rx / 72));
  const pins = Array.from({ length: loops + 1 }, (_, i) => { const a = Math.PI * (1.02 + (0.96 * i) / loops); return [cx + Math.cos(a) * rx, plan.spring + Math.sin(a) * ry]; });
  const bulbs = pins.slice(1).flatMap(([bx, by], i) => {
    const [ax, ay] = pins[i], mx = (ax + bx) / 2, my = (ay + by) / 2 + 74;
    return [0.14, 0.38, 0.62, 0.86].map(t => { const u = 1 - t; return [u * u * ax + 2 * u * t * mx + t * t * bx, u * u * ay + 2 * u * t * my + t * t * by]; });
  });
  return (
    <g>
      <defs>{set.map((c, i) => <radialGradient key={c} id={`rm-fl${colour}${i}`}><stop stopColor={c} stopOpacity=".75" /><stop offset=".35" stopColor={c} stopOpacity=".26" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>)}</defs>
      <path d={pins.slice(1).map(([bx, by], i) => `M${pins[i]}Q${(pins[i][0] + bx) / 2} ${(pins[i][1] + by) / 2 + 74} ${bx} ${by}`).join('')} fill="none" stroke="#fff" strokeOpacity="0" strokeWidth="46" />
      <path d={pins.slice(1).map(([bx, by], i) => `M${pins[i]}Q${(pins[i][0] + bx) / 2} ${(pins[i][1] + by) / 2 + 74} ${bx} ${by}`).join('')} fill="none" stroke="#1E3A2C" strokeWidth="2.600" />
      {bulbs.map(([x, y], i) => {
        const n = i % Math.max(1, set.length), c = set[n];
        return <g key={i} transform={`translate(${x} ${y}) scale(1.35)`}>
          {c && <circle cy="8" r="30" fill={`url(#rm-fl${colour}${n})`} className="rm-twinkle" style={{ animationDelay: `${-((i * 37) % 60) / 10}s` }} />}
          <rect x="-2.500" y="-2" width="5" height="6" rx="1.500" fill="#1E3A2C" /><path d="M-4 4q-1.500 8 4 13 5.500-5 4-13z" fill={c ?? '#C9C2CE'} fillOpacity={c ? 1 : 0.7} />{c && <path d="M-1.800 6q-.6 4 1.800 7 2.400-3 1.800-7z" fill="#fff" fillOpacity=".85" />}
        </g>;
      })}
    </g>
  );
}

/** The record player on the window sill: February 2027's. */
export function RecordPlayer({ playing }: { playing: boolean }) {
  return (
    <g>
      <ellipse cy="2" rx="86" ry="9" fill="url(#rm-under)" />
      <g className="rm-solid"><path d="M-76-40H76l6 8v32q0 5-5 5H-77q-5 0-5-5v-32z" fill="#8A3A28" /><path d="M-70-62H70L82-34H-82z" fill="#B4573D" /></g>
      <path d="M-74-24H74V-4H-74z" fill="none" stroke="#E9B949" strokeWidth="2.500" /><circle cx="-56" cy="-14" r="5" fill="url(#rm-gold)" /><circle cx="-40" cy="-14" r="5" fill="url(#rm-gold)" /><path d="M-6-18h66M-6-10h66" stroke="#4E1C12" strokeWidth="3" />
      <g transform="translate(-14 -48) scale(1 .235)"><circle r="56" fill="#120C16" /><g className={playing ? 'rm-disc' : undefined}>{[46, 38, 30].map(r => <circle key={r} r={r} fill="none" stroke="#3B3244" strokeWidth="1.500" />)}<path d="M-54 0A54 54 0 0 1-38-38L-16-16A22 22 0 0 0-22 0zM54 0A54 54 0 0 1 38 38L16 16A22 22 0 0 0 22 0z" fill="#fff" fillOpacity=".13" /><circle r="18" fill="#E9B949" /><path d="M-10-6H10M-8 2H8" stroke="#7A2A3A" strokeWidth="3" /></g></g>
      <g className="rm-arm" style={{ transform: playing ? 'none' : 'translate(4px, -3px) rotate(-16deg)' }}><path d="M58-60v10L18-47" fill="none" stroke="#EFE9F4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g><circle cx="58" cy="-58" r="6.500" fill="url(#rm-gold)" />
    </g>
  );
}

/** A parcel on the floor, waiting to be opened. */
export function ParcelArt() {
  return (
    <g>
      <ellipse cx="3" cy="3" rx="66" ry="11" fill="url(#rm-under)" />
      <g className="rm-solid"><path d="M-56-70H56V0H-56z" fill="#B98752" /><path d="M-56-70l12-14H46l10 14z" fill="#D9AC75" /></g>
      <path d="M-56-46H56M-56-22H56" stroke="#A27242" strokeOpacity=".5" strokeWidth="1.500" /><path d="M-7-84h14V0H-7z" fill="#B8325A" /><path d="M-56-42H56v13H-56z" fill="#B8325A" /><path d="M-7-42h14v13H-7z" fill="#7E1C3B" />
      <path d="M0-84q-34-30-40-10 0 14 40 10zM0-84q34-30 40-10 0 14-40 10z" fill="#D9476D" stroke="#8E2146" strokeWidth="2" /><circle cy="-85" r="7" fill="#B8325A" />
      <g transform="rotate(9 34 -14)"><rect x="18" y="-26" width="34" height="21" rx="3" fill="#FBF1DA" /><path d="M23-19h22M23-13h15" stroke="#7A2A6B" strokeWidth="2.500" strokeLinecap="round" /></g>
    </g>
  );
}
