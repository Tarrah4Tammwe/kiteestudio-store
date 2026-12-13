import { SPOON_LEVELS, type Spoons } from '@/lib/spoons';

// A row of three small spoons: the filled ones are how much energy the
// product takes. The text label is for screen readers (and shown when asked).
function Spoon({ on }: { on: boolean }) {
  return (
    <svg width="9" height="18" viewBox="0 0 10 22" aria-hidden="true" className={on ? 'spoon on' : 'spoon'}>
      <ellipse cx="5" cy="5" rx="4" ry="4.6" />
      <rect x="4" y="9" width="2" height="12" rx="1" />
    </svg>
  );
}

export default function SpoonMeter({ spoons, showLabel = false }: { spoons: Spoons; showLabel?: boolean }) {
  const label = `${spoons} spoon${spoons > 1 ? 's' : ''}: ${SPOON_LEVELS[spoons].label.toLowerCase()}`;
  return (
    <span className="spoon-meter" title={label}>
      <span className="spoons" aria-hidden="true">
        {[1, 2, 3].map(i => <Spoon key={i} on={i <= spoons} />)}
      </span>
      {showLabel
        ? <span className="spoon-text">{spoons} spoon{spoons > 1 ? 's' : ''} · {SPOON_LEVELS[spoons].label}</span>
        : <span className="sr-only">{label}</span>}
    </span>
  );
}
