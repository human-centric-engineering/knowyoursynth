/**
 * Dest `envAmt` (t-363): a signal there adds to the filter's `envAmt`, in octaves, as the Grandmother's ENV AMT IN and
 * the Model 15's ENV AMT input add to their knob. Proved sample for sample: a constant routed to it is the same as
 * turning the knob by as much, and the Grandmother's and Model 15's jacks are mapped to it at the knob's full reach and
 * explained as changing the envelope's sweep.
 *
 * @see lib/app/synths/audio/dsp-core.ts
 */

import { describe, it, expect } from 'vitest';

import type { EngineParams, EngineRoute } from '@/lib/app/synths/contract';
import grandmother from '@/lib/app/synths/defs/grandmother';
import { explainCable } from '@/lib/app/synths/lib/explain';
import model15 from '@/lib/app/synths/defs/model-15';
import { monoParams, render, sameSamples } from '@/tests/unit/lib/app/synths/audio/render';

/** The plain voice with its filter envelope at `envAmt` octaves and `routes` patched. */
function voice(envAmt: number, routes: EngineRoute[] = []): Float32Array {
  const base = monoParams();
  const p: EngineParams = { ...base, filter: { ...base.filter, envAmt }, routes };
  return render(p).out;
}

describe('dest envAmt', () => {
  it('adds to the envelope amount, in octaves', () => {
    // Arrange + Act: 1 octave from the knob plus 2 from the input, against 3 from the knob
    const viaInput = voice(1, [{ src: 'one', dst: 'envAmt', amt: 2 }]);
    const viaKnob = voice(3);

    // Assert: the same sound, sample for sample, and not the knob's 1 alone
    expect(sameSamples(viaInput, viaKnob)).toBe(true);
    expect(sameSamples(viaInput, voice(1))).toBe(false);
  });

  it('turns the sweep downwards past zero', () => {
    // Arrange + Act: 2 octaves from the knob, and an input of −4
    const viaInput = voice(2, [{ src: 'one', dst: 'envAmt', amt: -4 }]);

    // Assert: the same as the knob at −2
    expect(sameSamples(viaInput, voice(-2))).toBe(true);
  });
});

describe.each([
  ['Grandmother', grandmother],
  ['Model 15', model15],
] as const)('%s ENV AMT input', (_name, def) => {
  const jack = def.jacks.find((j) => j.id === 'j.env_amt');

  it('adds to the envelope amount, a full-scale source as far as the knob at either end', () => {
    // the knob's ±5 reaches ±7 octaves (`signed(v, 7)`)
    expect(jack).toMatchObject({ dir: 'in', dest: 'envAmt', amt: 7, add: true });
  });

  it('says what it does, not that it does nothing', () => {
    expect(jack?.help).toMatch(/^Adds to ENV(ELOPE)? AMT/);
    expect(jack?.help).not.toMatch(/cannot model/);
  });
});

describe('the Inspector on a cable into the Grandmother ENV AMT IN', () => {
  it('calls it filter envelope depth and says the LFO grows and shrinks the sweep', () => {
    // Arrange + Act: the LFO into the input, with the panel as it starts
    const r = explainCable(grandmother, 'j.lfo_out', 'j.env_amt', grandmother.init, []);

    // Assert: its own kind, not "Utility", and a sentence about the sweep in octaves
    expect(r?.modelled).toBe(true);
    expect(r?.kind).toBe('Filter envelope depth');
    expect(r?.hear).toMatch(/^The envelope's sweep of the filter grows and shrinks/);
    expect(r?.hear).toMatch(/octave/);
  });
});
