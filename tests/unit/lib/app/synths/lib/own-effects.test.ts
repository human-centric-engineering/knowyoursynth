/**
 * A synth's own effects, read from its panel (t-518): on where they are heard, off at nothing, and never the filter's
 * drive or a ring modulator.
 *
 * @see lib/app/synths/lib/own-effects.ts
 */
import { describe, expect, it } from 'vitest';
import { FX_FACTORY } from '@/lib/app/synths/audio/dm-fx';
import type { ControlValues } from '@/lib/app/synths/contract';
import { getSynthDef } from '@/lib/app/synths/defs';
import { ALG_EFFECTS, ownEffects } from '@/lib/app/synths/lib/own-effects';

const on = (id: string, values: ControlValues = {}, cables: [string, string][] = []) => {
  const def = getSynthDef(id);
  if (!def) throw new Error(`no synth ${id}`);
  for (const k of Object.keys(values))
    if (!def.controls.some((c) => c.id === k)) throw new Error(`${id} has no ${k}`);
  return ownEffects(
    def,
    { ...def.init, ...values },
    cables.map(([from, to]) => ({ from, to }))
  );
};

describe('ownEffects', () => {
  it('names every algorithm of the effects engine, or says it is no effect', () => {
    expect(Object.keys(FX_FACTORY).filter((alg) => !(alg in ALG_EFFECTS))).toEqual([]);
  });

  it.each<[string, ControlValues, string[]]>([
    [
      'donner-b1',
      { 'sat.on': true, 'sat.drive': 5, 'dly.on': true, 'dly.level': 5 },
      ['Saturation', 'Delay'],
    ],
    ['donner-b1', { 'sat.on': false, 'dly.on': true, 'dly.level': 0 }, []],
    ['poly-d', { 'fx.distOn': false, 'fx.chorusOn': true }, ['Chorus']],
    ['td-3', { 'dist.on': true, 'dist.drive': 6 }, ['Distortion']],
    ['jupiter-4', { 'ens.on': true }, ['Ensemble']],
    [
      'cs-80',
      { 'trem.on': 'on', 'trem.tremolo': 'off', 'trem.chorus': 'on', 'trem.depth': 5 },
      ['Chorus'],
    ],
    [
      'take-5',
      { 'drive.amount': 0, 'fx.on': true, 'fx.type': 'phaser', 'rev.on': true },
      ['Phaser', 'Reverb'],
    ],
    ['se-02', { 'delay.amount': 5 }, ['Delay']],
    ['matriarch', { 'dly.mix': 5 }, ['Delay']],
    ['teo-5', { 'drive.amount': 0, 'fx.on': true, 'fx.type': 'lofi', 'fx.mix': 8 }, ['Lo-fi']],
    ['crema', { 'fx1.type': 'tremolo', 'fx1.amount': 6 }, ['Tremolo']],
    ['protein', { 'fx1.type': 'tremolo', 'fx1.amount': 6 }, ['Tremolo']],
    ['protein', { 'fx1.type': 'tremolo', 'fx1.amount': 0 }, []],
  ])('%s with %j uses %j', (id, values, names) => {
    expect(on(id, values)).toEqual(names);
  });

  it('hears a reverb on a matrix or a jack only once its output is patched', () => {
    expect(on('ems-vcs3', { 'rev.mix': 5 })).toEqual([]);
    expect(on('ems-vcs3', { 'rev.mix': 5 }, [['r.rev', 'c.out1']])).toEqual(['Reverb']);
    expect(on('ems-vcs3', { 'rev.mix': 0 }, [['r.rev', 'c.out1']])).toEqual([]);
    // A voltage pinned to its MIX makes it heard with the knob at nothing
    expect(
      on('ems-vcs3', { 'rev.mix': 0 }, [
        ['r.rev', 'c.out1'],
        ['r.trap', 'c.revMix'],
      ])
    ).toEqual(['Reverb']);
    expect(on('syntrx-ii', { 'fx.type': 'reverb' }, [['r.fx', 'c.out1']])).toEqual(['Reverb']);
    expect(on('syntrx-ii', { 'fx.type': 'delay' }, [['r.fx', 'c.out1']])).toEqual(['Delay']);
    expect(on('syntrx-ii', { 'fx.type': 'delay' })).toEqual([]);
  });

  it('goes by an algorithm’s own MIX as an insert, and not as a send, which is all effect', () => {
    const def = getSynthDef('deepmind-12d')!;
    const names = (mode: 'insert' | 'send' | 'bypass') =>
      ownEffects(
        {
          ...def,
          toEngine: (v, c) => ({
            ...def.toEngine(v, c),
            fx: { mode, routing: 1, slots: [{ alg: 'hallrev', level: 1, p: { MIX: 0 } }] },
          }),
        },
        def.init,
        []
      );
    expect(names('insert')).toEqual([]);
    expect(names('send')).toEqual(['Reverb']);
    expect(names('bypass')).toEqual([]);
  });

  it('names none, and does not throw, for a panel the definition cannot work out', () => {
    const def = getSynthDef('donner-b1')!;
    const broken = {
      ...def,
      toEngine: () => {
        throw new Error('no');
      },
    };
    expect(ownEffects(broken, def.init, [])).toEqual([]);
  });

  it('does not take the filter’s drive, or a synth with none, for an effect', () => {
    expect(on('sub-37', { 'drive.amount': 8 })).toEqual([]);
    // The Neutron's OVERDRIVE is before its amplifier, so it is part of the voice
    expect(on('neutron', { 'od.drive': 8, 'delay.mix': 0 })).toEqual([]);
    expect(on('pro-1')).toEqual([]);
  });
});
