// Safe for the browser (lib/subscribers.ts is server-only). Keep in step
// with INTERESTS there.
export const INTEREST_OPTIONS = [
  { id: 'nd', label: 'Neurodivergent life' },
  { id: 'everyday', label: 'Everyday planning' },
  { id: 'moments', label: 'Big life moments' },
  { id: 'business', label: 'My business or creative work' },
] as const;
export type ReasonId = (typeof INTEREST_OPTIONS)[number]['id'];
