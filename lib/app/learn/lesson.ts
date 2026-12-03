/**
 * The "How to approach sound design" lesson's own settings and content (`f-learn` t-375): the knob positions its
 * drawings read, the six-step checklist and the five sounds.
 *
 * The settings are the lesson's, not a synth's: knobs 0–10, the cutoff −5…5, an octave in feet. Every drawing reads
 * them through `lib/app/learn/illustrate.ts`. Which panel control each one stands for on a synth, and the five sounds
 * as that synth's panel values, are its lesson map (`lib/app/learn/maps/`, t-376): the lesson reads its settings off
 * the live panel through the map, and writes them back the same way.
 *
 * Copy is the approved mock-up's (the Hub document `learn-approaching-sound-design-mock-up`).
 */

import type { Phrase, PhraseNote } from '@/lib/app/synths/contract';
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
  /** Part 2 (t-377): the oscillator's level into the filter, and the noise's, 0–10. */
  oscLevel: number;
  noise: number;
  /** The LFO's speed, how far it moves what it is sent to, and whether it is sent to the filter. */
  lfoRate: number;
  lfoDepth: number;
  lfoToFilter: boolean;
  /** How long a note takes to slide to the next (portamento), 0–10. */
  glide: number;
  /** Full key tracking: the cutoff follows the keys played, an octave an octave. */
  keyTrack: boolean;
}

export type SettingKey = keyof LessonSettings;

/** Part 1's knob settings: the filter, its envelope and the loudness envelope. */
export type KnobKey =
  | 'cutoff'
  | 'emphasis'
  | 'amount'
  | 'filterAttack'
  | 'filterDecay'
  | 'filterSustain'
  | 'loudAttack'
  | 'loudDecay'
  | 'loudSustain';
export type SwitchKey = 'filterRelease' | 'loudRelease';
/** Part 2's knob settings, each 0–10. */
export type MoreKnobKey = 'oscLevel' | 'noise' | 'lfoRate' | 'lfoDepth' | 'glide';
export const MORE_KNOB_KEYS: readonly MoreKnobKey[] = [
  'oscLevel',
  'noise',
  'lfoRate',
  'lfoDepth',
  'glide',
];

export const KNOB_KEYS: readonly KnobKey[] = [
  'cutoff',
  'emphasis',
  'amount',
  'filterAttack',
  'filterDecay',
  'filterSustain',
  'loudAttack',
  'loudDecay',
  'loudSustain',
];

/** A knob setting's range in the lesson: the cutoff −5…5, every other knob 0–10. */
export function knobRange(key: KnobKey | MoreKnobKey): [number, number] {
  return key === 'cutoff' ? [-5, 5] : [0, 10];
}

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
  oscLevel: 8,
  noise: 0,
  lfoRate: 4.5,
  lfoDepth: 0,
  lfoToFilter: false,
  glide: 0,
  keyTrack: false,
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

/**
 * The filter's cutoff with its envelope at `env` (0 closed … 1 fully open). Key tracking does not move it: tracking
 * follows the key played, not the octave switch, and the drawings always play the same key.
 */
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

/**
 * One step of "A first look at any new synth": what to do, and the settings whose controls "Show me" lights. Where they
 * are on the panel is the synth's (its lesson map's `where`).
 */
export interface ChecklistStep {
  id: string;
  title: string;
  settings: SettingKey[];
}

export const CHECKLIST: ChecklistStep[] = [
  {
    id: 'stages',
    title: 'Spot the three stages',
    settings: ['wave', 'cutoff', 'loudSustain'],
  },
  {
    id: 'octave',
    title: 'Make it lower, then higher',
    settings: ['range'],
  },
  {
    id: 'waves',
    title: 'Try each waveform',
    settings: ['wave'],
  },
  {
    id: 'filter',
    title: 'Make it darker, then add a little squelch',
    settings: ['cutoff', 'emphasis'],
  },
  {
    id: 'contour',
    title: 'Make the filter open on each note',
    settings: ['amount', 'filterAttack', 'filterDecay', 'filterSustain'],
  },
  {
    id: 'fade',
    title: 'Make it fade in and fade out',
    settings: ['loudAttack', 'loudDecay', 'loudSustain', 'loudRelease'],
  },
];

/**
 * One of the five sounds: what it is, and the phrase "Load and play" plays (the mock-up's notes, one after another, a
 * beat a second). The settings that make it are panel values on each synth (its lesson map's `sounds`).
 */
export interface LessonSound {
  id: SoundId;
  name: string;
  about: string;
  phrase: Phrase;
}

