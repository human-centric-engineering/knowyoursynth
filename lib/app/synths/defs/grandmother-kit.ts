/**
 * What the Moog Grandmother and Behringer's copy of it, the Model 15, say about two inputs they share: Oscillator 2's
 * linear FM (dest `linFm2`) and the VCA's control voltage (dest `ampMul`). Only the wording that holds for both is
 * here; what each maker's manual says differently is in its own definition.
 */
import type { ControlValues, JackHearContext } from '@/lib/app/synths/contract';
import { fmtHz } from '@/lib/app/synths/lib/maps';

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The first sentence about a cable into Oscillator 2's linear FM input. */
export const LIN_FM_DOES =
  'It swings Oscillator 2’s frequency by up to as much again: a full positive voltage plays it an octave up, and a full negative one stops it.';

/** What a cable into Oscillator 2's linear FM input sounds like. The input passes steady voltages too. */
export function linFmHear(_v: ControlValues, x: JackHearContext): string | null {
  // a synced oscillator keeps its master's pitch, so what is slow enough to follow sweeps its tone
  if (x.synced && !['none', 'audio', 'fast', 'noise'].includes(x.kind))
    return x.kind === 'env'
      ? 'Oscillator 2 is hard-synced, so its pitch cannot move. The envelope sweeps its tone instead, the tearing sync sweep.'
      : `Oscillator 2 is hard-synced, so its pitch cannot move. ${cap(x.src)} moves its tone instead.`;
  switch (x.kind) {
    case 'none':
      return null;
    case 'audio':
    case 'fast':
      return x.self
        ? 'Oscillator 2 bends its own frequency, which leans its wave over: the tone turns brighter and rougher, and drops in pitch.'
        : `Linear FM: ${x.src} shakes Oscillator 2 many times a cycle. You hear new, bell-like or metallic overtones, and the note keeps its pitch as the depth goes up.`;
    case 'noise':
      return 'Noise roughens Oscillator 2 into a pitched hiss.';
    case 'lfo':
      return `${cap(x.src)} is slow enough to hear as a bend: Oscillator 2’s pitch swings up and down at ${fmtHz(x.hz)}, further down than up. For FM, patch an oscillator’s output here.`;
    case 'env':
      return x.sign < 0
        ? 'Oscillator 2 dips as the envelope rises, and climbs back to pitch as it falls.'
        : 'Oscillator 2 swoops up as the envelope rises, and falls back to pitch as it falls.';
    case 'kbd':
      return 'The keys already set Oscillator 2’s pitch, and this moves it again: by nothing at middle C and by more the further you play from it, so it no longer plays in tune.';
    case 'random':
      return `Oscillator 2’s pitch moves to ${x.live}, further down than up. For FM, patch an oscillator’s output here.`;
    default:
      return `${cap(x.src)} shifts Oscillator 2’s pitch by the same share of its frequency on every note. For FM, patch an oscillator’s output here.`;
  }
}

/** Whether the VCA stands open: VCA MODE DRONE on the Grandmother, ON on the Model 15. */
const drones = (v: ControlValues): boolean => v['vca.mode'] === 'drone' || v['vca.mode'] === 'on';

/** The first sentence about a cable into the VCA's control input. */
export const vcaCvDoes = (v: ControlValues): string =>
  drones(v)
    ? 'With the VCA held open, the cable alone sets the loudness: no voltage, or a negative one, is silence.'
    : 'The loudness is multiplied by the cable: a full voltage leaves each note as it was, and no voltage, or a negative one, is silence.';

/** What a cable into the VCA's control input sounds like. */
export function vcaCvHear(v: ControlValues, x: JackHearContext): string | null {
  const drone = drones(v);
  const keys = drone
    ? ' It goes on with no key held.'
    : ' It works inside each note, so nothing sounds between them.';
  if (x.kind === 'none') return null;
  // 0 at middle C and a full voltage an octave away, so half the keyboard is silent
  if (x.kind === 'kbd')
    return x.sign < 0
      ? 'Lower notes are louder. From middle C up the voltage is zero or less, so those notes are silent.'
      : 'Higher notes are louder. From middle C down the voltage is zero or less, so those notes are silent.';
  if (x.uni && x.sign < 0)
    return `${cap(x.src)} only goes negative here, and a negative voltage shuts the VCA: silence.`;
  switch (x.kind) {
    case 'lfo':
      return `Tremolo: the volume rises and falls at ${fmtHz(x.hz)}.${x.uni ? '' : ' During the lower half of each cycle the VCA is shut, so the sound comes in pulses.'}${keys}`;
    case 'fast':
    case 'audio':
      return `Amplitude modulation: ${x.src} opens and shuts the VCA many times a second, which adds ring-modulator-like overtones.${keys}`;
    case 'noise':
      return `Noise shakes the volume, which makes the sound gritty and torn.${keys}`;
    case 'env':
      return drone
        ? 'The envelope sets the loudness, so notes swell and fade even though the VCA is held open.'
        : v['vca.mode'] === 'env'
          ? 'Each note’s loudness is multiplied by the envelope a second time, so it falls away faster.'
          : 'Each note takes the envelope’s shape while its key is held, instead of staying at full level.';
    case 'gate':
      return drone
        ? 'The sound is on while a key is down and off when it is let go, like an organ.'
        : 'Notes sound as they did while a key is held, and stop dead when it is let go.';
    case 'random':
      return `The volume moves to ${x.live}. The steps below zero are silent.${keys}`;
    default:
      return `${cap(x.src)} sets how loud ${drone ? 'the sound' : 'each note'} is.`;
  }
}
