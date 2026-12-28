/**
 * The routing registry: every synth's signal routing, by synth id. A synth without one has no routing view yet.
 *
 * A routing joins by adding its module under `routing/` and one line below (`.context/app/synths.md`).
 * `tests/unit/lib/app/synths/routing.test.ts` checks every one listed here against its definition and its spec.
 *
 * The System 15, 35 and 55 are built from their definitions instead (`moog900Routing()`), so `getSynthRouting()`
 * takes the definition. Importing the definitions here would put them in every synth page's bundle, which loads one
 * definition at a time (`defs/load.ts`).
 */
import type { SynthDef, SynthRouting } from '@/lib/app/synths/contract';
import { moog900Routing } from '@/lib/app/synths/routing/moog900';
import { routing as modelD } from '@/lib/app/synths/routing/model-d';
import { routing as neutron } from '@/lib/app/synths/routing/neutron';
import { routing as pro1 } from '@/lib/app/synths/routing/pro-1';
import { routing as k2 } from '@/lib/app/synths/routing/k2';
import { routing as kobol } from '@/lib/app/synths/routing/kobol';
import { routing as waspDeluxe } from '@/lib/app/synths/routing/wasp-deluxe';
import { routing as b2600 } from '@/lib/app/synths/routing/b2600';
import { routing as tb303 } from '@/lib/app/synths/routing/tb-303';
import { routing as td3 } from '@/lib/app/synths/routing/td-3';
import { routing as donnerB1 } from '@/lib/app/synths/routing/donner-b1';
import { routing as grandmother } from '@/lib/app/synths/routing/grandmother';
import { routing as model15 } from '@/lib/app/synths/routing/model-15';
import { routing as cat } from '@/lib/app/synths/routing/cat';
import { routing as xm2 } from '@/lib/app/synths/routing/2-xm';
import { routing as polyD } from '@/lib/app/synths/routing/poly-d';
import { routing as jupiter4 } from '@/lib/app/synths/routing/jupiter-4';
import { routing as jupiter6 } from '@/lib/app/synths/routing/jupiter-6';
import { routing as jupiter8 } from '@/lib/app/synths/routing/jupiter-8';
import { routing as pro800 } from '@/lib/app/synths/routing/pro-800';
import { routing as buchlaEasel } from '@/lib/app/synths/routing/buchla-easel';
import { routing as ubXaD } from '@/lib/app/synths/routing/ub-xa-d';
import { routing as deepmind12d } from '@/lib/app/synths/routing/deepmind-12d';
import { routing as take5 } from '@/lib/app/synths/routing/take-5';
import { routing as cs80 } from '@/lib/app/synths/routing/cs-80';
import { routing as superGemini } from '@/lib/app/synths/routing/super-gemini';
import { routing as pearlSyncussion } from '@/lib/app/synths/routing/pearl-syncussion';
import { routing as behringerSyncussion } from '@/lib/app/synths/routing/behringer-syncussion';
import { routing as e7 } from '@/lib/app/synths/routing/e7';
import { routing as solar42n } from '@/lib/app/synths/routing/solar-42n';
import { routing as malevolent } from '@/lib/app/synths/routing/malevolent';
import { routing as mantis } from '@/lib/app/synths/routing/mantis';
import { routing as jp8080 } from '@/lib/app/synths/routing/jp-8080';
import { routing as polivoks } from '@/lib/app/synths/routing/polivoks';
import { routing as zeroCoast } from '@/lib/app/synths/routing/0-coast';
import { routing as minilogueXd } from '@/lib/app/synths/routing/minilogue-xd';
import { routing as sub37 } from '@/lib/app/synths/routing/sub-37';
import { routing as teo5 } from '@/lib/app/synths/routing/teo-5';
import { routing as nymphes } from '@/lib/app/synths/routing/nymphes';
import { routing as behringerOdyssey } from '@/lib/app/synths/routing/behringer-odyssey';
import { routing as emsVcs3 } from '@/lib/app/synths/routing/ems-vcs3';
import { routing as syntrxIi } from '@/lib/app/synths/routing/syntrx-ii';
import { routing as subharmonicon } from '@/lib/app/synths/routing/subharmonicon';
import { routing as dfam } from '@/lib/app/synths/routing/dfam';
import { routing as edge } from '@/lib/app/synths/routing/edge';
import { routing as microfreak } from '@/lib/app/synths/routing/microfreak';
import { routing as deckardsDream } from '@/lib/app/synths/routing/deckards-dream';
import { routing as protein } from '@/lib/app/synths/routing/protein';
import { routing as motorSynthMkii } from '@/lib/app/synths/routing/motor-synth-mkii';
import { routing as oscar } from '@/lib/app/synths/routing/oscar';
import { routing as labyrinth } from '@/lib/app/synths/routing/labyrinth';
import { routing as se02 } from '@/lib/app/synths/routing/se-02';
import { routing as monoLancet15 } from '@/lib/app/synths/routing/mono-lancet-15';
import { routing as perfourmerMk2 } from '@/lib/app/synths/routing/perfourmer-mk2';
import { routing as proton } from '@/lib/app/synths/routing/proton';
import { routing as mother32 } from '@/lib/app/synths/routing/mother-32';
import { routing as crave } from '@/lib/app/synths/routing/crave';
import { routing as darkEnergy1 } from '@/lib/app/synths/routing/dark-energy';
import { routing as darkEnergy2 } from '@/lib/app/synths/routing/dark-energy-ii';
import { routing as darkEnergy3 } from '@/lib/app/synths/routing/dark-energy-iii';
import { routing as prophet5 } from '@/lib/app/synths/routing/prophet-5';
import { routing as subPhatty } from '@/lib/app/synths/routing/sub-phatty';
import { routing as behringerWave } from '@/lib/app/synths/routing/behringer-wave';
import { routing as matriarch } from '@/lib/app/synths/routing/matriarch';
import { routing as sh101 } from '@/lib/app/synths/routing/sh-101';
import { routing as ms1 } from '@/lib/app/synths/routing/ms-1';
import { routing as transcendent2000 } from '@/lib/app/synths/routing/transcendent-2000';
import { routing as eastBeast } from '@/lib/app/synths/routing/east-beast';
import { routing as westPest } from '@/lib/app/synths/routing/west-pest';
import { routing as crema } from '@/lib/app/synths/routing/crema';
import { routing as sh09 } from '@/lib/app/synths/routing/sh-09';
import { routing as sh5 } from '@/lib/app/synths/routing/sh-5';
import { routing as ms5 } from '@/lib/app/synths/routing/ms-5';
import { routing as minimoogModelD } from '@/lib/app/synths/routing/minimoog-model-d';
import { routing as dMini } from '@/lib/app/synths/routing/d-mini';

