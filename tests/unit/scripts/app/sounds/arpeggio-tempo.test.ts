/**
 * An arpeggiator has a clock of its own, so nothing holds it to the beat but the rate the patch was written with.
 * "Glassy Arpeggio" ran at 3.7 notes a beat over a sequence of its own (t-487), and about sixty more patches did one or
 * the other (t-506). Every synth with an arpeggiator is checked: which those are is found from their panels, so a new one
 * is covered as soon as it has a library.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compileLoop } from '@/lib/app/sequencer/compile';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import type { ControlValues, PhraseNote, Preset, SynthDef } from '@/lib/app/synths/contract';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';
import { presetState } from '@/lib/app/synths/lib/patch';
import { tempoBpmOf } from '@/lib/app/synths/lib/tempo';
import { isArpeggiating } from '@/scripts/app/sounds/brief-kit';

const DATA = 'prisma/seeds/app-knowyoursynth/data';
const read = <T>(path: string) => JSON.parse(readFileSync(`${DATA}/${path}`, 'utf8')) as T;

/** Notes a beat that are in time. 1.5 is three notes to two beats; any other fraction only drifts. */
const IN_TIME = [1, 1.5, 2, 3, 4, 6, 8];

/** Patches whose arpeggiator is meant to run off those divisions, each with why. */
const FREE: Record<string, string> = {
  'buchla-easel/easel-pointillist-trance-arp':
    'Five notes a beat on purpose: its accents go round in fives over a four-note chord.',
  'deepmind-12d/dawn-chorus': 'Birdsong: the chirps are scattered at random, with no beat to keep.',
  'deepmind-12d/glass-rain':
    'Rain: notes falling in no order over one long chord, which its lesson says is not a pattern.',
  'deepmind-12d/mandolin-tremolo':
    'A tremolo: one note picked as fast as fingers go, which is how the melody is held.',
  'malevolent/mal-c64-chord-lead':
    'A chord faked at the arpeggiator’s top speed, too fast to be heard as notes.',
};

/** Patches given one key at a time, each with why. Every key is held while the arpeggiator plays on it. */
const ONE_KEY: Record<string, string> = {
  'deepmind-12d/mandolin-tremolo': 'A tremolo repeats the note held. Its last two keys are a pair.',
  'deepmind-12d/octave-arp-bass':
    'An octave bass: its lesson is one finger, and OCTAVES does the rest.',
  'jupiter-8/jp8-italo-bass-arp': 'An octave bass from one held key.',
  'mantis/mantis-italo-octave-bass': 'An octave bass from one held key.',
  'model-15/m15-night-drive-bass': 'An octave bass from one held key.',
  'sub-37/s37-chase-arp': 'An octave bass from one held key.',
  'super-gemini/sg-blue-monday-bass': 'An octave bass from one held key.',
  'super-gemini/sg-feel-love-seq': 'An octave bass from one held key.',
  'super-gemini/sg-darksynth-bass': 'A pounding bass: one held note repeated in sixteenths.',
  'take-5/t5-laser-zap': 'A sound effect: the arpeggiator fires the same zap again and again.',
};

const patterns = new Map(
  readdirSync(`${DATA}/patterns`)
    .filter((f) => f.endsWith('.json'))
    .flatMap(
      (f) => read<{ patterns: { key: string; pattern: Pattern }[] }>(`patterns/${f}`).patterns
    )
    .map((p) => [p.key, p.pattern])
);
const defaults = new Map(
  read<{ defaults: { sound: string; pattern: string }[] }>('pattern-defaults.json').defaults.map(
    (d) => [d.sound, d.pattern]
  )
);

const engineOf = (def: SynthDef, values: ControlValues, patched: Record<string, boolean> = {}) =>
  def.toEngine(values, { wheel: 0, patched });

/** Whether one button or switch of the panel starts an arpeggiator. */
const hasArpeggiator = (def: SynthDef): boolean =>
  def.controls.some((c) => {
    const settings = typeof def.init[c.id] === 'boolean' ? [true] : optionsOf(c);
    return settings.some((v) => isArpeggiating(engineOf(def, { ...def.init, [c.id]: v })));
  });
const optionsOf = (c: SynthDef['controls'][number]) =>
  'options' in c && c.options ? c.options.map((o) => o.v) : [];

const SYNTHS = SYNTH_DEFS.filter(hasArpeggiator);

interface Arpeggio {
  key: string;
  perBeat: number;
  /** What it is given to play, a loop for each part. */
  loops: PhraseNote[][];
}

