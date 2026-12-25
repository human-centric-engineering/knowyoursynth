/**
 * The player's colour roles in a faceplate's colours (t-201): every synth's face, and the outline drawing's paper, gets
 * text, an accent and module colours that stand off it.
 *
 * @see components/app/synth/face-roles.ts
 */

import { describe, it, expect } from 'vitest';
import {
  BODY_CONTRAST,
  MIN_CONTRAST,
  contrast,
  faceRoles,
  mix,
} from '@/components/app/synth/face-roles';
import { INK, PAPER } from '@/components/app/panel/parts';
import {
  LAMP,
  LAMP_INK,
  MARK,
  MARK_INK,
  MODULE_TONES,
  PALETTE,
} from '@/lib/app/synths/lib/palette';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';

/** Every face the strip can be drawn on: each synth's, and the outline drawing's. */
const FACES: [string, string, string, string][] = [
  ...SYNTH_DEFS.map((d): [string, string, string, string] => [
    d.id,
    d.theme.panel,
    d.theme.panel2 || d.theme.panel,
    d.theme.ink,
  ]),
  ['outline', PAPER, PAPER, INK],
];

describe('mix and contrast', () => {
  it('mixes as CSS color-mix in srgb does', () => {
    expect(mix('#ffffff', 0.5, '#000000')).toBe('#808080');
    expect(mix('#ff0000', 1, '#0000ff')).toBe('#ff0000');
    expect(mix('#f00', 0, '#00f')).toBe('#0000ff');
  });

  it('measures WCAG contrast', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#777777')).toBe(1);
  });
});

/** The roles for a face that has them: every face below is hex. */
const roles = (face: string, face2: string, ink: string) => {
  const r = faceRoles(face, face2, ink);
  if (!r) throw new Error(`no roles for ${face} / ${ink}`);
  return r;
};

describe('what the app marks on a panel', () => {
  /**
   * The faces the blue-green alone is under 3:1 off, by their panel colour: on these the mark is told by its dark rim.
   * A new synth with a mid or pale face joins the list; every ring the app draws carries the rim (`MarkCircle`,
   * `MarkRect`, `AreaOutline`), so nothing else has to change.
   */
  const NEEDS_THE_RIM = [
    '2-xm',
    'buchla-easel',
    'crave',
    'ems-vcs3',
    'oscar',
    'outline',
    'solar-42n',
    'sub-phatty',
    'super-gemini',
    'tb-303',
    'td-3',
  ];

  it('stands off every synth’s panel, by its colour or by its rim', () => {
    const rimmed: string[] = [];
    for (const [id, face] of FACES) {
      if (contrast(MARK, face) >= MIN_CONTRAST) continue;
      rimmed.push(id);
      expect(contrast(MARK_INK, face), id).toBeGreaterThanOrEqual(MIN_CONTRAST);
      expect(contrast(MARK_INK, MARK)).toBeGreaterThanOrEqual(BODY_CONTRAST);
    }
    expect(rimmed.sort()).toEqual(NEEDS_THE_RIM);
  });
});

