/**
 * Four separately set channels (`EngineParams.channels`, t-435, the Vermona PERfourMER MKII): the chain from each to the
 * next (oscillator sync, LFO sync, FM of pitch and cutoff), each one's level and pan, and the ways keys are dealt out.
 * Notes are told apart by ear, as it were: each channel is a sine, so a pitch heard names the key, and the level a
 * channel is panned to names the channel.
 *
 * @see lib/app/synths/audio/dsp-core.ts
 */

import { describe, it, expect } from 'vitest';

import type { MeterEvent } from '@/lib/app/synths/audio/dsp-core';
import { createProbe, PROBE_SR, renderNote } from '@/lib/app/synths/audio/probe';
import { voiceMode } from '@/lib/app/synths/audio/pattern-player';
import { voicesOf } from '@/lib/app/synths/lib/soundkind';
import type { ChannelVoice, ChannelsParams, EngineParams } from '@/lib/app/synths/contract';
import {
  monoParams,
  render,
  rms,
  type RenderOptions,
  type Timed,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
const ms = (t: number) => Math.round((t * SR) / 1000);
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** Power at `f` in `b` between two times (Goertzel, Hann-windowed). */
function power(b: Float32Array, f: number, from = 0, to = b.length): number {
  const n = to - from;
  const c = 2 * Math.cos((2 * Math.PI * f) / SR);
  let s1 = 0,
    s2 = 0;
  for (let i = 0; i < n; i++) {
    const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    const s0 = b[from + i] * h + c * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return (s1 * s1 + s2 * s2 - c * s1 * s2) / n ** 2;
}

/** A sine into an open filter, on a plain gate. */
function voice(over: Partial<ChannelVoice> = {}): ChannelVoice {
  const { volume: _v, ...p } = monoParams({
    osc: [{ level: 0.5, mix: { sine: 1 }, semi: 0 }],
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: 18000,
      res: 0,
      envAmt: 0,
      envSrc: 'env1',
      kbd: 0,
    },
    env2: { a: 0.002, d: 0.05, s: 1, r: 0.004 },
  });
  return { ...p, ...over };
}
const level = (gain: number): Partial<ChannelVoice> => ({ vca: { envSrc: 'env2', bias: 0, gain } });
/** A channel nobody hears, but always open, so the next one can be fed by it. */
const hidden = (over: Partial<ChannelVoice> = {}): ChannelVoice =>
  voice({ vca: { envSrc: 'none', bias: 1, gain: 0 }, ...over });

function synth(channels: ChannelVoice[], over: Partial<ChannelsParams> = {}): EngineParams {
  const [first, ...rest] = channels;
  return {
    ...first,
    volume: 0.4,
    channels: { rest, assign: 'unison', pan: channels.map(() => 0), ...over },
  };
}
const on = (t: number, n: number): Timed => [ms(t), { type: 'noteOn', n }];
const off = (t: number, n: number): Timed => [ms(t), { type: 'noteOff', n }];
const held: RenderOptions = { len: ms(400), stereo: true, events: [on(0, 57)] };
const steady = (b: Float32Array): Float32Array => b.subarray(ms(150), ms(390));

describe('the chain from one channel to the next', () => {
  const oscSine = (semi: number): Partial<ChannelVoice> => ({
    osc: [{ level: 0.5, mix: { sine: 1 }, semi }],
  });

  it('oscillator sync locks the next channel to the pitch of the one before', () => {
    // channel 2 is tuned 7.3 semitones up: free, it has nothing at channel 1's pitch; synced, its cycle repeats there
    const at = (chain?: ChannelVoice['chain']) =>
      steady(render(synth([hidden(), voice({ ...oscSine(7.3), chain })]), held).out);
    const root = hz(57);
    expect(power(at(), root)).toBeLessThan(1e-7);
    expect(power(at({ sync: 'osc' }), root)).toBeGreaterThan(1e-4);
  });

  it('sync carries on down the chain: a restarted channel restarts the next', () => {
    const at = (second?: ChannelVoice['chain']) =>
      steady(
        render(
          synth([
            hidden(),
            hidden({ ...oscSine(7.3), chain: second }),
            voice({ ...oscSine(16.6), chain: { sync: 'osc' } }),
          ]),
          held
        ).out
      );
    const root = hz(57);
    expect(power(at({ sync: 'osc' }), root)).toBeGreaterThan(20 * power(at(), root));
  });

  it('a channel before with no oscillator restarts nothing: the synced one plays its own pitch', () => {
    const p = synth([hidden({ osc: [] }), voice({ chain: { sync: 'osc' } })]);
    expect(power(steady(render(p, held).out), hz(57))).toBeGreaterThan(1e-3);
  });

  it('passes on a restart made by sync inside the channel before', () => {
    // channel 1's Oscillator 1 is synced to its own Oscillator 2, which holds the root: channel 2 locks to it as well
    const one = hidden({
      osc: [
        { level: 0.5, mix: { sine: 1 }, semi: 7.3, syncTo: 1 },
        { level: 0, mix: { sine: 1 }, semi: 0 },
      ],
    });
    const p = synth([one, voice({ ...oscSine(16.6), chain: { sync: 'osc' } })]);
    expect(power(steady(render(p, held).out), hz(57))).toBeGreaterThan(1e-4);
  });

  /** Loudness in 10 ms steps of channel 2 alone, its level moved by its own LFO. */
  function stepped(first: Partial<ChannelVoice>, lfo: ChannelVoice['lfo'], events: Timed[]) {
    const p = synth([
      hidden(first),
      voice({
        vca: { envSrc: 'none', bias: 0.5 },
        lfo,
        routes: [{ src: 'lfo', dst: 'amp', amt: 0.5 }],
        chain: { sync: 'lfo' },
      }),
    ]);
    const b = render(p, { len: ms(1200), stereo: true, events }).out;
    return Array.from({ length: 120 }, (_, i) => rms(b.subarray(ms(i * 10), ms(i * 10 + 10))));
  }
  const spread = (x: number[]) => Math.max(...x) - Math.min(...x);

  it('smoothed random modulation glides at the speed it follows, whatever its own rate', () => {
    const at = (rate: number) =>
      stepped(
        { lfo: { rate: 10, mix: { tri: 1 }, keySync: false } },
        { rate, mix: { shg: 1 }, keySync: false },
        [on(0, 81)]
      ).slice(20);
    expect(at(0.1)).toEqual(at(30));
    expect(spread(at(0.1))).toBeGreaterThan(0.03);
  });

  it('sample and hold takes a new value each time a one-shot before it starts again', () => {
    const x = stepped(
      { lfo: { rate: 20, mix: { tri: 1 }, keySync: true, oneShot: true } },
      { rate: 1, mix: { sh: 1 }, keySync: false },
      [on(0, 81), on(400, 81), on(800, 81)]
    );
    const [a, b, c] = [x[30], x[70], x[110]];
    expect(new Set([a, b, c].map((v) => v.toFixed(3))).size).toBe(3);
  });

  /** The LFO heard as loudness: each channel's square LFO opens its own VCA, channel 1 on the left, 2 on the right. */
  const tremolo = (rate: number, chain?: ChannelVoice['chain']): ChannelVoice =>
    voice({
      vca: { envSrc: 'none', bias: 0 },
      lfo: { rate, mix: { sq: 1 }, keySync: false },
      routes: [{ src: 'lfoUni', dst: 'amp', amt: 1 }],
      chain,
    });
  /** How alike the two sides' loudness moves, −1 (opposite) to 1 (together). */
  function together(a: Float32Array, b: Float32Array): number {
    const w = ms(10);
    const env = (x: Float32Array) =>
      Array.from({ length: Math.floor(x.length / w) }, (_, i) =>
        rms(x.subarray(i * w, (i + 1) * w))
      );
    const centre = (x: number[]) => x.map((v) => v - x.reduce((s, q) => s + q, 0) / x.length);
    const [p, q] = [centre(env(a)), centre(env(b))];
    const dot = (x: number[], y: number[]) => x.reduce((s, v, i) => s + v * y[i], 0);
    return dot(p, q) / Math.sqrt(dot(p, p) * dot(q, q));
  }
  it.each([
    [0, 0.9, 1],
    [0.5, -1, -0.9],
  ])('LFO sync runs at the rate of the one before, %s cycles on', (phase, lo, hi) => {
    // channel 2's own LFO is set to another speed, which sync overrides
    const r = render(synth([tremolo(5), tremolo(17, { sync: 'lfo', phase })], { pan: [-1, 1] }), {
      len: ms(1000),
      stereo: true,
      events: [on(0, 69)],
    });
    const c = together(r.out, r.right!);
    expect(c).toBeGreaterThanOrEqual(lo);
    expect(c).toBeLessThanOrEqual(hi);
  });

  it('a phase of three quarters is a quarter of a cycle behind, not ahead', () => {
    // 5 Hz: a quarter is 50 ms, so channel 2 moved 50 ms earlier matches channel 1
    const r = render(
      synth([tremolo(5), tremolo(5, { sync: 'lfo', phase: 0.75 })], { pan: [-1, 1] }),
      { len: ms(1000), stereo: true, events: [on(0, 69)] }
    );
    const [l, q] = [r.out, r.right!];
    expect(together(l.subarray(0, ms(900)), q.subarray(ms(50), ms(950)))).toBeGreaterThan(0.9);
    expect(together(l.subarray(ms(50), ms(950)), q.subarray(0, ms(900)))).toBeLessThan(-0.9);
  });

  it('FM puts sidebands round the pitch, and a modulator at volume 0 still feeds it', () => {
    // the modulator runs a fifth up, so the first sidebands sit at half and two and a half times the carrier
    const fifth = oscSine(12 * Math.log2(1.5));
    const at = (fm: number) =>
      steady(render(synth([hidden(fifth), voice({ chain: { fm } })]), held).out);
    const side = hz(57) * 2.5;
    expect(power(at(0), side)).toBeLessThan(1e-7);
    expect(power(at(1.5), side)).toBeGreaterThan(1e-5);
  });

  it('FM follows the envelope of the channel before, not only its pitch', () => {
    const fifth = oscSine(12 * Math.log2(1.5));
    // the modulator's amplifier shuts within a few milliseconds, so its FM does too
    const short = hidden({
      ...fifth,
      env2: { a: 0.001, d: 0.02, s: 0, r: 0.01 },
      vca: { envSrc: 'env2', bias: 0, gain: 0 },
    });
    const b = steady(render(synth([short, voice({ chain: { fm: 1.5 } })]), held).out);
    expect(power(b, hz(57) * 2.5)).toBeLessThan(1e-7);
  });

  it('the cutoff amount moves the filter, not the pitch', () => {
    const dark = (cut: number): ChannelVoice =>
      voice({
        filter: { ...voice().filter, cutoff: 300 },
        osc: [{ level: 0.5, mix: { saw: 1 }, semi: 0 }],
        chain: { cut },
      });
    // a slow modulator opens and shuts the filter: overtones come up, the fundamental stays put
    const slow = hidden({
      osc: [{ level: 1, mix: { sine: 1 }, semi: 0, kbd: false, fixedNote: 0 }],
    });
    const at = (cut: number) => steady(render(synth([slow, dark(cut)]), held).out);
    expect(power(at(4), hz(57) * 8)).toBeGreaterThan(5 * power(at(0), hz(57) * 8));
  });
});

describe('each channel its own level and place', () => {
  it('pan puts a channel on its side, and vca.gain sets its level', () => {
    const r = render(
      synth(
        [
          voice({ osc: [{ level: 0.5, mix: { sine: 1 }, semi: 0 }] }),
          voice({ osc: [{ level: 0.5, mix: { sine: 1 }, semi: 12 }], ...level(0.25) }),
        ],
        { pan: [-1, 1] }
      ),
      held
    );
    const [l, rt] = [steady(r.out), steady(r.right!)];
    expect(power(l, hz(57))).toBeGreaterThan(1000 * power(rt, hz(57)));
    expect(power(rt, hz(69))).toBeGreaterThan(1000 * power(l, hz(69)));
    // a quarter of the level is a sixteenth of the power
    const ratio = power(l, hz(57)) / power(rt, hz(69));
    expect(ratio).toBeGreaterThan(10);
    expect(ratio).toBeLessThan(20);
  });

  it('a cable runs from one channel into another, either way round', () => {
    // channel 2 has no oscillator of its own: whatever it plays came down the cable from channel 1, and the reverse
    const mute: Partial<ChannelVoice> = { osc: [], ext: { level: 1 } };
    const cable = (sp: number, dp: number) => ({
      cables: [{ src: 'osc1', dst: 'extIn', amt: 0.5, add: true, sp, dp }],
    });
    const down = synth([voice(level(0)), voice(mute)]);
    const upward = synth([voice(mute), voice(level(0))]);
    expect(rms(steady(render(down, held).out))).toBeLessThan(1e-3);
    expect(rms(steady(render({ ...down, ...cable(0, 1) }, held).out))).toBeGreaterThan(0.05);
    expect(rms(steady(render({ ...upward, ...cable(1, 0) }, held).out))).toBeGreaterThan(0.05);
  });

  it.each(['lfoSq', 'eoc'])('%s in one channel plays another, with no key held', (src) => {
    // `eoc` needs its own channel's envelope to run: channel 1 is struck once and let go
    const p = synth([voice(level(0)), voice()]);
    const cables = [{ src, dst: 'gate2', amt: 1, add: false, sp: 0, dp: 1 }];
    const events = src === 'eoc' ? [on(0, 57), off(20, 57)] : [];
    const loud = (q: EngineParams) =>
      rms(render(q, { len: ms(1500), stereo: true, events }).out.subarray(ms(60)));
    expect(loud(p)).toBeLessThan(1e-3);
    expect(loud({ ...p, cables })).toBeGreaterThan(1e-3);
  });

  it('is silent with no key down, and after a panic', () => {
    const p = synth([voice(), voice()]);
    expect(rms(render(p, { ...held, events: [] }).out)).toBe(0);
    const r = render(p, { ...held, events: [on(0, 57), [ms(100), { type: 'panic' }]] });
    expect(rms(steady(r.out))).toBeLessThan(1e-3);
  });
});

describe('how keys are dealt out', () => {
  // four channels an octave apart, so what is heard names both the key and the channel that took it
  const OCT = [0, 12, 24, 36];
  const four = (over: Partial<ChannelsParams>): EngineParams =>
    synth(
      OCT.map((semi) => voice({ osc: [{ level: 0.25, mix: { sine: 1 }, semi }] })),
      over
    );
  /** The channels (1 to 4) sounding key `n` between two times. */
  function heard(p: EngineParams, events: Timed[], from: number, to: number, n: number): number[] {
    const { out } = render(p, { len: ms(to) + 128, stereo: true, events });
    return [1, 2, 3, 4].filter((c) => power(out, hz(n + OCT[c - 1]), ms(from), ms(to)) > 1e-5);
  }

  it('unison: every channel plays the key', () => {
    expect(heard(four({ assign: 'unison' }), [on(0, 50)], 50, 200, 50)).toEqual([1, 2, 3, 4]);
  });

  it('unison: letting go falls back to the key still held', () => {
    const events = [on(0, 50), on(50, 55), off(150, 55)];
    expect(heard(four({ assign: 'unison' }), events, 200, 350, 50)).toEqual([1, 2, 3, 4]);
    expect(heard(four({ assign: 'unison' }), events, 200, 350, 55)).toEqual([]);
  });

  it('rotate: each key goes to the next channel, one note at a time, and comes round again', () => {
    const p = four({ assign: 'rotate' });
    // held over each other: the note before still stops
    const events = [50, 53, 55, 58, 61].map((n, i) => on(i * 200, n));
    [50, 53, 55, 58, 61].forEach((n, i) =>
      expect(heard(p, events, i * 200 + 40, i * 200 + 190, n)).toEqual([(i % 4) + 1])
    );
    expect(heard(p, events, 240, 390, 50)).toEqual([]);
  });

  it('rotate in pairs: keys alternate between channels 1+2 and 3+4', () => {
    const p = four({ assign: 'rotate', pairs: true });
    const events = [on(0, 50), on(200, 53), on(400, 55)];
    expect(heard(p, events, 40, 190, 50)).toEqual([1, 2]);
    expect(heard(p, events, 240, 390, 53)).toEqual([3, 4]);
    expect(heard(p, events, 440, 590, 55)).toEqual([1, 2]);
  });

  it('poly: a channel a note, and a fifth takes over the oldest', () => {
    const p = four({ assign: 'poly' });
    const events = [50, 53, 55, 58].map((n, i) => on(i * 10, n)).concat([on(300, 61)]);
    expect([50, 53, 55, 58].map((n) => heard(p, events, 80, 290, n))).toEqual([[1], [2], [3], [4]]);
    expect(heard(p, events, 340, 500, 61)).toEqual([1]);
    expect(heard(p, events, 340, 500, 50)).toEqual([]);
  });

  it.each([
    [true, [2]],
    [false, []],
  ])('poly with memory %s: a stolen note comes back when a channel is freed', (memory, back) => {
    const p = four({ assign: 'poly', memory });
    const events = [50, 53, 55, 58]
      .map((n, i) => on(i * 10, n))
      .concat([on(100, 61), off(200, 53)]);
    expect(heard(p, events, 240, 450, 50)).toEqual(back);
  });

  it('poly in pairs: two notes, two channels each', () => {
    const p = four({ assign: 'poly', pairs: true });
    const events = [on(0, 50), on(10, 53)];
    expect(heard(p, events, 60, 250, 50)).toEqual([1, 2]);
    expect(heard(p, events, 60, 250, 53)).toEqual([3, 4]);
  });

  it('a new playmode deals the keys still down out again', () => {
    const events: Timed[] = [on(0, 50), [ms(100), { type: 'params', p: four({ assign: 'poly' }) }]];
    expect(heard(four({ assign: 'unison' }), events, 140, 300, 50)).toEqual([1]);
  });

  it('counts its notes for the sound tools, and is a voice mode of its own', () => {
    const count = (over: Partial<ChannelsParams>) => voicesOf(four(over));
    expect(count({ assign: 'unison' })).toBe(1);
    expect(count({ assign: 'rotate' })).toBe(1);
    expect(count({ assign: 'poly' })).toBe(4);
    expect(count({ assign: 'poly', pairs: true })).toBe(2);
    expect(voiceMode(four({}))).toBe('channels');
  });

  it('meters each channel, lit only while it sounds', () => {
    const { events } = render(four({ assign: 'poly' }), {
      len: ms(300),
      stereo: true,
      events: [on(0, 50), on(10, 53)],
    });
    const m = events.filter((e): e is MeterEvent => e.type === 'meter').pop()!;
    expect(m.chans!.map((c) => c.gate)).toEqual([true, true, false, false]);
    expect(m.voices).toBe(0b11);
    expect(m.oscHz![0]).toBeCloseTo(hz(50), 0);
    expect(m.oscHz![1]).toBeCloseTo(hz(53 + 12), 0);
    // the panel's live pointers are on the first channel's knobs
    expect(m.env2Stage).toBe('sustain');
    expect(m.cutoff).toBeGreaterThan(1000);
    expect(m.amp).toBeGreaterThan(0.5);
  });

  it('leaves the live pointers at rest while only another channel sounds', () => {
    const { events } = render(four({ assign: 'rotate' }), {
      len: ms(400),
      stereo: true,
      events: [on(0, 50), on(60, 53)],
    });
    const m = events.filter((e): e is MeterEvent => e.type === 'meter').pop()!;
    expect(m.voices).toBe(0b10);
    expect(m.cutoff).toBeUndefined();
    expect(m.amp).toBeUndefined();
    expect(m.env2Stage).toBe('idle');
  });

  it.each([
    [false, [2]],
    [true, [3, 4]],
  ])('one key drawn for the scope plays the first turned up (pairs %s)', (pairs, chansHeard) => {
    // channel 1 is down, and in pairs channel 2 as well
    const p = four({ assign: 'poly', pairs });
    p.vca = { ...p.vca, gain: 0 };
    if (pairs) p.channels!.rest[0].vca = { ...p.channels!.rest[0].vca, gain: 0 };
    const b = renderNote(p, 50, 0.4);
    const at = (c: number) => {
      const w = (2 * Math.PI * hz(50 + OCT[c - 1])) / PROBE_SR;
      let re = 0,
        im = 0;
      for (let i = 2400; i < b.length; i++) {
        re += b[i] * Math.cos(w * i);
        im += b[i] * Math.sin(w * i);
      }
      return Math.hypot(re, im) / b.length;
    };
    expect([1, 2, 3, 4].filter((c) => at(c) > 0.01)).toEqual(chansHeard);
  });

  it.each(['rotate', 'poly'] as const)(
    '%s: the sound map hears a change on any channel',
    (assign) => {
      const base = four({ assign });
      const probe = createProbe(base, [50, 57]);
      for (const k of [0, 1, 2]) {
        const rest = base.channels!.rest.map((c, i) =>
          i === k ? { ...c, vca: { ...c.vca, gain: 0.3 } } : c
        );
        const nudge = { ...base, channels: { ...base.channels!, rest } };
        expect(probe.measure({ key: `ch${k + 2}`, nudges: [nudge] }).live).toBe(true);
      }
    }
  );
});

describe('leaving and coming back', () => {
  it('a change to a mono synth and back lets go of every note', () => {
    const p = synth([voice(), voice()]);
    const events: Timed[] = [
      on(0, 57),
      [ms(50), { type: 'params', p: monoParams() }],
      [ms(100), { type: 'params', p }],
    ];
    const r = render(p, { ...held, events });
    expect(rms(steady(r.out))).toBeLessThan(1e-3);
  });

  it('plays a riff, and stops with it', () => {
    const phrase = { bpm: 120, steps: [[0, 57, 0.5]] as [number, number, number][], loop: false };
    const r = render(synth([voice(), voice()]), {
      len: ms(900),
      stereo: true,
      events: [[0, { type: 'phrase', phrase }]],
    });
    expect(rms(r.out.subarray(ms(50), ms(200)))).toBeGreaterThan(0.02);
    expect(rms(r.out.subarray(ms(600), ms(800)))).toBeLessThan(1e-3);
    expect(r.events.some((e) => e.type === 'phraseEnd')).toBe(true);
  });
});

describe('a pulse that can go silent (`pwMute`)', () => {
  const pulse = (pw: number, pwMute: boolean) =>
    rms(
      steady(
        render(
          synth([
            voice({ osc: [{ level: 0.5, mix: { pulse: 1 }, semi: 0, pw, pwMute }] }),
            hidden(),
          ]),
          held
        ).out
      )
    );

  it('is silent with its width at or past either end', () => {
    for (const pw of [-0.2, 0, 1, 1.2]) expect(pulse(pw, true), String(pw)).toBeLessThan(1e-4);
  });

  it('sounds the same as ever between them, and at the ends without the flag', () => {
    expect(pulse(0.3, true)).toBeCloseTo(pulse(0.3, false), 10);
    expect(pulse(0, false)).toBeGreaterThan(1e-3);
  });
});

describe('the `out` signal, down a cable', () => {
  // channel 1's input is fed by an output jack and is all it plays; channel 2 is the only one that makes a sound
  const heard = (over: Partial<EngineParams> = {}, pan = [0, 0]) => {
    const p = synth(
      [voice({ osc: [], ext: { level: 0.5 }, vca: { envSrc: 'none', bias: 1, gain: 1 } }), voice()],
      { pan }
    );
    return (dst: number) => {
      const cables = [{ src: 'out', dst: 'extIn', amt: 1, add: true, sp: 0, dp: dst }];
      const { out, outR } = render({ ...p, ...over, cables }, held);
      return { l: rms(steady(out)), r: rms(steady(outR ?? out)) };
    };
  };

  it('is the whole mix, not the channel the jack is read on', () => {
    // channel 2 is hard right, so what is on the left came through channel 1, hard left
    expect(heard({}, [-1, 1])(0).l).toBeGreaterThan(0.003);
  });

  it('follows the master level', () => {
    const loud = heard({ volume: 0.4 }, [-1, 1])(0).l / heard({ volume: 0.2 }, [-1, 1])(0).l;
    // once for the level of the outputs, and again for what the cable carries
    expect(loud).toBeGreaterThan(3);
  });
});

describe('the mix patched back into an insert', () => {
  it('lets go when the keys do, though the loop is louder than what goes in', () => {
    const p = synth([voice(), voice()], { pan: [0, 0] });
    const cables = [{ src: 'out', dst: 'delayIn', amt: 1, sp: 0, dp: 0 }];
    // a note, a rest, then the same note: a loop stuck on a constant would squash the second one
    const events = [on(0, 57), off(300, 57), on(1500, 57)];
    const { out } = render({ ...p, volume: 1, cables }, { len: ms(1800), stereo: true, events });
    const first = rms(out.subarray(ms(150), ms(290)));
    expect(first).toBeGreaterThan(0.01);
    expect(rms(out.subarray(ms(1650), ms(1790))) / first).toBeGreaterThan(0.8);
  });
});

describe('noise in the oscillator’s place (`asOsc1`)', () => {
  it('is on the `osc1` signal too, for a cable to another channel', () => {
    const at = (asOsc1: boolean) => {
      const p = synth([
        hidden({ osc: [], noise: { level: 0.5, color: 'white', asOsc1 } }),
        voice({ osc: [], ext: { level: 0.5 } }),
      ]);
      const cables = [{ src: 'osc1', dst: 'extIn', amt: 1, add: true, sp: 0, dp: 1 }];
      return rms(steady(render({ ...p, cables }, held).out));
    };
    expect(at(false)).toBeLessThan(1e-4);
    expect(at(true)).toBeGreaterThan(0.01);
  });
});
