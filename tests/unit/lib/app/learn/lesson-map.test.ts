/**
 * Turning the lesson's settings into a synth's panel values and back (`f-learn` t-376), at both ends of a range, on a
 * control that runs the lesson's way and on one that does not.
 *
 * @see lib/app/learn/lesson-map.ts
 */
import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS } from '@/lib/app/learn/lesson';
import {
  areasRect,
  controlsFor,
  cropRect,
  fromPanel,
  knobFromPanel,
  knobToPanel,
  toPanel,
  type LessonMap,
} from '@/lib/app/learn/lesson-map';
import { modelDMap } from '@/lib/app/learn/maps/model-d';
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
    const noShark: LessonMap = { ...modelDMap, wave: { control: 'w', options: { saw: 'saw' } } };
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

  it('reads the LFO as sent to the filter only while it is what the modulation carries', () => {
    const sent = { ...modelDMap.base, 'mod.toFilter': true };
    expect(fromPanel(modelDMap, sent).lfoToFilter).toBe(true);
    expect(fromPanel(modelDMap, { ...sent, 'mod.mix': 0 }).lfoToFilter).toBe(false);
    expect(fromPanel(modelDMap, { ...sent, 'mod.srcB': 'noise' }).lfoToFilter).toBe(false);
  });

  it('sends the LFO to the filter by its switch and its route, and takes only the switch away', () => {
    expect(toPanel(modelDMap, { lfoToFilter: true })).toEqual({
      'mod.toFilter': true,
      'mod.mix': 10,
      'mod.srcB': 'lfo',
      'lfo.shape': 'tri',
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
      'lfo.shape',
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
