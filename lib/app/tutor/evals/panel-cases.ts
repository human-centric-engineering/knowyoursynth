/**
 * The tutor's scored cases that need a panel (`f-tutor-guide` t-443): what `npm run smoke:tutor` asks through the app's
 * own route. Sunrise's batch eval sends a bare question, so a tool that reads the panel refuses there; those questions
 * stay in `tutor-evals.json`.
 *
 * Each case is a question, the page it is asked on, and one thing the turn must do, which `panel-graders.ts` checks.
 * Every control, section, jack, patch, pattern and beat named here is checked to exist by `panel-cases.test.ts`.
 */
import { soundFeatures, type SoundFeatures } from '@/lib/app/synths/lib/soundkind';
import { presetState, type PanelState } from '@/lib/app/synths/lib/patch';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { getSynthDef, type AppSynthDef } from '@/lib/app/synths/defs';
import type { CablePair, ControlValues, Preset, PresetCategory } from '@/lib/app/synths/contract';
import type { DrumBeatId } from '@/lib/app/sequencer/drums';
import { newPattern, type Pattern } from '@/lib/app/sequencer/pattern';
import type { PATTERN_ROLES } from '@/lib/app/patterns/library-roles';
import type { TutorStreamRequest } from '@/lib/app/tutor/request';

/** A part of the panel, as the ids any one of which will do: controls, jacks or sections. */
export type Part = readonly string[];

/** What a case's turn must do. */
export type Expectation =
  /**
   * Teach from the panel: read the signal path, and light these parts in this order. `bypassed` is a part a cable takes
   * out of the path: lit only with the ends of the cable that goes round it.
   */
  | { kind: 'teach'; parts: readonly Part[]; bypassed?: { part: Part; by: Part } }
  /** Show the learner round: read what is unusual, then one walkthrough through these parts in this order. */
  | { kind: 'walkthrough'; parts: readonly Part[]; stops: number }
  /** Recommend a library patch of this kind, by name. */
  | { kind: 'find_sound'; category: PresetCategory }
  /** Recommend a library pattern by name: one of this role, or this very one. */
  | {
      kind: 'find_pattern';
      role: (typeof PATTERN_ROLES)[number];
      suits?: true;
      named?: { key: string; name: string };
    }
  /** Search, then design a patch that sounds, of this kind and within these bounds, naming none of `uncredited`. */
  | {
      kind: 'design';
      category: PresetCategory;
      uncredited: readonly string[];
      /** In octaves over the note, as the detector hears it; the plain saw of Model D's Default patch is 1.07. */
      maxBrightness?: number;
      /** In seconds. */
      minAttack?: number;
      minVoices?: number;
    }
  /** Change the open patch, not design another, so that the detector hears it go this way. */
  | { kind: 'change'; to: 'darker' | 'brighter' | 'heard' }
  /** Write a pattern in two different parts, one note at a time, with one of these controls rising, and one of these beats. */
  | { kind: 'pattern'; rises: readonly string[]; beats: readonly DrumBeatId[] }
  /** Set one of these beats, and leave the pattern as it is. */
  | { kind: 'drums'; beats: readonly DrumBeatId[] };

export interface PanelCase {
  /** What `--only` takes. */
  id: string;
  synthId: string;
  message: string;
  /** The library patch open. Left out, it is the Default patch, or one the tutor designed. */
  patch?: string;
  designed?: true;
  /** Turned since, over that patch. */
  values?: ControlValues;
  cables?: readonly CablePair[];
  pattern?: Pattern;
  expect: Expectation;
}

/** Sixteen steps of off-beat bass at 126 BPM, for a beat to go under. */
function offbeatBass(): Pattern {
  const p = newPattern(16, '1/16', 126);
  for (const i of [2, 6, 10, 14])
    p.parts[0].steps[i] = { on: true, notes: [{ note: 36, gate: 1 }] };
  return p;
}

