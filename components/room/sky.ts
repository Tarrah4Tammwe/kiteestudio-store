import { loadPhoto, painter, shaders, texture } from './gl';
import { CLOSER } from './skies';

// The night sky itself: the Milky Way, 25,000 real stars and the things worth a
// closer look, drawn from wherever the telescope is pointing.
export type Vec = [number, number, number];
/** Where the telescope points, in degrees, and how much of the sky it takes in. */
export type Aim = { ra: number; dec: number; fov: number };
export const RAD = Math.PI / 180;
export const WIDEST = 105, CLOSEST = 5;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const dir = (ra: number, dec: number): Vec => [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const whereIs = (v: Vec): [number, number] => [((Math.atan2(v[1], v[0]) / RAD) + 360) % 360, Math.asin(clamp(v[2], -1, 1)) / RAD];

/** The view through the eyepiece. North is up, and east is on the left, as it is when you look up. */
export class View {
  right: Vec = [0, 0, 0]; up: Vec = [0, 0, 0]; ahead: Vec = [0, 0, 0]; t = 1; half = 1; w = 1; h = 1;
  set(a: Aim, w: number, h: number) {
    const r = a.ra * RAD, d = a.dec * RAD;
    this.ahead = dir(a.ra, a.dec); this.right = [Math.sin(r), -Math.cos(r), 0];
    this.up = [-Math.sin(d) * Math.cos(r), -Math.sin(d) * Math.sin(r), Math.cos(d)];
    this.t = Math.tan((a.fov * RAD) / 4); this.w = w; this.h = h; this.half = Math.min(w, h) / 2;
    return this;
  }
  /** Where something in the sky is on the screen, or null when it's behind you. */
  put(v: Vec): [number, number] | null {
    const z = dot(v, this.ahead); if (z < -0.5) return null;
    const k = this.half / (1 + z) / this.t;
    return [this.w / 2 + dot(v, this.right) * k, this.h / 2 - dot(v, this.up) * k];
  }
  /** And the other way round. */
  find(x: number, y: number): Vec {
    const a = ((x - this.w / 2) / this.half) * this.t, b = ((this.h / 2 - y) / this.half) * this.t, q = a * a + b * b;
    const p = [(2 * a) / (1 + q), (2 * b) / (1 + q), (1 - q) / (1 + q)];
    return [0, 1, 2].map(i => p[0] * this.right[i] + p[1] * this.up[i] + p[2] * this.ahead[i]) as Vec;
  }
}

/** Every star down to magnitude 7.5, brightest first: 16 bits each for right ascension and declination, then a byte each for brightness and colour. */
export type Catalogue = { count: number; bytes: ArrayBuffer; at: Uint16Array; vec: Float32Array; mag: Float32Array };
export async function loadStars(src: string): Promise<Catalogue> {
  const r = await fetch(src); if (!r.ok) throw new Error(src);
  const bytes = await r.arrayBuffer(), d = new DataView(bytes), count = Math.floor(bytes.byteLength / 6);
  const at = new Uint16Array(count * 2), vec = new Float32Array(count * 3), mag = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    at[i * 2] = d.getUint16(i * 6, true); at[i * 2 + 1] = d.getUint16(i * 6 + 2, true); mag[i] = (d.getUint8(i * 6 + 4) / 255) * 9 - 1.5;
    vec.set(dir(...unpack(at[i * 2], at[i * 2 + 1])), i * 3);
  }
  return { count, bytes, at, vec, mag };
}
export const unpack = (ra: number, dec: number): [number, number] => [(ra / 65536) * 360, (dec / 65535) * 180 - 90];

