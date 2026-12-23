/**
 * `voicesNow` (t-441): how many notes the patch plays at once, which `get_pattern` reports and `propose_pattern` warns by.
 *
 * @see lib/app/tutor/voices.ts
 */
import { describe, expect, it } from 'vitest';
import { presetState } from '@/lib/app/synths/lib/patch';
import type { AppSynthDef } from '@/lib/app/synths/defs';
import { voicesNow } from '@/lib/app/tutor/voices';
import { manyCables, synth } from '@/tests/helpers/tutor';

const patch = (def: AppSynthDef) => ({ def, values: presetState(def).values, cables: [] });

describe('voicesNow', () => {
  it('counts one on a mono synth and more on a poly one', () => {
    expect(voicesNow(patch(synth('model-d')))).toBe(1);
    expect(voicesNow(patch(synth('jupiter-8')))).toBe(8);
  });

  it('hands the engine the cables that are in, by the jacks they join', () => {
    const def = synth('k2');
    const [cable] = manyCables(def, 1);
    let patched: Record<string, unknown> = {};
    const watched: AppSynthDef = {
      ...def,
      toEngine: (values, ctx) => {
        patched = ctx.patched;
        return def.toEngine(values, ctx);
      },
    };
    expect(voicesNow({ ...patch(watched), cables: [cable] })).toBe(1);
    expect(patched).toEqual({ [cable[0]]: true, [cable[1]]: true });
  });

  it('is null, not an error, when the panel cannot be made into a sound', () => {
    const broken: AppSynthDef = {
      ...synth('model-d'),
      toEngine: () => {
        throw new Error('no engine');
      },
    };
    expect(voicesNow(patch(broken))).toBeNull();
  });
});
