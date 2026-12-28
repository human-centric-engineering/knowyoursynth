/**
 * The definition registry: every synth the app can play, by id (D1).
 *
 * Ported from the prototype file `src/synths/index.js`, which was also the catalogue. Here it
 * holds the instrument only. Which synths are listed, and in what order, is the `Synth` table's
 * job (m2), and a synth's "Heard on" list comes from the databank (`f-databank`), not from this
 * file.
 *
 * Every definition at once, for server code: the read layer, the seed and `check:synths`. The synth page loads only
 * the one it shows, through `defs/load.ts`; it must not import this file, which would bundle them all.
 *
 * A synth joins by adding its module under `defs/`, one line below and one line in `defs/load.ts`
 * (`.context/app/synths.md`).
 */
import type { SynthDef } from '@/lib/app/synths/contract';
import modelD from '@/lib/app/synths/defs/model-d';
import neutron from '@/lib/app/synths/defs/neutron';
import pro1 from '@/lib/app/synths/defs/pro-1';
import k2 from '@/lib/app/synths/defs/k2';
import b2600 from '@/lib/app/synths/defs/b2600';
import kobol from '@/lib/app/synths/defs/kobol';
import waspDeluxe from '@/lib/app/synths/defs/wasp-deluxe';
import tb303 from '@/lib/app/synths/defs/tb-303';
import td3 from '@/lib/app/synths/defs/td-3';
import model15 from '@/lib/app/synths/defs/model-15';
import grandmother from '@/lib/app/synths/defs/grandmother';
import cat from '@/lib/app/synths/defs/cat';
import xm2 from '@/lib/app/synths/defs/2-xm';
import polyD from '@/lib/app/synths/defs/poly-d';
import pro800 from '@/lib/app/synths/defs/pro-800';
import emsVcs3 from '@/lib/app/synths/defs/ems-vcs3';
import buchlaEasel from '@/lib/app/synths/defs/buchla-easel';
import ubXaD from '@/lib/app/synths/defs/ub-xa-d';
import jupiter4 from '@/lib/app/synths/defs/jupiter-4';
import jupiter6 from '@/lib/app/synths/defs/jupiter-6';
import jupiter8 from '@/lib/app/synths/defs/jupiter-8';
import deepmind12d from '@/lib/app/synths/defs/deepmind-12d';
import system15 from '@/lib/app/synths/defs/system-15';
import system35 from '@/lib/app/synths/defs/system-35';
import system55 from '@/lib/app/synths/defs/system-55';
import donnerB1 from '@/lib/app/synths/defs/donner-b1';
import take5 from '@/lib/app/synths/defs/take-5';
import cs80 from '@/lib/app/synths/defs/cs-80';
import superGemini from '@/lib/app/synths/defs/super-gemini';
import pearlSyncussion from '@/lib/app/synths/defs/pearl-syncussion';
import behringerSyncussion from '@/lib/app/synths/defs/behringer-syncussion';
import e7 from '@/lib/app/synths/defs/e7';
import syntrxII from '@/lib/app/synths/defs/syntrx-ii';
import solar42n from '@/lib/app/synths/defs/solar-42n';
import malevolent from '@/lib/app/synths/defs/malevolent';
import mantis from '@/lib/app/synths/defs/mantis';
import jp8080 from '@/lib/app/synths/defs/jp-8080';
import polivoks from '@/lib/app/synths/defs/polivoks';
import zeroCoast from '@/lib/app/synths/defs/0-coast';
import minilogueXd from '@/lib/app/synths/defs/minilogue-xd';
import sub37 from '@/lib/app/synths/defs/sub-37';
import teo5 from '@/lib/app/synths/defs/teo-5';
import nymphes from '@/lib/app/synths/defs/nymphes';
import behringerOdyssey from '@/lib/app/synths/defs/behringer-odyssey';
import subharmonicon from '@/lib/app/synths/defs/subharmonicon';
import dfam from '@/lib/app/synths/defs/dfam';
import edge from '@/lib/app/synths/defs/edge';
import microfreak from '@/lib/app/synths/defs/microfreak';
import deckardsDream from '@/lib/app/synths/defs/deckards-dream';
import protein from '@/lib/app/synths/defs/protein';
import crema from '@/lib/app/synths/defs/crema';
import sh09 from '@/lib/app/synths/defs/sh-09';
import sh5 from '@/lib/app/synths/defs/sh-5';
import ms5 from '@/lib/app/synths/defs/ms-5';
import minimoogModelD from '@/lib/app/synths/defs/minimoog-model-d';
import dMini from '@/lib/app/synths/defs/d-mini';
import motorSynthMkii from '@/lib/app/synths/defs/motor-synth-mkii';
import oscar from '@/lib/app/synths/defs/oscar';
import labyrinth from '@/lib/app/synths/defs/labyrinth';
import se02 from '@/lib/app/synths/defs/se-02';
import monoLancet15 from '@/lib/app/synths/defs/mono-lancet-15';
import perfourmerMk2 from '@/lib/app/synths/defs/perfourmer-mk2';
import proton from '@/lib/app/synths/defs/proton';
import mother32 from '@/lib/app/synths/defs/mother-32';
import crave from '@/lib/app/synths/defs/crave';
import darkEnergy1 from '@/lib/app/synths/defs/dark-energy';
import darkEnergy2 from '@/lib/app/synths/defs/dark-energy-ii';
import darkEnergy3 from '@/lib/app/synths/defs/dark-energy-iii';
import prophet5 from '@/lib/app/synths/defs/prophet-5';
import subPhatty from '@/lib/app/synths/defs/sub-phatty';
import behringerWave from '@/lib/app/synths/defs/behringer-wave';
import matriarch from '@/lib/app/synths/defs/matriarch';
import sh101 from '@/lib/app/synths/defs/sh-101';
import ms1 from '@/lib/app/synths/defs/ms-1';
import transcendent2000 from '@/lib/app/synths/defs/transcendent-2000';
import eastBeast from '@/lib/app/synths/defs/east-beast';
import westPest from '@/lib/app/synths/defs/west-pest';

/** A definition as the app holds it: always versioned. */
export type AppSynthDef = SynthDef & { version: number };

/** Every ported definition. Order carries no meaning. */
export const SYNTH_DEFS: readonly AppSynthDef[] = [
  modelD,
  neutron,
  pro1,
  k2,
  b2600,
  kobol,
  waspDeluxe,
  tb303,
  td3,
  model15,
  grandmother,
  cat,
  xm2,
  polyD,
  pro800,
  emsVcs3,
  buchlaEasel,
  ubXaD,
  jupiter4,
  jupiter6,
  jupiter8,
  deepmind12d,
  system15,
  system35,
  system55,
  donnerB1,
  take5,
  cs80,
  superGemini,
  pearlSyncussion,
  behringerSyncussion,
  e7,
  syntrxII,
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

const byId = new Map(SYNTH_DEFS.map((d) => [d.id, d]));

/** The definition for an id, or `null` when no synth has that id. */
export function getSynthDef(id: string): AppSynthDef | null {
  return byId.get(id) ?? null;
}
