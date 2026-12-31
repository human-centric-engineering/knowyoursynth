/**
 * The library blueprint's scorecard and briefs (`f-library-blueprint` t-485): the counting, and that each brief names
 * controls and kinds its synth really has, so an ability is never reported short for a misspelt id.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { importPhrase } from '@/lib/app/sequencer/import';
import { laneControls } from '@/lib/app/sequencer/lanes';
import { getSynthDef } from '@/lib/app/synths/defs';
import modelD from '@/lib/app/synths/defs/model-d';
import {
  accentsOf,
  chordOf,
  isArpeggiating,
  isPlainChords,
  slidesOf,
  type Brief,
  type Played,
} from '@/scripts/app/sounds/brief-kit';
import { BRIEF as D_MINI } from '@/scripts/app/sounds/d-mini/brief';
import { BRIEF as DONNER_B1 } from '@/scripts/app/sounds/donner-b1/brief';
import { BRIEF as JUPITER_4 } from '@/scripts/app/sounds/jupiter-4/brief';
import { BRIEF as JUPITER_6 } from '@/scripts/app/sounds/jupiter-6/brief';
import { BRIEF as JUPITER_8 } from '@/scripts/app/sounds/jupiter-8/brief';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';
import { BRIEF as MINIMOOG } from '@/scripts/app/sounds/minimoog-model-d/brief';
import { BRIEF as MODEL_D } from '@/scripts/app/sounds/model-d/brief';
import { SOUNDS } from '@/scripts/app/sounds/model-d/sounds';
import { BRIEF as MS_1 } from '@/scripts/app/sounds/ms-1/brief';
import { BRIEF as POLY_D } from '@/scripts/app/sounds/poly-d/brief';
import { BRIEF as PRO_1 } from '@/scripts/app/sounds/pro-1/brief';
import { BRIEF as PRO_800 } from '@/scripts/app/sounds/pro-800/brief';
import { score } from '@/scripts/app/sounds/scorecard';
import { BRIEF as SH_101 } from '@/scripts/app/sounds/sh-101/brief';
import { BRIEF as SH_09 } from '@/scripts/app/sounds/sh-09/brief';
import { BRIEF as SH_5 } from '@/scripts/app/sounds/sh-5/brief';
import { BRIEF as TAKE_5 } from '@/scripts/app/sounds/take-5/brief';
import { BRIEF as TB_303 } from '@/scripts/app/sounds/tb-303/brief';
import { BRIEF as TD_3 } from '@/scripts/app/sounds/td-3/brief';

const BRIEFS: Record<string, Brief> = {
  'model-d': MODEL_D,
  'tb-303': TB_303,
  'td-3': TD_3,
  'jupiter-6': JUPITER_6,
  'jupiter-8': JUPITER_8,
  'minimoog-model-d': MINIMOOG,
  'd-mini': D_MINI,
  'poly-d': POLY_D,
  'jupiter-4': JUPITER_4,
  'pro-1': PRO_1,
  'pro-800': PRO_800,
  'take-5': TAKE_5,
  'donner-b1': DONNER_B1,
  'sh-101': SH_101,
  'sh-09': SH_09,
  'ms-1': MS_1,
  'sh-5': SH_5,
};
const [written] = writeSounds(modelD, SOUNDS.slice(0, 1));
type Notes = Played['sound']['phrase']['steps'];
const played = (over: Partial<Played> = {}, steps?: Notes): Played => ({
  sound: steps ? { ...written, phrase: { ...written.phrase, steps } } : written,
  values: {},
  cables: 0,
  pattern: null,
  ownFx: [],
  arpeggiating: false,
  ...over,
});
const riff = importPhrase(written.phrase);

describe('score', () => {
  const one = (name: string, library: Played[]) =>
    score(library, null).shares.find((l) => l.name === name);

  it('counts effects from the sound or its pattern, once', () => {
    const fx = { reverb: { size: 0.5, mix: 0.2 } };
    const library = [
      played({ sound: { ...written, fx }, pattern: { ...riff, fx } }),
      played({ pattern: { ...riff, fx } }),
      played(),
      played(),
    ];
    expect(one('Effects', library)).toMatchObject({ count: 2, of: 4, verdict: 'low' });
    expect(one('Library pattern', library)).toMatchObject({ count: 2 });
  });

  it('tells a two-part song from a loop, and a lane from none', () => {
    const two = { ...riff, parts: [riff.parts[0], riff.parts[0]] };
    const library = [played({ pattern: two }), played({ pattern: { ...riff, lanes: ['a.b'] } })];
    expect(one('Two-part song', library)).toMatchObject({ count: 1, verdict: 'ok' });
    expect(one('Mod lanes', library)).toMatchObject({ count: 1 });
  });

  it('calls an ability short without three patches, or without a song', () => {
    const brief: Brief = {
      ...MODEL_D,
      abilities: [{ name: 'Any', why: '', used: () => true }],
    };
    const song = played({ pattern: { ...riff, lanes: ['a.b'] } });
    const short = (library: Played[]) => score(library, brief).abilities[0].short;
    expect(short([song, played()])).toBe(true);
    expect(short([played(), played(), played()])).toBe(true);
    expect(short([song, played(), played()])).toBe(false);
  });
});

describe('what a riff holds', () => {
  it('counts its chord, its slides and its accents', () => {
    const p = played({}, [
      [0, 36, 0.3, 0.8],
      [0.25, 38, 0.1, 1],
      [1, 40, 0.1, 0.8],
      [1, 44, 0.1, 0.8],
      [1, 47, 0.1, 0.8],
    ]);
    expect([chordOf(p), slidesOf(p), accentsOf(p)]).toEqual([3, 1, 1]);
  });

  it('reads the pattern and not the riff where there is one, every part of it', () => {
    const step = (note: number, more = {}) => ({ on: true, notes: [{ note, gate: 0.5 }], ...more });
    const chord = [36, 40, 43, 47].map((note) => ({ note, gate: 0.5 }));
    const pattern = {
      ...riff,
      chain: [0, 0, 1],
      parts: [
        { steps: [step(36, { slide: true }), step(38), step(40, { accent: true })] },
        { steps: [{ on: true, notes: chord }] },
      ],
    };
    const sliding: Notes = [
      [0, 36, 2, 0.8],
      [1, 38, 2, 0.8],
      [2, 40, 1, 0.8],
    ];
    const p = played({}, sliding);
    expect([chordOf(p), slidesOf(p), accentsOf(p)]).toEqual([1, 2, 0]);
    const q = { ...p, pattern };
    expect([chordOf(q), slidesOf(q), accentsOf(q)]).toEqual([4, 1, 1]);
  });

  it('hears no accent where every note is as loud', () => {
    expect(accentsOf(played({}, [[0, 36, 0.1, 1]]))).toBe(0);
  });
});

describe('plain chords', () => {
  const chord = (at: number, len: number): Notes => [48, 52, 55].map((n) => [at, n, len, 0.8]);
  const slow = [...chord(0, 4), ...chord(4, 4)];

  it('are slow block chords and nothing else', () => {
    expect(isPlainChords(played({}, slow))).toBe(true);
  });

  it('are not a tune over the chords, a voice that enters late, or a rhythm', () => {
    expect(isPlainChords(played({}, [...slow, [2, 72, 1, 0.8]]))).toBe(false);
    expect(isPlainChords(played({}, [...chord(0, 1), ...chord(1.5, 1), ...chord(3, 1)]))).toBe(
      false
    );
    const stabs = [...chord(0, 1), ...chord(1.5, 1), ...chord(5, 1), ...chord(6, 2)];
    expect(isPlainChords(played({}, stabs))).toBe(false);
    expect(isPlainChords(played({}, [[0, 36, 8, 0.8]]))).toBe(false);
  });

  it('are not chords the arpeggiator breaks up', () => {
    expect(isPlainChords(played({ arpeggiating: true }, slow))).toBe(false);
  });

  it.each([
    ['jupiter-8', 'arp.mode', 'up', 'off'],
    ['buchla-easel', 'kbd.arp', 'up', 'none'],
  ])('hears the %s’s arpeggiator', (id, control, on, off) => {
    const def = getSynthDef(id)!;
    const heard = (v: string) =>
      isArpeggiating(def.toEngine({ ...def.init, [control]: v }, { wheel: 0, patched: {} }));
    expect([heard(on), heard(off)]).toEqual([true, false]);
  });

  it('are not a song whose second part moves', () => {
    const notes = [48, 52, 55].map((note) => ({ note, gate: 1 }));
    const held = {
      steps: [{ on: true, notes }, ...Array.from({ length: 15 }, () => ({ on: false, notes: [] }))],
    };
    const tune = {
      steps: held.steps.map((s, i) => (i === 8 ? { on: true, notes: notes.slice(0, 1) } : s)),
    };
    const song = (b: typeof held) =>
      played({ pattern: { ...riff, chain: [0, 1], parts: [held, b] } });
    expect(isPlainChords(song(held))).toBe(true);
    expect(isPlainChords(song(tune))).toBe(false);
  });
});

describe('the briefs', () => {
  const uses = (brief: Brief, name: string, values: Played['values']) =>
    brief.abilities.find((a) => a.name === name)?.used(played({ values }));

  it('do not take a droning oscillator 3 for a modulator', () => {
    const drone = { 'osc3.kbd': false, 'mod.srcA': 'osc3', 'mod.mix': 0 };
    const name = 'Oscillator 3 as a modulator';
    expect(uses(MODEL_D, name, drone)).toBe(false);
    expect(uses(MODEL_D, name, { ...drone, 'mod.toFilter': true })).toBe(true);
    expect(uses(MODEL_D, name, { ...drone, 'mod.toFilter': true, 'mod.mix': 10 })).toBe(false);
  });

  it('do not take a slow sweep for a squelch', () => {
    const squelch = { 'filter.res': 8, 'filter.envMod': 6, 'env.decay': 3 };
    expect(uses(TB_303, 'The squelch', squelch)).toBe(true);
    expect(uses(TB_303, 'The squelch', { ...squelch, 'env.decay': 10 })).toBe(false);
  });

  it('count the TD-3’s distortion only when it is switched on', () => {
    const driven = { 'dist.drive': 8, 'dist.on': false };
    expect(uses(TD_3, 'Its own distortion', driven)).toBe(false);
    expect(uses(TD_3, 'Its own distortion', { ...driven, 'dist.on': true })).toBe(true);
  });

  it('do not take the Minimoog’s modulation for heard until the wheel is moved', () => {
    const name = 'Vibrato and sweeps on the mod wheel';
    const used = MINIMOOG.abilities.find((a) => a.name === name)!.used;
    const values = { 'mod.toOsc': true };
    expect(used(played({ values }))).toBe(false);
    expect(used(played({ values, pattern: { ...riff, lanes: ['@wheel'] } }))).toBe(true);
    expect(used(played({ pattern: { ...riff, lanes: ['@wheel'] } }))).toBe(false);
  });

  it('do not count the D MINI’s random LFO when it goes nowhere', () => {
    const rand = { 'lfo.shape': 'rand', 'mod.depth': 5 };
    expect(uses(D_MINI, 'Random steps', rand)).toBe(false);
    expect(uses(D_MINI, 'Random steps', { ...rand, 'mod.toFilter': true })).toBe(true);
    expect(uses(D_MINI, 'Random steps', { 'lfo.shape': 'rand', 'mod.toFilter': true })).toBe(false);
  });

  it('do not count a Poly D oscillator that is switched off as another tone', () => {
    const name = 'A different oscillator for every note';
    const osc = (n: number, wave: string, on: boolean) => ({
      [`osc${n}.wave`]: wave,
      [`osc${n}.range`]: '8',
      [`mix.osc${n}`]: 6,
      [`mix.osc${n}On`]: on,
    });
    const poly = { 'voice.mode': 'poly', ...osc(1, 'saw', true) };
    expect(uses(POLY_D, name, { ...poly, ...osc(2, 'tri', true) })).toBe(true);
    expect(uses(POLY_D, name, { ...poly, ...osc(2, 'tri', false) })).toBe(false);
    expect(uses(POLY_D, name, { ...poly, ...osc(2, 'saw', true) })).toBe(false);
    const four = { ...poly, ...osc(4, 'tri', true) };
    expect(uses(POLY_D, name, { ...four, 'osc4.kbd': true })).toBe(true);
    expect(uses(POLY_D, name, { ...four, 'osc4.kbd': false })).toBe(false);
  });

  it('do not take the Poly D’s oscillator 4 for a modulator until the wheel is moved', () => {
    const { used } = POLY_D.abilities.find((a) => a.name === 'Oscillator 4 as a modulator')!;
    const values = { 'mod.srcA': 'osc4', 'mod.mix': 0, 'mod.toFilter': true };
    expect(used(played({ values }))).toBe(false);
    expect(used(played({ values, pattern: { ...riff, lanes: ['@wheel'] } }))).toBe(true);
  });

  it('count the Poly D’s modes, distortion, high-pass and arpeggiator only where they are on', () => {
    const { steps } = written.phrase;
    const chord = (size: number): Notes =>
      [48, 52, 55, 59].slice(0, size).map((midi) => [0, midi, 1, 0.8]);
    const used = (name: string, over: Partial<Played>, notes: Notes = steps) =>
      POLY_D.abilities.find((a) => a.name === name)!.used(played(over, notes));
    const four = 'Four notes through one filter';
    expect(used(four, { values: { 'voice.mode': 'poly' } }, chord(4))).toBe(true);
    expect(used(four, { values: { 'voice.mode': 'poly' } }, chord(3))).toBe(false);
    expect(used(four, { values: { 'voice.mode': 'uni' } }, chord(4))).toBe(false);
    const arp = { values: { 'voice.mode': 'poly' }, arpeggiating: true };
    expect(used(four, arp, chord(4))).toBe(false);
    expect(used('Unison that splits', { values: { 'voice.mode': 'uni' } })).toBe(true);
    expect(used('Unison that splits', { values: { 'voice.mode': 'mono' } })).toBe(false);
    expect(used('The arpeggiator', { arpeggiating: true })).toBe(true);
    expect(used('The arpeggiator', {})).toBe(false);
    expect(used('Its own distortion', { values: { 'fx.distOn': true } })).toBe(true);
    expect(used('Its own distortion', { values: { 'fx.distOn': false } })).toBe(false);
    expect(used('The high-pass ladder', { values: { 'filter.mode': 'hp' } })).toBe(true);
    expect(used('The high-pass ladder', { values: { 'filter.mode': 'lp' } })).toBe(false);
  });

  describe('the Jupiter-4’s', () => {
    const chord = (size: number): Notes =>
      [48, 52, 55, 59].slice(0, size).map((midi) => [0, midi, 1, 0.8]);
    const used = (name: string, values: Played['values'], size = 1, over: Partial<Played> = {}) =>
      JUPITER_4.abilities
        .find((a) => a.name === name)!
        .used(played({ values, ...over }, chord(size)));
    const wheel = { pattern: { ...riff, lanes: ['@wheel'] } };

    it('chords need its ensemble, a poly mode and no arpeggio', () => {
      const name = 'Four voices through its ensemble';
      const values = { 'kbd.assign': 'poly1', 'ens.on': true };
      expect(used(name, values, 4)).toBe(true);
      expect(used(name, values, 3)).toBe(false);
      expect(used(name, { ...values, 'ens.on': false }, 4)).toBe(false);
      expect(used(name, { ...values, 'kbd.assign': 'uni1' }, 4)).toBe(false);
      expect(used(name, values, 4, { arpeggiating: true })).toBe(false);
    });

    it('strings need the LFO on the width of a pulse', () => {
      const name = 'Strings from one oscillator';
      const values = {
        'vco.waveform': 'pulse',
        'vco.pwMode': 'mod',
        'vco.pw': 6,
        'ens.on': true,
      };
      expect(used(name, values)).toBe(true);
      expect(used(name, { ...values, 'vco.pwMode': 'manual' })).toBe(false);
      expect(used(name, { ...values, 'vco.waveform': 'saw' })).toBe(false);
      expect(used(name, { ...values, 'ens.on': false })).toBe(false);
    });

    it('fast LFO has to reach 20 Hz and something to move', () => {
      const name = 'An LFO at audio rate';
      expect(used(name, { 'lfo.rate': 9, 'vcf.lfoMod': 4 })).toBe(true);
      expect(used(name, { 'lfo.rate': 9 })).toBe(false);
      expect(used(name, { 'lfo.rate': 6, 'vcf.lfoMod': 4 })).toBe(false);
      const bent = { 'lfo.rate': 6, 'vcf.lfoMod': 4, 'lfo.bend': 5 };
      expect(used(name, bent)).toBe(false);
      expect(used(name, { ...bent, 'lfo.bendWide': 'wide' })).toBe(true);
      const lever = { 'lfo.rate': 9, 'bend.vcf': 'lfo', 'bend.lfoMod': 8 };
      expect(used(name, lever)).toBe(false);
      expect(used(name, lever, 1, wheel)).toBe(true);
    });

    it('random filter counts only on the arpeggio’s own clock', () => {
      const name = 'Arpeggio and random filter on one clock';
      const values = { 'trig.vcfMod': 4, 'trig.vcfClock': 'int' };
      expect(used(name, values, 4, { arpeggiating: true })).toBe(true);
      expect(used(name, values, 4)).toBe(false);
      expect(used(name, { ...values, 'trig.vcfClock': 'ext' }, 4, { arpeggiating: true })).toBe(
        false
      );
    });

    it('modes count only with the notes that show them', () => {
      expect(used('UNISON 2', { 'kbd.assign': 'uni2' }, 2)).toBe(true);
      expect(used('UNISON 2', { 'kbd.assign': 'uni2' }, 1)).toBe(false);
      expect(used('UNISON 2', { 'kbd.assign': 'poly1' }, 2)).toBe(false);
      const slide = { 'kbd.assign': 'poly2', 'kbd.portaOn': true, 'kbd.portamento': 4 };
      expect(used('Chords that slide', slide, 3)).toBe(true);
      expect(used('Chords that slide', slide, 2)).toBe(false);
      expect(used('Chords that slide', { ...slide, 'kbd.portaOn': false }, 3)).toBe(false);
    });

    it('inverted envelope has to move the filter', () => {
      const name = 'The filter envelope upside down';
      expect(used(name, { 'vcf.polarity': 'inverted', 'vcf.envMod': 5 })).toBe(true);
      expect(used(name, { 'vcf.polarity': 'inverted', 'vcf.envMod': 0 })).toBe(false);
      expect(used(name, { 'vcf.polarity': 'normal', 'vcf.envMod': 5 })).toBe(false);
    });

    it('lever has to be pushed, and to be switched to something', () => {
      const values = { 'bend.vca': 'bend', 'bend.sens': 6 };
      expect(used('The lever', values, 1, wheel)).toBe(true);
      expect(used('The lever', values)).toBe(false);
      expect(used('The lever', { ...values, 'bend.vca': 'off' }, 1, wheel)).toBe(false);
      expect(used('The lever', { ...values, 'bend.vca': 'lfo' }, 1, wheel)).toBe(false);
    });
  });

  /** Asks a brief about a panel set from its synth's own starting one, with notes struck together and lanes riding. */
  const asks =
    (id: string, brief: Brief) =>
    (name: string, set: Played['values'], notes: number[] = [60], lanes: string[] = []) =>
      brief.abilities
        .find((a) => a.name === name)!
        .used(
          played(
            {
              values: { ...getSynthDef(id)!.init, ...set },
              pattern: lanes.length ? { ...riff, lanes } : null,
            },
            notes.map((midi) => [0, midi, 1, 0.8])
          )
        );

  describe('the Pro-1’s', () => {
    const used = asks('pro-1', PRO_1);
    const b = { 'oscB.tri': true, 'mod.oscBAmt': 6, 'mod.oscBRoute': 'direct' };

    it('sync counts only when something drags the locked oscillator', () => {
      const sync = { 'oscA.sync': true, 'oscA.saw': true, 'mix.oscA': 8, 'mod.envAmt': 7 };
      const swept = { ...sync, 'mod.envRoute': 'direct', 'mod.toAFreq': 'direct' };
      expect(used('Sync, swept', swept)).toBe(true);
      expect(used('Sync, swept', { ...swept, 'mod.toAFreq': 'off' })).toBe(false);
      expect(used('Sync, swept', { ...swept, 'oscA.sync': false })).toBe(false);
    });

    it('tell Oscillator B on the pitch from Oscillator B on the filter, and from B slowed to an LFO', () => {
      const heard = { ...b, 'oscA.saw': true, 'mix.oscA': 8, 'oscB.lo': 'normal' };
      const both = (set: Played['values']) => [
        used('Oscillator B shaking A’s pitch', { ...heard, ...set }),
        used('Oscillator B shaking the filter', { ...heard, ...set }),
      ];
      expect(both({ 'mod.toAFreq': 'direct', 'mod.toFilter': 'off' })).toEqual([true, false]);
      expect(both({ 'mod.toAFreq': 'off', 'mod.toFilter': 'direct' })).toEqual([false, true]);
      expect(both({ 'mod.toAFreq': 'direct', 'mod.toFilter': 'direct', 'oscB.lo': 'lo' })).toEqual([
        false,
        false,
      ]);
    });

    it('a slow Oscillator B is a second LFO only beside a first with work of its own', () => {
      const slow = { ...b, 'oscB.lo': 'lo', 'mod.toAPw': 'direct', 'mod.lfoAmt': 0 };
      expect(used('A second LFO', slow)).toBe(false);
      expect(used('A second LFO', { ...slow, 'mode.repeat': true, 'mode.drone': false })).toBe(
        true
      );
    });

    it('REPEAT stops under DRONE, whose held gate it cannot fire', () => {
      expect(used('REPEAT on a held key', { 'mode.repeat': true, 'mode.drone': false })).toBe(true);
      expect(used('REPEAT on a held key', { 'mode.repeat': true, 'mode.drone': true })).toBe(false);
    });
  });

  describe('the Pro-800’s', () => {
    const used = asks('pro-800', PRO_800);

    it('tell Poly-Mod on the pitch from Poly-Mod on the filter, and want a wave to shake with', () => {
      const b = { 'pmod.oscb': 4, 'osc2.saw': false, 'osc2.pulse': false, 'osc2.tri': true };
      const both = (set: Played['values']) => [
        used('Poly-Mod bells', set),
        used('Poly-Mod on the filter', set),
      ];
      expect(both({ ...b, 'pmod.freqA': true, 'pmod.filter': false })).toEqual([true, false]);
      expect(both({ ...b, 'pmod.freqA': false, 'pmod.filter': true })).toEqual([false, true]);
      expect(both({ ...b, 'osc2.tri': false, 'pmod.freqA': true, 'pmod.filter': true })).toEqual([
        false,
        false,
      ]);
    });

    it('count sync only where the envelope sweeps it', () => {
      const name = 'Sync swept by the envelope';
      const sync = { 'osc1.sync': true, 'pmod.freqA': true, 'osc1.level': 8 };
      expect(used(name, { ...sync, 'pmod.env': 3 })).toBe(true);
      expect(used(name, { ...sync, 'pmod.env': 0 })).toBe(false);
      expect(used(name, { ...sync, 'pmod.env': 3, 'osc1.level': 0 })).toBe(false);
    });

    it('do not count waves stacked across two oscillators', () => {
      const name = 'Waves stacked on one oscillator';
      const one = { 'osc1.level': 8, 'osc1.saw': true, 'osc1.tri': false, 'osc1.pulse': false };
      const two = { 'osc2.level': 8, 'osc2.saw': true, 'osc2.tri': false, 'osc2.pulse': false };
      expect(used(name, { ...one, ...two })).toBe(false);
      expect(used(name, { ...one, ...two, 'osc1.pulse': true })).toBe(true);
    });

    it('do not take UNISON for a chord', () => {
      const five = [48, 55, 60, 64, 67];
      const glide = { 'glide.time': 3 };
      expect(used('Chords for two hands', {}, five)).toBe(true);
      expect(used('Chords for two hands', {}, five.slice(1))).toBe(false);
      expect(used('Chords for two hands', { 'voice.unison': true }, five)).toBe(false);
      expect(used('Glide on chords', glide, [60, 64, 67])).toBe(true);
      expect(used('Glide on chords', glide)).toBe(false);
      expect(used('Glide on chords', { ...glide, 'voice.unison': true }, [60, 64, 67])).toBe(false);
      expect(used('Eight voices on one note', { 'voice.unison': true })).toBe(true);
    });

    it('count a moving pulse width only where a pulse is heard', () => {
      const name = 'Two pulse widths moving';
      const quiet = { 'osc1.pulse': false, 'osc2.pulse': false };
      const moving = { 'lfo.pw': true, 'lfo.amount': 3, 'osc1.level': 8 };
      expect(used(name, { ...moving, ...quiet })).toBe(false);
      expect(used(name, { ...moving, ...quiet, 'osc1.pulse': true })).toBe(true);
      expect(used(name, { ...moving, 'osc1.pulse': true, 'lfo.amount': 0 })).toBe(false);
    });
  });

  describe('the Donner B1’s', () => {
    const used = asks('donner-b1', DONNER_B1);
    const echo = { 'dly.on': true, 'dly.level': 5, 'dly.time': 10 };

    it('time its own echo against the tempo the sound plays at', () => {
      const ability = DONNER_B1.abilities.find((a) => a.name === 'An echo that joins the riff')!;
      const joins = (bpm: number, set: Played['values'] = {}) =>
        ability.used(played({ values: { ...echo, ...set }, pattern: { ...riff, bpm } }));
      // TIME at the top is half a second: a beat at 120, a dotted eighth at 90, and nothing at 108
      expect([120, 90, 108].map((bpm) => joins(bpm))).toEqual([true, true, false]);
      expect(joins(120, { 'dly.level': 0 })).toBe(false);
      expect(joins(120, { 'dly.on': false })).toBe(false);
    });

    it('count an echo as thrown only where a lane rides the delay', () => {
      const ability = DONNER_B1.abilities.find((a) => a.name === 'The echo thrown by hand')!;
      const thrown = (lanes: string[], set: Played['values'] = {}) =>
        ability.used(played({ values: { ...echo, ...set }, pattern: { ...riff, lanes } }));
      expect(thrown(['dly.feedback'])).toBe(true);
      expect(thrown(['vcf.cutoff'])).toBe(false);
      expect(thrown(['dly.feedback'], { 'dly.on': false })).toBe(false);
    });

    it('want the saturation driven, not only switched on', () => {
      expect(used('Its own saturation', { 'sat.on': true, 'sat.drive': 4 })).toBe(true);
      expect(used('Its own saturation', { 'sat.on': true, 'sat.drive': 2 })).toBe(false);
      expect(used('Its own saturation', { 'sat.on': false, 'sat.drive': 8 })).toBe(false);
    });
  });

  describe('the SH-101’s', () => {
    const used = asks('sh-101', SH_101);

    it('want the pulse in the mix for its width to be heard moving', () => {
      const swept = { 'mix.pulse': 8, 'vco.pw': 7, 'vco.pwm_mode': 'lfo' };
      expect(used('One oscillator sounding like two', swept)).toBe(true);
      expect(used('One oscillator sounding like two', { ...swept, 'mix.pulse': 0 })).toBe(false);
      expect(used('A pulse the envelope narrows', swept)).toBe(false);
      expect(used('A pulse the envelope narrows', { ...swept, 'vco.pwm_mode': 'env' })).toBe(true);
    });

    it('count the lever only where the pitch wheel is ridden with the VCF slider up', () => {
      const name = 'The lever on the filter';
      expect(used(name, { 'bend.vcf': 7 }, [60], ['@bend'])).toBe(true);
      expect(used(name, { 'bend.vcf': 0 }, [60], ['@bend'])).toBe(false);
      expect(used(name, { 'bend.vcf': 7 })).toBe(false);
    });
  });

  describe('the MS-1’s', () => {
    const used = asks('ms-1', MS_1);

    it('do not call FM from the noise locked to the note', () => {
      const name = 'Filter FM locked to the note';
      expect(used(name, { 'vcf.fm_amount': 5, 'vcf.fm_source': 'sub1' })).toBe(true);
      expect(used(name, { 'vcf.fm_amount': 1, 'vcf.fm_source': 'sub1' })).toBe(false);
      expect(used(name, { 'vcf.fm_amount': 5, 'vcf.fm_source': 'noise' })).toBe(false);
    });

    it('count only an LFO faster than the SH-101’s, and only where it reaches something', () => {
      const name = 'An LFO as fast as a note';
      const fast = { 'lfo.range': 'high', 'lfo.rate': 9.5, 'vco.mod': 5, 'vcf.mod': 0 };
      expect(used(name, fast)).toBe(true);
      expect(used(name, { ...fast, 'lfo.range': 'low' })).toBe(false);
      expect(used(name, { ...fast, 'vco.mod': 0 })).toBe(false);
    });
  });

  describe('the Take 5’s', () => {
    const used = asks('take-5', TAKE_5);

    it('want SHAPE ridden, not only set', () => {
      expect(used('SHAPE ridden by hand', { 'osc1.shape': 8 })).toBe(false);
      expect(used('SHAPE ridden by hand', {}, [60], ['osc1.shape'])).toBe(true);
      expect(used('SHAPE ridden by hand', {}, [60], ['vcf.cutoff'])).toBe(false);
    });

    it('tell Envelope 1 on one thing from Envelope 1 on the filter', () => {
      const name = 'Envelope 1 on one thing';
      const aux = { 'env.routing': 'aux-filteramp', 'env1.amount': 3, 'env1.dest': 'osc2' };
      expect(used(name, aux)).toBe(true);
      expect(used(name, { ...aux, 'env.routing': 'filter-amp' })).toBe(false);
      expect(used(name, { ...aux, 'env1.amount': 0 })).toBe(false);
      expect(used(name, { ...aux, 'env1.dest': 'osc-all' })).toBe(false);
      const gate = { ...aux, 'env.routing': 'aux-filtergate' };
      expect(used('Organ gate with a click', aux)).toBe(false);
      expect(used('Organ gate with a click', gate)).toBe(true);
      expect(used('Organ gate with a click', { ...gate, 'env1.dest': 'none' })).toBe(false);
    });

    it('count FM only at a depth', () => {
      const name = 'FM between the oscillators';
      expect(used(name, { 'osc.fm': true, 'mix.osc2': 4 })).toBe(true);
      expect(used(name, { 'osc.fm': true, 'mix.osc2': 0 })).toBe(false);
    });

    it('want a chord and LFO 2 jumping, going somewhere: LFO 1 is one wave for every voice', () => {
      const name = 'An LFO in every voice';
      const sh = { 'lfo2.shape': 'sh', 'lfo2.dest': 'cutoff', 'lfo2.amt': 3 };
      expect(used(name, sh, [60, 64])).toBe(true);
      expect(used(name, sh)).toBe(false);
      expect(used(name, { ...sh, 'lfo2.shape': 'tri' }, [60, 64])).toBe(false);
      expect(used(name, { ...sh, 'lfo2.dest': 'none' }, [60, 64])).toBe(false);
      expect(used(name, { ...sh, 'voice.unison': true }, [60, 64])).toBe(false);
      const shared = { 'lfo1.shape': 'sh', 'lfo1.dest': 'cutoff', 'lfo1.amt': 3 };
      expect(used(name, shared, [60, 64])).toBe(false);
    });

    it('count an effect that colours the sound, not one that only places it', () => {
      const name = 'Its effect as part of the sound';
      expect(used(name, { 'fx.on': true, 'fx.type': 'rotary' })).toBe(true);
      expect(used(name, { 'fx.on': true, 'fx.type': 'delay' })).toBe(false);
      expect(used(name, { 'fx.on': false, 'fx.type': 'rotary' })).toBe(false);
    });

    it('count an arpeggio that goes past one octave upwards, and a drift you can hear', () => {
      const name = 'Arpeggios over octaves';
      const up = { 'arp.on': true, 'arp.mode': 'up', 'arp.octave': '1' };
      expect(used(name, up)).toBe(false);
      expect(used(name, { ...up, 'arp.octave': '2' })).toBe(true);
      expect(used(name, { ...up, 'arp.octave': '2', 'arp.on': false })).toBe(false);
      expect(used('Voices drifting apart', { 'voice.vintage': 3 })).toBe(true);
      expect(used('Voices drifting apart', { 'voice.vintage': 2 })).toBe(false);
    });
  });

  describe('the Jupiter-6’s', () => {
    const def = getSynthDef('jupiter-6')!;
    /** Whether it counts for a panel set from the synth's own starting one, and for notes struck together. */
    const used = (name: string, set: Played['values'], notes: number[] = [60]) =>
      JUPITER_6.abilities
        .find((a) => a.name === name)!
        .used(
          played(
            { values: { ...def.init, ...set } },
            notes.map((midi) => [0, midi, 1, 0.8])
          )
        );

    it('count waves as stacked only on one oscillator, and only where it is heard', () => {
      const name = 'Waves stacked on one oscillator';
      expect(used(name, { 'vco1.saw': true })).toBe(false);
      expect(used(name, { 'vco1.saw': true, 'vco2.saw': true })).toBe(false);
      const both = { 'vco1.saw': true, 'vco1.tri': true };
      expect(used(name, both)).toBe(true);
      expect(used(name, { ...both, 'mix.balance': 10 })).toBe(false);
      const second = { 'vco2.saw': true, 'vco2.pulse': true };
      expect(used(name, { ...second, 'mix.balance': 5 })).toBe(true);
      expect(used(name, { ...second, 'mix.balance': 0 })).toBe(false);
    });

    it('do not take PULSE over SQUARE for two waves', () => {
      const name = 'Waves stacked on one oscillator';
      const pair = { 'vco1.saw': false, 'vco1.pulse': true, 'vco1.square': true };
      expect(used(name, pair)).toBe(false);
      expect(used(name, { ...pair, 'vco1.saw': true })).toBe(true);
    });

    it('count the high-pass, with the low-pass or alone', () => {
      const name = 'High-pass and band-pass';
      expect(used(name, { 'vcf.lpf': true, 'vcf.hpf': false })).toBe(false);
      expect(used(name, { 'vcf.lpf': true, 'vcf.hpf': true })).toBe(true);
      expect(used(name, { 'vcf.lpf': false, 'vcf.hpf': true })).toBe(true);
    });

    it('count sync only where the oscillator it tears is heard', () => {
      const name = 'Sync, either way round';
      expect(used(name, { 'mix.balance': 5 })).toBe(false);
      expect(used(name, { 'vco.sync12': true, 'mix.balance': 10 })).toBe(true);
      expect(used(name, { 'vco.sync12': true, 'mix.balance': 0 })).toBe(false);
      expect(used(name, { 'vco.sync21': true, 'mix.balance': 0 })).toBe(true);
      expect(used(name, { 'vco.sync21': true, 'mix.balance': 10 })).toBe(false);
    });

    it('tell cross mod at a note’s speed from cross mod at LOW', () => {
      const metal = 'Cross mod for bells and metal';
      const low = 'VCO-2 as an LFO in every voice';
      const both = (set: Played['values']) => [used(metal, set), used(low, set)];
      expect(both({ 'vco1.xmod': 4, 'vco2.range': 12 })).toEqual([true, false]);
      expect(both({ 'vco1.xmod': 4, 'vco2.range': 11 })).toEqual([false, true]);
      expect(both({ 'vco1.xmodEnv': 4, 'vco2.range': 48 })).toEqual([true, false]);
      expect(both({ 'vco2.range': 48 })).toEqual([false, false]);
      expect(both({ 'vco1.xmod': 4, 'vco2.range': 48, 'mix.balance': 10 })).toEqual([false, false]);
    });

    it('count a split only where both hands play', () => {
      const name = 'A split keyboard';
      const split = { 'kbd.keyMode': 'split1' };
      expect(used(name, split, [59, 60])).toBe(true);
      expect(used(name, split, [48, 59])).toBe(false);
      expect(used(name, split, [60, 72])).toBe(false);
      expect(used(name, { 'kbd.keyMode': 'whole' }, [48, 72])).toBe(false);
    });

    it('do not take a UNISON lead for UNISON chords', () => {
      const name = 'UNISON on chords';
      const unison = { 'voice.assign': 'unison' };
      expect(used(name, unison, [60, 64])).toBe(true);
      expect(used(name, unison, [60])).toBe(false);
      expect(used(name, { ...unison, 'voice.solo': true }, [60, 64])).toBe(false);
      expect(used(name, { 'voice.assign': 'poly1' }, [60, 64])).toBe(false);
    });
  });

  it('are all tested here', () => {
    const dir = join(process.cwd(), 'scripts/app/sounds');
    const found = readdirSync(dir).filter((d) => existsSync(join(dir, d, 'brief.ts')));
    expect(found.sort()).toEqual(Object.keys(BRIEFS).sort());
  });

  it.each(Object.entries(BRIEFS))('%s names only controls and kinds it has', (id, brief) => {
    const def = getSynthDef(id);
    const known = new Set([
      ...(def ? laneControls(def) : []).map((c) => c.id),
      ...(def?.controls ?? []).map((c) => c.id),
      ...(def?.jacks ?? []).map((j) => j.id),
    ]);
    const source = readFileSync(join(process.cwd(), `scripts/app/sounds/${id}/brief.ts`), 'utf8');
    const named = [...source.matchAll(/'(@wheel|@bend|[a-z][a-z0-9]*\.[A-Za-z0-9]+)'/g)].map(
      (m) => m[1]
    );
    expect(named.length).toBeGreaterThan(3);
    expect(named.filter((n) => !known.has(n))).toEqual([]);

    const library = JSON.parse(
      readFileSync(
        join(process.cwd(), `prisma/seeds/app-knowyoursynth/data/sounds/${id}.json`),
        'utf8'
      )
    ) as { sounds: { tags: string[] }[] };
    const kinds = new Set(library.sounds.map((s) => s.tags[0]));
    expect(Object.keys(brief.mix).filter((k) => !kinds.has(k))).toEqual([]);
  });
});
