/**
 * The SH-5 family's map (t-359): what carries between the Roland SH-5 and the Behringer MS-5, and what each says when
 * it does not.
 *
 * @see lib/app/synths/families/sh-5.ts
 */
import { describe, expect, it } from 'vitest';
import type { SynthDef } from '@/lib/app/synths/contract';
import { getSynthDef } from '@/lib/app/synths/defs';
import { translate } from '@/lib/app/synths/families/translate';

const def = (id: string): SynthDef => {
  const d = getSynthDef(id);
  if (!d) throw new Error(`no definition ${id}`);
  return d;
};
const sh5 = def('sh-5');
const ms5 = def('ms-5');

describe('SH-5 → MS-5', () => {
  it('carries the shared controls under the same ids', () => {
    const t = translate(
      { 'vcf.cutoff': 4, 'mixer.vco2_dest': 'vcf_bpf', 'vco.sync': 'weak', 'bpf.freq': 6 },
      [],
      sh5,
      ms5
    );
    expect(t.values).toEqual({
      'vcf.cutoff': 4,
      'mixer.vco2_dest': 'vcf_bpf',
      'vco.sync': 'weak',
      'bpf.freq': 6,
    });
    expect(t.dropped).toEqual([]);
    expect(t.changed).toEqual([]);
  });

  it('takes VCO-1’s LFO-1 sawtooth pulse width as LFO-2’s triangle, and says what is lost', () => {
    const t = translate({ 'vco1.pw_src': 'saw' }, [], sh5, ms5);
    expect(t.values).toEqual({ 'vco1.pw_src': 'tri' });
    expect(t.changed).toEqual([
      expect.objectContaining({
        id: 'vco1.pw_src',
        value: 'saw',
        to: { id: 'vco1.pw_src', value: 'tri' },
        reason: expect.stringContaining('no LFO-1 sawtooth'),
      }),
    ]);
  });

  it('names the missing mono output when a cable used it', () => {
    const t = translate({}, [['j.outMono', 'j.audioIn']], sh5, ms5);
    expect(t.cables).toEqual([]);
    expect(t.dropped).toEqual([
      expect.objectContaining({ kind: 'cable', reason: expect.stringContaining('no mono output') }),
    ]);
  });
});

describe('MS-5 → SH-5', () => {
  it('clamps the MS-5’s wider TUNE to the SH-5’s', () => {
    const t = translate({ 'ctrl.tune': 2 }, [], ms5, sh5);
    expect(t.values['ctrl.tune']).toBe(1.5);
    expect(t.changed.map((c) => c.id)).toEqual(['ctrl.tune']);
  });

  it('carries its pulse-width sources, all of which the SH-5 has', () => {
    for (const v of ['tri', 'square', 'manual'])
      expect(translate({ 'vco1.pw_src': v }, [], ms5, sh5).values).toEqual({ 'vco1.pw_src': v });
  });
});