describe('faceRoles', () => {
  it('keeps the player amber on a black face', () => {
    const r = roles('#1b1c1e', '#121314', '#ecebe6');
    expect(r['--kys-surface']).toBe('#1b1c1e');
    expect(r['--kys-stage']).toBe('#121314');
    expect(r['--kys-text']).toBe('#ecebe6');
    expect(r['--kys-accent']).toBe(LAMP);
    expect(r['--kys-accent-ink']).toBe(LAMP_INK);
    expect(r['--kys-wash']).toBe('236 235 230');
    expect(r['--kys-module-mix']).toBe('100%');
  });

  it('takes the day amber on the outline drawing, with white on it', () => {
    const r = roles(PAPER, PAPER, INK);
    expect(r['--kys-accent']).toBe(PALETTE.light['accent-text']);
    expect(r['--kys-accent-ink']).toBe('#ffffff');
    expect(r['--kys-wash']).toBe('28 37 48');
  });

  it('falls back to the ink where no amber stands off the face, with the face on it', () => {
    // A red face: the night amber and the day one are both under 3:1 off it.
    const r = roles('#d9261c', '#b81d14', '#f4f1e8');
    expect(r['--kys-accent']).toBe('#f4f1e8');
    expect(r['--kys-accent-ink']).toBe('#d9261c');
  });

  it('has no roles for a colour that is not hex, so the pieces are not drawn as faced', () => {
    expect(faceRoles('pink noise', '#000000', '#ffffff')).toBeUndefined();
    expect(faceRoles('#000000', '#000000', 'pink noise')).toBeUndefined();
  });

  it('ends the gradient on the face where its shade is not hex', () => {
    expect(roles('#1b1c1e', '', '#ecebe6')['--kys-stage']).toBe('#1b1c1e');
  });

  it.each(FACES)('stands everything off the %s face', (_id, face, face2, ink) => {
    const r = roles(face, face2, ink);
    const off = (k: '--kys-text' | '--kys-muted' | '--kys-faint' | '--kys-accent') =>
      contrast(r[k] ?? '', face);
    // As far as the print itself, where even that is not as far as wanted (a red face's white print is 5:1).
    const print = contrast(ink, face);
    expect(off('--kys-text')).toBe(print);
    expect(off('--kys-muted')).toBeGreaterThanOrEqual(Math.min(BODY_CONTRAST, print));
    expect(off('--kys-faint')).toBeGreaterThanOrEqual(Math.min(MIN_CONTRAST, print));
    expect(off('--kys-accent')).toBeGreaterThanOrEqual(Math.min(MIN_CONTRAST, print));
    expect(contrast(r['--kys-accent-ink'] ?? '', r['--kys-accent'] ?? '')).toBeGreaterThanOrEqual(
      Math.min(MIN_CONTRAST, print)
    );
    // Each module's colour as the CSS mixes it: `color-mix(in srgb, module p, ink)`.
    const p = Number.parseInt(r['--kys-module-mix'] ?? '', 10) / 100;
    const tones = [
      ...MODULE_TONES.map((t) => `--kys-${t}` as const),
      '--kys-mod-text',
      '--kys-fx-text',
    ] as const;
    for (const t of tones) {
      expect(contrast(mix(r[t] ?? '', p, ink), face)).toBeGreaterThanOrEqual(
        Math.min(MIN_CONTRAST, print)
      );
    }
    // The number on the chapter the panel is at, on its disc as the CSS mixes it, reads as body text does.
    const q = Number.parseInt(r['--kys-chapter-disc-mix'] ?? '', 10) / 100;
    expect(q).toBeLessThanOrEqual(p);
    for (const c of [...MODULE_TONES.map((t) => r[`--kys-${t}`] ?? ''), r['--kys-accent'] ?? '']) {
      expect(contrast(r['--kys-chapter-num'] ?? '', mix(c, q, ink))).toBeGreaterThanOrEqual(
        Math.min(BODY_CONTRAST, print)
      );
    }
    for (const k of ['--kys-good', '--kys-warn', '--kys-edge'] as const) {
      expect(contrast(r[k] ?? '', face)).toBeGreaterThanOrEqual(Math.min(MIN_CONTRAST, print));
    }
    for (const k of ['--kys-accent-text', '--kys-guide-text'] as const) {
      expect(contrast(r[k] ?? '', face)).toBeGreaterThanOrEqual(Math.min(BODY_CONTRAST, print));
    }
    // The app's mark is the same on every face; where the blue-green does not stand off it, its rim does.
    expect(r['--kys-guide']).toBe(MARK);
    expect(Math.max(contrast(MARK, face), contrast(MARK_INK, face))).toBeGreaterThanOrEqual(3);
  });
});
