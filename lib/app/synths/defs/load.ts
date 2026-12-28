/**
 * The definition registry as the browser reaches it: one definition at a time, by id.
 *
 * The synth page is a client component, and a definition holds functions (`toEngine`, `fmt`), so the server cannot
 * hand one over as props: the page has to import it. Importing `defs/index.ts` would put every registered definition
 * in the page's bundle, the DeepMind (1,568 controls, 1.3 MB serialised) included, to play one of them. Here each
 * definition is its own dynamic `import()`, so the bundler gives each one its own chunk and the page fetches only the
 * one it shows.
 *
 * Server code (the read layer, the seed, `check:synths`) keeps using `defs/index.ts`, which holds every definition
 * at once. A synth joins both: one line in `SYNTH_DEFS` there and one line in `LOADERS` here. `registry.test.ts`
 * fails when the two disagree, and `load-chunks.test.ts` fails when a definition reaches the page's own bundle.
 *
 * The cost: a raw `import()` gets no preload hint in the server's HTML, so on a first visit the definition is
 * requested only once the page's own code has run, and the panel the server drew is not interactive until it
 * arrives. One extra round trip for one definition, against every definition in every page's bundle. Measured on the
 * largest, the DeepMind (t-22, production build, Fast 3G): its chunk is 73 KB minified, 23 KB gzipped (the source
 * builds its controls in loops), and arrives 50 ms after Model D's, in a page whose shared bundle takes six seconds on
 * that network. Revisit if a definition makes that wait noticeable:
 * preloading the chunk for the id the server rendered is the fix.
 */
import type { AppSynthDef } from '@/lib/app/synths/defs';

