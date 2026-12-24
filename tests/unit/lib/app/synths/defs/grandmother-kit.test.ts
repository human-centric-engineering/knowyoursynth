/**
 * What the Grandmother and the Model 15 say about a cable into Oscillator 2's linear FM input and the VCA's control
 * input, for each kind of source.
 *
 * @see lib/app/synths/defs/grandmother-kit.ts
 */
import { describe, it, expect } from 'vitest';

import type { JackHearContext } from '@/lib/app/synths/contract';
import { linFmHear, vcaCvDoes, vcaCvHear } from '@/lib/app/synths/defs/grandmother-kit';

/** A source as the Inspector describes it. */
const from = (kind: string, over: Partial<JackHearContext> = {}): JackHearContext => ({
  src: 'the source',
  kind,
  root: 'lfo',
  live: 'a new random level 5 times a second',
  amount: 1,
  depth: '',
  size: '',
  sign: 1,
  hz: 5,
  shape: 'tri',
  target: '',
  normal: '',
  replaced: false,
  shared: false,
  same: false,
  plural: false,
  uni: false,
  slewed: false,
  slowOsc: false,
  slowAttack: '',
  leaks: '',
  gated: '',
  stepped: '',
  smooth: false,
  doubles: false,
  self: false,
  synced: false,
  ...over,
});

describe('linFmHear', () => {
  it.each([
    ['audio', {}, /^Linear FM: the source shakes Oscillator 2/],
    ['audio', { self: true }, /bends its own frequency.*drops in pitch/],
    ['noise', {}, /pitched hiss/],
    ['lfo', {}, /swings up and down/],
    ['env', {}, /swoops up as the envelope rises/],
    ['env', { sign: -1 }, /dips as the envelope rises/],
    ['env', { synced: true }, /hard-synced.*envelope sweeps its tone/],
    ['kbd', {}, /no longer plays in tune/],
    ['random', {}, /moves to a new random level/],
    ['gate', {}, /^The source shifts Oscillator 2’s pitch/],
    ['gate', { synced: true }, /The source moves its tone instead/],
  ] as const)('explains %s %o', (kind, over, says) => {
    expect(linFmHear({}, from(kind, over))).toMatch(says);
  });

  it('leaves nothing patched to the generated text', () => {
    expect(linFmHear({}, from('none'))).toBeNull();
    expect(linFmHear({}, from('none', { synced: true }))).toBeNull();
  });
});

describe('vcaCvHear', () => {
  it.each([
    ['env', 'lfo', {}, /^Tremolo.*comes in pulses.*nothing sounds between them/],
    ['env', 'lfo', { uni: true }, /^Tremolo: the volume rises and falls at \S+ ?\S*\. It works/],
    ['drone', 'audio', {}, /^Amplitude modulation.*no key held/],
    ['env', 'noise', {}, /gritty and torn/],
    ['env', 'env', {}, /a second time/],
    ['release', 'env', {}, /while its key is held/],
    ['on', 'env', {}, /notes swell and fade even though the VCA is held open/],
    ['env', 'env', { uni: true, sign: -1 }, /shuts the VCA: silence/],
    ['env', 'gate', {}, /stop dead when it is let go/],
    ['drone', 'gate', {}, /like an organ/],
    ['env', 'kbd', { uni: true }, /^Higher notes are louder/],
    ['env', 'kbd', { uni: true, sign: -1 }, /^Lower notes are louder/],
    ['env', 'random', {}, /steps below zero are silent/],
    ['env', 'other', {}, /sets how loud each note is/],
    ['drone', 'other', {}, /sets how loud the sound is/],
  ] as const)('in %s explains %s %o', (mode, kind, over, says) => {
    expect(vcaCvHear({ 'vca.mode': mode }, from(kind, over))).toMatch(says);
  });

  it('leaves nothing patched to the generated text', () => {
    expect(vcaCvHear({}, from('none'))).toBeNull();
  });

  it('says the cable alone sets a drone’s level, and multiplies a note’s', () => {
    expect(vcaCvDoes({ 'vca.mode': 'drone' })).toMatch(/the cable alone sets/);
    expect(vcaCvDoes({ 'vca.mode': 'on' })).toMatch(/the cable alone sets/);
    expect(vcaCvDoes({ 'vca.mode': 'env' })).toMatch(/multiplied by the cable/);
  });
});
