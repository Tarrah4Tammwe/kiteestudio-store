import type { Mix, PetId, SoundId } from '@/lib/room';

// The room's sounds: recordings by Joseph Sardin (BigSoundBank.com, CC0), apart
// from the plucks and the gecko, which are made, and the rabbit and the snake,
// which are made from his recordings. Nothing plays until asked, and each
// recording is only fetched the first time it's wanted.
// A pet's clip plays while it's being stroked, so it's what that animal sounds
// like when it's happy: rabbits purr by softly tapping their teeth, and a snake
// that hisses wants you to go away.
const PET_CLIP: Record<PetId, string> = { cat: 'purr', dog: 'dog-pant', rabbit: 'rabbit-purr', gecko: 'gecko', axolotl: 'bubble', parrot: 'parrot', pig: 'pig', chicken: 'chicken', snake: 'snake-slide' };
/** Evens the recordings out, so the same slider position sounds about as loud. */
const TRIM: Record<SoundId, number> = { rain: 0.8, thunder: 1, fire: 1, waves: 0.9, wind: 0.8, birds: 0.8, crickets: 0.7, stream: 0.7, train: 0.9, city: 0.8, record: 0.75 };

let ctx: AudioContext | null = null, out: AudioNode;
const ready = () => {
  if (!ctx) {
    ctx = new AudioContext();
    // Several sounds at full volume shouldn't crackle.
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -9; limit.ratio.value = 12;
    limit.connect(ctx.destination); out = limit;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

/** Fold the end of a clip over its start, so the loop has no seam to hear. */
function seamless(ac: AudioContext, b: AudioBuffer): AudioBuffer {
  const fade = Math.min(2.5, b.duration * 0.12);
  const f = Math.floor(fade * b.sampleRate), n = b.length - f;
  const loop = ac.createBuffer(1, n, b.sampleRate), from = b.getChannelData(0), to = loop.getChannelData(0);
  to.set(from.subarray(0, n));
  for (let i = 0; i < f; i++) { const t = (i / f) * (Math.PI / 2); to[i] = from[i] * Math.sin(t) + from[n + i] * Math.cos(t); }
  return loop;
}

/** One side of a record: slow, warm chords with a little crackle. Made here, so there's nothing to download. */
export async function record(): Promise<AudioBuffer> {
  const bar = 4.6, bars = [[146.83, 220, 261.63, 329.63, 349.23], [98, 196, 246.94, 329.63, 440], [130.81, 196, 246.94, 293.66, 329.63], [110, 196, 261.63, 329.63, 493.88], [174.61, 220, 261.63, 329.63, 392], [98, 174.61, 246.94, 329.63, 440], [130.81, 196, 246.94, 329.63, 493.88], [110, 164.81, 220, 277.18, 392]];
  const rate = 32000, off = new OfflineAudioContext(1, Math.floor(rate * bar * bars.length), rate), warm = off.createBiquadFilter(), wobble = off.createOscillator(), drift = off.createGain();
  warm.type = 'lowpass'; warm.frequency.value = 1500; warm.connect(off.destination); wobble.frequency.value = 0.55; drift.gain.value = 3.5; wobble.connect(drift); wobble.start();
  const note = (f: number, t: number, v: number, long: number) => [[1, 1], [2, 0.22], [4, 0.05]].forEach(([m, a]) => {
    const o = off.createOscillator(), g = off.createGain(); o.frequency.value = f * m; drift.connect(o.detune);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0002, t + long / Math.sqrt(m)); o.connect(g).connect(warm); o.start(t); o.stop(t + long);
  });
  const tune = [[1, 659.25], [2.9, 587.33], [], [0.6, 493.88], [2.3, 523.25], [], [1.2, 440], [3.1, 493.88], [], [0.9, 392], [2.6, 440]];
  bars.forEach((notes, b) => {
    notes.forEach((f, i) => note(f, b * bar + 0.02 + i * 0.05, i ? 0.075 : 0.17, bar * 0.98));
    notes.slice(2).forEach((f, i) => note(f, b * bar + bar * 0.62 + i * 0.03, 0.035, bar * 0.36));
    const [at, f] = tune[(b * 3) % tune.length]; if (f) note(f, b * bar + at, 0.05, 2.4);
  });
  const dust = off.createBuffer(1, off.length, rate), d = dust.getChannelData(0), n = off.createBufferSource(), soft = off.createBiquadFilter();
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() - 0.5) * 0.012;
  for (let i = 0; i < bars.length * 26; i++) { const at = Math.floor(Math.random() * (d.length - 60)), v = 0.03 + Math.random() ** 4 * 0.17; for (let j = 0; j < 50; j++) d[at + j] += v * (Math.random() * 2 - 1) * Math.exp(-j / 9); }
  soft.type = 'lowpass'; soft.frequency.value = 6500; n.buffer = dust; n.connect(soft).connect(off.destination); n.start();
  return off.startRendering();
}

