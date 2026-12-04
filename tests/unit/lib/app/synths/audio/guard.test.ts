/**
 * The voice's guard (t-391): no sample that is not a finite number leaves the voice, and a synth that throws or puts
 * one out is made again and told what the page had told it, without resetting in a loop.
 *
 * @see lib/app/synths/audio/guard.ts
 */

import { describe, it, expect, vi } from 'vitest';

import {
  createSynth,
  type Synth,
  type SynthEvent,
  type SynthMessage,
} from '@/lib/app/synths/audio/dsp-core';
import { createGuardedSynth, type GuardedSynth } from '@/lib/app/synths/audio/guard';
import type { PatternLoop } from '@/lib/app/synths/audio/pattern-player';
import { monoParams, sameSamples, seeded } from '@/tests/unit/lib/app/synths/audio/render';

const SR = 1000;

/** What a stand-in synth does on each block: play 0.5, put out NaN, or throw. */
type Act = 'ok' | 'nan' | 'throw';

/** A stand-in synth that does what `acts` says, block by block (the last act repeats), and keeps what it was told. */
function stand(acts: Act[], opts: { throwOn?: SynthMessage['type'] } = {}) {
  const heard: SynthMessage[] = [];
  let block = 0;
  const synth: Synth = {
    handle: (m) => {
      if (m.type === opts.throwOn) throw new Error('bad message');
      heard.push(m);
    },
    process: (out, n, right, backL) => {
      const act = acts[Math.min(block++, acts.length - 1)];
      if (act === 'throw') throw new Error('bad block');
      const v = act === 'nan' ? NaN : 0.5;
      out.fill(v, 0, n);
      right?.fill(0.5, 0, n);
      backL?.fill(0.25, 0, n);
    },
  };
  return { synth, heard };
}

/** A guard over stand-in synths: the first behaves as `first`, every later one as `later`. */
function guarded(
  first: Act[],
  later: Act[] = ['ok'],
  opts: { throwOn?: SynthMessage['type'] } = {}
) {
  const made: ReturnType<typeof stand>[] = [];
  const events: SynthEvent[] = [];
  let resets = 0;
  const g = createGuardedSynth(
    SR,
    (e) => events.push(e),
    () => resets++,
    () => {
      const s = stand(made.length ? later : first, made.length ? {} : opts);
      made.push(s);
      return s.synth;
    }
  );
  /** One block of `n` samples, left and right. */
  const block = (n = 100) => {
    const out = new Float32Array(n);
    const right = new Float32Array(n);
    g.process(out, n, right);
    return { out, right };
  };
  return { g, made, events, block, onResets: () => resets };
}

const params: SynthMessage = { type: 'params', p: monoParams() };

