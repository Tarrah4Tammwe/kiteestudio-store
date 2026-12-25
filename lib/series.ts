// Product series: ranges that are the same thing in different editions.
// One list, used by the series saving (lib/bundles.ts) and by product
// suggestions. Add a new edition here and both pick it up.
export type Series = {
  id: string;
  name: string;
  one: string;          // what one of them is called, e.g. "edition"
  slugs: string[];
  discount?: false;     // no "buy several" saving (it has its own set price)
};

const each = (names: string[], make: (n: string) => string) => names.map(make);

export const ALL_SERIES: Series[] = [
  {
    id: 'dopamine-daily-eink',
    name: 'The Dopamine Daily System',
    one: 'edition',
    slugs: each(['dark-mode-brain', 'burnout-recovery', 'regulated', 'hyperfocus-mode', 'low-spoon-day', 'dopamine-rush'], n => `dopamine-daily-${n}-planner`),
  },
  {
    id: 'author-launch-kits',
    name: 'Author Launch Kits',
    one: 'kit',
    slugs: ['author-launch-kit', 'author-launch-kit-midnight-romantasy', 'author-launch-kit-cosy-paper', 'author-launch-kit-bold-booktok'],
  },
  {
    id: 'stream-overlays',
    name: 'Stream overlay packs',
    one: 'pack',
    slugs: each(['cyberpunk', 'gothic-horror', 'cosy-pastel', 'groovy-60s', 'stargazer'], n => `${n}-stream-overlay-pack`),
  },
  {
    id: 'party-invitations',
    name: 'Party invitations',
    one: 'invitation',
    slugs: each(['silent-night', 'cozy-cabin', 'merry-modern', 'boo-crew', 'wicked-soiree', 'harvest-haunt'], n => `${n}-party-invitation`),
  },
  {
    id: 'author-press-kits',
    name: 'Author press kits',
    one: 'press kit',
    slugs: ['author-press-kit-velvetheat', ...each(['noir-blush', 'forest-ink', 'midnight-plum', 'editorial-noir', 'warm-paper', 'modern-minimal', 'fullbleed-editorial', 'zine-collage'], n => `author-press-kit-${n}-template`)],
  },
  {
    id: 'speaker-press-kits',
    name: 'Speaker press kits',
    one: 'press kit',
    slugs: ['speaker-press-kit-template', ...each(['obsidian-coral', 'forest-amber', 'dusk-violet', 'bold-authority', 'warm-grounded', 'clean-corporate', 'split-portrait', 'brutalist-poster'], n => `speaker-press-kit-${n}-template`)],
  },
  {
    // Already sold together as the £45 trilogy, so no second saving.
    id: 'heat-apps',
    name: 'Heat survival apps',
    one: 'app',
    slugs: ['heat-fog-survival-kit', 'heat-shutdown-shield', 'heat-sleep-reset'],
    discount: false,
  },
];

// Series that earn the "buy several, save" price.
export const SERIES = ALL_SERIES.filter(s => s.discount !== false);
export const seriesFor = (slug: string): Series | undefined => SERIES.find(s => s.slugs.includes(slug));

/** Which series a product belongs to, discounted or not. */
export function seriesOf(slug: string): { id: string; name: string } | undefined {
  const s = ALL_SERIES.find(x => x.slugs.includes(slug));
  return s && { id: s.id, name: s.name };
}
