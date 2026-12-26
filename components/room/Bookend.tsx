import { petOf, type Room } from '@/lib/room';
import { PET_ART, PORTRAIT } from './Pets';

/** A pet holding up the end of a row of books. */
export default function Bookend({ pet, coats, quilt }: Pick<Room, 'pet' | 'coats' | 'quilt'>) {
  return <svg viewBox="-190 -372 380 380"><g transform={PORTRAIT[pet]}>{PET_ART[pet]({ coat: coats[pet] ?? petOf(pet).coats[0][0], asleep: false, happy: false, quilt })}</g></svg>;
}
