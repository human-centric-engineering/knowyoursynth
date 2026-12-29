/**
 * The Model D patches brought over with their modulation on the mod wheel (`f-library-blueprint` t-489): what the lesson
 * says must be true of a panel with no MOD DEPTH, where nothing is modulated until the wheel moves.
 */
import { describe, expect, it } from 'vitest';
import { WHEEL } from '@/lib/app/synths/lib/patch';
import { portProblem } from '@/scripts/app/sounds/minimoog-model-d/port';
import { portToWheel, WHEEL_PORT_SONGS } from '@/scripts/app/sounds/minimoog-model-d/wheel-ports';
import { SOUNDS as MODEL_D } from '@/scripts/app/sounds/model-d/sounds';

const ported = portToWheel(MODEL_D);
const original = new Map(MODEL_D.map((s) => [s.id, s]));

describe('the wheel ports', () => {
  it('are the ones the plain port leaves out', () => {
    expect(ported).toHaveLength(45);
    for (const s of ported) expect(portProblem(original.get(s.id)!), s.id).not.toBeNull();
  });

  it('never set or name the depth the Minimoog lacks, and point the modulation at something', () => {
    for (const s of ported) {
      const set = Object.assign({}, ...s.steps.map((st) => st.set ?? {})) as Record<
        string,
        unknown
      >;
      expect(Object.keys(set), s.id).not.toContain('mod.depth');
      expect(set['mod.toOsc'] === true || set['mod.toFilter'] === true, s.id).toBe(true);
      expect(JSON.stringify(s), s.id).not.toMatch(/MOD DEPTH|LOUD(NESS)? DECAY/);
    }
  });

  it('say the mod wheel does it, in the explanation, in a step and in a suggestion', () => {
    for (const s of ported) {
      expect(s.how, s.id).toMatch(/mod wheel/);
      expect(
        s.steps.some((st) => /mod wheel/.test(`${st.why} ${st.listen}`)),
        s.id
      ).toBe(true);
      expect(s.tweaks[0].try, s.id).toMatch(/mod wheel/);
    }
  });

  it('ask for the wheel first where a suggestion is heard only through the modulation', () => {
    const lfo = ported.flatMap((s) => s.tweaks.filter((t) => t.id.startsWith('lfo.')));
    expect(lfo.length).toBeGreaterThan(5);
    for (const t of lfo) expect(t.try).toMatch(/mod wheel up$/);
  });

  it('promise no modulation with the wheel down, in the lines the Model D wrote', () => {
    const at = (id: string) => JSON.stringify(ported.find((s) => s.id === id));
    expect(at('clang-bell')).not.toContain('steps turn it into metal');
    expect(at('growl-filter-lead')).not.toContain('front edge and the growl');
    expect(at('bubbling-res-bass')).toContain('Raise to 8, with the mod wheel up');
    expect(at('mellow-drift-lead')).toContain('Raise to 5, with the mod wheel up');
  });

  it('put any movement their first line promises on the wheel', () => {
    for (const s of ported)
      if (
        /vibrato|waver|wobbl|warbl|bubbl|growl|snarl|clang|changing|climbs|drift|sway/.test(s.blurb)
      )
        expect(s.blurb, s.id).toMatch(/wheel|left hand/);
  });

  it('each have a song that moves the wheel, from rest or near it', () => {
    expect(WHEEL_PORT_SONGS.map((s) => s.sound).sort()).toEqual(ported.map((s) => s.id).sort());
    for (const s of WHEEL_PORT_SONGS) expect(Object.keys(s.lanes ?? {}), s.sound).toEqual([WHEEL]);
  });

  it('refuse a list without a sound they rewrite', () => {
    expect(() => portToWheel([])).toThrow('not in the Model D');
  });
});
