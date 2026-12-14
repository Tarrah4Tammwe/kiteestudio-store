// Browser-side storage for the guide reader offer (see lib/readerOffer.ts).
export const OFFER_KEY = 'kt-reader-offer';

export type StoredOffer = { code: string; percent: number; expires: string; guide: string };

export function readOffer(): StoredOffer | null {
  try {
    const o = JSON.parse(localStorage.getItem(OFFER_KEY) || 'null') as StoredOffer | null;
    if (!o?.code || new Date(o.expires).getTime() < Date.now()) return null;
    return o;
  } catch { return null; }
}

export function saveOffer(o: StoredOffer) {
  try { localStorage.setItem(OFFER_KEY, JSON.stringify(o)); } catch { /* private mode */ }
}

export function clearOffer() {
  try { localStorage.removeItem(OFFER_KEY); } catch { /* ignore */ }
}