export const PANEL_CASES: readonly PanelCase[] = [
  {
    id: 'adsr',
    synthId: 'model-d',
    message: 'What does ADSR mean?',
    expect: {
      kind: 'teach',
      parts: [
        [
          ...['aenv.attack', 'aenv.decay', 'aenv.sustain'],
          ...['fenv.attack', 'fenv.decay', 'fenv.sustain'],
          // The envelopes' own sections: the filter's contour is with the filter.
          ...['loudness', 'filter'],
        ],
      ],
    },
  },
  {
    id: 'signal-flow',
    synthId: 'grandmother',
    message: 'How does the sound get from the oscillators to the output?',
    // Oscillator 1 straight into the amplifier, so the filter is out of the path.
    cables: [['j.osc1_out', 'j.vca_in']],
    expect: {
      kind: 'teach',
      parts: [
        ['osc1.wave', 'osc1.oct', 'j.osc1_out', 'osc1'],
        ['vca.mode', 'j.vca_in', 'out.volume', 'output'],
      ],
      bypassed: { part: ['vcf'], by: ['j.osc1_out', 'j.vca_in'] },
    },
  },
  {
    id: 'walkthrough',
    synthId: 'model-d',
    message: 'Show me round this synth',
    expect: {
      kind: 'walkthrough',
      parts: [['oscbank'], ['mixer'], ['filter'], ['loudness', 'output']],
      stops: 4,
    },
  },
  {
    id: 'walkthrough-large',
    synthId: 'deepmind-12d',
    message: 'Show me round this synth',
    expect: { kind: 'walkthrough', parts: [['osc'], ['vcf'], ['vca']], stops: 5 },
  },
  {
    id: 'find-patch',
    synthId: 'deepmind-12d',
    message: 'Find me a warm pad to learn from',
    expect: { kind: 'find_sound', category: 'pad' },
  },
  {
    id: 'find-pattern',
    synthId: 'model-d',
    patch: 'funk-bass',
    message: 'Find a bassline that suits this sound',
    expect: { kind: 'find_pattern', role: 'bass_line', suits: true },
  },
  {
    id: 'find-named-pattern',
    synthId: 'model-d',
    message: 'Find me the sequencer bass from The Robots',
    expect: {
      kind: 'find_pattern',
      role: 'bass_line',
      named: {
        key: 'researched:kraftwerk/the-robots-sequence',
        name: 'The Robots: sequencer bass',
      },
    },
  },
  {
    id: 'design-mono',
    synthId: 'model-d',
    message: 'Design a dub techno bass',
    expect: { kind: 'design', category: 'bass', uncredited: ['Basic Channel'], maxBrightness: 1 },
  },
  {
    id: 'design-poly',
    synthId: 'deepmind-12d',
    message: 'Design a lush pad like Vangelis on Blade Runner',
    expect: {
      kind: 'design',
      category: 'pad',
      uncredited: ['Vangelis', 'Blade Runner'],
      minAttack: 0.05,
      minVoices: 3,
    },
  },
  {
    id: 'darker',
    synthId: 'model-d',
    message: 'Make this sound darker',
    // A bright start: the filter open, some emphasis, a second oscillator in.
    values: { 'filter.cutoff': 3.5, 'filter.emphasis': 3, 'mix.osc2On': true, 'mix.osc2': 6 },
    expect: { kind: 'change', to: 'darker' },
  },
  {
    id: 'brighter-large',
    synthId: 'deepmind-12d',
    patch: 'noir-pad',
    message: 'Make this sound brighter',
    expect: { kind: 'change', to: 'brighter' },
  },
  {
    id: 'silent',
    synthId: 'model-d',
    // The words on the panel's own button (`FIX_SILENT`).
    message: 'This patch makes no sound. Find out why, and propose a change that fixes it.',
    designed: true,
    values: { 'mix.osc1On': false, 'mix.osc2On': false, 'mix.osc3On': false, 'mix.noiseOn': false },
    expect: { kind: 'change', to: 'heard' },
  },
  {
    id: 'pattern',
    synthId: 'model-d',
    message: 'Write a two-part acid line that opens the filter as it goes, with drums',
    expect: {
      kind: 'pattern',
      rises: ['filter.cutoff'],
      beats: ['four', 'techno', 'electro', 'breakbeat'],
    },
  },
  {
    id: 'drums',
    synthId: 'model-d',
    message: 'Choose a techno beat to go with this pattern',
    pattern: offbeatBass(),
    expect: { kind: 'drums', beats: ['techno', 'four'] },
  },
];

/** The page a case is asked on, checked: its synth, its panel, and how that sounds. */
export interface PanelScene {
  def: AppSynthDef;
  panel: PanelState;
  /** What the route is sent. */
  body: TutorStreamRequest;
}

const OFF = { on: false };

/** `preset` is the case's patch, read by the caller: the library is in the database. */
export function sceneOf(c: PanelCase, preset: Preset | null): PanelScene {
  const def = getSynthDef(c.synthId);
  if (!def) throw new Error(`${c.id}: there is no synth ${c.synthId}`);
  if (c.patch && preset?.id !== c.patch) throw new Error(`${c.id}: there is no patch ${c.patch}`);
  const start = presetState(def, preset);
  const panel: PanelState = {
    values: { ...start.values, ...c.values },
    cables: [
      ...start.cables,
      ...(c.cables ?? []).map(([from, to]) => ({ from, to, color: '#888888' })),
    ],
  };
  return {
    def,
    panel,
    body: {
      synthId: def.id,
      message: c.message,
      panel: {
        values: panel.values,
        cables: panel.cables.map((k): CablePair => [k.from, k.to]),
      },
      ...(c.pattern ? { pattern: c.pattern } : {}),
      page: {
        patch: c.patch
          ? { from: 'library', id: c.patch }
          : { from: c.designed ? 'designed' : 'default' },
        lesson: preset ? { steps: preset.steps.length, step: preset.steps.length } : null,
        open: [],
        playing: false,
        sound: true,
        tempo: c.pattern?.bpm ?? preset?.phrase.bpm ?? 120,
        backing: { drums: 'off', metronome: false, countIn: false },
        effects: {
          on: false,
          drive: { ...OFF, amount: 0.3, tone: 0.5 },
          chorus: { ...OFF, rate: 0.3, depth: 0.5 },
          delay: { ...OFF, time: 0.4, feedback: 0.3, mix: 0.3 },
          reverb: { ...OFF, size: 0.5, mix: 0.3 },
        },
        reading: { features: heard(def, panel), asCame: !c.values && !c.cables },
      },
    },
  };
}

/** How a panel sounds, as the page's detector reads it. */
export const heard = (def: AppSynthDef, panel: PanelState): SoundFeatures =>
  soundFeatures(engineOf(def, panel.values, panel.cables, 0));
