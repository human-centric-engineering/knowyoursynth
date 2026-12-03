/**
 * Turning the lesson's settings into a synth's panel values and back (`f-learn` t-376), at both ends of a range, on a
 * control that runs the lesson's way and on one that does not; and on synths that make a wave or an octave of several
 * controls, or lack one of the lesson's ideas (t-378).
 *
 * @see lib/app/learn/lesson-map.ts
 */
import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS } from '@/lib/app/learn/lesson';
import {
  absentWhy,
  areasRect,
  canSilenceOsc,
  controlsFor,
  cropRect,
  envelopeTitle,
  fromPanel,
  knobFromPanel,
  knobToPanel,
  lessonStart,
  optionOn,
  selector,
  toPanel,
  type LessonMap,
} from '@/lib/app/learn/lesson-map';
import { catMap } from '@/lib/app/learn/maps/cat';
import { k2Map } from '@/lib/app/learn/maps/k2';
import { modelDMap } from '@/lib/app/learn/maps/model-d';
import { neutronMap } from '@/lib/app/learn/maps/neutron';
import { odysseyMap } from '@/lib/app/learn/maps/odyssey';
import { pro1Map } from '@/lib/app/learn/maps/pro-1';
import { pro800Map } from '@/lib/app/learn/maps/pro-800';
import { sh09Map } from '@/lib/app/learn/maps/sh-09';
import { sh5Map } from '@/lib/app/learn/maps/sh-5';
import { sub37Map } from '@/lib/app/learn/maps/sub-37';
import type { Area } from '@/lib/app/synths/contract';

describe('a knob setting', () => {
  it('maps the lesson’s ends to the control’s ends, and back', () => {
    const cutoff = { control: 'f', at: [0, 10] as [number, number] };
    expect(knobToPanel('cutoff', cutoff, -5)).toBe(0);
    expect(knobToPanel('cutoff', cutoff, 5)).toBe(10);
    expect(knobToPanel('cutoff', cutoff, 0)).toBe(5);
    expect(knobFromPanel('cutoff', cutoff, 0)).toBe(-5);
    expect(knobFromPanel('cutoff', cutoff, 10)).toBe(5);
    expect(knobFromPanel('cutoff', cutoff, 7.5)).toBe(2.5);
  });

  it('runs backwards on a control whose ends are given reversed, and stays inside them', () => {
    const decay = { control: 'd', at: [127, 0] as [number, number] };
    expect(knobToPanel('loudDecay', decay, 0)).toBe(127);
    expect(knobToPanel('loudDecay', decay, 10)).toBe(0);
    expect(knobToPanel('loudDecay', decay, 14)).toBe(0);
    expect(knobFromPanel('loudDecay', decay, 127)).toBe(0);
    expect(knobFromPanel('loudDecay', decay, 0)).toBe(10);
    expect(knobFromPanel('loudDecay', { control: 'x', at: [3, 3] }, 3)).toBe(0);
  });
});

describe('settings and the panel', () => {
  it('writes only the controls a change names, and reads the whole panel back', () => {
    expect(toPanel(modelDMap, { cutoff: 2, wave: 'sq', loudRelease: false })).toEqual({
      'filter.cutoff': 2,
      'osc1.wave': 'sq',
      'env.loudDecay': false,
    });
    const s = fromPanel(modelDMap, {
      ...modelDMap.base,
      'filter.cutoff': -3,
      'env.filterDecay': false,
    });
    expect(s).toMatchObject({ cutoff: -3, filterRelease: false, emphasis: 2, wave: 'saw' });
  });

  it('keeps the last octave for one the lesson does not draw, and skips options a synth lacks', () => {
    const was = { ...DEFAULT_SETTINGS, range: '16' as const };
    expect(fromPanel(modelDMap, { 'osc1.range': 'lo' }, was).range).toBe('16');
    const noShark: LessonMap = {
      ...modelDMap,
      wave: { control: 'w', options: { saw: { w: 'saw' } } },
    };
    expect(toPanel(noShark, { wave: 'shark' })).toEqual({});
  });

  it('reads a release knob as on above its lowest, and writes its two positions', () => {
    const knobbed: LessonMap = {
      ...modelDMap,
      release: { ...modelDMap.release, loudRelease: { kind: 'knob', control: 'r', on: 6, off: 0 } },
    };
    expect(toPanel(knobbed, { loudRelease: true })).toEqual({ r: 6 });
    expect(toPanel(knobbed, { loudRelease: false })).toEqual({ r: 0 });
    expect(fromPanel(knobbed, { r: 0.5 }).loudRelease).toBe(true);
    expect(fromPanel(knobbed, { r: 0 }).loudRelease).toBe(false);
  });

  it('names each setting’s control once', () => {
    expect(controlsFor(modelDMap, ['wave', 'range', 'cutoff', 'loudRelease', 'wave'])).toEqual([
      'osc1.wave',
      'osc1.range',
      'filter.cutoff',
      'env.loudDecay',
    ]);
  });
});

