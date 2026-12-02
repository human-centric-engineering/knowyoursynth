/**
 * The "How to approach sound design" lesson's own settings and content (`f-learn` t-375): the knob positions its
 * drawings read, the six-step checklist and the five sounds.
 *
 * The settings are the lesson's, not a synth's: knobs 0–10, the cutoff −5…5, an octave in feet. Every drawing reads
 * them through `lib/app/learn/illustrate.ts`. Which panel control each one stands for on the Model D is
 * `lib/app/learn/model-d.ts`; t-376 turns that into a lesson map per synth.
 *
 * Copy is the approved mock-up's (the Hub document `learn-approaching-sound-design-mock-up`).
 */

import {
  cutoffHz,
  knobSeconds,
  LESSON_NOTE_HZ,
  NO_RELEASE,
  rangeMultiplier,
  type Adsr,
  type Range,
  type WaveShape,
} from '@/lib/app/learn/illustrate';

export interface LessonSettings {
  wave: WaveShape;
  range: Range;
  /** Filter cutoff knob, −5…5. */
  cutoff: number;
  /** Resonance (Moog's Emphasis), 0–10. */
  emphasis: number;
  /** How far the filter envelope opens the filter (Moog's Amount of contour), 0–10. */
  amount: number;
  filterAttack: number;
  filterDecay: number;
  filterSustain: number;
  loudAttack: number;
  loudDecay: number;
  loudSustain: number;
  /** The Model D's Decay switches: on, the release copies the decay time; off, the note stops dead. */
  filterRelease: boolean;
  loudRelease: boolean;
}

export type SettingKey = keyof LessonSettings;

/** Where the lesson starts: a bright sawtooth at 8', the filter half open, a short pluck that holds. */
export const DEFAULT_SETTINGS: LessonSettings = {
  wave: 'saw',
  range: '8',
  cutoff: 0.5,
  emphasis: 2,
  amount: 5,
  filterAttack: 0,
  filterDecay: 4,
  filterSustain: 4,
  loudAttack: 0,
  loudDecay: 4.5,
  loudSustain: 6.5,
  filterRelease: true,
  loudRelease: true,
};

/** The names the lesson gives each wave shape. */
export const WAVE_NAMES: Record<WaveShape, string> = {
  tri: 'Triangle',
  shark: 'Shark tooth',
  saw: 'Sawtooth',
  sq: 'Square',
  wide: 'Wide pulse',
  narrow: 'Narrow pulse',
};

/** The note the drawings play, at the lesson's octave. */
export function noteHz(s: LessonSettings): number {
  return LESSON_NOTE_HZ * rangeMultiplier(s.range);
}

/** The filter's cutoff with its envelope at `env` (0 closed … 1 fully open). */
export function lessonCutoffHz(s: LessonSettings, env = 0): number {
  return cutoffHz(s.cutoff, s.amount, env);
}

/** The filter envelope's times and level. */
export function filterEnvelope(s: LessonSettings): Adsr {
  return {
    attack: knobSeconds(s.filterAttack),
    decay: knobSeconds(s.filterDecay),
    sustain: s.filterSustain / 10,
    release: s.filterRelease ? knobSeconds(s.filterDecay) : NO_RELEASE,
  };
}

/** The loudness envelope's times and level. */
export function loudEnvelope(s: LessonSettings): Adsr {
  return {
    attack: knobSeconds(s.loudAttack),
    decay: knobSeconds(s.loudDecay),
    sustain: s.loudSustain / 10,
    release: s.loudRelease ? knobSeconds(s.loudDecay) : NO_RELEASE,
  };
}

/** One step of "A first look at any new synth": what to do, where on the panel, and the controls "Show me" lights. */
export interface ChecklistStep {
  id: string;
  title: string;
  where: string;
  controls: string[];
}