export const SOUND_IDS = ['bass', 'acid', 'pluck', 'pad', 'wow'] as const;
export type SoundId = (typeof SOUND_IDS)[number];

export const SOUNDS: LessonSound[] = [
  {
    id: 'bass',
    name: 'Warm held bass',
    about: 'Deep and round. The filter does a little plucked bite, then holds.',
    phrase: {
      bpm: 60,
      loop: false,
      steps: [
        [0, 36, 0.81],
        [0.9, 36, 0.36],
        [1.3, 43, 0.45],
        [1.8, 38, 0.81],
      ],
    },
  },
  {
    id: 'acid',
    name: 'Squelchy acid line',
    about: 'Short, rude and vocal. Emphasis high, the filter envelope snapping shut.',
    phrase: {
      bpm: 60,
      loop: false,
      steps: [
        [0, 36, 0.162],
        [0.18, 48, 0.162],
        [0.36, 36, 0.162],
        [0.54, 39, 0.162],
        [0.72, 36, 0.162],
        [0.9, 46, 0.27],
        [1.2, 43, 0.162],
        [1.38, 36, 0.27],
      ],
    },
  },
  {
    id: 'pluck',
    name: 'Plucked lead',
    about: 'High and quick. No sustain anywhere, a short decay does the work.',
    phrase: {
      bpm: 60,
      loop: false,
      steps: [
        [0, 48, 0.18],
        [0.2, 52, 0.18],
        [0.4, 55, 0.18],
        [0.6, 60, 0.36],
        [1.0, 55, 0.18],
        [1.2, 52, 0.36],
      ],
    },
  },
  {
    id: 'pad',
    name: 'Slow-blooming pad',
    about: 'Long attack, long tail. Add reverb from the app’s effects rack for space.',
    phrase: { bpm: 60, loop: false, steps: [[0, 48, 2.88]] },
  },
  {
    id: 'wow',
    name: 'Talking “wow”',
    about: 'The filter contour rises then falls on every note: a mouth opening and closing.',
    phrase: {
      bpm: 60,
      loop: false,
      steps: [
        [0, 48, 0.99],
        [1.1, 48, 0.99],
        [2.2, 51, 0.99],
        [3.3, 46, 1.26],
      ],
    },
  },
];

/**
 * A setting-up button in Part 2 (t-377): the settings it sets, whether over the lesson's start or over what the panel
 * has now, and the phrase it plays on them (none for "Back to normal").
 */
export interface LessonPreset {
  over: 'start' | 'now';
  settings: Partial<LessonSettings>;
  phrase?: Phrase;
}

/** Notes one after another, each held for 90% of its length, as the mock-up's phrases play. */
function legato(notes: [note: number, beats: number][]): Phrase {
  let at = 0;
  const steps: PhraseNote[] = [];
  for (const [note, beats] of notes) {
    steps.push([Math.round(at * 1000) / 1000, note, Math.round(beats * 0.9 * 1000) / 1000]);
    at += beats;
  }
  return { bpm: 60, loop: false, steps };
}

/** "Make wind from noise": noise alone through a ringing filter, the LFO slowly sweeping it, a slow swell. */
export const WIND: LessonPreset = {
  over: 'start',
  settings: {
    oscLevel: 0,
    noise: 8,
    emphasis: 7,
    cutoff: -0.5,
    amount: 0,
    lfoToFilter: true,
    lfoDepth: 4.5,
    lfoRate: 1.4,
    loudAttack: 6,
    loudDecay: 7,
    loudSustain: 10,
  },
  phrase: legato([[48, 4.5]]),
};

/**
 * "Try it", the filter's own voice: the oscillator off, the contour off, Emphasis full so the filter rings, key
 * tracking on so the ring plays in tune, a touch of noise and glide. Nothing sweeps the cutoff, which is now the
 * pitch: the LFO is taken off the filter, in case "Make wind from noise" left it there.
 */
export const SING: LessonPreset = {
  over: 'now',
  settings: {
    oscLevel: 0,
    lfoToFilter: false,
    noise: 1,
    amount: 0,
    cutoff: 0,
    emphasis: 10,
    keyTrack: true,
    glide: 2.5,
    loudAttack: 0.5,
    loudSustain: 10,
    loudRelease: true,
    loudDecay: 4.5,
  },
  phrase: legato([
    [48, 0.9],
    [52, 0.5],
    [55, 0.5],
    [60, 1.6],
  ]),
};

/** "Back to normal": the lesson's start. */
export const BACK_TO_START: LessonPreset = { over: 'start', settings: {} };
