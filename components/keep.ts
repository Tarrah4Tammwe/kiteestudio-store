// Putting things from The Shelf in a member's drawer, one request at a time so
// quick taps can't overtake each other.
let last: Promise<unknown> = Promise.resolve();
const send = (body: object): Promise<boolean> => {
  const mine = last.then(() => fetch('/api/shelf/keep', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.ok, () => false));
  last = mine; return mine;
};
export const keep = (add: string[]) => send({ add });
export const unkeep = (remove: string) => send({ remove });
