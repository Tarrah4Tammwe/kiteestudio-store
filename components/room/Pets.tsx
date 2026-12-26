import type { ReactNode } from 'react';
import type { PetId } from '@/lib/room';
import RealPet, { type PetProps } from './RealPet';

export type { PetProps } from './RealPet';

const real = (pet: PetId) => (p: PetProps) => <RealPet pet={pet} {...p} />;
export const PET_ART: Record<PetId, (p: PetProps) => ReactNode> = {
  cat: real('cat'), dog: real('dog'), rabbit: real('rabbit'), gecko: real('gecko'), axolotl: real('axolotl'), parrot: real('parrot'),
  pig: real('pig'), chicken: real('chicken'), snake: real('snake'),
};
/** Where each pet sits when it's shown as a portrait in a 380 x 392 frame. */
export const PORTRAIT: Record<PetId, string> = {
  cat: 'translate(-10 2) scale(1.04)', dog: 'translate(-12 2) scale(1.08)', rabbit: 'translate(-6 6) scale(.86)', gecko: 'translate(6 -130) scale(.94)', axolotl: 'translate(11 -138) scale(.94)', parrot: 'translate(0 -86) scale(.71)',
  pig: 'translate(-10 2) scale(1.04)', chicken: 'translate(-12 4) scale(1.02)', snake: 'translate(-22 -36) scale(1.1)',
};
