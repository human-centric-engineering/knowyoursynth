/**
 * Two readings of a patch, held against each other: the wave story follows the engine's parameters back from the output
 * (`wavestory.ts`), and the sound path follows the signal diagram's blocks (`explain-signal.ts` over `routingState`).
 * The tutor says both in one answer, so where they name different sources one of them is telling the learner something
 * false. Over every synth's Default patch and every library patch, read from the seed data with no database.
 *
 * About 5,500 panels in some two seconds, reading the seed data included.
 *
 * @see lib/app/tutor/explain-signal.ts
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db/client', () => ({ prisma: {} }));

import { SYNTH_DEFS, type AppSynthDef } from '@/lib/app/synths/defs';
import { presetState } from '@/lib/app/synths/lib/patch';
import { waveSources, waveWords, type WaveSource } from '@/lib/app/synths/lib/wavestory';
import { getSynthRouting } from '@/lib/app/synths/routing';
import { validatePreset } from '@/lib/app/synths/validate';
import { soundPath } from '@/lib/app/tutor/explain-signal';
import type { SynthRouting } from '@/lib/app/synths/contract';
import { loadCatalogueData } from '@/prisma/seeds/app-knowyoursynth/catalogue-data';

/** Blocks drawn among the oscillators that are no source of sound: they tune or drive one, or multiply two. */
const NOT_SOURCES: Record<string, string[]> = {
  oscar: ['pitch'],
  'minimoog-model-d': ['pitch'],
  'perfourmer-mk2': ['ref'],
  'pearl-syncussion': ['ch1_tune', 'ch2_tune'],
  'behringer-syncussion': ['ch1_tune', 'ch2_tune'],
  'jp-8080': ['ring', 'lo_ring'],
};

const channel = ({ voice }: WaveSource) => `ch${voice + 1}`;
const lower = ({ voice }: WaveSource) => (voice ? 'lo_' : '');
/** The Super Gemini's osc3 is a super saw's copy of DDS 1, or the sub where that is on. */
const GEMINI: Record<string, string[]> = {
  osc1: ['dds1'],
  osc2: ['dds1'],
  osc3: ['dds1', 'sub'],
  osc4: ['dds2'],
  noise: ['dds1', 'dds2'],
};
/**
 * The block or blocks a source of the engine's is drawn as, on a synth where it is not simply the oscillator of that
 * number or the noise: a noise that is one of an oscillator's waveforms, a second oscillator that the engine adds to
 * play a sub or a super saw, a synth of several voices.
 */
const DRAWN_AS: Record<string, (s: WaveSource) => string[] | undefined> = {
  // from VCO 1's NOISE position, or its own jack
  k2: (s) => (s.source === 'noise' ? ['vco1', 'noise'] : undefined),
  'sh-09': (s) => (s.source === 'noise' ? ['vco'] : undefined),
  'jupiter-6': (s) => (s.source === 'noise' ? ['vco2'] : undefined),
  'jupiter-8': (s) => (s.source === 'noise' ? ['vco2'] : undefined),
  'mono-lancet-15': (s) => (s.source === 'noise' ? ['vco2'] : undefined),
  'perfourmer-mk2': (s) => [`${channel(s)}_vco`],
  '2-xm': (s) =>
    s.source === 'noise'
      ? ['noise']
      : [s.source === 'osc3' ? 'tuning_ref' : `xm${s.voice + 1}_vco${s.source.slice(3)}`],
  'cs-80': (s) => [`${channel(s)}_${s.source === 'noise' ? 'noise' : 'vco'}`],
  'deckards-dream': (s) => [`${channel(s)}_${s.source === 'noise' ? 'noise' : 'vco'}`],
  'pearl-syncussion': (s) => [`${channel(s)}_${s.source}`],
  'behringer-syncussion': (s) => [`${channel(s)}_${s.source}`],
  'super-gemini': (s) => GEMINI[s.source].map((b) => `${s.voice ? 'lo' : 'up'}_${b}`),
  'jp-8080': (s) => [`${lower(s)}${s.source}`],
  'syntrx-ii': (s) => (s.source === 'osc4' ? ['osc2'] : undefined),
  mantis: (s) => (s.source === 'osc3' ? ['osc2'] : s.source === 'osc4' ? ['sub'] : undefined),
  microfreak: () => ['osc'],
  crema: (s) => [s.voice ? 'tex' : 'lines'],
  'motor-synth-mkii': (s) => [s.voice === 2 ? 'dco' : `v${s.voice + 1}_wave`],
  '0-coast': (s) => [s.source === 'osc1' ? 'osc' : 'multiply'],
};

/** Patches where the two cannot agree, each with the reason. A new one is a bug until it is shown to be here for good. */
const DIFFER: Record<string, string> = {
  'protein pr-ring-bells':
    'DIRT set to Ring multiplies the oscillators: a source on the diagram, no noise in the engine',
};

