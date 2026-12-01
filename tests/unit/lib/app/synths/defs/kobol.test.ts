/**
 * Kobol envelope CV inputs (t-368). ADS 1 DECAY is the only one an engine destination carries as the hardware has it:
 * dest `env1DecRate` scales Envelope 1's decay and release, and ADS 1 is Envelope 1 (the VCA's). It sums with the knob,
 * so a rising voltage lengthens the time, as turning DECAY clockwise does. The other rate dests move every stage at
 * once (`env1Rate`, `env2Rate`), so the ATTACK inputs and ADS 2 DECAY stay unpatched, as do SUSTAIN and ADS CTRL, which
 * have no destination; their help says so.
 *
 * @see lib/app/synths/defs/kobol.ts
 */
import { describe, expect, it } from 'vitest';

import type { ControlValues, InputJack } from '@/lib/app/synths/contract';
import kobol from '@/lib/app/synths/defs/kobol';

const jack = (id: string) => kobol.jacks.find((j): j is InputJack => j.id === id && j.dir === 'in');
const amtOf = (v: ControlValues): number | undefined => {
  const a = jack('j.ads1Decay')?.amt;
  return typeof a === 'function' ? a(v) : a;
};

describe('Kobol ADS 1 DECAY input', () => {
  it('drives Envelope 1’s decay and release, the VCA’s envelope', () => {
    expect(jack('j.ads1Decay')).toMatchObject({ dest: 'env1DecRate', add: true });
    expect(kobol.toEngine(kobol.init, { wheel: 0, patched: {} }).vca.envSrc).toBe('env1');
  });

  it('slows them as the voltage rises, a full-scale source as far as half the knob', () => {
    // half the knob is 5 units at a decade per 2.7: that many octaves of rate, negative so the time grows
    expect(amtOf({ ...kobol.init, 'ads1.decayOff': false })).toBeCloseTo(
      -(5 / 2.7) * Math.log2(10),
      9
    );
  });

  it('does nothing with DECAY OFF on, which takes both stages off the DECAY control', () => {
    const off = { ...kobol.init, 'ads1.decayOff': true };
    expect(amtOf(off)).toBe(0);
    expect(jack('j.ads1Decay')?.check?.(off)).toMatch(/^DECAY OFF is on/);
    expect(jack('j.ads1Decay')?.check?.({ ...off, 'ads1.decayOff': false })).toBeNull();
  });

  it('says it adds to the knob, not that it does nothing', () => {
    const help = jack('j.ads1Decay')?.help;
    expect(help).toMatch(/^Adds to ADS 1’s DECAY knob/);
    expect(help).not.toMatch(/Not modelled/);
  });
});

describe.each([
  'j.ads1Attack',
  'j.ads1Sustain',
  'j.adsCtrl',
  'j.ads2Attack',
  'j.ads2Decay',
  'j.ads2Sustain',
])('Kobol %s', (id) => {
  it('has no destination, and says a cable does nothing', () => {
    expect(jack(id)?.dest).toBeNull();
    expect(jack(id)?.help).toMatch(
      /Not modelled in this app: a cable can be drawn but does nothing\.$/
    );
  });
});
