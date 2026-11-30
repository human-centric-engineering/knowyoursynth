/**
 * The converter (`f-sound-specs` t-347): a committed step's text back to what the lesson writer keeps (intro, notes,
 * Listen line), with every piece of hand-written text it cannot pin to a control moved into the intro rather than
 * lost. Run on real library steps.
 *
 * @see scripts/app/sounds/convert.ts
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getSynthDef } from '@/lib/app/synths/defs';
import type { Preset, PresetStep, SynthDef } from '@/lib/app/synths/contract';
import {
  libraryOf,
  specSource,
  splitNote,
  toSoundSpec,
  toStepSpec,
} from '@/scripts/app/sounds/convert';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';
import { presetState } from '@/lib/app/synths/lib/patch';
import { FAMILIES } from '@/scripts/app/sounds/subharmonicon/families';
import { SHEETS } from '@/scripts/app/sounds/subharmonicon/manual';

const defOf = (id: string): SynthDef => {
  const d = getSynthDef(id);
  if (!d) throw new Error(`no ${id}`);
  return d;
};
/** A library as committed, each sound checked against its synth. */
const library = (id: string): Preset[] =>
  libraryOf(
    defOf(id),
    JSON.parse(
      readFileSync(
        join(process.cwd(), 'prisma/seeds/app-knowyoursynth/data/sounds', `${id}.json`),
        'utf8'
      )
    )
  );
const soundOf = (synth: string, id: string): Preset => {
  const s = library(synth).find((x) => x.id === id);
  if (!s) throw new Error(`no ${id}`);
  return s;
};

describe('splitNote', () => {
  it('splits at the first colon that ends a word', () => {
    expect(splitNote('MIX I 50 : II 50: both channels')).toEqual({
      head: 'MIX I 50 : II 50',
      note: 'both channels',
    });
  });
  it('leaves a colon followed by a number in the head, as a readout’s own', () => {
    expect(splitNote('MODE 2 · Ratio: 3/2: bright')).toEqual({
      head: 'MODE 2 · Ratio: 3/2',
      note: 'bright',
    });
  });
  it('reads a module’s settings after its name as more of the head', () => {
    expect(splitNote('911 (1): T1 0, T2 10: held open')).toEqual({
      head: '911 (1): T1 0, T2 10',
      note: 'held open',
    });
    // but a note that opens with a module's name is prose
    expect(splitNote('MIXER OSC2 70 %: VCO 2 as loud as VCO 1.')).toEqual({
      head: 'MIXER OSC2 70 %',
      note: 'VCO 2 as loud as VCO 1.',
    });
  });
  it('reads settings up to the first full stop as more of the head, the prose after it as the note', () => {
    expect(splitNote('OSC 1 and 2 on, VOLUME 7 each: 3 and 4 off. Two equal saws.')).toEqual({
      head: 'OSC 1 and 2 on, VOLUME 7 each: 3 and 4 off',
      note: 'Two equal saws.',
    });
  });
  it('keeps a readout and its unit together', () => {
    expect(splitNote('Transpose: 7 semitones')).toEqual({
      head: 'Transpose: 7 semitones',
      note: '',
    });
  });
  it('takes a note that opens with a module and a number as a note when it is a sentence', () => {
    expect(splitNote('UPPER DDS 2 RANGE 4′: DDS 2 an octave up')).toEqual({
      head: 'UPPER DDS 2 RANGE 4′',
      note: 'DDS 2 an octave up',
    });
  });
  it('keeps a readout’s range or choice in its head (−2 to +2, C2 to C4)', () => {
    expect(splitNote('KEY RANGE: \u22122 to +2')).toEqual({
      head: 'KEY RANGE: \u22122 to +2',
      note: '',
    });
    expect(splitNote('SPLIT: C2 to C4')).toEqual({ head: 'SPLIT: C2 to C4', note: '' });
  });
  it('leaves a line with no note whole', () => {
    expect(splitNote('CUTOFF 3.5 · 224 Hz')).toEqual({ head: 'CUTOFF 3.5 · 224 Hz', note: '' });
  });
});