describe('Part 2’s settings and the panel', () => {
  it('starts with the oscillator in, no noise, the LFO ready but not sent, no glide or key tracking', () => {
    expect(fromPanel(modelDMap, modelDMap.base)).toEqual(DEFAULT_SETTINGS);
  });

  it('switches the noise in with its level, and reads it as none while switched out', () => {
    expect(toPanel(modelDMap, { noise: 8 })).toEqual({ 'mix.noise': 8, 'mix.noiseOn': true });
    expect(toPanel(modelDMap, { noise: 0 })).toEqual({ 'mix.noise': 0, 'mix.noiseOn': false });
    expect(fromPanel(modelDMap, { 'mix.noise': 6, 'mix.noiseOn': true }).noise).toBe(6);
    expect(fromPanel(modelDMap, { 'mix.noise': 6, 'mix.noiseOn': false }).noise).toBe(0);
    const noSwitch: LessonMap = { ...modelDMap, more: { ...modelDMap.more, noiseOn: undefined } };
    expect(toPanel(noSwitch, { noise: 3 })).toEqual({ 'mix.noise': 3 });
  });

  it('switches the oscillator in and out with its level, and reads it silent while out', () => {
    expect(toPanel(modelDMap, { oscLevel: 0 })).toEqual({ 'mix.osc1': 0, 'mix.osc1On': false });
    expect(fromPanel(modelDMap, { 'mix.osc1': 8, 'mix.osc1On': false }).oscLevel).toBe(0);
    expect(fromPanel(modelDMap, { 'mix.osc1': 8, 'mix.osc1On': true }).oscLevel).toBe(8);
  });

  it('sends the LFO to the filter by its switch and its route, and takes only the switch away', () => {
    expect(toPanel(modelDMap, { lfoToFilter: true })).toEqual({
      'mod.toFilter': true,
      'mod.mix': 10,
      'mod.srcB': 'lfo',
    });
    expect(toPanel(modelDMap, { lfoToFilter: false })).toEqual({ 'mod.toFilter': false });
    expect(fromPanel(modelDMap, { ...modelDMap.base, 'mod.toFilter': true }).lfoToFilter).toBe(
      true
    );
  });

  it('tracks the keys only with every key tracking switch on', () => {
    expect(toPanel(modelDMap, { keyTrack: true })).toEqual({
      'filter.kbd1': true,
      'filter.kbd2': true,
    });
    expect(fromPanel(modelDMap, { 'filter.kbd1': true, 'filter.kbd2': true }).keyTrack).toBe(true);
    expect(fromPanel(modelDMap, { 'filter.kbd1': true, 'filter.kbd2': false }).keyTrack).toBe(
      false
    );
  });

  it('turns the level, LFO and glide knobs end to end', () => {
    expect(toPanel(modelDMap, { oscLevel: 0, lfoRate: 1.4, lfoDepth: 4.5, glide: 10 })).toEqual({
      'mix.osc1': 0,
      'mix.osc1On': false,
      'lfo.rate': 1.4,
      'mod.depth': 4.5,
      'ctl.glide': 10,
    });
  });

  it('names the controls each Part 2 setting turns', () => {
    expect(controlsFor(modelDMap, ['noise', 'keyTrack', 'lfoToFilter', 'glide'])).toEqual([
      'mix.noise',
      'mix.noiseOn',
      'filter.kbd1',
      'filter.kbd2',
      'mod.toFilter',
      'mod.mix',
      'mod.srcB',
      'ctl.glide',
    ]);
  });
});

