// @vitest-environment node
/**
 * The palette is written once, in `app/brand-theme.css` (t-449).
 *
 * Nothing else writes one of its values, `lib/app/synths/lib/palette.ts` (for code that cannot read a stylesheet)
 * agrees with it, and every text and edge colour has the contrast the `Palette` board gives for it, by night and by day.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrast, mix } from '@/components/app/synth/face-roles';
import { LAMP, LAMP_INK, MARK, MARK_INK, PALETTE } from '@/lib/app/synths/lib/palette';

const ROOT = process.cwd();
const css = readFileSync(join(ROOT, 'app/brand-theme.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
);

/** The `--kys-*` a selector's block declares. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`no ${selector} block`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  return Object.fromEntries(
    [...body.matchAll(/--kys-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])
  );
}

const base = block(':root');
const themes = { light: base, dark: { ...base, ...block(':root.dark') } };

/** A role's value in a theme, following `var(--kys-…)` to the value it stands for. */
function value(theme: keyof typeof themes, role: string): string {
  const v = themes[theme][role];
  if (!v) throw new Error(`no --kys-${role} in ${theme}`);
  const ref = /^var\(--kys-([\w-]+)\)$/.exec(v);
  return ref ? value(theme, ref[1]) : v;
}

/** Every hex value the palette writes, but plain white. */
const written = [...css.matchAll(/#[0-9a-f]{6}\b/gi)]
  .map((m) => m[0].toLowerCase())
  .filter((v) => v !== '#ffffff');

/** The app's own sources: what is drawn on a page or a panel. */
function sources(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.(css|tsx?)$/.test(e.name))
    .map((e) => join(e.parentPath, e.name).slice(ROOT.length + 1))
    .filter((f) => !/(^|\/)(generated|api)\//.test(f));
}

describe('the palette', () => {
  it('writes each value once', () => {
    expect(written.filter((v, i) => written.indexOf(v) !== i)).toEqual([]);
  });

  it('is written nowhere else', () => {
    const files = [
      ...sources('components/app'),
      ...sources('components/brand'),
      ...sources('app').filter(
        (f) => f !== 'app/brand-theme.css' && f !== 'app/globals.css' && !f.startsWith('app/admin/')
      ),
      'lib/app/synths/lib/modules.ts',
    ];
    const again = files.flatMap((f) => {
      const text = readFileSync(join(ROOT, f), 'utf8').toLowerCase();
      return written.filter((v) => text.includes(v)).map((v) => `${f}: ${v}`);
    });
    expect(again).toEqual([]);
  });

  it('is what the code that works in values reads', () => {
    for (const theme of ['dark', 'light'] as const) {
      for (const [role, v] of Object.entries(PALETTE[theme])) {
        expect(`${theme} ${role} ${v}`).toBe(`${theme} ${role} ${value(theme, role)}`);
      }
    }
    expect([LAMP, LAMP_INK]).toEqual([value('dark', 'accent'), value('dark', 'accent-ink')]);
    for (const theme of ['dark', 'light'] as const) {
      expect([MARK, MARK_INK]).toEqual([value(theme, 'mark'), value(theme, 'mark-ink')]);
    }
  });
});

describe('contrast', () => {
  /** The figures on the `Palette` board: a role, what it is on, and its contrast by night and by day. */
  const BOARD: [string, string, number, number][] = [
    ['text', 'ground', 15.5, 14.2],
    ['muted', 'ground', 8.7, 6.0],
    ['faint', 'ground', 5.8, 4.8],
    ['guide-text', 'ground', 12.5, 5.7],
    ['edge', 'ground', 4.7, 3.8],
    ['line', 'ground', 1.5, 1.3],
    ['guide-ink', 'guide', 12.8, 11.5],
  ];
  it.each(BOARD)('gives %s on %s the figures on the board', (role, on, dark, light) => {
    expect(contrast(value('dark', role), value('dark', on))).toBeCloseTo(dark, 0);
    expect(contrast(value('light', role), value('light', on))).toBeCloseTo(light, 0);
  });

  /** What is read as text, and everything it is written on: AA for body text. */
  const TEXT: [string, string[]][] = [
    ['text', ['desk', 'ground', 'surface', 'raised', 'stage', 'guide-wash']],
    ['muted', ['desk', 'ground', 'surface', 'raised', 'stage']],
    ['faint', ['ground', 'surface', 'field']],
    ['accent-text', ['desk', 'ground', 'surface', 'raised']],
    ['guide-text', ['desk', 'ground', 'surface', 'raised', 'guide-wash']],
    ['good', ['ground', 'surface', 'raised']],
    ['warn', ['ground', 'surface']],
    ['accent-ink', ['accent', 'lamp']],
    ['guide-ink', ['guide', 'mark']],
    ['warn-ink', ['warn']],
    ['play-ink', ['play-hi', 'play', 'play-lo']],
    ['module-ink', ['filter', 'env', 'amp', 'util']],
    ['mod-text', ['ground', 'surface']],
    ['fx-text', ['ground', 'surface']],
  ];
  it.each(TEXT)('%s reads as text on everything it is written on', (role, grounds) => {
    for (const theme of ['dark', 'light'] as const) {
      for (const on of grounds) {
        const c = contrast(value(theme, role), value(theme, on));
        expect(c, `${theme}: ${role} on ${on}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it.each(['osc', 'filter', 'env', 'amp', 'util'])('%s, as a label is written, reads', (role) => {
    // `MODULES[…].text`: three quarters of the colour, the rest the text's.
    for (const theme of ['dark', 'light'] as const) {
      const label = mix(value(theme, role), 0.75, value(theme, 'text'));
      for (const on of ['ground', 'surface']) {
        const c = contrast(label, value(theme, on));
        expect(c, `${theme}: ${role} on ${on}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('a warning on the stage reads, mixed as `.kys-stage-warn` writes it', () => {
    const sheet = readFileSync(join(ROOT, 'components/app/synth/synth.css'), 'utf8');
    const kept = /\.kys-stage-warn \{\s*color: color-mix\(in srgb, var\(--kys-warn\) (\d+)%/.exec(
      sheet
    );
    expect(kept).not.toBeNull();
    for (const theme of ['dark', 'light'] as const) {
      const words = mix(value(theme, 'warn'), Number(kept?.[1]) / 100, value(theme, 'text'));
      expect(contrast(words, value(theme, 'stage')), theme).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(['edge', 'guide-text', 'guide-rim'])('%s outlines a control, 3:1', (role) => {
    for (const theme of ['dark', 'light'] as const) {
      for (const on of ['desk', 'ground', 'surface']) {
        const c = contrast(value(theme, role), value(theme, on));
        expect(c, `${theme}: ${role} on ${on}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

describe('one job each', () => {
  const sheets = [
    'components/app/synth/synth.css',
    'components/app/synth/panel-strips.css',
    'components/app/phone-player/phone.css',
    'components/app/ui/ui.css',
    'components/app/learn/learn.css',
  ]
    .map((f) => readFileSync(join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))
    .join('\n');
  /** What the rules for a selector, listed alone or among others, declare. */
  const rule = (selector: string): string =>
    [...sheets.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter((m) => m[1].split(',').some((one) => one.trim() === selector))
      .map((m) => m[2])
      .join('\n');

  it('rings what has the focus in blue-green, never amber', () => {
    expect(rule('.kys-synth :focus-visible')).toContain('var(--kys-guide-text)');
    expect(rule('svg .kys-hit:focus-visible')).toContain('var(--kys-mark)');
    const focused = [...sheets.matchAll(/([^{}]*:focus-visible[^{}]*)\{([^{}]*)\}/g)];
    expect(focused.length).toBeGreaterThan(10);
    for (const [, selector, body] of focused) {
      const outline = /outline:[^;]*;/.exec(body)?.[0] ?? '';
      expect(outline, selector.trim()).not.toMatch(/--kys-(accent|lamp)/);
    }
  });

  it('draws a lesson number and the main button in the guide colour', () => {
    for (const selector of ['.kys-card-num', '.kys-step-btn.is-primary']) {
      expect(rule(selector), selector).toContain('background: var(--kys-guide)');
      expect(rule(selector), selector).toContain('color: var(--kys-guide-ink)');
    }
    // The shared button, which the phone player's Next step is too.
    const button = rule("[data-surface='consumer'] .ui-btn.ui-btn-default");
    expect(button).toContain('background: var(--ui-on, var(--kys-guide))');
    expect(button).toContain('color: var(--ui-on-ink, var(--kys-guide-ink))');
    expect(css).toContain('--color-primary: var(--kys-guide)');
    expect(css).toContain('--color-ring: var(--kys-guide-text)');
  });

  it('numbers a lesson page in the ink of its module, not one that is dark by day too', () => {
    expect(rule('.kys-learn .step .n')).toContain('color: var(--kys-module-ink)');
  });

  it('lights a lamp in amber, and Play in green', () => {
    expect(rule('.kys-led.is-lit')).toContain('background: var(--kys-lamp)');
    expect(rule('.kys-strip-key.is-on > .kys-strip-lamp')).toContain('--rail-lamp');
    expect(rule('.kys-rail')).toContain('--rail-lamp: var(--kys-lamp)');
    expect(rule('.kys-play')).toContain('var(--kys-play)');
  });
});