export const SYNTH_ROUTINGS: SynthRouting[] = [
  modelD,
  neutron,
  pro1,
  k2,
  waspDeluxe,
  kobol,
  b2600,
  tb303,
  td3,
  donnerB1,
  grandmother,
  model15,
  cat,
  xm2,
  polyD,
  jupiter4,
  jupiter6,
  jupiter8,
  pro800,
  buchlaEasel,
  ubXaD,
  deepmind12d,
  take5,
  cs80,
  superGemini,
  pearlSyncussion,
  behringerSyncussion,
  e7,
  solar42n,
  malevolent,
  mantis,
  jp8080,
  polivoks,
  zeroCoast,
  minilogueXd,
  sub37,
  teo5,
  nymphes,
  behringerOdyssey,
  emsVcs3,
  syntrxIi,
  subharmonicon,
  dfam,
  edge,
  microfreak,
  deckardsDream,
  protein,
  crema,
  sh09,
  sh5,
  ms5,
  minimoogModelD,
  dMini,
  motorSynthMkii,
  oscar,
  labyrinth,
  se02,
  monoLancet15,
  perfourmerMk2,
  proton,
  mother32,
  crave,
  darkEnergy1,
  darkEnergy2,
  darkEnergy3,
  prophet5,
  subPhatty,
  behringerWave,
  matriarch,
  sh101,
  ms1,
  transcendent2000,
  eastBeast,
  westPest,
];

/** The routings built from their definition, by synth id. */
export const DERIVED_ROUTINGS: Record<string, (def: SynthDef) => SynthRouting> = {
  'system-15': moog900Routing,
  'system-35': moog900Routing,
  'system-55': moog900Routing,
};

const BY_ID = new Map(SYNTH_ROUTINGS.map((r) => [r.synth, r]));
const built = new WeakMap<SynthDef, SynthRouting>();

/** `def`'s routing, or undefined when it has none. A derived one is built once per definition. */
export function getSynthRouting(def: SynthDef): SynthRouting | undefined {
  const fixed = BY_ID.get(def.id);
  if (fixed) return fixed;
  const build = Object.hasOwn(DERIVED_ROUTINGS, def.id) ? DERIVED_ROUTINGS[def.id] : undefined;
  if (!build) return undefined;
  let r = built.get(def);
  if (!r) {
    r = build(def);
    built.set(def, r);
  }
  return r;
}