export class Loop {
  private gain?: GainNode;
  private loading?: Promise<void>;
  private want = 0;
  /** A recording to fetch, or something that makes one. */
  constructor(private src: string | (() => Promise<AudioBuffer>)) {}
  /** Fade to a volume between 0 and 1. */
  to(volume: number, seconds = 0.6) {
    this.want = volume;
    if (!volume && !this.gain) return;
    const ac = ready();
    this.loading ??= (async () => {
      const buffer = seamless(ac, typeof this.src === 'string' ? await ac.decodeAudioData(await (await fetch(this.src)).arrayBuffer()) : await this.src());
      const node = ac.createBufferSource();
      this.gain = ac.createGain();
      this.gain.gain.value = 0;
      node.buffer = buffer; node.loop = true;
      node.connect(this.gain).connect(out);
      node.start();
    })().catch(() => { this.loading = undefined; });
    void this.loading.then(() => this.gain?.gain.setTargetAtTime(this.want, ac.currentTime, seconds / 3));
  }
}

/** Everything the room can play, from the recordings in one folder. */
export class Speakers {
  private loops = new Map<string, Loop>();
  constructor(private folder: string) {}
  private loop(clip: string) {
    let l = this.loops.get(clip);
    if (!l) this.loops.set(clip, l = new Loop(clip === 'record' ? record : `${this.folder}/${clip}.mp3`));
    return l;
  }
  mix(levels: Mix) {
    for (const id of Object.keys(TRIM) as SoundId[]) {
      const v = levels[id] ?? 0;
      if (v || this.loops.has(id)) this.loop(id).to((v / 10) ** 1.4 * TRIM[id], 1.4);
    }
  }
  // A pet's own voice is kept apart from the mixer.
  pet(id: PetId, on: boolean) {
    const key = `pet:${id}`;
    let l = this.loops.get(key);
    if (!l) { if (!on) return; this.loops.set(key, l = new Loop(`${this.folder}/${PET_CLIP[id]}.mp3`)); }
    l.to(on ? 0.9 : 0, on ? 0.6 : 2);
  }
  hush() { this.loops.forEach(l => l.to(0, 0.1)); }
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
    o.connect(g).connect(out);
    o.start(t); o.stop(t + 1.2);
  });
}

let brush: GainNode | null = null;
/** Sand moving under a rake, from 0 (still) to 1. */
export function rustle(level: number) {
  if (!level && !brush) return;
  const ac = ready();
  if (!brush) {
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.random());
    const n = ac.createBufferSource(), f = ac.createBiquadFilter();
    n.buffer = b; n.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.6;
    brush = ac.createGain(); brush.gain.value = 0;
    n.connect(f).connect(brush).connect(out); n.start();
  }
  brush.gain.setTargetAtTime(level * 0.16, ac.currentTime, level ? 0.05 : 0.12);
}
