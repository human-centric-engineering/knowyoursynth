/**
 * Reads a synth's library against the blueprint and its own brief (`f-library-blueprint` t-485):
 *
 *   npx tsx scripts/app/sounds/scorecard.ts tb-303     (one synth, in full)
 *   npx tsx scripts/app/sounds/scorecard.ts            (a line for every synth)
 *
 * It reports gaps and always exits 0: a library written to meet a number is worse than one that misses it. See
 * `.context/app/library-blueprint.md`. Printing goes through `console`, as every script's does.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { PatternSchema, type Pattern } from '@/lib/app/sequencer/pattern';
import { getSynthDef } from '@/lib/app/synths/defs';
import { ownEffects } from '@/lib/app/synths/lib/own-effects';
import { presetState } from '@/lib/app/synths/lib/patch';
import { validatePreset } from '@/lib/app/synths/validate';
import {
  isArpeggiating,
  isPlainChords,
  isSong,
  LEAST_PATCHES,
  LIBRARY_SIZE,
  TARGETS,
  type Brief,
  type Played,
  type Share,
} from '@/scripts/app/sounds/brief-kit';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const DATA = join(ROOT, 'prisma/seeds/app-knowyoursynth/data');
const read = (path: string): unknown => JSON.parse(readFileSync(join(DATA, path), 'utf8'));

const LibrarySchema = z.object({ sounds: z.array(z.unknown()) });
const DefaultsSchema = z.object({
  defaults: z.array(z.object({ sound: z.string(), pattern: z.string() })),
});
const BatchSchema = z.object({
  patterns: z.array(z.object({ key: z.string(), pattern: z.unknown() })),
});

export interface Line {
  name: string;
  count: number;
  of: number;
  share: Share;
  verdict: 'ok' | 'low' | 'high';
}
export interface AbilityLine {
  name: string;
  patches: number;
  songs: number;
  short: boolean;
}

const line = (name: string, count: number, of: number, share: Share): Line => {
  const at = of ? count / of : 0;
  return { name, count, of, share, verdict: at < share[0] ? 'low' : at > share[1] ? 'high' : 'ok' };
};

/** A library counted against the targets, and its brief where it has one. */
export function score(
  library: readonly Played[],
  brief: Brief | null
): { shares: Line[]; mix: Line[]; abilities: AbilityLine[] } {
  const t = { ...TARGETS, ...brief?.targets };
  const of = library.length;
  const count = (is: (p: Played) => boolean): number => library.filter(is).length;
  return {
    shares: [
      line(
        'Effects',
        count((p) => !!(p.sound.fx ?? p.pattern?.fx)),
        of,
        t.effects
      ),
      line(
        'Library pattern',
        count((p) => !!p.pattern),
        of,
        t.pattern
      ),
      line(
        'Two-part song',
        count((p) => (p.pattern?.parts.length ?? 0) > 1),
        of,
        t.twoPart
      ),
      line(
        'Mod lanes',
        count((p) => (p.pattern?.lanes?.length ?? 0) > 0),
        of,
        t.lanes
      ),
      line(
        'Beginner',
        count((p) => p.sound.level === 1),
        of,
        t.beginner
      ),
      line(
        'Advanced',
        count((p) => p.sound.level === 3),
        of,
        t.advanced
      ),
      line('Plain chords', count(isPlainChords), of, t.plainChords),
    ],
    mix: Object.entries(brief?.mix ?? {}).map(([tag, share]) =>
      line(
        tag,
        count((p) => p.sound.tags[0] === tag),
        of,
        share
      )
    ),
    abilities: (brief?.abilities ?? []).map(({ name, used }) => {
      const with_ = library.filter(used);
      const songs = with_.filter((p) => isSong(p.pattern)).length;
      return { name, patches: with_.length, songs, short: with_.length < LEAST_PATCHES || !songs };
    }),
  };
}

/** Every pattern a sound plays by default, by the sound's `synth/id`. */
function defaultPatterns(): Map<string, Pattern> {
  const byKey = new Map(
    readdirSync(join(DATA, 'patterns')).flatMap((f) =>
      BatchSchema.parse(read(`patterns/${f}`)).patterns.map((p) => [p.key, p.pattern] as const)
    )
  );
  return new Map(
    DefaultsSchema.parse(read('pattern-defaults.json')).defaults.flatMap((d) => {
      const pattern = byKey.get(d.pattern);
      return pattern ? [[d.sound, PatternSchema.parse(pattern)] as const] : [];
    })
  );
}

