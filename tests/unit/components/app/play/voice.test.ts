// @vitest-environment happy-dom

/**
 * What the engine is told to play a patch away from its synth's page (`f-play-anywhere` t-479), with real definitions and
 * a stand-in engine.
 *
 * @see components/app/play/voice.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  hush,
  panelParams,
  playTune,
  setEffects,
  shortPhrase,
  silence,
  turnPanel,
} from '@/components/app/play/voice';
import { importPhrase } from '@/lib/app/sequencer/import';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import type { SynthMessage } from '@/lib/app/synths/audio/dsp-core';
import type { Engine } from '@/lib/app/synths/audio/engine';
import { FX_DEFAULT } from '@/lib/app/synths/audio/fx';
import { getSynthDef } from '@/lib/app/synths/defs';
import { presetState } from '@/lib/app/synths/lib/patch';

const sent: SynthMessage[] = [];
const setFx = vi.fn();
const engine: Engine = {
  send: (m: SynthMessage) => sent.push(m),
  setFx,
  running: true,
  resting: false,
  rest: () => {
    engine.resting = true;
    sent.push({ type: 'panic' });
  },
} as unknown as Engine;
const def = getSynthDef('model-d')!;
const panel = presetState(def, null);
const phrase = { bpm: 96, loop: false, steps: [[0, 48, 1]] as [number, number, number][] };
const kinds = () => sent.map((m) => m.type);
const last = <T extends SynthMessage['type']>(type: T) =>
  sent.filter((m): m is Extract<SynthMessage, { type: T }> => m.type === type).at(-1);

beforeEach(() => {
  sent.length = 0;
  engine.resting = false;
  setFx.mockClear();
});

describe('playTune', () => {
  it('clears what was sounding, sets the panel, then plays the riff round and round', () => {
    playTune(def, panel, { phrase, pattern: null }, engine);
    expect(kinds()).toEqual(['panic', 'params', 'phrase']);
    expect(last('params')?.p).toEqual(panelParams(def, panel));
    // Its own `loop: false` is for the synth's page: a card plays until it is stopped.
    expect(last('phrase')?.phrase).toEqual({ ...phrase, loop: true });
  });

  it('plays a whole pattern, every part of its chain, as one loop', () => {
    const one = importPhrase({ ...phrase, loop: true });
    const quiet = { ...one.parts[0], steps: one.parts[0].steps.map((s) => ({ ...s, on: false })) };
    const pattern = { ...one, parts: [one.parts[0], quiet], chain: [0, 1, 0] } as Pattern;
    playTune(def, panel, { phrase, pattern }, engine);
    expect(kinds()).toEqual(['panic', 'params', 'pattern']);
    const sentLoop = last('pattern');
    expect(sentLoop?.bpm).toBe(96);
    const part = sentLoop!.loop.beats / 3;
    expect(sentLoop?.loop.notes.map(([beat]) => beat)).toEqual([0, part * 2]);
  });

  it('plays at the tempo knob of a synth that has one', () => {
    const crave = getSynthDef('crave')!;
    const at = presetState(crave, null);
    playTune(crave, at, { phrase: { ...phrase, bpm: 1 }, pattern: null }, engine);
    expect(last('phrase')?.phrase?.bpm).toBeGreaterThan(1);
  });

  it('stops nothing where the panel can’t be worked out', () => {
    const broken = {
      ...def,
      toEngine: () => {
        throw new Error('no');
      },
    };
    expect(() => playTune(broken, panel, { phrase, pattern: null }, engine)).toThrow('no');
    expect(sent).toEqual([]);
  });
});

it('turnPanel moves the voice under what is playing, without starting it again', () => {
  turnPanel(def, panel, { phrase, pattern: null }, engine);
  expect(kinds()).toEqual(['params']);
});

it('a panel put on after silence stays silent until it is played', () => {
  silence(engine);
  turnPanel(def, panel, null, engine);
  expect(kinds()).toEqual(['panic', 'params', 'panic']);
  expect(engine.resting).toBe(true);
});

it('hush leaves nothing heard, with the panel’s settings ready for the next note, which wakes it', () => {
  hush(def, panel, engine);
  expect(kinds()).toEqual(['panic', 'params', 'panic']);
  expect(engine.resting).toBe(true);
});

it('shortPhrase is what the Default patch plays, and is something', () => {
  expect(shortPhrase(def).steps.length).toBeGreaterThan(0);
});

it('setEffects puts the rack as a patch has it, and off for one with none', () => {
  setEffects({ on: true } as never, engine);
  expect(setFx.mock.calls[0][0]).toMatchObject({ on: true });
  setEffects(null, engine);
  expect(setFx).toHaveBeenLastCalledWith(FX_DEFAULT);
});