describe('a close-up’s frame', () => {
  const areas = [
    { id: 'a', rects: [{ x: 10, y: 20, w: 30, h: 40 }] },
    { id: 'b', rects: [{ x: 50, y: 0, w: 10, h: 10 }] },
  ] as Area[];

  it('holds every area it names, or is its own rect', () => {
    expect(areasRect(areas, ['a', 'b'])).toEqual({ x: 10, y: 0, w: 50, h: 60 });
    expect(areasRect(areas, ['z'])).toBeNull();
    expect(cropRect({ areas: ['a'], settings: [], caption: '' }, areas)).toEqual({
      x: 10,
      y: 20,
      w: 30,
      h: 40,
    });
    const rect = { x: 1, y: 2, w: 3, h: 4 };
    expect(cropRect({ areas: ['a'], rect, settings: [], caption: '' }, areas)).toBe(rect);
  });
});

describe('a wave or an octave made of several controls (t-378)', () => {
  it('builds a one-selector link, and presses an option only while every one of its values is on the panel', () => {
    expect(selector('w', { saw: 'saw', sq: undefined })).toEqual({
      control: 'w',
      options: { saw: { w: 'saw' } },
    });
    const sq = pro1Map.wave.options.sq ?? {};
    expect(sq).toEqual({ 'oscB.saw': false, 'oscB.tri': false, 'oscB.pulse': true, 'oscB.pw': 5 });
    expect(optionOn(pro1Map.wave, sq, 'sq')).toBe(true);
    // The same switches at another width are another wave.
    expect(optionOn(pro1Map.wave, { ...sq, 'oscB.pw': 2.9 }, 'sq')).toBe(false);
    expect(optionOn(pro1Map.wave, { ...sq, 'oscB.pw': 2.9 }, 'wide')).toBe(true);
    expect(optionOn(pro1Map.wave, sq, 'shark')).toBe(false);
  });

  it('writes all of an option’s values, and reads the option back only when all of them match', () => {
    expect(toPanel(odysseyMap, { wave: 'narrow', range: '16' })).toEqual({
      'mixer.vco1_src': 'pulse',
      'vco1.pw': 8,
      'vco1.coarse': 4.078,
    });
    const s = fromPanel(odysseyMap, {
      ...odysseyMap.base,
      'mixer.vco1_src': 'pulse',
      'vco1.pw': 8,
      'vco1.coarse': 4.078,
    });
    expect(s).toMatchObject({ wave: 'narrow', range: '16' });
    // A slider moved by hand reads as the nearest octave, within half the gap to the next.
    expect(fromPanel(odysseyMap, { ...odysseyMap.base, 'vco1.coarse': 4.5 }, s).range).toBe('16');
    expect(fromPanel(odysseyMap, { ...odysseyMap.base, 'vco1.coarse': 5.6 }, s).range).toBe('8');
    expect(optionOn(odysseyMap.range, { 'vco1.coarse': 5.6 }, '8')).toBe(true);
    // A pulse width turned by hand reads as the nearest pulse; a switch must still match exactly.
    expect(
      fromPanel(odysseyMap, { ...odysseyMap.base, 'mixer.vco1_src': 'pulse', 'vco1.pw': 7 }).wave
    ).toBe('narrow');
    expect(optionOn(odysseyMap.wave, { 'mixer.vco1_src': 'saw', 'vco1.pw': 8 }, 'narrow')).toBe(
      false
    );
  });

  it('names every control an option sets, the one "Show me" lights first', () => {
    expect(controlsFor(odysseyMap, ['wave'])).toEqual(['mixer.vco1_src', 'vco1.pw']);
    expect(controlsFor(pro1Map, ['range'])).toEqual(['oscB.octave']);
  });
});