interface Panel {
  def: AppSynthDef;
  routing: SynthRouting;
  id: string;
  state: ReturnType<typeof presetState>;
}
let panels: Panel[] = [];

beforeAll(() => {
  const data = loadCatalogueData();
  panels = SYNTH_DEFS.flatMap((def) => {
    const routing = getSynthRouting(def);
    if (!routing) return [];
    const library = data.sounds
      .filter((f) => f.synth === def.id)
      .flatMap((f) => f.sounds)
      .map((raw) => {
        const read = validatePreset(def, raw);
        if (!read.ok) throw new Error(`${def.id}: ${JSON.stringify(read.problems)}`);
        return read.value;
      });
    return [
      { def, routing, id: `${def.id} default`, state: presetState(def) },
      ...library.map((s) => ({
        def,
        routing,
        id: `${def.id} ${s.id}`,
        state: presetState(def, s),
      })),
    ];
  });
}, 60_000);

const pathOf = ({ def, routing, state }: Panel) =>
  soundPath(
    { def, values: state.values, cables: state.cables.map((c) => [c.from, c.to]) },
    routing
  );

/** The diagram's sources: every block drawn as an oscillator or as noise. */
const sourceBlocks = (def: AppSynthDef, routing: SynthRouting) =>
  routing.blocks.filter(
    (b) =>
      (b.module === 'osc' || b.symbol === 'osc' || b.symbol === 'noise') &&
      !NOT_SOURCES[def.id]?.includes(b.id)
  );

/** Those of them heard: on the path, and feeding something other than another source, unless to ring with it. */
function drawn(panel: Panel): string[] {
  const { path, links } = pathOf(panel);
  const ids = new Set(sourceBlocks(panel.def, panel.routing).map((b) => b.id));
  const rings = (from: string, to: string) =>
    panel.routing.edges.some((e) => e.from === from && e.to === to && e.label === 'ring');
  return path.filter(
    (id) =>
      ids.has(id) &&
      links.some(([f, t]) => f === id && path.includes(t) && (!ids.has(t) || rings(f, t)))
  );
}

/** What each of the story's sources is drawn as: one of each list has to be on the path. */
function named({ def, routing }: Panel, sources: WaveSource[]): string[][] {
  const blocks = sourceBlocks(def, routing);
  const isNoise = (b: { id: string; symbol?: string }) =>
    b.symbol === 'noise' || b.id.includes('noise');
  const oscs = blocks.filter((b) => !isNoise(b));
  const sub = blocks.find((b) => b.id === 'sub');
  return sources.flatMap((s) => {
    const own = DRAWN_AS[def.id]?.(s) ?? [
      (s.source === 'noise' ? blocks.find(isNoise) : oscs[Number(s.source.slice(3)) - 1])?.id ??
        `no block for ${s.source}`,
    ];
    if (!sub || !s.waves.includes('sub')) return [own];
    return s.waves.length > 1 ? [own, [sub.id]] : [[sub.id]];
  });
}

describe('the wave story and the sound path', () => {
  it('name the same sources on every Default and library patch', () => {
    expect(panels.length).toBeGreaterThan(5000);
    const wrong = panels.flatMap((panel) => {
      const sources = waveSources(panel.def, panel.state.values, panel.state.cables);
      // an engine of its own, of which the story says nothing
      if (!sources) return [];
      const story = named(panel, sources);
      const path = drawn(panel);
      const agree =
        story.every((blocks) => blocks.some((b) => path.includes(b))) &&
        path.every((b) => story.some((blocks) => blocks.includes(b)));
      return agree ? [] : [`${panel.id}: story ${story.join(' + ')}, path ${path.join(' + ')}`];
    });
    const known = (row: string) => Object.keys(DIFFER).some((id) => row.startsWith(`${id}:`));
    expect(wrong.filter((row) => !known(row))).toEqual([]);
    // an exception that no longer differs is taken off the list
    expect(wrong.filter(known)).toHaveLength(Object.keys(DIFFER).length);
  }, 60_000);

  it('have a filter on the path whenever the story says what one does', () => {
    const wrong = panels.flatMap((panel) => {
      const { def, routing, state } = panel;
      const filters = routing.blocks.filter((b) => b.module === 'filter').map((b) => b.id);
      if (!filters.length || !waveSources(def, state.values, state.cables)) return [];
      const told = waveWords(def, state.values, state.cables, 0).some((s) => s.id === 'filter');
      const { path } = pathOf(panel);
      // the other way round is no lie: a filter can be wired in with nothing going through it
      return !told || filters.some((id) => path.includes(id)) ? [] : [panel.id];
    });
    expect(wrong).toEqual([]);
  }, 60_000);
});