function libraryOf(id: string, patterns: Map<string, Pattern>): Played[] {
  const def = getSynthDef(id);
  if (!def) throw new Error(`No synth "${id}"`);
  return LibrarySchema.parse(read(`sounds/${id}.json`)).sounds.map((raw) => {
    const checked = validatePreset(def, raw);
    if (!checked.ok) throw new Error(JSON.stringify(checked.problems));
    const { values, cables } = presetState(def, checked.value);
    const pattern = patterns.get(`${id}/${checked.value.id}`) ?? null;
    const patched = Object.fromEntries(cables.flatMap((c) => [c.from, c.to]).map((j) => [j, true]));
    const arpeggiating = isArpeggiating(def.toEngine(values, { wheel: 0, patched }));
    const ownFx = ownEffects(def, values, cables);
    return { sound: checked.value, values, cables: cables.length, pattern, ownFx, arpeggiating };
  });
}

async function briefOf(id: string): Promise<Brief | null> {
  const file = join(import.meta.dirname, id, 'brief.ts');
  if (!existsSync(file)) return null;
  const { BRIEF } = (await import(pathToFileURL(file).href)) as { BRIEF: Brief };
  return BRIEF;
}

const pct = (n: number): string => `${Math.round(n * 100)}%`;
const show = (l: Line): string =>
  `  ${l.name.padEnd(18)}${String(l.count).padStart(4)}  ${pct(l.of ? l.count / l.of : 0).padStart(4)}   wants ${pct(l.share[0])}-${pct(l.share[1])}${l.verdict === 'ok' ? '' : `   ${l.verdict.toUpperCase()}`}`;

async function main([only]: string[]): Promise<void> {
  const patterns = defaultPatterns();
  if (only) {
    const brief = await briefOf(only);
    const library = libraryOf(only, patterns);
    const s = score(library, brief);
    const plain = library.filter(isPlainChords).map((p) => p.sound.id);
    const size = brief?.size ?? LIBRARY_SIZE;
    const toWrite = Math.max(0, size - library.length);
    console.log(
      `${only}: ${library.length} patches${toWrite ? `, ${toWrite} short of ${size}` : ''}${brief ? '' : ', no brief yet'}\n`
    );
    s.shares.forEach((l) => console.log(show(l)));
    const own = library.filter((p) => p.ownFx.length);
    const either = library.filter((p) => p.ownFx.length || (p.sound.fx ?? p.pattern?.fx));
    if (own.length)
      console.log(
        `\n  ${own.length} use the synth's own effects (${pct(own.length / library.length)}), and ${either.length} have those or the rack's (${pct(either.length / library.length)})`
      );
    if (plain.length) console.log(`\nOnly slow block chords: ${plain.join(', ')}`);
    if (!brief) return;
    console.log('\nKinds of sound');
    s.mix.forEach((l) => console.log(show(l)));
    console.log('\nSignature abilities');
    for (const a of s.abilities)
      console.log(
        `  ${a.name.padEnd(34)}${String(a.patches).padStart(4)} patches ${String(a.songs).padStart(3)} songs${a.short ? '   SHORT' : ''}`
      );
    return;
  }
  for (const f of readdirSync(join(DATA, 'sounds')).sort()) {
    const id = f.replace(/\.json$/, '');
    const library = libraryOf(id, patterns);
    if (!library.length) continue;
    const brief = await briefOf(id);
    const { shares, abilities } = score(library, brief);
    const at = (name: string): string => {
      const l = shares.find((x) => x.name === name);
      return pct(l ? l.count / l.of : 0).padStart(4);
    };
    console.log(
      `${id.padEnd(22)}${String(library.length).padStart(4)}  effects ${at('Effects')}  pattern ${at('Library pattern')}  two-part ${at('Two-part song')}  lanes ${at('Mod lanes')}  plain ${at('Plain chords')}  ${brief ? `${abilities.filter((a) => a.short).length} of ${abilities.length} abilities short` : 'no brief'}`
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2)).catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