describe('an idea a synth lacks (t-378)', () => {
  it('reads as the map says, whatever the panel holds, and writes nothing', () => {
    const s = fromPanel(sh09Map, { ...sh09Map.base, 'vco.wave': 'noise' });
    expect(s.noise).toBe(0);
    expect(s.keyTrack).toBe(true);
    expect(toPanel(sh09Map, { noise: 5, keyTrack: false })).toEqual({});
    expect(absentWhy(sh09Map, 'noise')).toMatch(/WAVEFORM to NOISE/);
    expect(absentWhy(sh09Map, 'cutoff')).toBeNull();
    expect(absentWhy(sh09Map, 'wave')).toBeNull();
    expect(controlsFor(sh09Map, ['noise', 'keyTrack'])).toEqual([]);
  });

  it('reads an AR’s loudness as always full and always fading, and its Decay as the AR’s RELEASE', () => {
    const s = fromPanel(sh5Map, { ...sh5Map.base, 'ar.release': 2, 'adsr.sustain': 3 });
    expect(s).toMatchObject({ loudSustain: 10, loudRelease: true, loudDecay: 2, filterSustain: 3 });
    expect(toPanel(sh5Map, { loudDecay: 7, loudSustain: 0, loudRelease: false })).toEqual({
      'ar.release': 7,
    });
  });

  it('with no filter modulation switch, reads the depth and the route as the switch, and turns the depth off for it', () => {
    const route = { ...sh5Map.base, 'vcf.mod_src': 'sine' };
    expect(fromPanel(sh5Map, { ...route, 'vcf.mod': 4 }).lfoToFilter).toBe(true);
    expect(fromPanel(sh5Map, { ...route, 'vcf.mod': 0 }).lfoToFilter).toBe(false);
    // Up, but moved by LFO-1's sawtooth: not the LFO the lesson draws.
    expect(fromPanel(sh5Map, { ...route, 'vcf.mod_src': 'saw', 'vcf.mod': 4 }).lfoToFilter).toBe(
      false
    );
    // On with no depth given: the depth "Make wind from noise" uses, so the LFO is heard.
    expect(toPanel(sh5Map, { lfoToFilter: true })).toEqual({
      'vcf.mod_src': 'sine',
      'vcf.mod': 4.5,
    });
    expect(
      fromPanel(sh5Map, { ...sh5Map.base, ...toPanel(sh5Map, { lfoToFilter: true }) }).lfoToFilter
    ).toBe(true);
    expect(toPanel(sh5Map, { lfoToFilter: false })).toEqual({ 'vcf.mod': 0 });
    expect(toPanel(sh5Map, { lfoToFilter: true, lfoDepth: 4.5 })).toEqual({
      'vcf.mod_src': 'sine',
      'vcf.mod': 4.5,
    });
    expect(controlsFor(sh5Map, ['lfoToFilter'])).toEqual(['vcf.mod', 'vcf.mod_src']);
  });

  it('lets a synth with no oscillator level still take the oscillator in and out by its switch (t-379)', () => {
    // The CAT's VCO 1 has a level per wave and none of its own; VCO 1 AUDIO stands for "in the mix".
    expect(toPanel(catMap, { oscLevel: 0 })).toEqual({ 'vcf.vco1Audio': false });
    expect(toPanel(catMap, { oscLevel: 8 })).toEqual({ 'vcf.vco1Audio': true });
    expect(fromPanel(catMap, { ...catMap.base, 'vcf.vco1Audio': false }).oscLevel).toBe(0);
    expect(fromPanel(catMap, catMap.base).oscLevel).toBe(DEFAULT_SETTINGS.oscLevel);
    expect(controlsFor(catMap, ['oscLevel'])).toEqual(['vcf.vco1Audio']);
  });

  it('leaves the oscillator alone on a synth with neither a level nor a switch for it (t-381)', () => {
    // The Neutron's OSC MIX crossfades its two oscillators: there is nothing that takes OSC 1 out.
    expect(toPanel(neutronMap, { oscLevel: 0 })).toEqual({});
    expect(fromPanel(neutronMap, neutronMap.base).oscLevel).toBe(DEFAULT_SETTINGS.oscLevel);
    expect(controlsFor(neutronMap, ['oscLevel'])).toEqual([]);
    expect(canSilenceOsc(neutronMap)).toBe(false);
    // A level (the Model D) or a switch with no level (the CAT) can.
    expect(canSilenceOsc(modelDMap)).toBe(true);
    expect(canSilenceOsc(catMap)).toBe(true);
  });

  it('reads a wave off a morphing SHAPE knob, a pulse as SHAPE and WIDTH together (t-381)', () => {
    expect(toPanel(neutronMap, { wave: 'wide' })).toEqual({ 'osc1.shape': 1, 'osc1.width': 2.8 });
    const at = (shape: number, width = 5) =>
      fromPanel(neutronMap, { ...neutronMap.base, 'osc1.shape': shape, 'osc1.width': width }).wave;
    expect(at(2.3)).toBe('saw');
    expect(at(2.6)).toBe('tri');
    expect(at(2.5)).toBe('saw'); // halfway between, near neither: keeps the last wave it could show
    expect(at(1, 1.2)).toBe('narrow');
    // WIDTH's pulses sit about 2 apart, so a width set by hand between them reads as the nearer.
    expect(at(1, 4.2)).toBe('sq');
    expect(at(1, 2)).toBe('wide');
    expect(at(4)).toBe('saw'); // the sine is not one of the lesson's waves
  });

  it('reads any Neutron WIDTH on the pulse as the nearest pulse, above 5 as its mirror (t-383)', () => {
    const at = (width: number) =>
      fromPanel(
        neutronMap,
        { ...neutronMap.base, 'osc1.shape': 1, 'osc1.width': width },
        { ...DEFAULT_SETTINGS, wave: 'saw' }
      ).wave;
    // Between square (5) and wide (2.8), where a hand-set width once matched neither and saw stayed.
    expect(at(4)).toBe('sq');
    expect(at(3.8)).toBe('wide');
    // Past square the pulse thins again: 7.2 sounds as 2.8 does.
    expect(at(7.2)).toBe('wide');
    expect(at(9.5)).toBe('narrow');
    // Every width from 0 to 10 is a pulse, the nearest of the three counting from 10 − width above 5.
    const pulses = { sq: 5, wide: 2.8, narrow: 1 } as const;
    for (let tenth = 0; tenth <= 100; tenth++) {
      const width = tenth / 10;
      const folded = width > 5 ? 10 - width : width;
      const nearest = (Object.keys(pulses) as (keyof typeof pulses)[]).reduce((a, b) =>
        Math.abs(pulses[b] - folded) < Math.abs(pulses[a] - folded) ? b : a
      );
      expect([width, at(width)]).toEqual([width, nearest]);
    }
    // One pulse button is pressed at a time, and the mirrored width presses its own.
    const panel = { ...neutronMap.base, 'osc1.shape': 1, 'osc1.width': 7.2 };
    expect(
      (['sq', 'wide', 'narrow'] as const).filter((w) => optionOn(neutronMap.wave, panel, w))
    ).toEqual(['wide']);
  });

  it('matches a mirrored option listed above the middle at its own value (t-383)', () => {
    const wave = {
      ...neutronMap.wave,
      options: { ...neutronMap.wave.options, wide: { 'osc1.shape': 1, 'osc1.width': 7.2 } },
    };
    const panel = { ...neutronMap.base, ...toPanel({ ...neutronMap, wave }, { wave: 'wide' }) };
    expect(panel['osc1.width']).toBe(7.2);
    expect(optionOn(wave, panel, 'wide')).toBe(true);
    expect(optionOn(wave, { ...panel, 'osc1.width': 2.8 }, 'wide')).toBe(true);
  });

  it('reads the LFO as on the filter by its depth alone where no switch routes it, whatever its wave (t-381)', () => {
    const neutron = (shape: number) =>
      fromPanel(neutronMap, { ...neutronMap.base, 'vcf.modDepth': 5, 'lfo.shape': shape })
        .lfoToFilter;
    expect([neutron(1), neutron(0), neutron(1.1)]).toEqual([true, true, true]);
    const k2 = fromPanel(k2Map, { ...k2Map.base, 'lpmod.mg': 5, 'mg.wave': 3 });
    expect(k2.lfoToFilter).toBe(true);
    expect(fromPanel(k2Map, { ...k2Map.base, 'lpmod.mg': 0 }).lfoToFilter).toBe(false);
  });

  it('reads a wave off the Sub 37’s sweeping WAVE knob as the nearest place (t-382)', () => {
    expect(toPanel(sub37Map, { wave: 'wide' })).toEqual({ 'osc1.wave': 80 / 9 });
    const at = (wave: number) =>
      fromPanel(
        sub37Map,
        { ...sub37Map.base, 'osc1.wave': wave },
        { ...DEFAULT_SETTINGS, wave: 'tri' }
      ).wave;
    expect([at(3.5), at(6), at(7.8), at(8.5), at(9.6), at(10)]).toEqual([
      'saw',
      'sq',
      'wide',
      'wide',
      'narrow',
      'narrow',
    ]);
    // The whole pulse end, from where the panel's readout says square (5.9) to narrow, reads as one of the lesson's pulses.
    for (let tenth = 59; tenth <= 100; tenth++)
      expect(['sq', 'wide', 'narrow']).toContain(at(tenth / 10));
    // Between the triangle and the sawtooth, a blend the lesson does not draw: it keeps the wave it had.
    expect(at(1.5)).toBe('tri');
  });

  it('reads an octave off the PRO-800’s stepped FREQUENCY knob as the octave it plays (t-382)', () => {
    expect(toPanel(pro800Map, { range: '16' })).toEqual({ 'osc1.freq': 2.5 });
    const at = (freq: number) =>
      fromPanel(pro800Map, { ...pro800Map.base, 'osc1.freq': freq }).range;
    // The knob plays round((v − 5) × 0.4) octaves from 8'.
    expect([at(0.4), at(3.6), at(6), at(7), at(8.9)]).toEqual(['32', '16', '8', '4', '2']);
    // Every setting reads as the octave the knob plays, step edges included, where it rounds up.
    const plays = (v: number) => ['32', '16', '8', '4', '2'][Math.round((v - 5) * 0.4) + 2];
    for (let tenth = 0; tenth <= 100; tenth++) expect(at(tenth / 10)).toBe(plays(tenth / 10));
    for (const edge of [1.25, 3.75, 6.25, 8.75]) expect(at(edge)).toBe(plays(edge));
  });

  it('reads a PRO-800 pulse width above 5 as its mirror below, as the PULSE WIDTH knob sounds (t-382)', () => {
    const at = (pw: number) =>
      fromPanel(pro800Map, {
        ...pro800Map.base,
        'osc1.saw': false,
        'osc1.tri': false,
        'osc1.pulse': true,
        'osc1.pw': pw,
      }).wave;
    expect([at(5), at(2.9), at(7.1), at(1.2), at(8.8), at(4), at(0)]).toEqual([
      'sq',
      'wide',
      'wide',
      'narrow',
      'narrow',
      'sq',
      'narrow',
    ]);
    // Every width on the pulse reads as one of the three pulses, with no gap between them.
    for (let tenth = 0; tenth <= 100; tenth++)
      expect(['sq', 'wide', 'narrow']).toContain(at(tenth / 10));
  });

  it('reads key tracking off the PRO-800’s three-way switch and the Sub 37’s knob at 1:1 (t-382)', () => {
    const p800 = (kbd: string) =>
      fromPanel(pro800Map, { ...pro800Map.base, 'vcf.kbd': kbd }).keyTrack;
    expect([p800('full'), p800('half'), p800('off')]).toEqual([true, false, false]);
    expect(toPanel(pro800Map, { keyTrack: true })).toEqual({ 'vcf.kbd': 'full' });
    // KB TRACK follows the keys exactly at half way, so 5 is the lesson's key tracking.
    expect(toPanel(sub37Map, { keyTrack: true })).toEqual({ 'vcf.kbTrack': 5 });
    // 1:1 is mid-travel, so a knob turned by hand to about half way reads as on; fully up (2:1) does not.
    const sub = (kb: number) =>
      fromPanel(sub37Map, { ...sub37Map.base, 'vcf.kbTrack': kb }).keyTrack;
    expect([sub(5), sub(4.6), sub(5.4), sub(4.4), sub(10), sub(0)]).toEqual([
      true,
      true,
      true,
      false,
      false,
      false,
    ]);
    // A switch, or a knob with no tolerance, still needs its exact value.
    expect(fromPanel(pro1Map, { ...pro1Map.base, 'filter.kbd': 9.9 }).keyTrack).toBe(false);
  });

  it('reads the Sub 37’s LFO as on the filter by MOD 2’s FILTER AMT on its triangle (t-382)', () => {
    expect(toPanel(sub37Map, { lfoToFilter: true })).toEqual({
      'mod2.source': 'triangle',
      'mod2.filterAmt': 2.25,
    });
    expect(toPanel(sub37Map, { lfoToFilter: false })).toEqual({ 'mod2.filterAmt': 0 });
    const on = (source: string) =>
      fromPanel(sub37Map, { ...sub37Map.base, 'mod2.filterAmt': 2.5, 'mod2.source': source });
    expect([on('triangle').lfoToFilter, on('triangle').lfoDepth]).toEqual([true, 5]);
    // The filter envelope as MOD 2's source is not the LFO, and the lesson draws only the triangle.
    expect(on('feg_pgm').lfoToFilter).toBe(false);
    expect(on('square').lfoToFilter).toBe(false);
  });

  it('turns one envelope from both of the lesson’s on a synth with one', () => {
    expect(toPanel(sh09Map, { filterAttack: 3 })).toEqual({ 'env.attack': 3 });
    const s = fromPanel(sh09Map, { ...sh09Map.base, 'env.attack': 3 });
    expect([s.filterAttack, s.loudAttack]).toEqual([3, 3]);
    // The K-2's EG2 is the same: one control for both, and both releases are its RELEASE (t-381).
    expect(toPanel(k2Map, { loudDecay: 6, filterRelease: false })).toEqual({
      'eg2.decay': 6,
      'eg2.release': 0,
    });
    const k = fromPanel(k2Map, { ...k2Map.base, 'eg2.decay': 6, 'eg2.release': 0 });
    expect([k.filterDecay, k.loudDecay, k.filterRelease, k.loudRelease]).toEqual([
      6,
      6,
      false,
      false,
    ]);
  });
});

describe('a map’s start (t-378)', () => {
  it('is its quiet panel with the lesson’s start written over it, and reads back as the lesson’s start', () => {
    expect(lessonStart(pro1Map, { 'arp.mode': 'off', 'filter.cutoff': 0 })).toMatchObject({
      'arp.mode': 'off',
      'filter.cutoff': 5.5,
    });
    expect(fromPanel(pro1Map, pro1Map.base)).toEqual(DEFAULT_SETTINGS);
    expect(fromPanel(sub37Map, sub37Map.base)).toEqual(DEFAULT_SETTINGS);
    expect(fromPanel(pro800Map, pro800Map.base)).toEqual(DEFAULT_SETTINGS);
    // An AR's loudness is always full, whatever the lesson starts with.
    expect(fromPanel(odysseyMap, odysseyMap.base)).toEqual({
      ...DEFAULT_SETTINGS,
      loudSustain: 10,
    });
  });

  it('names its envelopes as a tab heads them', () => {
    expect(envelopeTitle(modelDMap, 'loud')).toBe('Loudness contour');
    expect(envelopeTitle(sh5Map, 'filter')).toBe('ADSR on the VCF');
  });
});
