'use client';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { styleOf, tint, type Room, type Rug, type Sky } from '@/lib/room';
import Glass from './Glass';
import Scene, { layout } from './Scene';
import Walls from './Walls';
import { photo } from './gl';

// The room as a wallpaper. A second copy of it is set out at the exact shape of the
// screen, then its layers are drawn one after another on to a single picture.
const SIZES = { phone: { w: 430, h: 932, px: 3, label: 'Phone' }, computer: { w: 1280, h: 720, px: 2, label: 'Computer' } } as const;
type Size = keyof typeof SIZES;
const VARS = ['--wall', '--hue', '--sat', '--boards', '--fabric', '--fabric-light', '--fabric-deep', '--fabric-edge', '--mid', '--deep', '--dark'];
const NONE = new Proxy({}, { get: () => () => {} }) as Parameters<typeof Scene>[0]['on'];

const dataUrl = async (src: string) => { const b = await (await fetch(src)).blob(); return new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(b); }); };
const picture = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/** One layer of the scene, drawn at full size with its own lettering. */
async function layer(svg: SVGSVGElement, stage: HTMLElement, w: number, h: number, px: number) {
  const css = getComputedStyle(stage), copy = svg.cloneNode(true) as SVGSVGElement, [, , bw, bh] = svg.getAttribute('viewBox')!.split(' ').map(Number), k = Math.min(w / bw, h / bh);
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('width', String(w * px)); copy.setAttribute('height', String(h * px));
  // The whole screen, not only the part the furniture's in: cords hang from above it.
  copy.setAttribute('viewBox', `${(bw - w / k) / 2} ${bh - h / k} ${w / k} ${h / k}`);
  copy.removeAttribute('class'); copy.removeAttribute('style');
  for (const v of VARS) copy.style.setProperty(v, css.getPropertyValue(v));
  copy.querySelectorAll('text').forEach(t => t.remove());
  for (const i of copy.querySelectorAll('image')) i.setAttribute('href', await dataUrl(i.getAttribute('href')!));
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = '.rm-solid>*{filter:url(#rm-form)}.rm-tongue,.rm-bub{display:none}'; copy.prepend(style);
  // Gradients can sit in a different layer, which a picture of one layer can't see.
  const have = new Set([...copy.querySelectorAll('[id]')].map(e => e.id)), defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  for (const e of stage.querySelectorAll('[id]')) if (!have.has(e.id) && e.closest('defs')) { have.add(e.id); defs.append(e.cloneNode(true)); }
  copy.prepend(defs);
  const img = await picture(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);
  const el = document.createElement('canvas'), c = el.getContext('2d')!;
  el.width = w * px; el.height = h * px; c.drawImage(img, 0, 0, el.width, el.height);
  for (const t of svg.querySelectorAll('text')) {
    const m = t.getCTM(), s = getComputedStyle(t); if (!m) continue;
    c.setTransform(m.a * px, m.b * px, m.c * px, m.d * px, m.e * px, m.f * px);
    c.font = `${s.fontWeight} ${t.getAttribute('font-size')}px ${s.fontFamily}`; c.fillStyle = s.fill; c.textAlign = 'center'; c.fillText(t.textContent ?? '', Number(t.getAttribute('x') ?? 0), Number(t.getAttribute('y') ?? 0));
  }
  // The half-light when the lamp's off or it's dark out.
  const dim = Number(/brightness\(([\d.]+)\)/.exec(svg.style.filter)?.[1] ?? 1);
  if (dim < 1) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(0,0,0,${1 - dim})`; c.fillRect(0, 0, el.width, el.height); }
  return el;
}

async function draw(stage: HTMLElement, w: number, h: number, px: number): Promise<Blob> {
  await document.fonts?.ready;
  const el = document.createElement('canvas'), c = el.getContext('2d')!, css = getComputedStyle(stage);
  el.width = w * px; el.height = h * px;
  c.fillStyle = css.getPropertyValue('--wall') || '#4B1036'; c.fillRect(0, 0, el.width, el.height);
  const pane = stage.querySelector<HTMLElement>('.rm-glass')!, [glass, walls] = stage.querySelectorAll('canvas'), box = [pane.offsetLeft, pane.offsetTop, pane.offsetWidth, pane.offsetHeight].map(n => n * px) as [number, number, number, number];
  const view = pane.querySelector('img')!, plain = pane.parentElement!.classList.contains('is-plain');
  c.save();
  if (plain) { c.beginPath(); c.roundRect(box[0], box[1], box[2], box[3], [box[2] * 0.4, box[2] * 0.4, 0, 0]); c.lineWidth = 24 * px; c.strokeStyle = '#8A5230'; c.stroke(); c.clip(); }
  const s = Math.max(box[2] / view.naturalWidth, box[3] / view.naturalHeight), sw = box[2] / s, sh = box[3] / s;
  c.drawImage(view, (view.naturalWidth - sw) / 2, (view.naturalHeight - sh) / 2, sw, sh, ...box);
  if (glass?.style.opacity === '1') c.drawImage(glass, ...box);
  c.restore();
  if (walls && !plain) c.drawImage(walls, 0, 0, el.width, el.height);
  for (const svg of stage.querySelectorAll<SVGSVGElement>('svg.rm-scene')) c.drawImage(await layer(svg, stage, w, h, px), 0, 0);
  return new Promise((ok, no) => el.toBlob(b => b ? ok(b) : no(new Error('no picture')), 'image/jpeg', 0.94));
}

export default function Wallpaper({ files, room, rug, sky: now, member }: { files: string; room: Room; rug: Rug | null; sky: Sky; member: string }) {
  const [size, setSize] = useState<Size>('phone');
  const [sky, setSky] = useState<Sky>(now);
  const [named, setNamed] = useState(true);
  const [fit, setFit] = useState(0.6);
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const stage = useRef<HTMLDivElement>(null);
  const hold = useRef<HTMLDivElement>(null);
  const { w, h, px } = SIZES[size], plan = useMemo(() => layout(w, h), [w, h]), colours = styleOf(room.style), [hue, sat] = tint(colours.wall[2]);
  const [bw, bh] = plan.box, k = Math.min(w / bw, h / bh), [x0, y0, x1, y1] = plan.glass;

  useEffect(() => { if (matchMedia('(min-width: 900px) and (pointer: fine)').matches) setSize('computer'); }, []);
  useEffect(() => {
    const el = hold.current!, see = new ResizeObserver(() => setFit(Math.min(el.clientWidth / w, el.clientHeight / h)));
    see.observe(el); return () => see.disconnect();
  }, [w, h]);
  // A picture that's been made only matches the choices it was made with.
  useEffect(() => { setMade(null); setMsg(''); }, [size, sky, named]);
  useEffect(() => () => { if (made) URL.revokeObjectURL(made); }, [made]);

  const save = async () => {
    setBusy(true); setMsg('');
    try {
      const blob = await draw(stage.current!, w, h, px), file = new File([blob], `my-kitee-room-${size}-${sky}.jpg`, { type: 'image/jpeg' }), url = URL.createObjectURL(blob);
      setMade(url);
      const touch = matchMedia('(pointer: coarse)').matches;
      const shared = touch && navigator.canShare?.({ files: [file] }) ? await navigator.share({ files: [file] }).then(() => true, e => e?.name === 'AbortError') : false;
      if (!shared) { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); }
      setMsg(touch ? 'There it is. If it didn’t save, press and hold the picture.' : 'Saved to your downloads.');
    } catch { setMsg('That didn’t work on this browser. A screenshot of the room does the job too.'); }
    setBusy(false);
  };
  const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[ap]m/i, ''), day = new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="rm-paper">
      <div className="rm-hold" ref={hold}>
        <div className={`rm-screen is-${size}`} style={{ width: w * fit, height: h * fit }}>
          {made ? /* eslint-disable-next-line @next/next/no-img-element -- made on this device a moment ago */ <img src={made} alt="Your room, as a wallpaper" /> : (
            <div className="rm rm-stage" ref={stage} inert aria-hidden="true" key={size} style={{ width: w, height: h, transform: `scale(${fit})`, '--wall': colours.wall[2], '--hue': hue, '--sat': sat, '--boards': colours.floor[3], '--fabric': colours.fabric[2] } as CSSProperties}>
              <div className="rm-back">
                <Glass files={files} view={room.view} sky={sky} mix={room.mix} lamp still px={px} style={{ width: (x1 - x0) * k, height: (y1 - y0) * k, left: w / 2 + (x0 - bw / 2) * k, bottom: (bh - y1) * k }} />
                <Walls files={files} plan={plan} style={room.style} view={room.view} sky={sky} lamp px={px} />
              </div>
              <Scene at={plan} member={named ? member : ''} picture={photo(files, room.view, sky, true)} room={room} rug={rug} sky={sky} lamp asleep={false} happy={false} find={null} on={NONE} />
            </div>
          )}
          {size === 'phone' && <div className="rm-clock" aria-hidden="true"><span>{day}</span><b>{time}</b></div>}
        </div>
      </div>
      <div className="rm-papers">
        <p className="rm-how">Your room, your pet and your view, wherever you look at the time.</p>
        <p className="rm-lab">For your</p>
        <div className="rm-group" role="group" aria-label="Screen">{(Object.keys(SIZES) as Size[]).map(s => <button key={s} type="button" className="rm-btn" aria-pressed={size === s} onClick={() => setSize(s)}>{SIZES[s].label}</button>)}</div>
        <p className="rm-lab">Outside the window</p>
        <div className="rm-group" role="group" aria-label="Time of day">{(['day', 'dusk', 'night'] as const).map(s => <button key={s} type="button" className="rm-btn" aria-pressed={sky === s} onClick={() => setSky(s)}>{{ day: 'Daytime', dusk: 'Dusk', night: 'Night' }[s]}</button>)}</div>
        {member && <label className="rm-check"><input type="checkbox" checked={named} onChange={e => setNamed(e.target.checked)} />My name on the sign</label>}
        <div className="rm-row"><button type="button" className="rm-btn is-main" disabled={busy} onClick={save}>{busy ? 'Drawing it…' : 'Save it'}</button></div>
        <p className="rm-how" role="status">{msg}</p>
      </div>
    </div>
  );
}
