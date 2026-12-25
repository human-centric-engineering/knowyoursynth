/**
 * The print on the panel's two strips (`f-player-frame` t-454): it reads on every synth's own colours, on a lit switch
 * as on a dark one, and is the faceplate's own legend colour wherever that already does.
 *
 * @see components/app/synth/strip-ink.ts
 */

import { describe, expect, it } from 'vitest';
import { INK, PAPER } from '@/components/app/panel/parts';
import { BODY_CONTRAST } from '@/components/app/synth/face-roles';
import { stripContrast, stripInk } from '@/components/app/synth/strip-ink';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';

describe('stripInk', () => {
  it.each(SYNTH_DEFS.map((d) => [d.id, d.theme] as const))(
    'reads at 4.5:1 or better on the %s',
    (_, { panel, panel2, ink, caseInk }) => {
      const strip = stripInk(panel, panel2 || panel, caseInk ?? ink);
      expect(stripContrast(panel, panel2 || panel, strip)).toBeGreaterThanOrEqual(BODY_CONTRAST);
    }
  );

  it('reads on the outline drawing’s paper, in its own ink', () => {
    expect(stripInk(PAPER, PAPER, INK).print).toBe(INK);
  });

  it('keeps a legend that reads, and moves one that does not', () => {
    expect(stripInk('#101010', '#101010', '#f0f0f0')).toEqual({
      print: '#f0f0f0',
      wash: '#f0f0f0',
      lift: 0.09,
    });
    expect(stripInk('#101010', '#101010', '#404040').print).not.toBe('#404040');
  });

  it('gives way itself on a mid-toned plate, where no ink reads on a switch washed in its own colour', () => {
    // The E7's blue: white is 4.2:1 on the lightened head, and less on a lit switch.
    const blue = stripInk('#2471c2', '#1d63ad', '#eef4fb');
    expect(blue.wash).toBe('#000000');
    expect(blue.lift).toBe(0);
    expect(stripContrast('#2471c2', '#1d63ad', blue)).toBeGreaterThanOrEqual(BODY_CONTRAST);
  });
});
