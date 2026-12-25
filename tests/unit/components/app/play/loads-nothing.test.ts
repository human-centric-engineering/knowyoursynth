/**
 * What the pages with patches to play carry before anyone presses anything (`f-play-anywhere`): not the engine, no
 * synth's definition, not the sequencer, not the panel. Read from the source: every file reached from the page's client
 * parts by an import that is not `import type` and not `import()`, which is what the browser is sent with the page.
 *
 * A static import that brings any of them back fails here, with the way it got in.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
/** `import … from 'x'`, `export … from 'x'` and `import 'x'`, not the type-only ones. */
const IMPORT = /^\s*(?:import|export)\s+(?!type\b)(?:([\w*{}\s,$]+?)\s+from\s+)?['"]([^'"]+)['"]/gm;

/** Named imports that are every one of them types (`import { type A }`) are erased as well. */
const onlyTypes = (names: string | undefined): boolean => {
  const inner = names?.trim().match(/^\{([\s\S]*)\}$/)?.[1];
  const parts = inner
    ?.split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  return !!parts?.length && parts.every((p) => p.startsWith('type '));
};

function resolve(spec: string): string | null {
  if (!spec.startsWith('@/')) return null;
  const base = path.join(ROOT, spec.slice(2));
  const tries = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`];
  return tries.find((f) => existsSync(f) && statSync(f).isFile()) ?? null;
}

/** Each file a page's part brings with it, by how it is reached. */
function carried(entry: string): Map<string, string[]> {
  const seen = new Map<string, string[]>();
  const visit = (file: string, from: string[]) => {
    const name = path.relative(ROOT, file);
    if (seen.has(name)) return;
    const way = [...from, name];
    seen.set(name, way);
    if (!/\.tsx?$/.test(file)) return;
    for (const [, names, spec] of readFileSync(file, 'utf8').matchAll(IMPORT)) {
      const next = onlyTypes(names) ? null : resolve(spec);
      if (next) visit(next, way);
    }
  };
  visit(path.join(ROOT, entry), []);
  return seen;
}

const STAGE = 'components/app/marketing/home-stage.tsx';

const HEAVY: [what: string, file: RegExp][] = [
  ['the engine', /^lib\/app\/synths\/audio\/(?!claim\.ts)/],
  ['the engine’s owner', /^components\/app\/synth\/engine\.ts$/],
  ['the voice', /^components\/app\/play\/voice\.ts$/],
  ['a synth’s definition', /^lib\/app\/synths\/defs\//],
  ['the sequencer', /^lib\/app\/sequencer\//],
  ['the panel', /^components\/app\/panel\//],
];

const bytes = (files: Iterable<string>): number =>
  [...files]
    .filter((f) => /\.tsx?$/.test(f))
    .reduce((n, f) => n + statSync(path.join(ROOT, f)).size, 0);

describe('what a page carries before a press', () => {
  it('Home’s panel and all it brings come by an import() alone', () => {
    const hero = readFileSync(path.join(ROOT, 'components/app/marketing/home-hero.tsx'), 'utf8');
    expect(hero).toContain("import('@/components/app/marketing/home-stage')");
    expect(carried('components/app/marketing/home-hero.tsx').has(STAGE)).toBe(false);
    const stage = carried(STAGE);
    expect([...stage.keys()].some((f) => f.startsWith('components/app/panel/'))).toBe(true);
  });

  it.each([
    'components/app/play/play-patch.tsx', // Explore, public profiles and My synths
    'components/app/marketing/home-hero.tsx', // Home
  ])('%s brings none of the engine, a definition, the sequencer or the panel', (entry) => {
    const files = carried(entry);
    for (const [what, heavy] of HEAVY) {
      const got = [...files].filter(([f]) => heavy.test(f)).map(([, way]) => way.join(' > '));
      expect(got, what).toEqual([]);
    }
  });

  it('sees through to them where they are imported, so the check above can fail', () => {
    const files = [...carried('components/app/play/voice.ts').keys()];
    for (const [what, heavy] of HEAVY.slice(0, 3))
      expect(
        files.some((f) => heavy.test(f)),
        what
      ).toBe(true);
    // A press brings tens of times the source its button does.
    expect(bytes(files)).toBeGreaterThan(
      10 * bytes(carried('components/app/play/play-patch.tsx').keys())
    );
  });
});
