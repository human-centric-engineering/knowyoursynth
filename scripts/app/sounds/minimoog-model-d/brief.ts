/**
 * The Minimoog's brief (`f-library-blueprint` t-489): the Model D's voice, played from the left-hand controller. Its
 * panel is the Model D's but for the mod wheel, which is its only modulation depth, one GLIDE switch, and a VELOCITY
 * socket. What it adds to the family is a player's left hand, so its new patches are those.
 */
import { num, rides, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

/** Whether the lesson has a cable in from this socket. */
const patchedFrom = (p: Played, jack: string): boolean =>
  p.sound.steps.some((s) => s.cables?.some(([from]) => from === jack));

const modulates = (p: Played): boolean =>
  rides(p, '@wheel') && (p.values['mod.toOsc'] === true || p.values['mod.toFilter'] === true);

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Vibrato and sweeps on the mod wheel',
      why: 'The wheel is its only modulation depth, so vibrato, wah and growl are always brought in by hand. A Model D can leave them on.',
      used: modulates,
    },
    {
      name: 'Oscillator 3 or the filter EG on the wheel',
      why: 'The left side of MODULATION MIX: FM clang, a second LFO, or a pitch drop on every note, faded in by hand.',
      used: (p) =>
        modulates(p) &&
        num(p, 'mod.mix') < 10 &&
        (p.values['mod.srcA'] === 'eg' || p.values['osc3.kbd'] === false),
    },
    {
      name: 'The pitch wheel',
      why: 'Bends of up to a fifth, on the wheel beside the keys.',
      used: (p) => rides(p, '@bend'),
    },
    {
      name: 'Glide switched in and out',
      why: 'The GLIDE switch beside the keys: some notes slide and the rest land clean, with the GLIDE time left alone.',
      used: (p) => num(p, 'ctl.glide') > 0 && rides(p, 'ctl.glideOn'),
    },
    {
      name: 'Touch, by a cable from VELOCITY',
      why: 'A socket the Model D has not got: harder notes open the filter or play louder.',
      used: (p) => patchedFrom(p, 'j.velOut'),
    },
    {
      name: 'Feedback with no cable',
      why: 'The external input takes the synth’s own output back in, for thickness and then growl.',
      used: (p) => p.values['mix.extOn'] === true && num(p, 'mix.ext') > 0,
    },
    {
      name: 'Three oscillators in one voice',
      why: 'The weight it is known for: unisons, fifths and octaves on one key.',
      used: (p) => ['mix.osc1On', 'mix.osc2On', 'mix.osc3On'].every((id) => p.values[id] === true),
    },
  ],
  mix: {
    lead: [0.2, 0.3],
    bass: [0.12, 0.2],
    keys: [0.08, 0.14],
    wind: [0.06, 0.12],
    strings: [0.04, 0.08],
    brass: [0.04, 0.08],
    fx: [0.05, 0.12],
  },
  ownEffects: [],
  rides: ['@wheel', '@bend', 'ctl.glideOn', 'filter.cutoff', 'filter.emphasis'],
  leaveOut: [
    'Chords and wide pads: it plays one note at a time.',
    'High-pass sounds: its filter is low-pass only.',
    'Modulation that is always on: the wheel starts at rest, so such a sound opens still.',
  ],
  // the wheel is its only modulation, so every modulated patch needs a lane to be heard
  targets: { lanes: [0.35, 0.5] },
};
