// Small line icons for the jewel-toned cards (app/depth.css). Used two ways:
// <Dome i="site" /> is the glossy window at the top of an arch card, and
// <Medal i="search" /> is the round badge on a normal card.
const PATHS = {
  spark: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z',
  phone: 'M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3zM11 18h2',
  site: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 9.5h18M6 7.2h.01M8.5 7.2h.01M7 13h6M7 16h4',
  business: 'M4 8h16v11H4zM9 8V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V8M4 13h16M12 12v2',
  app: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13.5v6M13.5 16.5h6',
  shop: 'M4 10v9h16v-9M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM10 19v-5h4v5',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21',
  words: 'M4 20l1-4.5L16.5 4a2 2 0 0 1 3 3L8 18.5zM14 6.5l3 3M13 20h7',
  plus: 'M12 4v16M4 12h16',
  heart: 'M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z',
  grow: 'M4 20V11M10 20V7M16 20V4M3 20h18',
  star: 'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z',
  key: 'M8 11a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM11 12.2L20 3M16 7l3 3M13.5 9.5l2 2',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2',
  coin: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM14.5 9a2.3 2.3 0 0 0-4.5.7V16M8.8 12.5h4M8.8 16h6',
  map: 'M9 4L3.5 6.5V20L9 17.5l6 2.5 5.5-2.5V4L15 6.5zM9 4v13.5M15 6.5V20',
  rocket: 'M12 3c3.5 2 5 5.5 5 9l-2.5 4h-5L7 12c0-3.5 1.5-7 5-9zM12 9v2M9.5 16L8 20M14.5 16l1.5 4M12 17v4',
  download: 'M12 4v11M7.5 11L12 15.5 16.5 11M4 20h16',
  offline: 'M7 4h10a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 12l2 2 4-4.5',
} as const;
export type MedalIcon = keyof typeof PATHS;

const Icon = ({ i }: { i: MedalIcon }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[i]} /></svg>
);

export const Medal = ({ i }: { i: MedalIcon }) => <span className="tc-medal" aria-hidden="true"><Icon i={i} /></span>;
export const Dome = ({ i }: { i: MedalIcon }) => <span className="tc-dome" aria-hidden="true"><Icon i={i} /></span>;
