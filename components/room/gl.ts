import type { Sky, View } from '@/lib/room';

// Shared by the window, the walls and the telescope: a tiny WebGL2 set-up and the photographs.
const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

export type Paint = { gl: WebGL2RenderingContext; at: (name: string) => WebGLUniformLocation | null };

/** A pair of shaders ready to use, or null when the browser can't build them. */
export function shaders(gl: WebGL2RenderingContext, vertex: string, fragment: string, inputs: string[]): (Paint & { program: WebGLProgram }) | null {
  const program = gl.createProgram()!;
  for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\n${fragment}`]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, text); gl.compileShader(shader); gl.attachShader(program, shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn(gl.getShaderInfoLog(shader)); return null; }
  }
  inputs.forEach((name, i) => gl.bindAttribLocation(program, i, name)); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const seen = new Map<string, WebGLUniformLocation | null>();
  return { gl, program, at: name => { if (!seen.has(name)) seen.set(name, gl.getUniformLocation(program, name)); return seen.get(name)!; } };
}

/** One shader over the whole canvas. Null when the browser can't do it: whoever asks shows something plainer instead. `keep` lets the picture be copied afterwards. */
export function painter(canvas: HTMLCanvasElement, fragment: string, keep = false): (Paint & { program: WebGLProgram }) | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: keep });
  const p = gl && shaders(gl, VERTEX, fragment, ['a']);
  if (!p) return null;
  gl.useProgram(p.program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return p;
}

export function texture(gl: WebGL2RenderingContext, unit: number, source: TexImageSource, wrap: number = gl.MIRRORED_REPEAT) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return t;
}

export const photo = (files: string, view: View, sky: Sky, small = false) => `${files}/views/${view}-${sky}${small ? '-s' : ''}.webp`;
const photos = new Map<string, Promise<ImageBitmap>>();
export function loadPhoto(src: string): Promise<ImageBitmap> {
  let p = photos.get(src);
  if (!p) { p = fetch(src).then(r => { if (!r.ok) throw new Error(src); return r.blob(); }).then(b => createImageBitmap(b)); p.catch(() => photos.delete(src)); photos.set(src, p); }
  return p;
}

/** Where the water starts in each photograph, from the top. Views without water aren't listed. */
export const WATER: Partial<Record<`${View}-${Sky}`, number>> = { 'sea-day': 0.45, 'sea-dusk': 0.61, 'sea-night': 0.64, 'lake-day': 0.54, 'lake-dusk': 0.52, 'lake-night': 0.61, 'city-dusk': 0.86, 'north-night': 0.86 };

/** How many dots to draw a canvas with. `px` asks for an exact number to each CSS pixel, for saving a picture. */
export function dots(el: HTMLElement, most: number, px?: number): [number, number] {
  const r = el.getBoundingClientRect(), d = px ?? Math.min(most, devicePixelRatio || 1), [w, h] = px ? [el.offsetWidth, el.offsetHeight] : [r.width, r.height];
  return [Math.round(w * d), Math.round(h * d)];
}
