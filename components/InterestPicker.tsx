'use client';
import { INTEREST_OPTIONS } from '@/lib/interestOptions';

// "What brings you here?" Optional, pick any. Shapes which monthly emails
// and guides someone gets.
export default function InterestPicker({ value, onChange, small = false }: {
  value: string[]; onChange: (v: string[]) => void; small?: boolean;
}) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter(v => v !== id) : [...value, id]);
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend style={{ color: 'var(--cream-dim)', fontSize: small ? 12 : 14, marginBottom: 8, padding: 0 }}>
        What brings you here? <span style={{ color: 'var(--cream-muted)' }}>(optional, pick any)</span>
      </legend>
      <div className="interest-chips" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {INTEREST_OPTIONS.map(o => {
          const on = value.includes(o.id);
          return (
            <button key={o.id} type="button" aria-pressed={on} onClick={() => toggle(o.id)} className="interest-chip"
              style={{
                font: `${small ? 13 : 14}px var(--font-body)`, padding: small ? '8px 12px' : '10px 14px', minHeight: 40,
                borderRadius: 999, cursor: 'pointer', color: 'var(--cream)',
                border: `1px solid ${on ? 'var(--gold)' : 'var(--border-mid, var(--border))'}`,
                background: on ? 'color-mix(in srgb, var(--gold) 18%, transparent)' : 'transparent',
              }}>{o.label}</button>
          );
        })}
      </div>
    </fieldset>
  );
}
