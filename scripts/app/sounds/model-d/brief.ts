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
      why: 'Off the keyboard it is a second LFO, or FM at audio rate.',
      used: (p) => p.values['osc3.kbd'] === false,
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