/** One literal `import()` per definition: a path the bundler cannot see is a path it cannot split. */
const LOADERS: Record<string, () => Promise<{ default: AppSynthDef }>> = {
  'model-d': () => import('@/lib/app/synths/defs/model-d'),
  neutron: () => import('@/lib/app/synths/defs/neutron'),
  'pro-1': () => import('@/lib/app/synths/defs/pro-1'),
  k2: () => import('@/lib/app/synths/defs/k2'),
  b2600: () => import('@/lib/app/synths/defs/b2600'),
  kobol: () => import('@/lib/app/synths/defs/kobol'),
  'wasp-deluxe': () => import('@/lib/app/synths/defs/wasp-deluxe'),
  'tb-303': () => import('@/lib/app/synths/defs/tb-303'),
  'td-3': () => import('@/lib/app/synths/defs/td-3'),
  'model-15': () => import('@/lib/app/synths/defs/model-15'),
  grandmother: () => import('@/lib/app/synths/defs/grandmother'),
  cat: () => import('@/lib/app/synths/defs/cat'),
  '2-xm': () => import('@/lib/app/synths/defs/2-xm'),
  'poly-d': () => import('@/lib/app/synths/defs/poly-d'),
  'pro-800': () => import('@/lib/app/synths/defs/pro-800'),
  'ems-vcs3': () => import('@/lib/app/synths/defs/ems-vcs3'),
  'buchla-easel': () => import('@/lib/app/synths/defs/buchla-easel'),
  'ub-xa-d': () => import('@/lib/app/synths/defs/ub-xa-d'),
  'jupiter-4': () => import('@/lib/app/synths/defs/jupiter-4'),
  'jupiter-6': () => import('@/lib/app/synths/defs/jupiter-6'),
  'jupiter-8': () => import('@/lib/app/synths/defs/jupiter-8'),
  'deepmind-12d': () => import('@/lib/app/synths/defs/deepmind-12d'),
  'system-15': () => import('@/lib/app/synths/defs/system-15'),
  'system-35': () => import('@/lib/app/synths/defs/system-35'),
  'system-55': () => import('@/lib/app/synths/defs/system-55'),
  'donner-b1': () => import('@/lib/app/synths/defs/donner-b1'),
  'take-5': () => import('@/lib/app/synths/defs/take-5'),
  'cs-80': () => import('@/lib/app/synths/defs/cs-80'),
  'super-gemini': () => import('@/lib/app/synths/defs/super-gemini'),
  'pearl-syncussion': () => import('@/lib/app/synths/defs/pearl-syncussion'),
  'behringer-syncussion': () => import('@/lib/app/synths/defs/behringer-syncussion'),
  e7: () => import('@/lib/app/synths/defs/e7'),
  'syntrx-ii': () => import('@/lib/app/synths/defs/syntrx-ii'),
  'solar-42n': () => import('@/lib/app/synths/defs/solar-42n'),
  malevolent: () => import('@/lib/app/synths/defs/malevolent'),
  mantis: () => import('@/lib/app/synths/defs/mantis'),
  'jp-8080': () => import('@/lib/app/synths/defs/jp-8080'),
  polivoks: () => import('@/lib/app/synths/defs/polivoks'),
  '0-coast': () => import('@/lib/app/synths/defs/0-coast'),
  'minilogue-xd': () => import('@/lib/app/synths/defs/minilogue-xd'),
  'sub-37': () => import('@/lib/app/synths/defs/sub-37'),
  'teo-5': () => import('@/lib/app/synths/defs/teo-5'),
  nymphes: () => import('@/lib/app/synths/defs/nymphes'),
  'behringer-odyssey': () => import('@/lib/app/synths/defs/behringer-odyssey'),
  subharmonicon: () => import('@/lib/app/synths/defs/subharmonicon'),
  dfam: () => import('@/lib/app/synths/defs/dfam'),
  edge: () => import('@/lib/app/synths/defs/edge'),
  microfreak: () => import('@/lib/app/synths/defs/microfreak'),
  'deckards-dream': () => import('@/lib/app/synths/defs/deckards-dream'),
  protein: () => import('@/lib/app/synths/defs/protein'),
  crema: () => import('@/lib/app/synths/defs/crema'),
  'sh-09': () => import('@/lib/app/synths/defs/sh-09'),
  'sh-5': () => import('@/lib/app/synths/defs/sh-5'),
  'ms-5': () => import('@/lib/app/synths/defs/ms-5'),
  'minimoog-model-d': () => import('@/lib/app/synths/defs/minimoog-model-d'),
  'd-mini': () => import('@/lib/app/synths/defs/d-mini'),
  'motor-synth-mkii': () => import('@/lib/app/synths/defs/motor-synth-mkii'),
  oscar: () => import('@/lib/app/synths/defs/oscar'),
  labyrinth: () => import('@/lib/app/synths/defs/labyrinth'),
  'se-02': () => import('@/lib/app/synths/defs/se-02'),
  'mono-lancet-15': () => import('@/lib/app/synths/defs/mono-lancet-15'),
  'perfourmer-mk2': () => import('@/lib/app/synths/defs/perfourmer-mk2'),
  proton: () => import('@/lib/app/synths/defs/proton'),
  'mother-32': () => import('@/lib/app/synths/defs/mother-32'),
  crave: () => import('@/lib/app/synths/defs/crave'),
  'dark-energy': () => import('@/lib/app/synths/defs/dark-energy'),
  'dark-energy-ii': () => import('@/lib/app/synths/defs/dark-energy-ii'),
  'dark-energy-iii': () => import('@/lib/app/synths/defs/dark-energy-iii'),
  'prophet-5': () => import('@/lib/app/synths/defs/prophet-5'),
  'sub-phatty': () => import('@/lib/app/synths/defs/sub-phatty'),
  'behringer-wave': () => import('@/lib/app/synths/defs/behringer-wave'),
  matriarch: () => import('@/lib/app/synths/defs/matriarch'),
  'sh-101': () => import('@/lib/app/synths/defs/sh-101'),
  'ms-1': () => import('@/lib/app/synths/defs/ms-1'),
  'transcendent-2000': () => import('@/lib/app/synths/defs/transcendent-2000'),
  'east-beast': () => import('@/lib/app/synths/defs/east-beast'),
  'west-pest': () => import('@/lib/app/synths/defs/west-pest'),
};

/** Every id a loader exists for. */
export const LOADABLE_SYNTH_IDS: readonly string[] = Object.keys(LOADERS);

const pending = new Map<string, Promise<AppSynthDef>>();
const loaded = new Map<string, AppSynthDef>();

/**
 * The definition for an id, loading it on first call, or `null` when no synth has that id. Every call for one id
 * returns the same promise, which React's `use()` needs to tell one load from the next.
 */
export function loadSynthDef(id: string): Promise<AppSynthDef> | null {
  if (!Object.hasOwn(LOADERS, id)) return null;
  let promise = pending.get(id);
  if (!promise) {
    promise = LOADERS[id]().then((m) => {
      loaded.set(id, m.default);
      return m.default;
    });
    // A failed load (a chunk the network lost) is not kept, so the next render tries again.
    promise.catch(() => pending.delete(id));
    pending.set(id, promise);
  }
  return promise;
}

/** The definition for an id if it has already loaded, so a page that has it renders without suspending. */
export function loadedSynthDef(id: string): AppSynthDef | undefined {
  return loaded.get(id);
}
