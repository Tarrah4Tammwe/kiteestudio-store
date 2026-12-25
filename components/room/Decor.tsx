'use client';
import { CLOTHS, FLOORS, PAPERS, THEMES, WALLS, styleOf, type Style } from '@/lib/room';

/** A tiny room in the colours of a style. */
function Swatch({ style }: { style: Style }) {
  const { wall, floor, curtain, fabric } = styleOf(style);
  return (
    <svg viewBox="0 0 160 96" aria-hidden="true">
      <rect width="160" height="70" fill={wall[2]} />
      {style.paper === 'stripe' && <path d="M10 0v70M30 0v70M50 0v70M70 0v70M90 0v70M110 0v70M130 0v70M150 0v70" stroke={wall[3]} strokeWidth="9" />}
      {style.paper === 'swirl' && <path d="M84 70c0-30 30-26 30-46S96 12 100 0M160 14c-26 6-14 30-28 56" stroke={wall[3]} strokeWidth="11" fill="none" />}
      {style.paper === 'leaf' && <g fill={wall[3]}>{[92, 116, 140].flatMap(x => [12, 34, 56].map(y => <ellipse key={`${x}${y}`} cx={x + (y % 4 ? 5 : 0)} cy={y} rx="4" ry="9" transform={`rotate(${y % 4 ? 35 : -35} ${x} ${y})`} />))}</g>}
      {style.paper === 'star' && <g fill="#D9AE4A">{[[92, 12], [116, 22], [140, 10], [100, 38], [148, 36]].map(([x, y]) => <path key={x} d={`M${x} ${y - 4}l1.200 2.800 2.800 1.200-2.800 1.200-1.200 2.800-1.200-2.800-2.800-1.200 2.800-1.200z`} />)}</g>}
      {style.paper === 'panel' && <path d="M88 6h24v34H88zM120 6h24v34h-24zM88 48h24v16H88zM120 48h24v16h-24z" fill="none" stroke={wall[3]} strokeWidth="2.500" />}
      <rect y="70" width="160" height="26" fill={floor[3]} /><path d="M0 78h160M0 87h160M40 70v8M100 78v9M60 87v9" stroke={floor[2]} strokeOpacity=".5" />
      <rect x="18" y="12" width="52" height="42" fill="#BFE0EC" /><path d="M18 42q26-14 52-4v16H18z" fill="#7FAE84" /><path d="M8 8h16q2 26-6 52H8zM80 8H64q-2 26 6 52h10z" fill={curtain[2]} />
      <path d="M96 84V56q0-14 16-14t16 14v28z" fill={fabric[2]} /><path d="M88 66q8-4 10 4v16H88zM136 66q-8-4-10 4v16h10z" fill={fabric[2]} style={{ filter: 'brightness(.82)' }} />
    </svg>
  );
}

export default function Decor({ style, onChange }: { style: Style; onChange: (s: Style) => void }) {
  const same = (a: Style) => (Object.keys(a) as (keyof Style)[]).every(k => a[k] === style[k]);
  const paint = <K extends keyof Style>(key: K, title: string, list: readonly (readonly [Style[K], string, string, ...string[]])[]) => {
    const now = list.find(x => x[0] === style[key])!;
    return <div><p className="rm-lab">{title} <small>{now[1]}</small></p><div className="rm-paint" role="group" aria-label={title}>{list.map(([id, label, a, b]) => <button key={id} type="button" aria-label={label} title={label} aria-pressed={style[key] === id} style={{ background: b ? `linear-gradient(135deg, ${a} 50%, ${b} 0)` : a }} onClick={() => onChange({ ...style, [key]: id })} />)}</div></div>;
  };
  return (
    <div>
      <p className="rm-lab">Ready made</p>
      <div className="rm-themes">{THEMES.map(t => <button key={t.label} type="button" aria-pressed={same(t.style)} onClick={() => onChange(t.style)}><Swatch style={t.style} />{t.label}</button>)}</div>
      <div className="rm-choices">
        {paint('wall', 'Walls', WALLS)}
        <div><p className="rm-lab">Wallpaper</p><div className="rm-group" role="group" aria-label="Wallpaper">{PAPERS.map(([id, label]) => <button key={id} type="button" className="rm-btn" aria-pressed={style.paper === id} onClick={() => onChange({ ...style, paper: id })}>{label}</button>)}</div></div>
        {paint('curtain', 'Curtains', CLOTHS)}
        {paint('fabric', 'Fabric for your pet', CLOTHS)}
        {paint('floor', 'Floor', FLOORS)}
      </div>
    </div>
  );
}
