/**
 * A safety net around the synth, for the AudioWorklet and the main-thread fallback alike (t-391).
 *
 * The voice feeds the outboard rack (`fx.ts`), whose delay has a feedback loop and whose filters and convolver are the
 * browser's own nodes. One NaN or Infinity sample reaching them stays there: the rack goes silent until the page is
 * reloaded. And an exception in the worklet ends its processor without a word. So, whatever the DSP does:
 *
 * - no sample that is not a finite number leaves the voice: such a block goes out silent instead;
 * - after one, or after an exception, the synth is made again and given back what the page has told it: the latest
 *   params, and the tempo, phrase and pattern still in effect, in the order the page sent them (each may override the
 *   one before). A pattern starts again from the start of the loop playing then, with the next loop still queued; a
 *   phrase, from its start. Never notes: a key still held is let go, and the page is told so (`allOff`);
 * - a fresh synth that fails again within a second is not made again in a loop: the voice stays silent until the page
 *   sends new params, which may be what mends it. New params since the last reset earn another try, since a fresh
 *   synth told the params that broke the old one is broken by them too before the mended ones arrive; but never more
 *   than {@link BURST} resets in a row a second apart, so a knob dragged through a range that breaks the synth does not
 *   remake it on every block. Stopped, new params, or a pattern or phrase started or stopped (which may be what broke
 *   it), are tried on a fresh synth at most every {@link RETRY_SECONDS}: spaced out, for as long as they keep coming;
 * - a message the synth throws on is not kept, so a fresh synth is never told it again;
 * - each reset is reported as a `reset` event, which the page logs; `stopped` says whether the voice is now silent.
 *
 * What it keeps is bounded, and only what the pattern player itself accepted: one of each kind of message, and a
 * pattern as the loop playing and the one queued. It allocates nothing per block.
 */

import {
  createSynth,
  type Synth,
  type SynthEvent,
  type SynthMessage,
} from '@/lib/app/synths/audio/dsp-core';
import { playableBacking, type BackingSettings } from '@/lib/app/synths/audio/backing';
import {
  playable,
  type PatternLoop,
  type PatternMessage,
} from '@/lib/app/synths/audio/pattern-player';

/** Why the voice was reset: the DSP threw, or it put out a sample that is not a finite number. */
export type ResetReason = Extract<SynthEvent, { type: 'reset' }>['reason'];

/** Resets, each within a second of the last, after which the voice stops whatever params arrive. */
export const BURST = 4;
/** How often a stopped voice tries new params on a fresh synth. */
export const RETRY_SECONDS = 0.25;

/** What the guard makes a synth with: `createSynth` but in tests. */
export type MakeSynth = (sr: number, onEvent: (e: SynthEvent) => void) => Synth;

export interface GuardedSynth extends Synth {
  /** How many times the synth has been made again. */
  readonly resets: number;
}

type StartPattern = Extract<PatternMessage, { type: 'pattern' }>;

/** A pattern playing, as the player has it now: what started it, and what has changed since. */
interface PatternNow {
  start: StartPattern;
  /** The loop playing (an edit replaces it). */
  loop: PatternLoop;
  /** The loop queued after it; `null` to end there; `undefined` while none has been sent. */
  next: PatternLoop | null | undefined;
  /** The loop's number, from the player's own `loop` events. */
  index: number;
  muted: boolean;
  backing: BackingSettings | undefined;
  /** Its first loop has started: a count-in is over. */
  counted: boolean;
}

/** Something kept, with the order the page sent it in. */
interface Kept<T> {
  at: number;
  m: T;
}

/**
 * The synth, guarded. `onReset` hears each new synth before it plays its first sample: the worklet and the fallback
 * start their frame count again there, since the new synth counts its frames (a pattern's `loop` events) from zero.
 */
