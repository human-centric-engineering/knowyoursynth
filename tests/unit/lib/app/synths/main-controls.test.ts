/**
 * Every synth's main controls: the four to six controls the phone player shows (`f-phone-player` t-408). The lists
 * are written by hand on each definition (`SynthDef.mainControls`); this test holds every one of them to the rules
 * in `.context/app/phone-player.md`, across the whole registry, so a synth added without one fails here.
 *
 * @see lib/app/synths/contract.ts
 */
import { describe, expect, it } from 'vitest';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';
import { defaultPatchState } from '@/lib/app/synths/default-patch';
import { pointerControl } from '@/lib/app/synths/lib/live-pointer';

/**
 * Synths on which no knob on show moves the filter's cutoff with the Default patch on the panel, so the cutoff rule
 * does not apply. Named, so a null is never a silent pass: a synth leaving this list (or joining it) is a change
 * someone has to look at.
 */
const NO_CUTOFF_KNOB = new Set([
  // Modulars whose Default patch is a sawtooth into a VCA, with no filter patched in.
  'system-15',
  'system-35',
  'system-55',
  // The Easel's low-pass gates, the SOLAR's filters fed by no cable in the Default patch, the 0-Coast's
  // west-coast voice, the West Pest's low-pass gate and the Syncussions' drum voices have no knob that moves
  // `filter.cutoff`.
  'buchla-easel',
  'solar-42n',
  '0-coast',
  'west-pest',
  'pearl-syncussion',
  'behringer-syncussion',
  // The Labyrinth's filter is on its own path (`EngineParams.labyrinth`), so no knob moves the fixed voice's cutoff.
  'labyrinth',
]);

describe('SynthDef.mainControls', () => {
  it('is on every definition in the registry', () => {
    const missing = SYNTH_DEFS.filter((d) => !d.mainControls?.length).map((d) => d.id);
    expect(missing).toEqual([]);
  });

  describe.each(SYNTH_DEFS.map((d) => [d.id, d] as const))('%s', (_id, def) => {
    const list = def.mainControls ?? [];
    const byId = new Map(def.controls.map((c) => [c.id, c]));

    it('names four to six controls, each once', () => {
      expect(list.length).toBeGreaterThanOrEqual(4);
      expect(list.length).toBeLessThanOrEqual(6);
      expect(new Set(list).size).toBe(list.length);
    });

    it('names only real controls that are part of the sound', () => {
      expect(list.filter((id) => !byId.has(id))).toEqual([]);
      expect(list.filter((id) => byId.get(id)?.ui)).toEqual([]);
    });

    it('includes the control that sets the cutoff with the Default patch on the panel', () => {
      const { values, cables } = defaultPatchState(def);
      const patched = Object.fromEntries(
        cables.flatMap((c) => [[c.to, true] as const, [c.from, true] as const])
      );
      const cutoff = pointerControl(def, 'cutoff', values, { wheel: 0, patched });
      if (NO_CUTOFF_KNOB.has(def.id)) {
        expect(cutoff).toBeNull();
      } else {
        expect(cutoff).not.toBeNull();
        expect(list).toContain(cutoff?.id);
      }
    });
  });
});
