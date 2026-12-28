/**
 * Nothing the app writes is under 10 px (12 until the owner's ruling of 2026-12-28; `f-look-foundations` t-451), and headings, labels and names each take their
 * own face from `components/app/shell/type.css`.
 *
 * What a faceplate prints is left out: it is drawn at the panel's scale, in the panel's units.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const SMALLEST = 10;
/** Drawn in a panel's units, not the page's pixels. */
const PANEL_DRAWINGS = ['components/app/panel/', 'components/app/sharing/generated/'];

function files(dir: string, ends: RegExp): string[] {
  return readdirSync(join(ROOT, dir), { recursive: true, encoding: 'utf8' })
    .map((f) => relative(ROOT, join(ROOT, dir, f)))
    .filter((f) => ends.test(f) && !PANEL_DRAWINGS.some((d) => f.startsWith(d)));
}

const read = (f: string): string => readFileSync(join(ROOT, f), 'utf8');

/** Every size a source gives text, in pixels, with what was written. */
function sizes(source: string): [number, string][] {
  const found: [number, string][] = [];
  const patterns: [RegExp, number][] = [
    // `font-size: 11px`, `font: 600 11px/1 …`, and the smallest of a clamp
    [/font(?:-size)?:[^;{}]*?(\d+(?:\.\d+)?)px/g, 1],
    [/font(?:-size)?:[^;{}]*?(\d*\.\d+|\d+)rem/g, 16],
    // Tailwind's `text-[11px]` and `text-[0.7rem]`
    [/\btext-\[(\d+(?:\.\d+)?)px\]/g, 1],
    [/\btext-\[(\d*\.\d+|\d+)rem\]/g, 16],
    // `fontSize: 11` and `fontSize: '11px'`
    [/\bfontSize:\s*['"]?(\d+(?:\.\d+)?)(?:px)?['",\s}]/g, 1],
  ];
  for (const [pattern, scale] of patterns)
    for (const m of source.matchAll(pattern)) found.push([Number(m[1]) * scale, m[0]]);
  return found;
}

describe('the smallest text', () => {
  it('is 10 px in every stylesheet and component of the app', () => {
    const small = [
      ...files('components/app', /\.(css|tsx)$/),
      ...files('components/brand', /\.tsx$/),
      ...files('app/(public)', /\.(css|tsx)$/),
      ...files('app/(panel)', /\.(css|tsx)$/),
    ].flatMap((f) =>
      sizes(read(f))
        .filter(([px]) => px < SMALLEST)
        .map(([, written]) => `${f}: ${written}`)
    );
    expect(small).toEqual([]);
  });

  it('would be caught in any of the ways it can be written', () => {
    for (const written of [
      'font-size: 9.5px;',
      'font: 600 9px/1 Archivo;',
      'font-size: 0.6rem;',
      'text-[9px]',
      'text-[0.6rem]',
      'fontSize: 9,',
    ])
      expect(
        sizes(written).some(([px]) => px < SMALLEST),
        written
      ).toBe(true);
  });
});

describe('the type classes', () => {
  const css = read('components/app/shell/type.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = (selector: string): string =>
    [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter((m) => m[1].split(',').some((one) => one.trim() === selector))
      .map((m) => m[2])
      .join('\n');

  it.each([
    ['.kys-page-title', '118%', '44px'],
    ['.kys-section-title', '118%', '28px'],
    ['.kys-title', '108%', '18px'],
    ['.kys-label', '94%', '12px'],
  ])('sets %s in Archivo at the board’s width and size', (selector, width, size) => {
    expect(rule(selector)).toContain('font-family: var(--kys-face-heading)');
    expect(rule(selector)).toContain(`font-stretch: ${width}`);
    expect(rule(selector)).toContain(size);
  });

  it('keeps Michroma for the wordmark and for names', () => {
    expect(css).toMatch(/--kys-face-heading: 'Archivo Variable'/);
    expect(css).toMatch(/--kys-face-mark: 'Michroma'/);
    for (const selector of ['.kys-name', '.kys-wordmark'])
      expect(rule(selector)).toContain('font-family: var(--kys-face-mark)');
  });

  it('loads its faces for the whole site from Fontsource', () => {
    expect(read('app/brand-root.ts')).toContain("import '@/components/app/shell/type';");
    expect(read('components/app/shell/type.ts')).toContain(
      "import '@fontsource-variable/archivo/wdth.css';"
    );
  });
});