export function createGuardedSynth(
  sr: number,
  onEvent: (e: SynthEvent) => void,
  onReset: () => void = () => {},
  make: MakeSynth = createSynth
): GuardedSynth {
  let params: Extract<SynthMessage, { type: 'params' }> | null = null;
  let tempo: Kept<Extract<SynthMessage, { type: 'tempo' }>> | null = null;
  let phrase: Kept<Extract<SynthMessage, { type: 'phrase' }>> | null = null;
  let pattern: Kept<PatternNow> | null = null;
  /** Counts what the page sends, to replay it in order. */
  let sent = 0;
  let resets = 0;
  /** Samples since the last reset; -1 before any. */
  let sinceReset = -1;
  /** Failed again straight after a reset: silent until new params. */
  let stopped = false;
  /** The page has sent params since the last reset. */
  let newParams = false;
  /** Stopped, the page has started or stopped a pattern or phrase since: worth another try. */
  let newState = false;
  /** Resets in a row, each within a second of the last. */
  let burst = 0;

  /** The player's events keep the guard's pattern where the player's is. */
  const events = (e: SynthEvent) => {
    if (e.type === 'phraseEnd') phrase = null;
    else if (e.type === 'patternEnd') pattern = null;
    else if (e.type === 'loop' && e.start && pattern) {
      const p = pattern.m;
      p.counted = true;
      if (e.index !== p.index) {
        // the next loop has started: it is the one playing now
        p.index = e.index;
        if (p.next) p.loop = p.next;
        p.next = undefined;
      }
    }
    onEvent(e);
  };
  let synth: Synth | null = null;

  /** What the page has told the synth that a new one needs to hear. */
  function remember(m: SynthMessage) {
    const at = ++sent;
    if (/^(pattern|stopPattern|phrase|stopPhrase|panic)$/.test(m.type)) newState = true;
    const p = pattern?.m;
    switch (m.type) {
      case 'params':
        params = m;
        newParams = true;
        break;
      case 'tempo':
        tempo = { at, m };
        break;
      case 'phrase':
        // a phrase stops a pattern
        pattern = null;
        phrase = m.phrase ? { at, m } : null;
        break;
      case 'stopPhrase':
        phrase = null;
        break;
      case 'panic':
        phrase = null;
        pattern = null;
        break;
      case 'pattern':
        // as the player: an unplayable loop is ignored, and a pattern starting stops a phrase (without a phraseEnd)
        if (!playable(m.loop)) break;
        phrase = null;
        pattern = {
          at,
          m: {
            start: m,
            loop: m.loop,
            next: undefined,
            // as the player reads it
            index:
              typeof m.index === 'number' && Number.isInteger(m.index) && m.index >= 0
                ? m.index
                : 0,
            muted: m.muted === true,
            backing: playableBacking(m.backing) ? m.backing : undefined,
            counted: false,
          },
        };
        break;
      case 'patternNext':
        if (p && (m.loop === null || playable(m.loop))) p.next = m.loop;
        break;
      case 'patternEdit':
        if (p && playable(m.loop)) {
          p.loop = m.loop;
          // the player drops a loop queued before the edit, which would undo it; an end stays queued
          if (p.next) p.next = undefined;
        }
        break;
      case 'patternMute':
        if (p) p.muted = m.muted === true;
        break;
      case 'patternBacking':
        if (p && playableBacking(m.backing)) p.backing = m.backing;
        break;
      case 'stopPattern':
        pattern = null;
        break;
      default:
        break;
    }
  }

  /** What a new synth is told: the params, then the rest in the order the page sent it. */
  function replay(): SynthMessage[] {
    const p = pattern;
    const rest: Kept<SynthMessage[]>[] = [];
    if (tempo) rest.push({ at: tempo.at, m: [tempo.m] });
    if (phrase) rest.push({ at: phrase.at, m: [phrase.m] });
    if (p) {
      // from the start of the loop playing now; still counting in, from the start as the page sent it
      const counted = p.m.counted;
      const start: StartPattern = {
        ...p.m.start,
        loop: p.m.loop,
        index: p.m.index,
        beat: counted ? 0 : p.m.start.beat,
        countIn: counted ? 0 : p.m.start.countIn,
        muted: p.m.muted,
        backing: p.m.backing,
      };
      rest.push({
        at: p.at,
        m: p.m.next === undefined ? [start] : [start, { type: 'patternNext', loop: p.m.next }],
      });
    }
    rest.sort((a, b) => a.at - b.at);
    return [...(params ? [params] : []), ...rest.flatMap((k) => k.m)];
  }

  /** A new synth, told what the old one had been told. False if making or telling it threw. */
  function fresh(): boolean {
    onReset();
    try {
      synth = make(sr, events);
      for (const m of replay()) synth.handle(m);
      return true;
    } catch {
      synth = null;
      return false;
    }
  }

  function reset(reason: ResetReason) {
    // a new synth that fails again within a second will most likely keep failing: unless new params came since, and
    // not over and over
    const soon = sinceReset >= 0 && sinceReset < sr;
    burst = soon ? burst + 1 : 1;
    stopped = soon && (!newParams || burst >= BURST);
    newParams = false;
    newState = false;
    resets++;
    sinceReset = 0;
    if (!stopped && !fresh()) stopped = true;
    onEvent({ type: 'allOff' });
    onEvent({ type: 'reset', reason, stopped });
  }

  /** Stopped, with new params waiting: a fresh synth for them, counted and reported like any reset. */
  function retry() {
    newParams = false;
    newState = false;
    resets++;
    sinceReset = 0;
    stopped = !fresh();
    onEvent({ type: 'reset', reason: 'retry', stopped });
  }

  function handle(m: SynthMessage) {
    // stopped, the messages are kept for the next try (see `process`)
    if (stopped) {
      remember(m);
      return;
    }
    try {
      synth!.handle(m);
    } catch {
      // not kept: a fresh synth told it would throw again
      reset('error');
      return;
    }
    remember(m);
  }

  function process(
    out: Float32Array,
    n: number,
    right?: Float32Array,
    backL?: Float32Array,
    backR?: Float32Array
  ) {
    let failed: ResetReason | null = null;
    if (!stopped) {
      try {
        synth!.process(out, n, right, backL, backR);
      } catch {
        failed = 'error';
      }
      if (!failed && !(finite(out, n) && finite(right, n) && finite(backL, n) && finite(backR, n)))
        failed = 'nonFinite';
    }
    if (stopped || failed) {
      out.fill(0, 0, n);
      right?.fill(0, 0, n);
      backL?.fill(0, 0, n);
      backR?.fill(0, 0, n);
    }
    if (sinceReset >= 0) sinceReset += n;
    // a new synth, after this block: it plays from the next, which is where the caller starts its count again
    if (failed) reset(failed);
    else if (stopped && (newParams || newState) && sinceReset >= sr * RETRY_SECONDS) retry();
  }

  /** Every one of the first `n` samples is a finite number (or there is no buffer). */
  function finite(b: Float32Array | undefined, n: number): boolean {
    if (b) for (let i = 0; i < n; i++) if (!Number.isFinite(b[i])) return false;
    return true;
  }

  // the first synth is made as createSynth would be: a throw here is the caller's to see
  synth = make(sr, events);

  return {
    handle,
    process,
    get resets() {
      return resets;
    },
  };
}