describe('toStepSpec', () => {
  const coast = defOf('0-coast');
  // the 0-COAST's `zc-drone` step as it was written by hand, before its library was converted (t-353)
  const handStep: PresetStep = {
    title: 'Hold the gate open',
    module: 'patch',
    why: [
      'A steady voltage from Voltage MATH takes CONTOUR’s place at DYNAMICS.',
      '- Voltage MATH OUT 1 into DYNAMICS CV: CONTOUR is no longer heard: DYNAMICS takes its CV from the cable.',
      '- CH2 3: a steady positive voltage, so the gate stays part open.',
      '- DYNAMICS 8: how far that voltage opens it.',
      '- CONTOUR SUSTAIN 0, DECAY 4: set, but not heard here.',
      '- Listen for: a tone that sounds with no key held, and changes pitch when one is.',
    ].join('\n'),
    set: { 'vmath.ch2': 3, 'dynamics.amount': 8, 'contour.sustain': 0, 'contour.decay': 4 },
    cables: [['j.vmath_out1', 'j.dynamics_cv']],
  };
  const drone = { steps: [handStep, handStep] };

  it('keeps the intro and Listen line, puts each note on its control, and moves a cable’s note into the intro', () => {
    const { spec, moved } = toStepSpec(coast, drone.steps[1]);
    expect(spec).toEqual({
      title: drone.steps[1].title,
      module: 'patch',
      why: 'A steady voltage from Voltage MATH takes CONTOUR’s place at DYNAMICS. Voltage MATH OUT 1 into DYNAMICS CV: CONTOUR is no longer heard: DYNAMICS takes its CV from the cable.',
      set: drone.steps[1].set,
      notes: {
        'vmath.ch2': 'a steady positive voltage, so the gate stays part open.',
        'dynamics.amount': 'how far that voltage opens it.',
        // one line set both CONTOUR controls: its note goes on the last
        'contour.decay': 'set, but not heard here.',
      },
      cables: [['j.vmath_out1', 'j.dynamics_cv']],
      listen: 'a tone that sounds with no key held, and changes pitch when one is.',
    });
    // a Patch line's note is the hand's, kept with the cable it is about
    expect(moved).toEqual([
      'Voltage MATH OUT 1 into DYNAMICS CV: CONTOUR is no longer heard: DYNAMICS takes its CV from the cable.',
    ]);
  });

  it('moves prose between readouts, and a readout line no control is pinned to, into the intro', () => {
    const st: PresetStep = {
      title: 'Odd',
      module: 'osc',
      why: 'Start here\n- BALANCE 0: fully FUND\nand then\n- SOMETHING ELSE 3: a thing',
      set: { 'balance.amount': 0 },
    };
    const { spec, moved } = toStepSpec(coast, st);
    // each piece a sentence
    expect(spec.why).toBe('Start here. And then. SOMETHING ELSE 3: a thing.');
    expect(spec.notes).toEqual({ 'balance.amount': 'fully FUND' });
    expect(spec.listen).toBeUndefined();
    expect(moved).toEqual(['and then', 'SOMETHING ELSE 3: a thing']);
  });

  it('puts a line’s note on the control it names, not on one carried onto it unnamed', () => {
    const st: PresetStep = {
      title: 'Two',
      module: 'mixer',
      why: 'Both.\n- BALANCE 0: fully FUND',
      set: { 'balance.amount': 0, 'dynamics.amount': 8 },
    };
    expect(toStepSpec(coast, st).spec.notes).toEqual({ 'balance.amount': 'fully FUND' });
  });

  it('reads a jack’s name as whole words, so a readout is not taken for a cable', () => {
    // the line holds `balance in` and `square`, the two jacks' labels, only inside longer words
    const st: PresetStep = {
      title: 'Patch',
      module: 'patch',
      why: 'Patch.\n- BALANCE INNER SQUARES 0: fundamental only',
      set: { 'balance.amount': 0 },
      cables: [['j.square', 'j.balance_in']],
    };
    expect(toStepSpec(coast, st).spec.notes).toEqual({ 'balance.amount': 'fundamental only' });
  });

  it('keeps what a cable line says besides the cable', () => {
    const st: PresetStep = {
      title: 'Patch',
      module: 'patch',
      why: 'Patch.\n- Patch SQUARE to BALANCE IN, so the square replaces the triangle',
      cables: [['j.square', 'j.balance_in']],
    };
    expect(toStepSpec(coast, st).moved).toEqual([
      'Patch SQUARE to BALANCE IN, so the square replaces the triangle',
    ]);
  });

  it('keeps prose in a readout line that has no note after a colon', () => {
    const st: PresetStep = {
      title: 'Dark',
      module: 'mixer',
      why: 'Dark.\n- BALANCE 0 (fully on the fundamental)\n- DYNAMICS 8: 2 octaves of opening',
      set: { 'balance.amount': 0, 'dynamics.amount': 8 },
    };
    const { moved, spec } = toStepSpec(coast, st);
    // a note may start with a number when it is prose
    expect(moved).toEqual(['BALANCE 0 (fully on the fundamental)']);
    expect(spec.notes).toEqual({ 'dynamics.amount': '2 octaves of opening' });
  });

  it('keeps the moved text in the order it was written, and a closing quote as it is', () => {
    const st: PresetStep = {
      title: 'Order',
      module: 'mixer',
      why: 'Start.\n- BALANCE 0 (fully on the fundamental)\nThen set it to "warm"',
      set: { 'balance.amount': 0 },
    };
    expect(toStepSpec(coast, st).spec.why).toBe(
      'Start. BALANCE 0 (fully on the fundamental). Then set it to "warm"'
    );
  });

  it('places a line of shorthand readouts by the values it prints, its note on the last of them', () => {
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'Swell',
      module: 'filter',
      why: 'Swell.\n- A 500 ms, D 2.5 s: a slow swell',
      set: { 'ch1.fa': 9, 'ch1.fd': 8 },
    };
    const values = presetState(
      cs80,
      { steps: [st], phrase: { bpm: 90, loop: true, steps: [] } },
      0
    ).values;
    expect(toStepSpec(cs80, st, values)).toMatchObject({
      spec: { why: 'Swell.', notes: { 'ch1.fd': 'a slow swell' } },
      moved: [],
    });
  });

  const at = (def: SynthDef, st: PresetStep) =>
    presetState(def, { steps: [st], phrase: { bpm: 90, loop: true, steps: [] } }, 0).values;

  it('puts a shorthand line’s note on a control no line names, so a named line keeps its own', () => {
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'Swell',
      module: 'filter',
      why: 'Swell.\n- A 500 ms, D 2.5 s: a slow swell\n- VCF D I 8 · 2.5 s: longer',
      set: { 'ch1.fa': 9, 'ch1.fd': 8 },
    };
    const { spec, moved } = toStepSpec(cs80, st, at(cs80, st));
    // the shorthand line's note goes on the attack, which no line names, so the decay keeps its own
    expect(spec.notes).toEqual({ 'ch1.fa': 'a slow swell', 'ch1.fd': 'longer' });
    expect(moved).toEqual([]);
  });

  it('keeps what a shorthand line says about controls the step does not set', () => {
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'Swell',
      module: 'filter',
      why: 'Swell.\n- A 500 ms, D 2.5 s, LPF 4: a slow swell',
      set: { 'ch1.fa': 9, 'ch1.fd': 8 },
    };
    const { spec, moved } = toStepSpec(cs80, st, at(cs80, st));
    expect(spec.notes).toEqual({ 'ch1.fd': 'a slow swell' });
    expect(moved).toEqual(['A 500 ms, D 2.5 s, LPF 4']);
  });

  it('does not take prose that happens to hold a readout’s value for shorthand', () => {
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'Hold',
      module: 'amp',
      why: 'Hold.\n- Hold the key 2 s, then 0 % feedback: a ringing tail',
      set: { 'ch1.s': 0 },
    };
    const { spec, moved } = toStepSpec(cs80, st, at(cs80, st));
    expect(spec.notes).toBeUndefined();
    expect(moved).toEqual(['Hold the key 2 s, then 0 % feedback: a ringing tail']);
  });

  it('sends a shorthand line’s note to the intro when each control has a line of its own', () => {
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'Swell',
      module: 'filter',
      why: 'Swell.\n- A 500 ms, D 2.5 s: a slow swell\n- VCF A I 9 · 500 ms: fades in\n- VCF D I 8 · 2.5 s: then settles',
      set: { 'ch1.fa': 9, 'ch1.fd': 8 },
    };
    const { spec, moved } = toStepSpec(cs80, st, at(cs80, st));
    expect(spec.notes).toEqual({ 'ch1.fa': 'fades in', 'ch1.fd': 'then settles' });
    expect(moved).toEqual(['a slow swell']);
  });

  it('does not find a whole number inside a decimal', () => {
    // VCF D I at 8 prints 2.5 s; a line giving only 2.5 is not VCF A's 2 of anything
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'Fall',
      module: 'filter',
      why: 'Fall.\n- D 2.5 s: a slow fall',
      set: { 'ch1.fd': 8 },
    };
    expect(toStepSpec(cs80, st, at(cs80, st)).spec.notes).toEqual({ 'ch1.fd': 'a slow fall' });
  });

  it('drops a restatement in the hand’s module shorthand, its note on the last control it gives', () => {
    const s55 = defOf('system-55');
    const st: PresetStep = {
      title: 'Hold',
      module: 'env',
      why: 'Hold.\n- 911 (1): T1 0, T2 10, E SUS 10, T3 0: on while the key is held',
      set: { 'm911_1.t1': 0, 'm911_1.t2': 10, 'm911_1.esus': 10, 'm911_1.t3': 0 },
    };
    const { spec, moved } = toStepSpec(s55, st, at(s55, st));
    expect(spec.notes).toEqual({ 'm911_1.t3': 'on while the key is held' });
    expect(moved).toEqual([]);
  });

  it('keeps a module shorthand line that says more than the step sets', () => {
    const s55 = defOf('system-55');
    const st: PresetStep = {
      title: 'Bands',
      module: 'filter',
      why: 'Bands.\n- 914: 125 at 4, everything else 0',
      set: { 'm914.band_125': 4 },
    };
    expect(toStepSpec(s55, st, at(s55, st)).moved).toEqual(['914: 125 at 4, everything else 0']);
  });

  it('keeps a word of prose that only begins like a name, and a figure the hand gave that the panel does not', () => {
    // `loud` is not LOUDNESS, written in lower case; 1000 Hz is not the 1040 Hz a readout might print
    const md = defOf('model-d');
    const st: PresetStep = {
      title: 'Loud',
      module: 'mixer',
      why: 'Loud.\n- Osc 1 VOLUME 10 (loud)',
      set: { 'mix.osc1': 10 },
    };
    expect(toStepSpec(md, st, at(md, st)).moved).toEqual(['Osc 1 VOLUME 10 (loud)']);
    // a round figure the hand gave is the panel's only to its own precision
    const cut: PresetStep = {
      title: 'Cut',
      module: 'filter',
      why: 'Cut.\n- A 500 ms, D 2.5 s, 1000 Hz: a slow swell',
      set: { 'ch1.fa': 9, 'ch1.fd': 8 },
    };
    const cs80 = defOf('cs-80');
    expect(toStepSpec(cs80, cut, at(cs80, cut)).moved).toEqual(['A 500 ms, D 2.5 s, 1000 Hz']);
  });

  it('reads the panel’s printed shorthand for controls with long names, by their positions', () => {
    // the Jupiter-4's envelope knobs are named `Loudness envelope attack`…; its panel prints VCA A, D, S, R
    const j4 = defOf('jupiter-4');
    const st: PresetStep = {
      title: 'Short',
      module: 'amp',
      why: 'Short.\n- VCA A 0, D 4.5 (280 ms), S 3, R 3.5: a quick note.\n- ENV MOD 5.5: how far.',
      set: {
        'env_a.attack': 0,
        'env_a.decay': 4.5,
        'env_a.sustain': 3,
        'env_a.release': 3.5,
        'vcf.envMod': 5.5,
      },
    };
    const { spec, moved } = toStepSpec(j4, st, at(j4, st));
    // and `envMod` reads `env mod`
    expect(spec.notes).toEqual({ 'env_a.release': 'a quick note.', 'vcf.envMod': 'how far.' });
    expect(moved).toEqual([]);
  });

  it('takes a line of positions for the envelope it fits best, when both envelopes are set', () => {
    // `VCA A 0, D 4.5, S 3, R 3.5` matches all four of the loudness envelope's positions, one of the filter's
    const j4 = defOf('jupiter-4');
    const st: PresetStep = {
      title: 'Both',
      module: 'amp',
      why: 'Both.\n- VCA A 0, D 4.5, S 3, R 3.5: a quick note.',
      set: {
        'env_f.attack': 0,
        'env_f.decay': 7,
        'env_a.attack': 0,
        'env_a.decay': 4.5,
        'env_a.sustain': 3,
        'env_a.release': 3.5,
      },
    };
    expect(toStepSpec(j4, st, at(j4, st)).spec.notes).toEqual({ 'env_a.release': 'a quick note.' });
  });

  it('takes one control given by its label for shorthand, and a figure after about to its rounding', () => {
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'One',
      module: 'filter',
      why: 'One.\n- D 2.5 s: a slow fall\n- about 2.6 s, D: still',
      set: { 'ch1.fd': 8 },
    };
    const { spec, moved } = toStepSpec(cs80, st, at(cs80, st));
    expect(spec.notes).toEqual({ 'ch1.fd': 'a slow fall' });
    // `about 2.6 s` is not the 2.5 s readout's rounding (one place, one unit): the line is kept
    expect(moved).toEqual(['about 2.6 s, D: still']);
  });

  it('drops a line that is only a switch’s setting as the panel prints it', () => {
    const j4 = defOf('jupiter-4');
    const st: PresetStep = {
      title: 'Uni',
      module: 'mode',
      why: 'Unison.\n- UNISON 1.',
      set: { 'kbd.assign': 'uni1' },
    };
    expect(toStepSpec(j4, st, at(j4, st))).toMatchObject({ spec: { why: 'Unison.' }, moved: [] });
  });

  it('takes a position only after the control’s own label, not any capital word', () => {
    // `A 5, D 3` gives the attack's and the decay's positions swapped: each label is the other control's
    const j4 = defOf('jupiter-4');
    const st: PresetStep = {
      title: 'Swap',
      module: 'amp',
      why: 'Swap.\n- VCA A 5, D 3: a slow wobble',
      set: { 'env_a.attack': 3, 'env_a.decay': 5 },
    };
    expect(toStepSpec(j4, st, at(j4, st)).moved).toEqual(['VCA A 5, D 3: a slow wobble']);
  });

  it('reads a word the hand spells out where the panel abbreviates it (Envelope for ENV)', () => {
    const t5 = defOf('take-5');
    const st: PresetStep = {
      title: 'Amount',
      module: 'env',
      why: 'Amount.\n- Envelope 2 AMOUNT 3: louder',
      set: { 'env2.amount': 3 },
    };
    expect(toStepSpec(t5, st, at(t5, st))).toMatchObject({
      spec: { notes: { 'env2.amount': 'louder' } },
      moved: [],
    });
  });

  it('keeps a setting for a control the step leaves as it is, though the panel prints its label', () => {
    // the Take 5's ATTACK is printed beside its knob; the step does not set it, so `ATTACK 0` is not its readout
    const t5 = defOf('take-5');
    const st: PresetStep = {
      title: 'Pluck',
      module: 'env',
      why: 'Pluck.\n- Envelope 1 AMOUNT +4.0, ATTACK 0, DECAY 75 ms.',
      set: { 'env1.amount': 4, 'env1.decay': 3.5 },
    };
    expect(toStepSpec(t5, st, at(t5, st)).moved).toEqual([
      'Envelope 1 AMOUNT +4.0, ATTACK 0, DECAY 75 ms.',
    ]);
  });

  it('does not take a capitalised word for a name because it begins like one (Subtle, Little)', () => {
    const t5 = defOf('take-5');
    const st: PresetStep = {
      title: 'Amount',
      module: 'env',
      why: 'Amount.\n- Envelope 2 AMOUNT 3 (Subtle Little)',
      set: { 'env2.amount': 3 },
    };
    expect(toStepSpec(t5, st, at(t5, st)).moved).toEqual(['Envelope 2 AMOUNT 3 (Subtle Little)']);
  });

  it('drops a note that only says its readout’s setting again', () => {
    const t5 = defOf('take-5');
    const st: PresetStep = {
      title: 'Dest',
      module: 'env',
      why: 'Dest.\n- ENV 1 DEST: Osc 1 Freq.',
      set: { 'env1.dest': 'osc1' },
    };
    const { spec, moved } = toStepSpec(t5, st, at(t5, st));
    expect(spec.notes).toBeUndefined();
    expect(spec.why).toBe('Dest.');
    expect(moved).toEqual([]);
  });

  it('keeps a line whole when its head says more and its note only repeats the readout', () => {
    const t5 = defOf('take-5');
    const st: PresetStep = {
      title: 'Dest',
      module: 'env',
      why: 'Dest.\n- ENV 1 DEST (on the display): Osc 1 Freq.',
      set: { 'env1.dest': 'osc1' },
    };
    const { spec, moved } = toStepSpec(t5, st, at(t5, st));
    expect(moved).toEqual(['ENV 1 DEST (on the display): Osc 1 Freq.']);
    expect(spec.why).toBe('Dest. ENV 1 DEST (on the display): Osc 1 Freq.');
  });

  it('pins a line naming one envelope to that envelope, not the other’s control of the same name', () => {
    const p8 = defOf('pro-800');
    const st: PresetStep = {
      title: 'Envs',
      module: 'env',
      why: 'Envs.\n- Filter ATTACK 0, DECAY 610 ms: the sweep slides down.\n- Amplifier RELEASE 130 ms: a short tail.',
      set: { 'fenv.attack': 0, 'fenv.decay': 6, 'aenv.attack': 0, 'aenv.release': 4.5 },
    };
    const notes = toStepSpec(p8, st, at(p8, st)).spec.notes ?? {};
    expect(notes['fenv.decay']).toBe('the sweep slides down.');
    expect(notes['aenv.release']).toBe('a short tail.');
  });

  it('takes a control’s own name-and-position line before an earlier one that only has the word', () => {
    // the DeepMind's ENV is `ENV 3.5`, not the `VCF env A 0, D 3.4` line above it
    const dm = defOf('deepmind-12d');
    const st: PresetStep = {
      title: 'Env',
      module: 'filter',
      why: 'Env.\n- VCF env A 0, D 3.4: a flick.\n- ENV 3.5: how far it opens.',
      set: { 'vcf.env': 3.5, 'vcfEnv.attack': 0, 'vcfEnv.decay': 3.4 },
    };
    const notes = toStepSpec(dm, st, at(dm, st)).spec.notes ?? {};
    expect(notes['vcf.env']).toBe('how far it opens.');
  });

  it('drops a note as a repeat only when it is the setting exactly', () => {
    const t5 = defOf('take-5');
    const st: PresetStep = {
      title: 'Dest',
      module: 'env',
      why: 'Dest.\n- ENV 1 DEST: Osc 1.',
      set: { 'env1.dest': 'osc1' },
    };
    // `Osc 1` is not the whole setting (Osc 1 Freq): it is kept
    expect(toStepSpec(t5, st, at(t5, st)).spec.notes).toEqual({ 'env1.dest': 'Osc 1.' });
  });

  it('drops a note that repeats its readout’s own tail, and a sentence that is another control’s readout', () => {
    const vcs3 = defOf('ems-vcs3');
    const st: PresetStep = {
      title: 'Env',
      module: 'env',
      why: 'Env.\n- Envelope OFF 10 · manual: waits for a key: each note held.\n- Filter FREQUENCY 6.8: a woody knock. Filter LEVEL 8 · 1.3 V.',
      set: { 'env.off': 10, 'vcf.freq': 6.8, 'vcf.level': 8 },
    };
    const notes = toStepSpec(vcs3, st, at(vcs3, st)).spec.notes ?? {};
    expect(notes['env.off']).toBe('each note held.');
    expect(notes['vcf.freq']).toBe('a woody knock.');
  });

  it('gives a second sentence’s note to the control it restates that is set away from its default', () => {
    const vcs3 = defOf('ems-vcs3');
    const step = (shape: number): PresetStep => ({
      title: 'LFO',
      module: 'osc',
      why:
        'LFO.\n- Oscillator 3 FREQUENCY 3.5: a breath every two seconds. triangle LEVEL 5, SHAPE ' +
        shape +
        ': the swing.',
      set: { 'osc3.freq': 3.5, 'osc3.tri': 5, 'osc3.shape': shape },
    });
    const notesAt = (shape: number) =>
      toStepSpec(vcs3, step(shape), at(vcs3, step(shape))).spec.notes;
    expect(notesAt(8)).toEqual({
      'osc3.freq': 'a breath every two seconds.',
      'osc3.shape': 'the swing.',
    });
    expect(notesAt(5)).toEqual({
      'osc3.freq': 'a breath every two seconds.',
      'osc3.tri': 'the swing.',
    });
  });

  it('drops a sentence that only restates readouts, and gives no note by a part two controls could print', () => {
    const vcs3 = defOf('ems-vcs3');
    const only: PresetStep = {
      title: 'Osc',
      module: 'osc',
      why: 'Osc.\n- Oscillator 1 FREQUENCY 6: folded a little. Oscillator 2 FREQUENCY 6, SHAPE 5.',
      set: { 'osc1.freq': 6, 'osc2.freq': 6, 'osc2.shape': 5 },
    };
    expect(toStepSpec(vcs3, only, at(vcs3, only)).spec.notes).toEqual({
      'osc1.freq': 'folded a little.',
    });
    // SHAPE 5 is either oscillator's, so the sentence is kept where it was
    const both: PresetStep = {
      title: 'Osc',
      module: 'osc',
      why: 'Osc.\n- Oscillator 1 FREQUENCY 6: low. SHAPE 5: plain.',
      set: { 'osc1.freq': 6, 'osc1.shape': 5, 'osc2.shape': 5 },
    };
    expect(toStepSpec(vcs3, both, at(vcs3, both)).spec.notes).toEqual({
      'osc1.freq': 'low. SHAPE 5: plain.',
    });
  });

  it('reads a name’s bracketed abbreviation as a name only when that control alone has it', () => {
    const cat = defOf('cat');
    const q: PresetStep = {
      title: 'Q',
      module: 'filter',
      why: 'Q.\n- Q 3 (30 %): a vocal edge.',
      set: { 'vcf.q': 3 },
    };
    expect(toStepSpec(cat, q, at(cat, q)).spec.notes).toEqual({ 'vcf.q': 'a vocal edge.' });
    // `(LFO)` ends six of the CAT's names, so `LFO FREQUENCY` is the LFO's, not a mod depth's
    const lfo: PresetStep = {
      title: 'LFO',
      module: 'lfo',
      why: 'LFO.\n- LFO FREQUENCY 7.2: about four a second.',
      set: { 'vcf.mod1Depth': 2, 'lfo.rate': 7.2 },
    };
    expect(toStepSpec(cat, lfo, at(cat, lfo)).spec.notes).toEqual({
      'lfo.rate': 'about four a second.',
    });
  });

  it('reads a one-word panel hint only after its control’s name', () => {
    const wasp = defOf('wasp-deluxe');
    const st = (line: string): PresetStep => ({
      title: 'F',
      module: 'filter',
      why: `F.\n- ${line}`,
      set: { 'vcf.envAmt': 3, 'vcf.freq': 2 },
    });
    expect(
      toStepSpec(wasp, st('FILTER CONTROL (right) +3: a lift.'), at(wasp, st(''))).spec.notes
    ).toEqual({
      'vcf.envAmt': 'a lift.',
    });
    expect(toStepSpec(wasp, st('FREQ 2, right down: dark.'), at(wasp, st(''))).spec.notes).toEqual({
      'vcf.freq': 'dark.',
    });
  });

  it('reads a hint a section’s controls share by the section the line names (the CAT’s left switch)', () => {
    const cat = defOf('cat');
    const st: PresetStep = {
      title: 'Flutter',
      module: 'filter',
      why: 'Flutter.\n- Filter left switch LFO square, left DEPTH 1.5: a fast flutter on the cutoff.',
      set: { 'vcf.mod1Src': 'square', 'vcf.mod1Depth': 1.5, 'vcf.kbd': 5, 'lfo.rate': 7 },
    };
    expect(toStepSpec(cat, st, at(cat, st)).spec.notes).toEqual({
      'vcf.mod1Depth': 'a fast flutter on the cutoff.',
    });
  });

  it('reads `only` as filler only in a step that switches something off', () => {
    const pro1 = defOf('pro-1');
    const step = (set: PresetStep['set']): PresetStep => ({
      title: 'Osc',
      module: 'osc',
      why: 'Osc.\n- Osc B sawtooth only',
      set,
    });
    const off = step({ 'oscB.saw': true, 'oscB.tri': false });
    expect(toStepSpec(pro1, off, at(pro1, off)).moved).toEqual([]);
    const zero = step({ 'oscB.saw': true, 'oscB.freq': 0 });
    expect(toStepSpec(pro1, zero, at(pro1, zero)).moved).toEqual(['Osc B sawtooth only']);
  });

  it('keeps in the intro a line about a control the step does not set, or a position it does not end on', () => {
    const mantis = defOf('mantis');
    const arp: PresetStep = {
      title: 'Arp',
      module: 'mode',
      why: 'Arp.\n- ARP on, ARP MODE Up, OCTAVE 2.',
      set: { 'arp.on': true, 'arp.octaves': '2' },
    };
    expect(toStepSpec(mantis, arp, at(mantis, arp)).moved).toEqual([
      'ARP on, ARP MODE Up, OCTAVE 2.',
    ]);
    const routes: PresetStep = {
      title: 'Routes',
      module: 'mod',
      why: 'Routes.\n- CONTROL Osc1 Pitch, SCALE Aftertouch; CONTROL Osc2 Pitch, SCALE Aftertouch.',
      set: {
        'route.edit': 'osc2Pitch',
        'route.osc1Pitch.scale': 'aftertouch',
        'route.osc2Pitch.scale': 'aftertouch',
      },
    };
    expect(toStepSpec(mantis, routes, at(mantis, routes)).moved).toEqual([
      'CONTROL Osc1 Pitch, SCALE Aftertouch; CONTROL Osc2 Pitch, SCALE Aftertouch.',
    ]);
    // the 0-COAST's CONTOUR names the set controls' section, not the unset CONTOUR Vari-Response
    const contour: PresetStep = {
      title: 'C',
      module: 'env',
      why: 'C.\n- CONTOUR SUSTAIN 0, DECAY 4: set, but not heard.',
      set: { 'contour.sustain': 0, 'contour.decay': 4 },
    };
    expect(toStepSpec(coast, contour, at(coast, contour)).moved).toEqual([]);
  });

  it('gives a line qualified by one channel to that channel’s control, where two share a label', () => {
    const sy = defOf('behringer-syncussion');
    const st: PresetStep = {
      title: 'Hats',
      module: 'osc',
      why: 'Hats.\n- CH 2 SWEEP OFF: noise has no pitch to sweep.',
      set: { 'ch2.sweep': 'off', 'ch1.sweep': 'down' },
    };
    const { spec, moved } = toStepSpec(sy, st, at(sy, st));
    expect(spec.notes).toEqual({ 'ch2.sweep': 'noise has no pitch to sweep.' });
    expect(moved).toEqual([]);
    // channel 1's SWEEP by its bracketed name, in a step that sets only channel 2's, is the hand's instruction
    const other: PresetStep = {
      title: 'Hats',
      module: 'osc',
      why: 'Hats.\n- SWEEP (channel 1) Down',
      set: { 'ch2.sweep': 'off' },
    };
    expect(toStepSpec(sy, other, at(sy, other)).moved).toEqual(['SWEEP (channel 1) Down']);
  });

  it('keeps an unset control the hand names by its section and id (`VCO 1 SAW lit`)', () => {
    const mal = defOf('malevolent');
    const st: PresetStep = {
      title: 'Saws',
      module: 'osc',
      why: 'Saws.\n- VCO 1 SAW lit, LEVEL 7.',
      set: { 'vco1.level': 7, 'vco2.saw': true },
    };
    expect(toStepSpec(mal, st, at(mal, st)).moved).toEqual(['VCO 1 SAW lit, LEVEL 7.']);
  });

  it('gives a second readout’s note in a line to its own control, by its name without brackets', () => {
    const mantis = defOf('mantis');
    const st: PresetStep = {
      title: 'Clock',
      module: 'mode',
      why: 'Clock.\n- SYNC 7.5: sixteenths. BPM 5.11: about 100 BPM.',
      set: { 'arp.sync': 7.5, 'arp.bpm': 5.11 },
    };
    expect(toStepSpec(mantis, st, at(mantis, st)).spec.notes).toEqual({
      'arp.sync': 'sixteenths.',
      'arp.bpm': 'about 100 BPM.',
    });
  });

  it('does not read an aside in brackets as a line about another control', () => {
    const syntrx = defOf('syntrx-ii');
    const st: PresetStep = {
      title: 'Dark',
      module: 'filter',
      why: 'Dark.\n- LPF 5 (the trapezoid ATTACK stays at 0): dark.',
      set: { 'vcf.lpf': 5 },
    };
    const { spec } = toStepSpec(syntrx, st, at(syntrx, st));
    expect(spec.notes).toEqual({ 'vcf.lpf': 'dark.' });
  });

  it('does not read the start of the step’s own position as another one (`Up` of `Up-Down`)', () => {
    const crema = defOf('crema');
    const st: PresetStep = {
      title: 'Arp',
      module: 'mode',
      why: 'Arp.\n- Arp Play Direction Up-Down: back and forth.',
      set: { 'arp.direction': 'up_down' },
    };
    const { spec, moved } = toStepSpec(crema, st, at(crema, st));
    expect(moved).toEqual([]);
    expect(spec.notes).toEqual({ 'arp.direction': 'back and forth.' });
  });

  it('keeps a line’s note on the control it names in full, not the last one before the colon', () => {
    const vcs3 = defOf('ems-vcs3');
    const st: PresetStep = {
      title: 'Ring',
      module: 'filter',
      why: 'Ring.\n- Filter FREQUENCY 5.2, RESPONSE 7, LEVEL 6: the filter whistles its own sine.',
      set: { 'vcf.freq': 5.2, 'vcf.response': 7, 'vcf.level': 6 },
    };
    expect(toStepSpec(vcs3, st, at(vcs3, st)).spec.notes).toEqual({
      'vcf.freq': 'the filter whistles its own sine.',
    });
  });

  it('drops a readout the hand restated with “at”, and gives a restated readout’s own note to its control', () => {
    const vcs3 = defOf('ems-vcs3');
    const st: PresetStep = {
      title: 'Env',
      module: 'env',
      why: 'Env.\n- Envelope OFF 10 · manual: waits for a key. PAN CHANNEL 1 at 2 · left of centre. Envelope SIGNAL LEVEL 10 · 2.5 V: full, to make up for it.',
      set: { 'env.off': 10, 'out1.pan': 2, 'env.sigLevel': 10 },
    };
    const { spec } = toStepSpec(vcs3, st, at(vcs3, st));
    expect(spec.notes).toEqual({ 'env.sigLevel': 'full, to make up for it.' });
  });

  it('reads a hint as the hand spells it only as a label (Low-pass, not low)', () => {
    const k2 = defOf('k2');
    const label: PresetStep = {
      title: 'Cut',
      module: 'filter',
      why: 'Cut.\n- Low-pass CUTOFF 3.2: dark',
      set: { 'lpf.cutoff': 3.2 },
    };
    expect(toStepSpec(k2, label, at(k2, label)).moved).toEqual([]);
    // a compound hint in brackets says which control, as a label does
    const hint: PresetStep = {
      title: 'Env',
      module: 'filter',
      why: 'Env.\n- EG2/EXT (low-pass) 6.4: the wow.',
      set: { 'lpmod.eg2': 6.4 },
    };
    expect(toStepSpec(k2, hint, at(k2, hint)).moved).toEqual([]);
    // and without the panel's values, a label hint is still known
    expect(toStepSpec(k2, label).moved).toEqual([]);
    const prose: PresetStep = { ...label, why: 'Cut.\n- CUTOFF 3.2 (low)' };
    expect(toStepSpec(k2, prose, at(k2, prose)).moved).toEqual(['CUTOFF 3.2 (low)']);
  });

  it('takes prose that opens with A for prose, not a shorthand label', () => {
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'Fall',
      module: 'filter',
      why: 'Fall.\n- A 2.5 s fall is what makes it: the point',
      set: { 'ch1.fd': 8 },
    };
    const { spec, moved } = toStepSpec(cs80, st, at(cs80, st));
    expect(spec.notes).toBeUndefined();
    expect(moved).toEqual(['A 2.5 s fall is what makes it: the point']);
  });

  it('matches one part of a readout of two, as the hand may give only one', () => {
    // TREMOLO SPEED prints its rate for tremolo and for chorus; the hand gave the chorus one, with DEPTH's
    const cs80 = defOf('cs-80');
    const st: PresetStep = {
      title: 'Chorus',
      module: 'fx',
      why: 'Chorus.\n- SPEED 1.26 Hz, DEPTH 60 %: circling slowly',
      set: { 'trem.speed': 4, 'trem.depth': 6 },
    };
    const { spec, moved } = toStepSpec(cs80, st, at(cs80, st));
    expect(spec.notes).toEqual({ 'trem.depth': 'circling slowly' });
    expect(moved).toEqual([]);
  });

  it('tries a control’s printed name everywhere before its id', () => {
    // the Nymphes's `hpf.cutoff` prints HPF; its id ends in `cutoff`, which the low-pass prints
    const nym = defOf('nymphes');
    const st: PresetStep = {
      title: 'Both',
      module: 'filter',
      why: 'Both.\n- CUT (cutoff) 5 and HPF 3: both\n- CUT (cutoff) 5: dark',
      set: { 'vcf.cutoff': 5, 'hpf.cutoff': 3 },
    };
    // and the second line, which only restates the low-pass, keeps its note on it
    expect(toStepSpec(nym, st, at(nym, st)).spec.notes).toEqual({
      'hpf.cutoff': 'both',
      'vcf.cutoff': 'dark',
    });
  });

  it('finds a control’s line before the one the control before it took', () => {
    const st: PresetStep = {
      title: 'Order',
      module: 'mixer',
      why: 'Order.\n- BALANCE 0: fully FUND\n- DYNAMICS 8: wide open',
      set: { 'dynamics.amount': 8, 'balance.amount': 0 },
    };
    expect(toStepSpec(coast, st).spec.notes).toEqual({
      'dynamics.amount': 'wide open',
      'balance.amount': 'fully FUND',
    });
  });

  it('drops the Default patch’s unplug list, which the writer prints again', () => {
    const st: PresetStep = {
      title: 'Clear',
      module: 'patch',
      why: 'Clear it.\n- Unplug (Default patch): A from B; C from D.\n- Listen for: quiet.',
      unplug: [['j.vmath_out1', 'j.dynamics_cv']],
    };
    expect(toStepSpec(coast, st)).toEqual({
      spec: {
        title: 'Clear',
        module: 'patch',
        why: 'Clear it.',
        unplug: [['j.vmath_out1', 'j.dynamics_cv']],
        listen: 'quiet.',
      },
      moved: [],
    });
  });
});