describe('the voice guard', () => {
  it('passes a healthy synth through sample for sample', () => {
    /** 4800 samples of middle C from `s`, with the engine's randomness seeded the same each time. */
    const play = (make: () => Synth) => {
      const spy = vi.spyOn(Math, 'random').mockImplementation(seeded(7));
      try {
        const s = make();
        const out = new Float32Array(4800);
        s.handle({ type: 'params', p: monoParams() });
        s.handle({ type: 'noteOn', n: 60 });
        for (let at = 0; at < 4800; at += 128)
          s.process(out.subarray(at, at + 128), Math.min(128, 4800 - at));
        return out;
      } finally {
        spy.mockRestore();
      }
    };
    let g: GuardedSynth | null = null;
    const a = play(() => createSynth(48000, () => {}));
    const b = play(() => (g = createGuardedSynth(48000, () => {})));
    expect(sameSamples(a, b)).toBe(true);
    expect(a.some((x) => x !== 0)).toBe(true);
    expect(g!.resets).toBe(0);
  });

  it.each([
    ['puts out a sample that is not a number', 'nan', 'nonFinite'],
    ['throws', 'throw', 'error'],
  ] as const)(
    'sends a silent block where the synth %s, then plays again on a fresh one',
    (_what, act, reason) => {
      const { g, made, events, block, onResets } = guarded(['ok', act]);
      g.handle(params);
      expect(block().out[0]).toBe(0.5);
      const bad = block();
      expect(bad.out.every((x) => x === 0)).toBe(true);
      expect(bad.right.every((x) => x === 0)).toBe(true);
      expect(events).toEqual([{ type: 'reset', reason, stopped: false }]);
      expect(made).toHaveLength(2);
      expect(onResets()).toBe(1);
      expect(g.resets).toBe(1);
      expect(block().out[0]).toBe(0.5);
    }
  );

  it('silences the backing outputs too when one of them is not a number', () => {
    const made: ReturnType<typeof stand>[] = [];
    const g = createGuardedSynth(
      SR,
      () => {},
      undefined,
      () => {
        const s = stand(['ok']);
        const plain = s.synth.process;
        s.synth.process = (out, n, right, backL, backR) => {
          plain(out, n, right, backL, backR);
          if (made.length === 1) backR?.fill(Infinity, 0, n);
        };
        made.push(s);
        return s.synth;
      }
    );
    const out = new Float32Array(10);
    const right = new Float32Array(10);
    const backL = new Float32Array(10);
    const backR = new Float32Array(10);
    g.process(out, 10, right, backL, backR);
    for (const b of [out, right, backL, backR]) expect(b.every((x) => x === 0)).toBe(true);
    expect(g.resets).toBe(1);
  });

  it('remakes the synth when it throws on a message, and passes later ones to the fresh synth', () => {
    const { g, made, events } = guarded(['ok'], ['ok'], { throwOn: 'tempo' });
    g.handle(params);
    g.handle({ type: 'tempo', bpm: 120 });
    expect(events).toEqual([{ type: 'reset', reason: 'error', stopped: false }]);
    g.handle({ type: 'noteOn', n: 60 });
    expect(made[1].heard.map((m) => m.type)).toEqual(['params', 'tempo', 'noteOn']);
  });

  /** A guard over stand-in synths whose first one fails on its first block; the events go to `emit`. */
  function replayed() {
    const made: ReturnType<typeof stand>[] = [];
    let emit: (e: SynthEvent) => void = () => {};
    const g = createGuardedSynth(
      SR,
      () => {},
      undefined,
      (_sr, onEvent) => {
        emit = onEvent;
        const s = stand(made.length ? ['ok'] : ['nan']);
        made.push(s);
        return s.synth;
      }
    );
    /** Fail the first synth, and say what the second was told. */
    const after = () => {
      g.process(new Float32Array(10), 10);
      return made[1].heard;
    };
    return { g, after, emit: (e: SynthEvent) => emit(e) };
  }
  const loopA = { notes: [[0, 60, 0.5]], beats: 4 } as unknown as PatternLoop;
  const loopB = { notes: [[0, 62, 0.5]], beats: 4 } as unknown as PatternLoop;
  const loopC = { notes: [[0, 64, 0.5]], beats: 4 } as unknown as PatternLoop;
  const phrase = {
    type: 'phrase',
    phrase: { evs: [], beats: 4, loop: true },
  } as unknown as SynthMessage;
  const loopEvent = (index: number, start = true): SynthEvent => ({
    type: 'loop',
    index,
    start,
    beat: 0,
    beats: 4,
    bpm: 100,
    frame: 0,
  });

  it('tells a fresh synth the latest params, then the rest in the order the page sent it, but no notes', () => {
    const { g, after } = replayed();
    const later: SynthMessage = { type: 'params', p: monoParams({ volume: 0.3 }) };
    [
      params,
      { type: 'tempo', bpm: 90 },
      { type: 'pattern', loop: loopA, bpm: 100, run: 3 },
      { type: 'noteOn', n: 60 },
      { type: 'tempo', bpm: 140 },
      later,
      { type: 'noteOff', n: 60 },
    ].forEach((m) => g.handle(m as SynthMessage));
    // the tempo set after the pattern started comes after it, so the pattern plays at 140, as the page shows
    expect(after()).toEqual([
      later,
      {
        type: 'pattern',
        loop: loopA,
        bpm: 100,
        run: 3,
        index: 0,
        beat: 0,
        countIn: 0,
        muted: false,
        backing: undefined,
      },
      { type: 'tempo', bpm: 140 },
    ]);
  });

  it('puts a tempo sent before the pattern before it, so the pattern’s own tempo stands', () => {
    const { g, after } = replayed();
    g.handle({ type: 'tempo', bpm: 90 });
    g.handle({ type: 'pattern', loop: loopA, bpm: 120 });
    expect(after().map((m) => m.type)).toEqual(['tempo', 'pattern']);
  });

  it('plays the pattern from the loop playing now, with its edits, mute, backing and the loop queued after it', () => {
    const { g, after, emit } = replayed();
    const backing = { click: true, drums: null };
    g.handle({ type: 'pattern', loop: loopA, bpm: 100, countIn: 4, beat: 2 });
    emit(loopEvent(0));
    // loop 1 is queued, then starts; loop 2 is queued; loop 1 is edited, muted and given a click
    g.handle({ type: 'patternNext', loop: loopB });
    emit(loopEvent(1));
    emit(loopEvent(1, false));
    g.handle({ type: 'patternNext', loop: loopC });
    const edited = { ...loopB, beats: 8 };
    g.handle({ type: 'patternEdit', loop: edited });
    g.handle({ type: 'patternMute', muted: true });
    g.handle({ type: 'patternBacking', backing });
    expect(after()).toEqual([
      {
        type: 'pattern',
        loop: edited,
        bpm: 100,
        index: 1,
        beat: 0,
        countIn: 0,
        muted: true,
        backing,
      },
      { type: 'patternNext', loop: loopC },
    ]);
  });

  it('keeps one pattern however long it plays: what it replays does not grow loop by loop', () => {
    const { g, after, emit } = replayed();
    g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    for (let i = 1; i <= 500; i++) {
      g.handle({ type: 'patternNext', loop: i % 2 ? loopB : loopA });
      emit(loopEvent(i));
    }
    const told = after();
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({ type: 'pattern', index: 500, loop: loopA });
  });

  it.each([
    ['stopPattern', [{ type: 'stopPattern' }], ['phrase']],
    ['stopPhrase', [{ type: 'stopPhrase' }], ['pattern']],
    ['a phrase of null', [{ type: 'phrase', phrase: null }], []],
    ['a panic (the engine’s suspend)', [{ type: 'panic' }], []],
  ] as const)('forgets what %s stops', (_what, msgs, left) => {
    const { g, after } = replayed();
    g.handle(phrase);
    g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    msgs.forEach((m) => g.handle(m));
    expect(after().map((m) => m.type)).toEqual(left);
  });

  it('forgets a pattern a new phrase stopped, and one or a phrase that ended by itself', () => {
    const a = replayed();
    a.g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    a.g.handle(phrase);
    expect(a.after().map((m) => m.type)).toEqual(['phrase']);
    const b = replayed();
    b.g.handle(phrase);
    b.g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    b.emit({ type: 'phraseEnd' });
    b.emit({ type: 'patternEnd' });
    expect(b.after()).toEqual([]);
  });

  it('keeps no pattern edits when no pattern plays', () => {
    const { g, after } = replayed();
    [
      { type: 'patternNext', loop: loopA },
      { type: 'patternEdit', loop: loopA },
      { type: 'patternMute', muted: true },
      { type: 'patternBacking', backing: { click: true, drums: null } },
    ].forEach((m) => g.handle(m as SynthMessage));
    expect(after()).toEqual([]);
  });

  it('stays silent, without remaking in a loop, when a fresh synth fails again within a second', () => {
    const { g, made, events, block } = guarded(['nan'], ['nan']);
    g.handle(params);
    block();
    expect(events.at(-1)).toEqual({ type: 'reset', reason: 'nonFinite', stopped: false });
    block();
    expect(events.at(-1)).toEqual({ type: 'reset', reason: 'nonFinite', stopped: true });
    expect(made).toHaveLength(2);
    for (let i = 0; i < 30; i++) expect(block().out.every((x) => x === 0)).toBe(true);
    // no more synths, no more events, and other messages wait
    g.handle({ type: 'noteOn', n: 60 });
    expect(made).toHaveLength(2);
    expect(events).toHaveLength(2);
  });

  it('tries again on a fresh synth when new params arrive after it stopped', () => {
    const events: SynthEvent[] = [];
    const made: ReturnType<typeof stand>[] = [];
    // the first two synths put out NaN; the third, made for the new params, plays
    const g = createGuardedSynth(
      SR,
      (e) => events.push(e),
      undefined,
      () => {
        const s = stand(made.length < 2 ? ['nan'] : ['ok']);
        made.push(s);
        return s.synth;
      }
    );
    const block = () => {
      const out = new Float32Array(100);
      g.process(out, 100);
      return out;
    };
    g.handle(params);
    block();
    block();
    expect(events.at(-1)).toMatchObject({ stopped: true });
    expect(block().every((x) => x === 0)).toBe(true);
    const fixed: SynthMessage = { type: 'params', p: monoParams({ volume: 0.2 }) };
    g.handle(fixed);
    expect(made).toHaveLength(3);
    expect(made[2].heard).toEqual([fixed]);
    expect(block()[0]).toBe(0.5);
    expect(events).toHaveLength(2);
  });

  it('resets again, rather than stopping, when new params came since the last reset', () => {
    const { g, events, block } = guarded(['nan'], ['nan', 'ok']);
    g.handle(params);
    block();
    g.handle({ type: 'params', p: monoParams({ volume: 0.4 }) });
    block();
    expect(events).toEqual([
      { type: 'reset', reason: 'nonFinite', stopped: false },
      { type: 'reset', reason: 'nonFinite', stopped: false },
    ]);
    // with no new params, the next fault within a second stops it
    block();
    expect(events.at(-1)).toEqual({ type: 'reset', reason: 'nonFinite', stopped: true });
  });

  it('resets again, rather than stopping, when the next fault comes more than a second later', () => {
    const { g, events, block } = guarded(['nan'], [...Array<Act>(11).fill('ok'), 'nan']);
    g.handle(params);
    block();
    // 11 good blocks of 100 samples: 1.1 s at this rate
    for (let i = 0; i < 12; i++) block();
    expect(events).toEqual([
      { type: 'reset', reason: 'nonFinite', stopped: false },
      { type: 'reset', reason: 'nonFinite', stopped: false },
    ]);
  });

  it('reports the voice stopped when the new synth throws on what it is told, or cannot be made', () => {
    for (const how of ['replay', 'make'] as const) {
      const events: SynthEvent[] = [];
      let made = 0;
      const g = createGuardedSynth(
        SR,
        (e) => events.push(e),
        undefined,
        () => {
          made++;
          if (made === 1) return stand(['nan']).synth;
          if (how === 'make') throw new Error('cannot make');
          return stand(['ok'], { throwOn: 'params' }).synth;
        }
      );
      g.handle(params);
      const out = new Float32Array(10);
      g.process(out, 10);
      expect(events).toEqual([{ type: 'reset', reason: 'nonFinite', stopped: true }]);
      g.process(out.fill(1), 10);
      expect(out.every((x) => x === 0)).toBe(true);
      // new params that cannot be played either: one try, reported
      g.handle({ type: 'params', p: monoParams({ volume: 0.4 }) });
      expect(made).toBe(3);
      expect(events.at(-1)).toEqual({ type: 'reset', reason: 'error', stopped: true });
    }
  });

  it('gives new params sent while stopped one try, not two', () => {
    const { g, made, events, block } = guarded(['nan'], ['nan']);
    g.handle(params);
    block();
    block();
    expect(events.at(-1)).toMatchObject({ stopped: true });
    g.handle({ type: 'params', p: monoParams({ volume: 0.4 }) });
    expect(made).toHaveLength(3);
    block();
    expect(events.at(-1)).toEqual({ type: 'reset', reason: 'nonFinite', stopped: true });
    expect(made).toHaveLength(3);
  });
});
