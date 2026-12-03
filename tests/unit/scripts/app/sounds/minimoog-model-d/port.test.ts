/**
 * The port of the Model D's sounds onto the Minimoog Model D (t-386): which sounds it leaves out and why, and how it maps
 * the ones it keeps. Each case is a small hand-written spec, so a rule shows up here by name.
 *
 * @see scripts/app/sounds/minimoog-model-d/port.ts
 */
import { describe, expect, it } from 'vitest';
import type { SoundSpec, StepSpec } from '@/scripts/app/sounds/lesson-writer';
import { portModelD, portProblem } from '@/scripts/app/sounds/minimoog-model-d/port';

const step = (over: Partial<StepSpec> = {}): StepSpec => ({
  title: 'Set it',
  module: 'osc',
  why: 'Because.',
  ...over,
});
const sound = (over: Partial<SoundSpec> = {}): SoundSpec => ({
  id: 's',
  name: 'Sound',
  ref: 'A sound',
  artist: 'Synth-pop',
  tags: ['bass'],
  level: 1,
  blurb: 'A blurb.',
  how: 'How it works.',
  bpm: 100,
  steps: [step({ set: { 'osc1.wave': 'saw' } })],
  context: {},
  tweaks: [],
  ...over,
});

describe('portProblem', () => {
  it('passes a sound that uses only what both panels have', () => {
    expect(portProblem(sound())).toBeNull();
  });

  it('refuses MOD DEPTH above 0, the high-pass mode and cables', () => {
    expect(portProblem(sound({ steps: [step({ set: { 'mod.depth': 3 } })] }))).toBe('mod.depth 3');
    expect(portProblem(sound({ steps: [step({ set: { 'filter.mode': 'hp' } })] }))).toBe(
      'filter.mode hp'
    );
    expect(portProblem(sound({ steps: [step({ cables: [['j.main', 'j.ext']] })] }))).toBe('cables');
    expect(portProblem(sound({ steps: [step({ unplug: [['j.main', 'j.ext']] })] }))).toBe('cables');
  });

  it('refuses the two decay switches set apart, by the end of the lesson', () => {
    expect(portProblem(sound({ steps: [step({ set: { 'env.filterDecay': false } })] }))).toBe(
      'decays apart'
    );
    expect(
      portProblem(
        sound({
          steps: [
            step({ set: { 'env.filterDecay': false } }),
            step({ set: { 'env.loudDecay': false } }),
          ],
        })
      )
    ).toBeNull();
  });

  it('refuses a TUNE or FREQUENCY past the Minimoog’s range', () => {
    expect(portProblem(sound({ steps: [step({ set: { 'ctl.tune': -2.5 } })] }))).toBe(
      'ctl.tune out of range'
    );
    expect(portProblem(sound({ steps: [step({ set: { 'osc3.freq': 7.5 } })] }))).toBe(
      'osc3.freq out of range'
    );
  });

  it('refuses a tweak on a control the Minimoog lacks', () => {
    expect(portProblem(sound({ tweaks: [{ id: 'mod.depth', try: 'Up', hear: 'More' }] }))).toBe(
      'tweak on mod.depth'
    );
  });

  it('refuses words the Minimoog’s panel would make untrue, switch labels in capitals only', () => {
    expect(portProblem(sound({ how: 'Turn MOD DEPTH up.' }))).toBe('says "MOD DEPTH"');
    expect(portProblem(sound({ blurb: 'Made on the Behringer.' }))).toBe('says "Behringer"');
    expect(portProblem(sound({ how: 'Patch a cable across.' }))).toBe('says "cable"');
    // the DECAY TIME knob, which the Minimoog has
    expect(portProblem(sound({ how: 'A long loudness decay.' }))).toBeNull();
  });

  it('ignores a note on a dropped control, which goes with it', () => {
    const s = sound({
      steps: [step({ set: { 'mod.depth': 0 }, notes: { 'mod.depth': 'MOD DEPTH stays at 0.' } })],
    });
    expect(portProblem(s)).toBeNull();
  });
});

describe('portModelD', () => {
  it('leaves out what cannot port, keeping the order of the rest', () => {
    const out = portModelD([
      sound({ id: 'a' }),
      sound({ id: 'b', how: 'MOD DEPTH up.' }),
      sound({ id: 'c' }),
    ]);
    expect(out.map((s) => s.id)).toEqual(['a', 'c']);
  });

  it('drops MOD DEPTH, FILTER MODE and FILTER DECAY, and renames LOUD DECAY to DECAY', () => {
    const [out] = portModelD([
      sound({
        steps: [
          step({
            module: 'env',
            set: {
              'mod.depth': 0,
              'filter.mode': 'lp',
              'env.filterDecay': true,
              'env.loudDecay': true,
              'aenv.decay': 3,
            },
            notes: { 'env.loudDecay': 'rings on', 'mod.depth': 'off' },
          }),
        ],
        context: { 'env.loudDecay': 'the release', 'mod.depth': 'none' },
        tweaks: [{ id: 'env.loudDecay', try: 'Switch it off', hear: 'Stops dead' }],
      }),
    ]);
    expect(out.steps[0].set).toEqual({ 'env.decay': true, 'aenv.decay': 3 });
    expect(out.steps[0].notes).toEqual({ 'env.decay': 'rings on' });
    expect(out.context).toEqual({ 'env.decay': 'the release' });
    expect(out.tweaks).toEqual([{ id: 'env.decay', try: 'Switch it off', hear: 'Stops dead' }]);
  });

  it('drops a step left with nothing to set or say', () => {
    const [out] = portModelD([
      sound({
        steps: [step({ set: { 'osc1.wave': 'saw' } }), step({ why: '', set: { 'mod.depth': 0 } })],
      }),
    ]);
    expect(out.steps).toHaveLength(1);
  });

  it('prints the Minimoog’s names for the panel in the prose', () => {
    const [out] = portModelD([
      sound({
        how: 'Set MOD MIX, OSC 3 CONTROL and EXT IN VOLUME, then MAIN OUT; MAIN OUTPUT stays.',
        steps: [step({ set: { 'osc1.wave': 'saw' }, listen: 'MOD MIX moves it.' })],
      }),
    ]);
    expect(out.how).toBe(
      'Set MODULATION MIX, OSC. 3 CONTROL and EXTERNAL INPUT VOLUME, then MAIN OUTPUT; MAIN OUTPUT stays.'
    );
    expect(out.steps[0].listen).toBe('MODULATION MIX moves it.');
  });
});
