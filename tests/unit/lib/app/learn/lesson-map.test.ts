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
