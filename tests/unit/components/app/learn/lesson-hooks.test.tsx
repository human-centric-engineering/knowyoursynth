// @vitest-environment happy-dom

/**
 * The lesson's two hooks on their own (`f-learn` t-376): the definition's fetch, which answers only for the synth
 * asked about and ignores a fetch it no longer needs; and the engine, which plays nothing without a synth and reports
 * what the engine refused.
 *
 * @see components/app/learn/use-lesson-synth.ts
 * @see components/app/learn/use-lesson-engine.ts
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';

const { engine, loadSynthDef } = vi.hoisted(() => {
  const engine = {
    running: false,
    resume: vi.fn(async () => undefined),
    send: vi.fn(),
    setFx: vi.fn(),
    rest: vi.fn(() => {
      engine.send({ type: 'panic' });
    }),
  };
  return { engine, loadSynthDef: vi.fn() };
});
vi.mock('@/components/app/synth/engine', () => ({ getEngine: () => engine }));
vi.mock('@/lib/app/synths/defs/load', () => ({ loadSynthDef }));

import { useLessonEngine } from '@/components/app/learn/use-lesson-engine';
import { useLessonSynth } from '@/components/app/learn/use-lesson-synth';
import { meterStore } from '@/components/app/synth/stores';
import { getSynthDef, type AppSynthDef } from '@/lib/app/synths/defs';

const modelD = getSynthDef('model-d') as AppSynthDef;

beforeEach(() => {
  engine.running = false;
  engine.send.mockReset();
  engine.resume.mockReset();
});
afterEach(cleanup);

describe('useLessonSynth', () => {
  it('answers for the synth asked about, and drops a fetch it no longer needs', async () => {
    const waiting: Record<string, (d: AppSynthDef) => void> = {};
    loadSynthDef.mockImplementation(
      (id: string) => new Promise<AppSynthDef>((r) => (waiting[id] = r))
    );
    const { result, rerender, unmount } = renderHook(({ id }) => useLessonSynth(id), {
      initialProps: { id: 'model-d' },
    });
    expect(result.current).toEqual({ def: null, failed: false });
    await act(async () => waiting['model-d'](modelD));
    expect(result.current.def).toBe(modelD);

    // Another synth: nothing until its own definition arrives.
    rerender({ id: 'pro-1' });
    expect(result.current).toEqual({ def: null, failed: false });
    unmount();
    // Arriving after the lesson has gone changes nothing (and warns of nothing).
    await act(async () => waiting['pro-1'](modelD));
  });

  it('ignores a failure for a synth it has moved on from', async () => {
    let fail: (e: Error) => void = () => undefined;
    loadSynthDef.mockImplementation(() => new Promise((_, reject) => (fail = reject)));
    const { result, unmount } = renderHook(() => useLessonSynth('model-d'));
    unmount();
    await act(async () => fail(new Error('chunk lost')));
    expect(result.current).toEqual({ def: null, failed: false });
  });
});

describe('useLessonEngine', () => {
  it('plays nothing before the synth is here', async () => {
    const { result } = renderHook(() => useLessonEngine(null, {}, [], 0));
    act(() => result.current.noteOn(60));
    await act(() =>
      result.current.play({ bpm: 60, loop: false, steps: [] }, { values: {}, cables: [] })
    );
    expect(engine.send).not.toHaveBeenCalled();
    expect(result.current.audio).toBe('off');
  });

  it('starts on when the sound is already on, and says so once asked', async () => {
    engine.running = true;
    meterStore.set((m) => ({ ...m, power: false }));
    const { result } = renderHook(() => useLessonEngine(modelD, modelD.init, [], 0.5));
    expect(result.current.audio).toBe('on');
    // Dry, whatever a synth page left on the rack.
    expect(engine.setFx).toHaveBeenCalledWith(expect.objectContaining({ on: false }));
    await act(async () => {
      expect(await result.current.ensureAudio()).toBe(true);
    });
    // Started by a gesture after a refused start: the meters count it as on, so the envelope's dot shows.
    expect(meterStore.get().power).toBe(true);
    const params = engine.send.mock.calls.map(
      ([m]) => m as { type: string; p?: { wheel: number } }
    );
    expect(params.find((m) => m.type === 'params')?.p?.wheel).toBe(0.5);
  });

  it('reports a refusal that is not an Error as its text, and a failed start', async () => {
    engine.send.mockImplementation((m: { type: string }) => {
      // A definition's `toEngine` can throw anything: this is the branch for one that is not an Error.
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      if (m.type === 'params') throw 'no voice';
    });
    engine.resume.mockRejectedValueOnce(new Error('not allowed'));
    const { result } = renderHook(() => useLessonEngine(modelD, modelD.init, [], 0));
    expect(result.current.error).toBe('no voice');
    await act(async () => {
      expect(await result.current.ensureAudio()).toBe(false);
    });
    await waitFor(() => expect(result.current.audio).toBe('error'));
  });

  it('plays nothing for a lesson that went while sound was starting', async () => {
    let started: () => void = () => undefined;
    engine.resume.mockImplementation(
      () => new Promise<undefined>((r) => (started = () => r(undefined)))
    );
    const { result, unmount } = renderHook(() => useLessonEngine(modelD, modelD.init, [], 0));
    let playing: Promise<void> = Promise.resolve();
    act(() => {
      playing = result.current.play(
        { bpm: 60, loop: false, steps: [[0, 48, 1]] },
        { values: modelD.init, cables: [] }
      );
    });
    unmount();
    await act(async () => {
      started();
      await playing;
    });
    const types = engine.send.mock.calls.map(([m]) => (m as { type: string }).type);
    expect(types).toContain('panic');
    expect(types).not.toContain('phrase');
  });
});
