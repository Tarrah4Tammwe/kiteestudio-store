import type { PetId } from '@/lib/room';
import type { Patch } from '@/lib/room';
import { PET_LAYERS } from '@/lib/petPictures';
import QuiltArt from './QuiltArt';

export type PetProps = { coat: string; asleep: boolean; happy: boolean; quilt: Patch[] | null };

/** Where the pictures are. The try-out page keeps its own copy beside it. */
export const petPictures = { from: '/room/pets/' };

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
/** The ones that sit up, so a blanket has a lap to go on. The others have it on their furniture. */
const SITS: PetId[] = ['cat', 'dog', 'rabbit', 'pig'];

/** The ones whose neck runs sideways or bends: they nod from the neck, and only a little, or the join shows. */
const NECK: Partial<Record<PetId, string>> = { gecko: '-70px -50px', axolotl: '-20px -40px', snake: '10px -120px' };

const TONGUE = 'M0-196v24l-7 10M0-172l7 10';

/** A pet drawn from layered pictures (made in 3D, see docs/pets), so its tail, body and head can move apart. */
export default function RealPet({ pet, coat, asleep, happy, quilt }: PetProps & { pet: PetId }) {
  const at = PET_LAYERS[pet], state = asleep ? ' is-asleep' : happy ? ' is-happy' : '';
  const part = (name: string, className?: string, opacity?: number) => {
    const [x, y, width, height] = at[name];
    return <image className={className} opacity={opacity} href={`${petPictures.from}${pet}/${coat}-${name}.webp`} x={x} y={y} width={width} height={height} />;
  };
  return (
    <g>
      {at.tail && part('tail', `rm-wag${happy ? ' is-happy' : ''}`)}
      <g className="rm-breathe">{part('body')}</g>
      {quilt && SITS.includes(pet) && <Lap quilt={quilt} />}
      <g className={`rm-head is-real${state}${NECK[pet] ? ' is-low' : ''}`} style={{ transformOrigin: NECK[pet] }}>
        {part('head')}
        {pet === 'snake' && !asleep && <path className={`rm-tongue${happy ? ' is-happy' : ''}`} d={TONGUE} stroke="#D8314F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
        {part('asleep', `rm-lids${asleep ? ' is-shut' : happy ? '' : ' is-blinking'}`, asleep ? 1 : 0)}
        {part('happy', `rm-lids${happy && !asleep ? ' is-shut' : ''}`, happy && !asleep ? 1 : 0)}
      </g>
    </g>
  );
}
