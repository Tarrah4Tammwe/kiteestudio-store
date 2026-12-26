import { FREEBIE_WELCOME_PERCENT, WELCOME_PERCENT } from './offers';

// What we call the people on our email list. The shop promises "no subscriptions",
// so its own list never says "subscribe". Tarrah's spelling, with the capital T,
// is the point of the name (KiTee, CommitTee), so never show it in all capitals.
// Change the name here and it changes across the shop and the emails. (The leave
// link in emails still says "Unsubscribe", because that is the word people look for.)
export const COMMITTEE = 'CommitTee';
export const COMMITTEE_NAME = `KiTee ${COMMITTEE}`;

// What members get, in one place, so every form promises the same things.
// Only list what the shop really does today.
export const PERKS = {
  room: 'A room of your own: choose a pet, paint the walls, pick the view, play something soothing',
  parcel: 'A parcel for your room on the first of every month, and they wait for you if you’re away',
  company: 'Your pet for company while you do the thing you’ve been putting off',
  snowed: 'Snowed In, a log cabin you can sit in while the snow comes down',
  free: 'Every free tool, printable and guide we make, with the ones that fit you at the front, and your own shelf for the ones you pick',
  early: 'New products a week before everyone else',
  vote: 'A say in what gets made next',
  code: 'A members-only code every month',
  off: `${WELCOME_PERCENT}% off your first order`,
  offFreebie: `${FREEBIE_WELCOME_PERCENT}% off your first order`,
};