/** The patches of a synth that open with its arpeggiator running. */
function arpeggios(def: SynthDef): Arpeggio[] {
  return read<{ sounds: Preset[] }>(`sounds/${def.id}.json`).sounds.flatMap((sound) => {
    const key = `${def.id}/${sound.id}`;
    const pattern = patterns.get(defaults.get(key) ?? '');
    const { values, cables } = presetState(def, sound);
    // A synth with a tempo knob plays at the knob's, as the page does.
    const bpm = tempoBpmOf(def, values) ?? pattern?.bpm ?? sound.phrase.bpm;
    const engine = engineOf(
      def,
      values,
      Object.fromEntries(cables.flatMap((c) => [c.from, c.to]).map((j) => [j, true]))
    );
    if (!isArpeggiating(engine)) return [];
    const { arp, easel, lfo, layer } = engine;
    // Its rate is a sixteenth at `bpm`, or the LFO's where that clocks it.
    const hz = arp?.on ? (arp.lfoClock && lfo.common ? lfo.rate : arp.bpm / 15) : easel!.arp.rate;
    const loops = pattern
      ? [...new Set(pattern.chain)].map(
          (part) => compileLoop(pattern, { loop: pattern.chain.indexOf(part), rng: () => 0 }).notes
        )
      : [sound.phrase.steps];
    // With a split, it may take only the keys below.
    const top = arp?.below && layer?.split != null ? layer.split : Infinity;
    return [
      {
        key,
        perBeat: (hz * 60) / bpm,
        loops: loops.map((notes) => notes.filter(([, note]) => note < top)),
      },
    ];
  });
}

/**
 * How far out a rate may be. Over held chords the arpeggiator never starts again, so what it is out by adds up: at 0.2 %
 * it is a quarter of a sixteenth off after eight bars, at 0.8 % a whole one. A knob set to a hundredth gets this close.
 */
const DRIFT = 0.002;
const inTime = ({ perBeat }: Arpeggio) => IN_TIME.some((n) => Math.abs(perBeat / n - 1) < DRIFT);

/**
 * Whether it has chords to play: most of its notes have a different key down with them for two of the arpeggiator's own.
 * The rest may be a lead-in, or a stab too short to break up.
 */
const hasChords = ({ loops, perBeat }: Arpeggio) => {
  const together = ([at, , len]: PhraseNote, [from, , held]: PhraseNote) =>
    (Math.min(at + len, from + held) - Math.max(at, from)) * perBeat;
  const inChords = loops.flatMap((notes) =>
    notes.map((a) => notes.some((b) => a[1] !== b[1] && together(a, b) >= 1.9))
  );
  return inChords.filter(Boolean).length > inChords.length / 2;
};

/** Whether every key is down for at least four of its notes, so that it is not handed a line to break up again. */
const holdsEachKey = ({ loops, perBeat }: Arpeggio) =>
  loops.every((notes) => notes.every(([, , len]) => len * perBeat >= 4));

const BY_SYNTH = new Map(SYNTHS.map((def) => [def.id, arpeggios(def)]));
const ALL = [...BY_SYNTH.values()].flat();

describe('the arpeggios', () => {
  it('are found on every synth that has an arpeggiator', () => {
    // Fewer means the search has stopped finding them, not that synths have lost theirs.
    expect(SYNTHS.length).toBeGreaterThan(30);
    expect(ALL.length).toBeGreaterThan(230);
    // The PRO-1's library leaves its arpeggiator alone.
    expect([...BY_SYNTH].filter(([, found]) => !found.length).map(([id]) => id)).toEqual(['pro-1']);
  });

  it('need every exception made for them', () => {
    const named = (list: Record<string, string>) =>
      Object.keys(list).map((key) => ALL.find((a) => a.key === key) ?? key);
    expect(named(FREE).filter((a) => typeof a === 'string' || inTime(a))).toEqual([]);
    expect(named(ONE_KEY).filter((a) => typeof a === 'string' || !holdsEachKey(a))).toEqual([]);
  });

  describe.each([...BY_SYNTH])('of the %s', (_, found) => {
    it('keep time with the pattern each opens with', () => {
      const late = found.filter((a) => !inTime(a) && !(a.key in FREE));
      expect(late.map((a) => `${a.key}: ${a.perBeat.toFixed(2)} a beat`)).toEqual([]);
    });

    it('are given chords to play, never a sequence of single notes', () => {
      const single = found.filter((a) => !hasChords(a) && !(a.key in ONE_KEY));
      expect(single.map((a) => a.key)).toEqual([]);
    });
  });
});
