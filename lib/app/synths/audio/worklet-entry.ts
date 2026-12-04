// The AudioWorklet side of the engine: one synth, fed by the port, rendering into the node's output.
//
// Transliterated from the prototype's `prototype/src/audio/worklet-entry.js` (D3). Bundled on its own by
// `scripts/build-audio-workers.ts` into `public/worklets/kys-voice.js` (WORKLET_URL); nothing imports it.
import type { SynthMessage } from '@/lib/app/synths/audio/dsp-core';
import { createGuardedSynth, type GuardedSynth } from '@/lib/app/synths/audio/guard';

// The AudioWorkletGlobalScope names this file uses. The project's TypeScript lib is `dom`, which does not declare them.
declare abstract class AudioWorkletProcessor {
  readonly port: MessagePort;
  constructor();
  abstract process(inputs: Float32Array[][], outputs: Float32Array[][]): boolean;
}
declare function registerProcessor(name: string, ctor: new () => AudioWorkletProcessor): void;
declare const sampleRate: number;
declare const currentFrame: number;

class KysProcessor extends AudioWorkletProcessor {
  /** Guarded: no sample that is not a finite number leaves it, and it is made again after a fault (t-391). */
  synth: GuardedSynth;
  /** The context's frame less the synth's own count, worked out for each block: what moves one onto the other. */
  offset = 0;
  /** Samples the synth has played. */
  played = 0;
  /** The guard made the synth again: its count starts from zero at the next block. */
  restarted = false;
  constructor() {
    super();
    this.synth = createGuardedSynth(
      sampleRate,
      (e) =>
        // A pattern's `loop` event counts frames from the synth's first sample; the page reads the context's clock.
        this.port.postMessage(e.type === 'loop' ? { ...e, frame: e.frame + this.offset } : e),
      // a synth made again counts its frames from zero, from the next block on
      () => {
        this.restarted = true;
      }
    );
    this.port.onmessage = (m: MessageEvent<SynthMessage>) => this.synth.handle(m.data);
  }

  process(_inputs: Float32Array[][], outputs: Float32Array[][]): boolean {
    if (this.restarted) {
      this.played = 0;
      this.restarted = false;
    }
    this.offset = currentFrame - this.played;
    const out = outputs[0];
    // Output 1 is the play-along backing, which the engine sends past the effects rack (t-305).
    const back = outputs[1];
    this.synth.process(out[0], out[0].length, out[1], back?.[0], back?.[1]);
    this.played += out[0].length;
    for (let c = 2; c < out.length; c++) out[c].set(out[0]);
    if (back) for (let c = 2; c < back.length; c++) back[c].set(back[0]);
    return true;
  }
}
registerProcessor('kys-voice', KysProcessor);