export const CHECKLIST: ChecklistStep[] = [
  {
    id: 'stages',
    title: 'Spot the three stages',
    where: 'Oscillator bank, Filter, Loudness contour',
    controls: ['osc1.wave', 'filter.cutoff', 'aenv.sustain'],
  },
  {
    id: 'octave',
    title: 'Make it lower, then higher',
    where: 'RANGE on Oscillator 1',
    controls: ['osc1.range'],
  },
  {
    id: 'waves',
    title: 'Try each waveform',
    where: 'WAVEFORM on Oscillator 1',
    controls: ['osc1.wave'],
  },
  {
    id: 'filter',
    title: 'Make it darker, then add a little squelch',
    where: 'CUTOFF FREQUENCY, then EMPHASIS',
    controls: ['filter.cutoff', 'filter.emphasis'],
  },
  {
    id: 'contour',
    title: 'Make the filter open on each note',
    where: 'AMOUNT OF CONTOUR, then the filter contour knobs',
    controls: ['filter.contour', 'fenv.attack', 'fenv.decay', 'fenv.sustain'],
  },
  {
    id: 'fade',
    title: 'Make it fade in and fade out',
    where: 'The loudness contour knobs and its DECAY switch',
    controls: ['aenv.attack', 'aenv.decay', 'aenv.sustain', 'env.loudDecay'],
  },
];

/** One of the five sounds: what it is, and the lesson settings that make it. */
export interface LessonSound {
  id: string;
  name: string;
  about: string;
  settings: Partial<LessonSettings>;
}

export const SOUNDS: LessonSound[] = [
  {
    id: 'bass',
    name: 'Warm held bass',
    about: 'Deep and round. The filter does a little plucked bite, then holds.',
    settings: {
      wave: 'saw',
      range: '16',
      cutoff: -1.6,
      emphasis: 2,
      amount: 4,
      filterAttack: 0,
      filterDecay: 4.5,
      filterSustain: 3,
      loudAttack: 0,
      loudDecay: 4,
      loudSustain: 10,
      filterRelease: true,
      loudRelease: true,
    },
  },
  {
    id: 'acid',
    name: 'Squelchy acid line',
    about: 'Short, rude and vocal. Emphasis high, the filter envelope snapping shut.',
    settings: {
      wave: 'sq',
      range: '8',
      cutoff: -2.2,
      emphasis: 8.6,
      amount: 7,
      filterAttack: 0,
      filterDecay: 3.2,
      filterSustain: 0,
      loudAttack: 0,
      loudDecay: 4,
      loudSustain: 8,
      filterRelease: true,
      loudRelease: false,
    },
  },
  {
    id: 'pluck',
    name: 'Plucked lead',
    about: 'High and quick. No sustain anywhere, a short decay does the work.',
    settings: {
      wave: 'saw',
      range: '4',
      cutoff: -1,
      emphasis: 3,
      amount: 6,
      filterAttack: 0,
      filterDecay: 3,
      filterSustain: 0,
      loudAttack: 0,
      loudDecay: 4.2,
      loudSustain: 0,
      filterRelease: true,
      loudRelease: true,
    },
  },
  {
    id: 'pad',
    name: 'Slow-blooming pad',
    about: 'Long attack, long tail. Add reverb from the app’s effects rack for space.',
    settings: {
      wave: 'shark',
      range: '8',
      cutoff: -0.4,
      emphasis: 1.5,
      amount: 3,
      filterAttack: 7.2,
      filterDecay: 7,
      filterSustain: 6,
      loudAttack: 7.6,
      loudDecay: 7,
      loudSustain: 10,
      filterRelease: true,
      loudRelease: true,
    },
  },
  {
    id: 'wow',
    name: 'Talking “wow”',
    about: 'The filter contour rises then falls on every note: a mouth opening and closing.',
    settings: {
      wave: 'sq',
      range: '16',
      cutoff: -2.4,
      emphasis: 6,
      amount: 7.5,
      filterAttack: 5.2,
      filterDecay: 5.6,
      filterSustain: 1,
      loudAttack: 0,
      loudDecay: 5,
      loudSustain: 10,
      filterRelease: true,
      loudRelease: true,
    },
  },
];
