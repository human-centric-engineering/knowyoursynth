/**
 * The effects a synth has itself (t-518), as against the outboard rack's (`audio/fx.ts`): which of them are heard with
 * the panel as it is. Read from what `toEngine()` gives the voice, so a knob at nothing is off here as it is to the ear,
 * and a synth needs no list of its own. `SynthDef.ownEffects` says only what the engine cannot: that a drive stage is an
 * effect and not the filter's or the amplifier's, what the panel calls one, and which output has to be patched.
 *
 * A ring modulator, an equaliser, a compressor and an auto-panner are not counted: they are how the sound is made, or
 * how it is balanced.
 */
import type { ControlValues, EngineParams, Preset, SynthDef } from '@/lib/app/synths/contract';
import { presetState } from '@/lib/app/synths/lib/patch';

/** The effects engine's algorithms (`audio/dm-fx.ts`) by the plain name of what they are; `null` for no effect. */
export const ALG_EFFECTS: Record<string, string[] | null> = {
  'tc-deepvrb': ['Reverb'],
  ambverb: ['Reverb'],
  roomrev: ['Reverb'],
  vintagerev: ['Reverb'],
  hallrev: ['Reverb'],
  chamberrev: ['Reverb'],
  platerev: ['Reverb'],
  richpltrev: ['Reverb'],
  gatedrev: ['Reverb'],
  reverse: ['Reverb'],
  shimmer: ['Reverb'],
  chorusverb: ['Chorus', 'Reverb'],
  delayverb: ['Delay', 'Reverb'],
  flangeverb: ['Flanger', 'Reverb'],
  moddlyrev: ['Modulation', 'Delay', 'Reverb'],
  midaseq: null,
  enhancer: null,
  faircomp: null,
  edisonex1: null,
  'auto-pan': null,
  noisegate: null,
  mulbnddist: ['Distortion'],
  rackamp: ['Amplifier'],
  delay: ['Delay'],
  '3tapdelay': ['Delay'],
  '4tapdelay': ['Delay'],
  't-raydelay': ['Delay'],
  decimdelay: ['Delay'],
  chorus: ['Chorus'],
  'chorus-d': ['Chorus'],
  ensemble: ['Ensemble'],
  flanger: ['Flanger'],
  phaser: ['Phaser'],
  moodfilter: ['Filter'],
  'dual-pitch': ['Pitch shifter'],
  'vintage-pitch': ['Pitch shifter'],
  rotaryspkr: ['Rotary speaker'],
};

/** What the slots of the effects engine sound: its mode, and an algorithm with its own MIX at nothing is not heard. */
const slotEffects = ({ fx }: EngineParams): string[] =>
  !fx || fx.mode === 'bypass'
    ? []
    : (fx.slots ?? []).flatMap((s) =>
        s.alg === null || s.level <= 0 || s.p.MIX === 0 ? [] : (ALG_EFFECTS[s.alg] ?? [])
      );

/** The synth's own effects in this panel, by name, each once. */
export function ownEffects(
  def: SynthDef,
  values: ControlValues,
  cables: readonly { from: string; to: string }[]
): string[] {
  const patched = Object.fromEntries(cables.flatMap((c) => [c.from, c.to]).map((j) => [j, true]));
  let e: EngineParams;
  try {
    e = def.toEngine(values, { wheel: 0, patched });
  } catch {
    // Called while the page draws: the voice is sent the same panel, and the page shows the error from that
    return [];
  }
  const named = def.ownEffects ?? {};
  const out = named.output;
  const reached = !out || cables.some((c) => c.from === out || c.to === out);
  const name = (n: string | ((v: ControlValues) => string) | undefined, plain: string): string =>
    typeof n === 'function' ? n(values) : (n ?? plain);
  const solar = e.solar?.fx;
  return [
    ...new Set([
      ...(named.drive && e.od?.on && (e.od.drive ?? 0) > 0 ? [named.drive] : []),
      ...(e.chorus?.on ? [name(named.chorus, 'Chorus')] : []),
      ...(e.tremolo?.on && e.tremolo.depth > 0 ? [name(named.tremolo, 'Tremolo')] : []),
      ...(reached && e.delay?.on && (e.delay.mix ?? 0) > 0 ? ['Delay'] : []),
      ...((e.matriarch?.delay.mix ?? 0) > 0 ? ['Delay'] : []),
      // The Syntrx II's reverb has no MIX: its output is all reverb, and `output` says whether it is patched
      ...(reached && e.rev?.on && (e.rev.mix > 0 || (out && !e.rev.unit)) ? ['Reverb'] : []),
      ...slotEffects(e),
      ...(solar && solar.blend > 0 && (solar.l.alg || solar.r.alg) ? ['Dual effector'] : []),
    ]),
  ];
}

/** The synth's own effects a patch uses, on its finished panel. */
export function patchOwnEffects(def: SynthDef, preset: Pick<Preset, 'steps' | 'phrase'>): string[] {
  const { values, cables } = presetState(def, preset);
  return ownEffects(def, values, cables);
}