describe('toSoundSpec', () => {
  it('writes every Crema sound back as it is committed, nothing moved', () => {
    const crema = defOf('crema');
    const sounds = library('crema');
    const converted = sounds.map((s) => toSoundSpec(crema, s));
    expect(converted.flatMap((c) => c.moved)).toEqual([]);
    expect(
      writeSounds(
        crema,
        converted.map((c) => c.spec)
      )
    ).toEqual(sounds);
  });

  it('converts a library the writer wrote back to itself, a readout that names two jacks included', () => {
    // the Subharmonicon's `RHYTHM 1 SEQ 1 lit` is a switch's readout, though it names both ends of a cable
    const shc = defOf('subharmonicon');
    const sounds = library('subharmonicon');
    // every sound its specs write: the manual's guided start and nine sheets, and the designed ones
    expect(sounds).toHaveLength(FAMILIES.flat().length + 1 + SHEETS.length);
    const converted = sounds.map((s) => toSoundSpec(shc, s));
    expect(converted.flatMap((c) => c.moved)).toEqual([]);
    expect(
      writeSounds(
        shc,
        converted.map((c) => c.spec)
      )
    ).toEqual(sounds);
  });

  it('keeps a sound the tutor designed marked so', () => {
    const s = soundOf('crema', 'cr-string-machine');
    const { spec } = toSoundSpec(defOf('crema'), { ...s, ai: true });
    expect(spec.ai).toBe(true);
    expect(writeSounds(defOf('crema'), [spec])[0]).toEqual({ ...s, ai: true });
  });

  it('keeps a riff’s transposition, and a sound marked as not the tutor’s', () => {
    const s = soundOf('crema', 'cr-string-machine');
    const odd = { ...s, ai: false, phrase: { ...s.phrase, transpose: -12 } };
    const { spec } = toSoundSpec(defOf('crema'), odd);
    expect(writeSounds(defOf('crema'), [spec])[0]).toEqual(odd);
  });

  it('keeps a riff that plays once', () => {
    const s = soundOf('crema', 'cr-string-machine');
    const { spec } = toSoundSpec(defOf('crema'), { ...s, phrase: { ...s.phrase, loop: false } });
    expect(spec.loop).toBe(false);
    expect(spec.riff).toEqual(s.phrase.steps);
  });
});

describe('libraryOf', () => {
  it('refuses a sound that does not fit its synth', () => {
    const s = soundOf('crema', 'cr-string-machine');
    const bad = { ...s, steps: [{ ...s.steps[0], set: { 'no.such': 1 } }] };
    expect(() => libraryOf(defOf('crema'), { sounds: [bad] })).toThrow(
      'crema: sound 1 does not fit its synth'
    );
  });
});

describe('specSource', () => {
  it('exports the specs, and says how to write the library again', () => {
    const crema = defOf('crema');
    const src = specSource(crema, [], 't-347');
    expect(src).toContain('export const SOUNDS: SoundSpec[] = [];');
    expect(src).toContain('npx tsx scripts/app/sounds/write.ts crema');
    expect(src).toContain('converted from its JSON (t-347)');
  });
});