const LOOK = `
uniform vec3 right, up, ahead; uniform float t; uniform vec2 size;
`;
const BACK = `${LOOK}
uniform sampler2D milk; uniform float time;
out vec4 o;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float cloud(vec3 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }
void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / min(size.x, size.y), s = p * t; float q = dot(s, s);
  vec3 v = vec3(2. * s, 1. - q) / (1. + q), d = v.x * right + v.y * up + v.z * ahead;
  vec2 uv = vec2(fract(atan(d.y, d.x) / 6.2831853), .5 - asin(clamp(d.z, -1., 1.)) / 3.14159265);
  vec3 c = textureLod(milk, uv, 0.).rgb;
  // The map is soft up close, so wisps finer than it can hold are added here.
  float fine = cloud(d * 34.), wisp = cloud(d * 9. + 3.);
  float lum = dot(c, vec3(.3, .5, .2));
  c *= mix(1., .45 + fine * 1.15, smoothstep(.02, .3, lum));
  // Richer colour, and a ceiling so the bright middle of the galaxy still shows its dust.
  lum = dot(c, vec3(.3, .5, .2)) + 1e-4;
  float warm = smoothstep(-.02, .1, c.r - c.b);
  c = max(mix(vec3(lum), c, 1.6), 0.) * mix(mix(vec3(1.18, .86, 1.12), vec3(.86, 1., 1.2), smoothstep(.3, .6, wisp)), mix(vec3(1.22, .86, .84), vec3(1.12, .98, .8), smoothstep(.35, .55, wisp)), warm);
  c *= .56 * (1. - exp(-(lum * lum * 1.1 + lum * .34) * 1.9)) / lum;
  // The dark between is never quite black, and never one flat colour.
  vec3 deep = mix(vec3(.010, .014, .045), vec3(.030, .022, .078), wisp) + vec3(.0, .012, .022) * smoothstep(.35, .75, cloud(d * 4. + 9.));
  c += deep;
  vec2 e = (gl_FragCoord.xy * 2. - size) / size; c *= 1. - .42 * smoothstep(.55, 1.5, length(e));
  o = vec4(c + (hash(vec3(gl_FragCoord.xy, 1.)) - .5) / 200., 1.);
}`;
const place = `
vec4 put(vec2 rd) {
  vec3 d = vec3(cos(rd.y) * cos(rd.x), cos(rd.y) * sin(rd.x), sin(rd.y)), v = vec3(dot(d, right), dot(d, up), dot(d, ahead));
  if (v.z < -.5) return vec4(2., 2., 2., 1.);
  return vec4(v.xy / (1. + v.z) / t * min(size.x, size.y) / size, 0., 1.);
}`;
const STAR = `#version 300 es
precision highp float;
in vec2 a, b; ${LOOK} uniform float dpr, time, fov, still;
out vec3 tint; out float reach, light, flare; ${place}
void main() {
  gl_Position = put(vec2(a.x * 6.2831853, (a.y - .5) * 3.14159265));
  float mag = b.x * 9. - 1.5, near = pow(60. / fov, .22), core = (.56 + 1.25 * pow(10., -.165 * (mag - 2.))) * near;
  flare = smoothstep(2.4, .2, mag);
  reach = mix(5.5, 16., flare); light = clamp(pow(10., -.34 * (mag - 5.2 - log2(60. / fov) * .7)), 0., 1.25);
  float own = fract(sin(dot(a, vec2(127.1, 311.7))) * 43758.5);
  light *= 1. - still * .16 * (.5 + .5 * sin(time * (.7 + own * 1.7) + own * 40.));
  float bv = b.y * 2.4 - .4;
  tint = bv < .4 ? mix(vec3(.52, .69, 1.), vec3(1., .97, .93), smoothstep(-.25, .5, bv)) : mix(vec3(1., .98, .95), vec3(1., .56, .26), smoothstep(.5, 1.75, bv));
  gl_PointSize = 2. * core * reach * dpr;
}`;
const GLOW = `
in vec3 tint; in float reach, light, flare; out vec4 o;
void main() {
  vec2 p = (gl_PointCoord * 2. - 1.) * reach; float r = length(p), edge = smoothstep(reach, reach * .55, r);
  float core = exp(-r * r * .9), halo = exp(-r * .6) * .42 + exp(-r * .24) * .17 * flare;
  float spike = flare * .34 * (exp(-abs(p.x) * 2.6 - abs(p.y) * .33) + exp(-abs(p.y) * 2.6 - abs(p.x) * .33));
  o = vec4((mix(tint, vec3(1.), .55) * core * 1.15 + tint * (halo + spike)) * light * edge, 0.);
}`;
const THING = `#version 300 es
precision highp float;
in vec4 a; ${LOOK} uniform float dpr, fov, gone;
out vec2 cell; out float show; ${place}
void main() {
  gl_Position = put(a.xy);
  gl_PointSize = min(a.w / 57.29578 / 4. / t * min(size.x, size.y), 1000.);
  cell = vec2(mod(a.z, 4.), floor(a.z / 4.)); show = mix(.95, .42, smoothstep(18., 70., fov)) * (1. - gone);
}`;
const PICTURE = `
in vec2 cell; in float show; uniform sampler2D small; out vec4 o;
void main() { o = vec4(texture(small, (cell + clamp(gl_PointCoord, .01, .99)) / 4.).rgb * show, 0.); }`;

