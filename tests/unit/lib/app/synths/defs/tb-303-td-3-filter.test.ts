/**
 * The TB-303's and TD-3's filter mapping (t-362): both play through the diode ladder, the 303's own filter, with the
 * cutoff raised a third of an octave and the VCA's level raised to make up for its earlier roll-off, so their
 * libraries kept their loudness and brightness when they moved off the transistor ladder.
 *
 * Worked by hand from the definitions: CUT OFF is a 160 Hz–5.2 kHz log sweep, pulled down 0.9 octave by the whole of
 * ENV MOD (ENVELOPE on the TD-3), as on the hardware.
 *
 * @see lib/app/synths/defs/tb-303.ts
 * @see lib/app/synths/defs/td-3.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext } from '@/lib/app/synths/contract';
import tb303 from '@/lib/app/synths/defs/tb-303';
import td3 from '@/lib/app/synths/defs/td-3';

const CTX: EngineContext = { wheel: 0, patched: {} };
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);

describe.each([
  ['TB-303', tb303, 'filter.envMod', 0.97],
  ['TD-3', td3, 'filter.envMod', 1.05],
] as const)('%s filter', (_name, def, envId, resScale) => {
  const run = (set: ControlValues) => def.toEngine({ ...def.init, ...set }, CTX);

  it('plays through the diode ladder, low-pass', () => {
    expect(run({}).filter).toMatchObject({ type: 'diode', mode: 'lp', envSrc: 'env1', kbd: 0 });
  });

  it('sets the cutoff a third of an octave above the sweep, less 0.9 octave of ENV MOD', () => {
    // CUT OFF 5 is halfway up the sweep; ENV MOD 10 is the whole of it
    const p = run({ 'filter.cutoff': 5, [envId]: 10 });
    expect(p.filter.cutoff).toBeCloseTo(exp(0.5, 160, 5200) * Math.pow(2, 0.35 - 0.9), 6);
  });

  it('keeps RESONANCE under its scale, and raises the VCA to match the diode', () => {
    const p = run({ 'filter.res': 10 });
    expect(p.filter.res).toBeCloseTo(resScale, 10);
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0, gain: 1.35 });
  });
});
