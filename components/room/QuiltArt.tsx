import { QUILT, WOOLS, type Patch } from '@/lib/room';

const PAW = 'M5 5.200c1.700 0 2.900 1.500 2.900 2.700 0 1.100-1.300 1-2.900 1s-2.900.1-2.900-1C2.100 6.700 3.300 5.200 5 5.200z';
/** One knitted square, 10 x 10. */
export function Square({ p }: { p: Patch }) {
  const [shape, turn, a, b] = p, B = WOOLS[b];
  return (
    <>
      <rect width="10.05" height="10.05" fill={WOOLS[a]} />
      <g fill={B} transform={`rotate(${turn * 90} 5 5)`}>
        {shape === 1 && <path d="M0 0H10L0 10z" />}
        {shape === 2 && <path d="M0 0H10A10 10 0 0 1 0 10z" />}
        {shape === 3 && <circle cx="5" cy="5" r="3.100" />}
        {shape === 4 && <path d="M0 0h2v10H0zM4 0h2v10H4zM8 0h2v10H8z" />}
        {shape === 5 && <path d="M5 8.600C-.8 4.800 2.300.6 5 3c2.700-2.400 5.800 1.800 0 5.600z" />}
        {shape === 6 && <path d="M5 0l5 5-5 5-5-5z" />}
        {shape === 7 && <><path d={PAW} /><circle cx="2.200" cy="4.200" r="1" /><circle cx="4" cy="2.600" r="1.050" /><circle cx="6" cy="2.600" r="1.050" /><circle cx="7.800" cy="4.200" r="1" /></>}
      </g>
    </>
  );
}

/** The whole blanket, 80 x 80. */
export default function QuiltArt({ quilt, id }: { quilt: Patch[]; id: string }) {
  return (
    <g>
      <defs>
        <pattern id={`${id}-knit`} width="1.6" height="1.6" patternUnits="userSpaceOnUse">
          <path d="M0 0l.8.9L1.600 0M0 .8l.8.9.8-.9" fill="none" stroke="#1B0A1E" strokeOpacity=".2" strokeWidth=".22" />
        </pattern>
      </defs>
      {quilt.map((p, i) => <g key={i} transform={`translate(${(i % QUILT) * 10} ${Math.floor(i / QUILT) * 10})`}><Square p={p} /></g>)}
      <rect width="80" height="80" fill={`url(#${id}-knit)`} />
    </g>
  );
}
