/** The Model D's brief: the library the blueprint's targets were read from. See `.context/app/library-blueprint.md`. */
import { num, rides, type Brief } from '@/scripts/app/sounds/brief-kit';

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Three oscillators in one voice',
      why: 'Weight and width from a single note: unisons, fifths and octaves.',
      used: (p) => ['mix.osc1On', 'mix.osc2On', 'mix.osc3On'].every((id) => p.values[id] === true),
    },
    {
      name: 'Oscillator 3 as a modulator',
      why: 'Off the keyboard and into the mod bus it is a second LFO, or FM at audio rate.',
      // off the keyboard alone is a drone: it has to reach the pitch or the filter
      used: (p) =>
        p.values['osc3.kbd'] === false &&
        p.values['mod.srcA'] === 'osc3' &&
        num(p, 'mod.mix') < 10 &&
        (p.values['mod.toOsc'] === true || p.values['mod.toFilter'] === true),
    },
    {
      name: 'Played on the mod wheel',
      why: 'Vibrato, wobble and growl brought in by hand.',
      used: (p) => rides(p, '@wheel'),
    },
    {
      name: 'Glide',
      why: 'The gliding mono lead is its best-known sound.',
      used: (p) => num(p, 'ctl.glide') > 0,
    },
  ],
  mix: { lead: [0.18, 0.28], bass: [0.15, 0.25], fx: [0.08, 0.16], keys: [0.05, 0.12] },
  ownEffects: [],
  rides: ['@wheel', 'filter.cutoff', 'filter.emphasis'],
  leaveOut: ['Chords and wide pads: it plays one note at a time.'],
};
