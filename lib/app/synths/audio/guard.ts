/**
 * A safety net around the synth, for the AudioWorklet and the main-thread fallback alike (t-391).
 *
 * The voice feeds the outboard rack (`fx.ts`), whose delay has a feedback loop and whose filters and convolver are the
 * browser's own nodes. One NaN or Infinity sample reaching them stays there: the rack goes silent until the page is
 * reloaded. And an exception in the worklet ends its processor without a word. So, whatever the DSP does:
 *
 * - no sample that is not a finite number leaves the voice: such a block goes out silent instead;
 * - after one, or after an exception, the synth is made again and given back what the page has told it: the latest
 *   params and tempo, and a phrase or pattern still playing (from its start). Never notes: a key still held is let go.
 * - a fresh synth that fails again within a second, with no new params since, is not made again in a loop: the voice
 *   stays silent until the page sends new params, which may be what mends it. New params always get a fresh try: a
 *   fresh synth told the params that broke the old one is broken by them too, before the mended ones arrive;
 * - each reset is reported as a `reset` event, which the page logs.
 */

import {
  createSynth,
  type Synth,
  type SynthEvent,
  type SynthMessage,
} from '@/lib/app/synths/audio/dsp-core';

/** Why the voice was reset: the DSP threw, or it put out a sample that is not a finite number. */
export type ResetReason = Extract<SynthEvent, { type: 'reset' }>['reason'];

/** What the guard makes a synth with: `createSynth` but in tests. */
export type MakeSynth = (sr: number, onEvent: (e: SynthEvent) => void) => Synth;

export interface GuardedSynth extends Synth {
  /** How many times the synth has been made again. */
  readonly resets: number;
}

/** A pattern message, which the guard keeps while a pattern plays so a fresh synth plays it too. */
type PatternState = Extract<
  SynthMessage,
  { type: 'pattern' | 'patternBacking' | 'patternNext' | 'patternEdit' | 'patternMute' }
>;

/**
 * The synth, guarded. `onReset` hears each reset before the fresh synth plays its first sample: the worklet starts its
 * frame count again there, since the fresh synth counts its frames (a pattern's `loop` events) from zero.
 */
export function createGuardedSynth(
  sr: number,
  onEvent: (e: SynthEvent) => void,
  onReset: () => void = () => {},
  make: MakeSynth = createSynth
): GuardedSynth {
  let params: Extract<SynthMessage, { type: 'params' }> | null = null;
  let tempo: Extract<SynthMessage, { type: 'tempo' }> | null = null;
  let phrase: Extract<SynthMessage, { type: 'phrase' }> | null = null;
  let pattern: PatternState[] = [];
  let resets = 0;
  /** Samples since the last reset; -1 before any. */
  let sinceReset = -1;
  /** Failed again straight after a reset: silent until new params. */
  let stopped = false;
  /** The page has sent params since the last reset. */
  let newParams = false;

  const events = (e: SynthEvent) => {
    if (e.type === 'phraseEnd') phrase = null;
    onEvent(e);
  };
  let synth = make(sr, events);

  /** What the page has told the synth that a fresh one needs to hear. */
  function remember(m: SynthMessage) {
    switch (m.type) {
      case 'params':
        params = m;
        newParams = true;
        break;
      case 'tempo':
        tempo = m;
        break;
      case 'phrase':
        phrase = m.phrase ? m : null;
        break;
      case 'stopPhrase':
        phrase = null;
        break;
      case 'pattern':
        pattern = [m];
        break;
      case 'patternBacking':
      case 'patternNext':
      case 'patternEdit':
      case 'patternMute':
        if (pattern.length) pattern.push(m);
        break;
      case 'stopPattern':
        pattern = [];
        break;
      default:
        break;
    }
  }

  /** A fresh synth, told what the old one had been told. */
  function fresh() {
    onReset();
    synth = make(sr, events);
    try {
      for (const m of [params, tempo, phrase, ...pattern]) if (m) synth.handle(m);
    } catch {
      stopped = true;
    }
  }

  function reset(reason: ResetReason) {
    // a fresh synth that fails again within a second, on the same params, will most likely keep failing on them
    if (sinceReset >= 0 && sinceReset < sr && !newParams) stopped = true;
    newParams = false;
    resets++;
    sinceReset = 0;
    onEvent({ type: 'reset', reason, stopped });
    if (!stopped) fresh();
  }

  function handle(m: SynthMessage) {
    remember(m);
    if (stopped) {
      if (m.type !== 'params') return;
      // new params: try them on a fresh synth, with a full second's grace again
      stopped = false;
      sinceReset = -1;
      fresh();
      return;
    }
    try {
      synth.handle(m);
    } catch {
      reset('error');
    }
  }

  function process(
    out: Float32Array,
    n: number,
    right?: Float32Array,
    backL?: Float32Array,
    backR?: Float32Array
  ) {
    const bufs = [out, right, backL, backR].filter((b): b is Float32Array => !!b);
    let failed: ResetReason | null = null;
    if (!stopped) {
      try {
        synth.process(out, n, right, backL, backR);
      } catch {
        failed = 'error';
      }
      if (!failed)
        for (const b of bufs)
          for (let i = 0; i < n; i++)
            if (!Number.isFinite(b[i])) {
              failed = 'nonFinite';
              break;
            }
    }
    if (stopped || failed) for (const b of bufs) b.fill(0, 0, n);
    if (sinceReset >= 0) sinceReset += n;
    if (failed) reset(failed);
  }

  return {
    handle,
    process,
    get resets() {
      return resets;
    },
  };
}
