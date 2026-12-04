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
import { BURST, createGuardedSynth, type GuardedSynth } from '@/lib/app/synths/audio/guard';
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
    (e) => void (e.type !== 'allOff' && events.push(e)),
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

  it('tells the page the keys were let go when it resets, and does not tell a fresh synth the notes', () => {
    const all: SynthEvent[] = [];
    const made: ReturnType<typeof stand>[] = [];
    const g = createGuardedSynth(
      SR,
      (e) => all.push(e),
      undefined,
      () => {
        const s = stand(made.length ? ['ok'] : ['nan']);
        made.push(s);
        return s.synth;
      }
    );
    g.handle(params);
    g.handle({ type: 'noteOn', n: 60 });
    g.process(new Float32Array(10), 10);
    expect(all).toEqual([
      { type: 'allOff' },
      { type: 'reset', reason: 'nonFinite', stopped: false },
    ]);
    expect(made[1].heard).toEqual([params]);
  });

  it('does not keep a message the synth threw on, so a fresh synth is not broken by it again', () => {
    const { g, made, events } = guarded(['ok'], ['ok'], { throwOn: 'pattern' });
    g.handle(params);
    g.handle({
      type: 'pattern',
      loop: { notes: [[0, 60, 0.5]], beats: 1 },
      bpm: 100,
    });
    expect(events).toEqual([{ type: 'reset', reason: 'error', stopped: false }]);
    expect(made[1].heard).toEqual([params]);
  });

  it('tries again when stopped and a pattern or phrase is started or stopped, not only on new params', () => {
    const { g, made, events, block } = guarded(['nan'], ['nan', 'ok']);
    g.handle(params);
    g.handle({
      type: 'pattern',
      loop: { notes: [[0, 60, 0.5]], beats: 1 },
      bpm: 100,
    });
    block();
    block();
    expect(events.at(-1)).toMatchObject({ stopped: true });
    for (let i = 0; i < 5; i++) block();
    expect(made).toHaveLength(2);
    // Stop: worth a try (on the next block past a quarter second), without the pattern
    g.handle({ type: 'stopPattern' });
    block();
    expect(made).toHaveLength(3);
    expect(made[2].heard).toEqual([params]);
    expect(events.at(-1)).toEqual({ type: 'reset', reason: 'retry', stopped: false });
  });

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
    // the tempo it threw on is not passed on again
    expect(made[1].heard.map((m) => m.type)).toEqual(['params', 'noteOn']);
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
    const told = after();
    expect(told.map((m) => m.type)).toEqual(['params', 'pattern', 'tempo']);
    expect(told[0]).toBe(later);
    expect(told[1]).toMatchObject({ loop: loopA, bpm: 100, run: 3, index: 0 });
    expect(told[2]).toEqual({ type: 'tempo', bpm: 140 });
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
    // loop 1 is queued, then starts; it is edited, muted and given a click; then loop 2 is queued
    g.handle({ type: 'patternNext', loop: loopB });
    emit(loopEvent(1));
    emit(loopEvent(1, false));
    const edited = { ...loopB, beats: 8 };
    g.handle({ type: 'patternEdit', loop: edited });
    g.handle({ type: 'patternMute', muted: true });
    g.handle({ type: 'patternBacking', backing });
    g.handle({ type: 'patternNext', loop: loopC });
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

  it('drops a loop queued before an edit, as the player does, but keeps a queued end', () => {
    const a = replayed();
    a.g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    a.g.handle({ type: 'patternNext', loop: loopB });
    a.g.handle({ type: 'patternEdit', loop: loopC });
    // the edited loop plays on at the turn, not the one queued before the edit
    a.emit(loopEvent(1));
    expect(a.after()).toEqual([
      expect.objectContaining({ type: 'pattern', loop: loopC, index: 1 }),
    ]);
    const b = replayed();
    b.g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    b.g.handle({ type: 'patternNext', loop: null });
    b.g.handle({ type: 'patternEdit', loop: loopC });
    expect(b.after().at(-1)).toEqual({ type: 'patternNext', loop: null });
  });

  it('keeps a count-in, and the beat to start from, until the first loop has started', () => {
    const { g, after } = replayed();
    g.handle({ type: 'pattern', loop: loopA, bpm: 100, countIn: 4, beat: 2 });
    expect(after()).toEqual([expect.objectContaining({ countIn: 4, beat: 2, index: 0 })]);
  });

  it('ignores what the player would ignore: an unplayable loop, edit, next loop or backing', () => {
    const { g, after } = replayed();
    const empty = { notes: [], beats: 0 } as unknown as PatternLoop;
    const backing = { click: true, drums: null };
    g.handle({ type: 'pattern', loop: loopA, bpm: 100, backing });
    g.handle({ type: 'pattern', loop: empty, bpm: 90 });
    g.handle({ type: 'patternEdit', loop: empty });
    g.handle({ type: 'patternNext', loop: empty });
    g.handle({ type: 'patternBacking', backing: { nonsense: 1 } } as unknown as SynthMessage);
    expect(after()).toEqual([expect.objectContaining({ loop: loopA, bpm: 100, backing })]);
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
    ['stopPattern', [{ type: 'stopPattern' }], []],
    ['a phrase of null', [{ type: 'phrase', phrase: null }], []],
    ['a panic (the engine’s suspend)', [{ type: 'panic' }], []],
  ] as const)('forgets what %s stops', (_what, msgs, left) => {
    const { g, after } = replayed();
    g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    msgs.forEach((m) => g.handle(m));
    expect(after().map((m) => m.type)).toEqual(left);
  });

  it.each([
    ['stopPhrase', [{ type: 'stopPhrase' }], []],
    ['a panic', [{ type: 'panic' }], []],
    ['nothing', [], ['phrase']],
  ] as const)('forgets a phrase when %s stops it', (_what, msgs, left) => {
    const { g, after } = replayed();
    g.handle(phrase);
    msgs.forEach((m) => g.handle(m));
    expect(after().map((m) => m.type)).toEqual(left);
  });

  it('forgets a phrase a pattern stopped, which sends no phraseEnd', () => {
    const { g, after } = replayed();
    g.handle(phrase);
    g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    g.handle({ type: 'stopPattern' });
    expect(after()).toEqual([]);
  });

  it('forgets a pattern a new phrase stopped, and one or a phrase that ended by itself', () => {
    const a = replayed();
    a.g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    a.g.handle(phrase);
    expect(a.after().map((m) => m.type)).toEqual(['phrase']);
    const b = replayed();
    b.g.handle(phrase);
    b.emit({ type: 'phraseEnd' });
    expect(b.after()).toEqual([]);
    const c = replayed();
    c.g.handle({ type: 'pattern', loop: loopA, bpm: 100 });
    c.emit({ type: 'patternEnd' });
    expect(c.after()).toEqual([]);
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
      (e) => void (e.type !== 'allOff' && events.push(e)),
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
    // tried at the end of the block that passes a quarter second (250 samples) since the stop, so the new synth plays
    // from the next: the fourth block since, of which one played silent before the params came
    const outs = [block(), block(), block()];
    expect(outs.map((o) => o[0])).toEqual([0, 0, 0.5]);
    expect(made).toHaveLength(3);
    expect(made[2].heard).toEqual([fixed]);
    expect(events.at(-1)).toEqual({ type: 'reset', reason: 'retry', stopped: false });
    expect(g.resets).toBe(3);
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
        (e) => void (e.type !== 'allOff' && events.push(e)),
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
      // new params that cannot be played either: one try, a quarter second on, reported
      g.handle({ type: 'params', p: monoParams({ volume: 0.4 }) });
      for (let i = 0; i < 30; i++) g.process(out, 10);
      expect(made).toBe(3);
      expect(events.at(-1)).toEqual({ type: 'reset', reason: 'retry', stopped: true });
      expect(events).toHaveLength(2);
    }
  });

  it('gives new params sent while stopped one try, not two', () => {
    const { g, made, events, block } = guarded(['nan'], ['nan']);
    g.handle(params);
    block();
    block();
    expect(events.at(-1)).toMatchObject({ stopped: true });
    g.handle({ type: 'params', p: monoParams({ volume: 0.4 }) });
    // the retry comes at the end of the block that passes a quarter second (the third here); that synth fails on its
    // first block
    block();
    block();
    expect(made).toHaveLength(2);
    block();
    expect(made).toHaveLength(3);
    block();
    expect(events.slice(-2)).toEqual([
      { type: 'reset', reason: 'retry', stopped: false },
      { type: 'reset', reason: 'nonFinite', stopped: true },
    ]);
    for (let i = 0; i < 10; i++) block();
    expect(made).toHaveLength(3);
  });

  it('stops after a burst of resets, however often new params come, and retries at most every quarter second', () => {
    const { g, made, events, block } = guarded(['nan'], ['nan']);
    // a knob dragged through a range that breaks the synth: new params before every block
    for (let i = 0; i < 40; i++) {
      g.handle({ type: 'params', p: monoParams({ volume: i / 40 }) });
      block(25);
    }
    // 40 blocks of 25 samples is one second: four resets to the burst, then a try every 250 samples
    expect(events.slice(0, BURST).map((e) => e.type === 'reset' && e.stopped)).toEqual([
      false,
      false,
      false,
      true,
    ]);
    expect(made.length).toBeLessThanOrEqual(BURST + 1 + 3);
    expect(events.length).toBeLessThanOrEqual(BURST + 2 * 3);
  });
});