export type Painted = (view: View, aim: Aim, time: number, dpr: number, still: boolean) => void;
/** Get ready to draw the sky. Null when the browser can't, and then `plainSky` does. */
export async function openSky(canvas: HTMLCanvasElement, files: string, stars: Catalogue): Promise<Painted | null> {
  const back = painter(canvas, BACK); if (!back) return null;
  const { gl } = back, star = shaders(gl, STAR, GLOW, ['a', 'b']), thing = shaders(gl, THING, PICTURE, ['a']); if (!star || !thing) return null;
  const [milk, small] = await Promise.all([loadPhoto(`${files}/sky/milky${gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096 ? '-s' : ''}.webp`), loadPhoto(`${files}/sky/small.webp`)]);
  if (gl.isContextLost()) return null;
  texture(gl, 0, milk, gl.REPEAT); texture(gl, 1, small, gl.CLAMP_TO_EDGE);
  gl.useProgram(back.program); gl.uniform1i(back.at('milk'), 0); gl.useProgram(thing.program); gl.uniform1i(thing.at('small'), 1);
  const starry = gl.createVertexArray(); gl.bindVertexArray(starry);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, stars.bytes, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, true, 6, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_BYTE, true, 6, 4);
  const things = gl.createVertexArray(); gl.bindVertexArray(things);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(CLOSER.flatMap((c, i) => [c.at[0] * RAD, c.at[1] * RAD, i, c.wide])), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null); gl.blendFunc(gl.ONE, gl.ONE);
  return (view, aim, time, dpr, still) => {
    const { width, height } = canvas; gl.viewport(0, 0, width, height);
    for (const [p, form, count] of [[back, null, 3], [thing, things, CLOSER.length], [star, starry, stars.count]] as const) {
      gl.useProgram(p.program); gl.bindVertexArray(form);
      gl.uniform3fv(p.at('right'), view.right); gl.uniform3fv(p.at('up'), view.up); gl.uniform3fv(p.at('ahead'), view.ahead);
      gl.uniform1f(p.at('t'), view.t); gl.uniform2f(p.at('size'), width, height); gl.uniform1f(p.at('dpr'), dpr); gl.uniform1f(p.at('fov'), aim.fov);
      gl.uniform1f(p.at('time'), time); gl.uniform1f(p.at('still'), still ? 0 : 1);
      if (form) { gl.enable(gl.BLEND); gl.drawArrays(gl.POINTS, 0, count); } else { gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, count); }
    }
  };
}

/** The same stars, drawn simply, for browsers without the graphics for the rest. */
export function plainSky(g: CanvasRenderingContext2D, view: View, stars: Catalogue) {
  const paint = g.createLinearGradient(0, 0, view.w, view.h); paint.addColorStop(0, '#171B4A'); paint.addColorStop(1, '#05071A');
  g.fillStyle = paint; g.fillRect(0, 0, view.w, view.h); g.fillStyle = '#FFF8E8';
  for (let i = 0; i < stars.count && stars.mag[i] < 5.6; i++) {
    const p = view.put([stars.vec[i * 3], stars.vec[i * 3 + 1], stars.vec[i * 3 + 2]]); if (!p || p[0] < 0 || p[1] < 0 || p[0] > view.w || p[1] > view.h) continue;
    g.globalAlpha = clamp(1.1 - stars.mag[i] * 0.15, 0.2, 1); g.beginPath(); g.arc(p[0], p[1], clamp(2.6 - stars.mag[i] * 0.4, 0.5, 3.2), 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
