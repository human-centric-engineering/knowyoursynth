/**
 * The page `check-effects.ts` opens: plays each patch dry and through the real rack, and measures both. The same bundle
 * is its workers, which play the synth, so several patches are played at once.
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { createSynth } from '@/lib/app/synths/audio/dsp-core';
import { createRack, FX_DEFAULT, rackForPatch } from '@/lib/app/synths/audio/fx';
import type { EngineParams } from '@/lib/app/synths/contract';

const SR = 24000;
/** How long the riff is played for, and how long what rings on after it is heard. */
const PLAYED = 5;
const LENGTH = SR * (PLAYED + 2);
const BLOCK = 128;

/** One patch to play: its panel as the engine takes it, and its riff's notes in seconds. */
export interface EffectsJob {
  id: string;
  params: EngineParams;
  fx: PatternFx;
  /** Seconds the riff lasts, after which it goes round. */
  loop: number;
  notes: { at: number; note: number; length: number; velocity: number }[];
}
export interface Level {
  rms: number;
  peak: number;
}
export interface EffectsResult {
  id: string;
  dry: Level;
  wet: Level;
}

/** The patch's riff, played by the synth's own engine. */
function play(job: EffectsJob): Float32Array<ArrayBuffer> {
  const synth = createSynth(SR, () => {});
  synth.handle({ type: 'params', p: job.params });
  const events: { at: number; on: boolean; n: number; v: number }[] = [];
  for (let start = 0; start < PLAYED; start += job.loop)
    for (const x of job.notes) {
      const at = start + x.at;
      if (at >= PLAYED) continue;
      events.push({ at, on: true, n: x.note, v: x.velocity });
      events.push({ at: Math.min(PLAYED, at + x.length), on: false, n: x.note, v: 0 });
    }
  // a note let go as another is struck is let go first
  events.sort((a, b) => a.at - b.at || Number(a.on) - Number(b.on));
  const out = new Float32Array(LENGTH);
  let next = 0;
  for (let o = 0; o < LENGTH; o += BLOCK) {
    for (; next < events.length && events[next].at * SR <= o; next++) {
      const e = events[next];
      synth.handle(e.on ? { type: 'noteOn', n: e.n, v: e.v } : { type: 'noteOff', n: e.n });
    }
    const size = Math.min(BLOCK, LENGTH - o);
    synth.process(out.subarray(o, o + size), size);
  }
  return out;
}

/** The level heard, with the lowest bass turned down as the ear does, and the highest peak. */
function levelOf(b: AudioBuffer): Level {
  const [l, r] = [b.getChannelData(0), b.getChannelData(1)];
  let sum = 0;
  let peak = 0;
  let last = 0;
  let y = 0;
  for (let i = 0; i < l.length; i++) {
    peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    const x = (l[i] + r[i]) / 2;
    y = 0.985 * (y + x - last);
    last = x;
    sum += y * y;
  }
  return { rms: Math.sqrt(sum / l.length), peak };
}

async function through(played: Float32Array<ArrayBuffer>, fx: PatternFx | null): Promise<Level> {
  const ctx = new OfflineAudioContext(2, LENGTH, SR);
  const rack = createRack(ctx);
  rack.set(rackForPatch(FX_DEFAULT, fx));
  const buffer = ctx.createBuffer(1, LENGTH, SR);
  buffer.copyToChannel(played, 0);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(rack.input);
  rack.output.connect(ctx.destination);
  source.start();
  return levelOf(await ctx.startRendering());
}

const send = (path: string, body: string): Promise<Response> =>
  fetch(path, { method: 'POST', body });

async function run(): Promise<void> {
  const jobs = (await (await fetch('/jobs')).json()) as EffectsJob[];
  const results: EffectsResult[] = [];
  const lane = async (): Promise<void> => {
    const worker = new Worker('/page.js');
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const played = await new Promise<Float32Array<ArrayBuffer>>((resolve, reject) => {
        worker.onmessage = (e: MessageEvent<Float32Array<ArrayBuffer>>) => resolve(e.data);
        worker.onerror = (e) => reject(new Error(e.message));
        worker.postMessage(job);
      });
      results.push({
        id: job.id,
        dry: await through(played, null),
        wet: await through(played, job.fx),
      });
    }
    worker.terminate();
  };
  // half the machine's cores, so it stays usable meanwhile
  const lanes = Math.max(1, Math.min(6, Math.floor(navigator.hardwareConcurrency / 2)));
  await Promise.all(Array.from({ length: lanes }, lane));
  await send('/done', JSON.stringify(results));
}

if (typeof document === 'undefined')
  self.onmessage = (e: MessageEvent<EffectsJob>) => self.postMessage(play(e.data));
else run().catch((err: unknown) => send('/failed', err instanceof Error ? (err.stack ?? '') : ''));
