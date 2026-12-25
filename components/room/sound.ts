// The room's sounds. The cat and the rain are recordings (Joseph Sardin,
// BigSoundBank.com, CC0). The plucks are made here. Nothing plays until asked.
export type Clips = { purr: string; rain: string };

let ctx: AudioContext | null = null;
const ready = () => {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

async function bytes(src: string): Promise<ArrayBuffer> {
  if (!src.startsWith('data:')) return (await fetch(src)).arrayBuffer();
  const raw = atob(src.slice(src.indexOf(',') + 1));
  return Uint8Array.from(raw, c => c.charCodeAt(0)).buffer;
}

/** Fold the end of a clip over its start, so the loop has no seam to hear. */
function seamless(ac: AudioContext, b: AudioBuffer, fade = 2.5): AudioBuffer {
  const f = Math.floor(fade * b.sampleRate), n = b.length - f;
  const out = ac.createBuffer(1, n, b.sampleRate), from = b.getChannelData(0), to = out.getChannelData(0);
  to.set(from.subarray(0, n));
  for (let i = 0; i < f; i++) { const t = (i / f) * (Math.PI / 2); to[i] = from[i] * Math.sin(t) + from[n + i] * Math.cos(t); }
  return out;
}

export class Loop {
  private gain?: GainNode;
  private loading?: Promise<void>;
  private want = 0;
  constructor(private src: string) {}
  /** Fade to a volume between 0 and 1. */
  to(volume: number, seconds = 0.6) {
    this.want = volume;
    if (!volume && !this.gain) return;
    const ac = ready();
    this.loading ??= (async () => {
      const buffer = seamless(ac, await ac.decodeAudioData(await bytes(this.src)));
      const node = ac.createBufferSource();
      this.gain = ac.createGain();
      this.gain.gain.value = 0;
      node.buffer = buffer; node.loop = true;
      node.connect(this.gain).connect(ac.destination);
      node.start();
    })().catch(() => { this.loading = undefined; });
    void this.loading.then(() => this.gain?.gain.setTargetAtTime(this.want, ac.currentTime, seconds / 3));
  }
}

const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
/** A soft pluck. Any two of these sound good together. */
export function pluck(step: number, volume = 0.16) {
  const ac = ready(), t = ac.currentTime, f = NOTES[((step % NOTES.length) + NOTES.length) % NOTES.length];
  [[1, 1], [2, 0.35], [3.01, 0.12]].forEach(([m, v]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = f * m;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume * v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1 / m);
    o.connect(g).connect(ac.destination);
    o.start(t); o.stop(t + 1.2);
  });
}
