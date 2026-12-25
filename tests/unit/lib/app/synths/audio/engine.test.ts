/**
 * Engine shell tests: the AudioContext wiring, the worklet load (from the static file, with its timeout), and the two
 * fallbacks — a ScriptProcessor running the same DSP on the main thread, and an error when there is no Web Audio.
 * Run against a stand-in audio graph; the node test environment has no Web Audio.
 *
 * @see lib/app/synths/audio/engine.ts
 */

import { describe, it, expect, vi, afterEach } from 'vitest';

import type { SynthEvent } from '@/lib/app/synths/audio/dsp-core';
import {
  Engine,
  volumeGain,
  RESET_LOG_MS,
  WORKLET_TIMEOUT_MS,
  WORKLET_URL,
} from '@/lib/app/synths/audio/engine';
import { claimContext, playbackSession } from '@/lib/app/synths/audio/claim';
import { logger } from '@/lib/logging';
import { FakeContext, FakeGain, FakeNode } from '@/tests/unit/lib/app/synths/audio/fake-audio';
import { monoParams } from '@/tests/unit/lib/app/synths/audio/render';

class FakePort {
  sent: unknown[] = [];
  onmessage: ((m: { data: SynthEvent }) => void) | null = null;
  postMessage(m: unknown): void {
    this.sent.push(m);
  }
}

class FakeWorkletNode extends FakeNode {
  static made: FakeWorkletNode[] = [];
  port = new FakePort();
  constructor(
    public ctx: unknown,
    public name: string,
    public opts: unknown
  ) {
    super();
    FakeWorkletNode.made.push(this);
  }
}

class FakeScriptNode extends FakeNode {
  onaudioprocess:
    | ((e: {
        outputBuffer: { getChannelData: (c: number) => Float32Array };
        playbackTime?: number;
      }) => void)
    | null = null;
}

type Load = 'ok' | 'fail' | 'hang' | 'none';

function contextClass(load: Load) {
  return class Ctx extends FakeContext {
    static last: Ctx | null = null;
    state = 'suspended';
    loaded: string[] = [];
    script: FakeScriptNode | null = null;
    audioWorklet =
      load === 'none'
        ? undefined
        : {
            addModule: (url: string): Promise<void> => {
              this.loaded.push(url);
              if (load === 'ok') return Promise.resolve();
              if (load === 'fail') return Promise.reject(new Error('blocked'));
              return new Promise(() => {});
            },
          };
    constructor(public opts: unknown) {
      super();
      Ctx.last = this;
    }
    createScriptProcessor(): FakeScriptNode {
      this.script = new FakeScriptNode();
      return this.script;
    }
    resumes = 0;
    resume(): Promise<void> {
      this.resumes++;
      this.state = 'running';
      return Promise.resolve();
    }
    suspend(): Promise<void> {
      this.state = 'suspended';
      return Promise.resolve();
    }
  };
}

function setup(load: Load, prefixed = false) {
  const Ctx = contextClass(load);
  vi.stubGlobal('window', prefixed ? { webkitAudioContext: Ctx } : { AudioContext: Ctx });
  vi.stubGlobal('AudioWorkletNode', FakeWorkletNode);
  FakeWorkletNode.made = [];
  const events: SynthEvent[] = [];
  const engine = new Engine((e) => events.push(e));
  return { Ctx, engine, events };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('Engine', () => {
  it('loads the voice as an AudioWorklet from the static file and wires voice → scope → rack → speakers', async () => {
    const { Ctx, engine, events } = setup('ok');
    engine.send({ type: 'params', p: monoParams() });
    engine.setFx({ on: true });
    expect(engine.running).toBe(false);
    const started = engine.start();
    expect(engine.start()).toBe(started);
    await expect(started).resolves.toBe('worklet');
    const ctx = Ctx.last!;
    expect(ctx.loaded).toEqual([WORKLET_URL]);
    expect(WORKLET_URL).toBe('/worklets/kys-voice.js');
    const node = FakeWorkletNode.made[0];
    expect(node.name).toBe('kys-voice');
    expect(node.opts).toEqual({
      numberOfInputs: 0,
      numberOfOutputs: 2,
      outputChannelCount: [2, 2],
    });
    // The synth (output 0) goes to the scope and on through the rack; the backing (output 1) straight to the
    // volume, so the drums and clicks never pass through the effects (t-305).
    expect(node.links).toEqual([
      { dest: engine.analyser, output: 0 },
      { dest: engine.out, output: 1 },
    ]);
    expect(engine.analyser!.fftSize).toBe(4096);
    // the params sent before the start reached the worklet once it was up
    expect(node.port.sent).toEqual([{ type: 'params', p: monoParams() }]);
    expect(engine.running).toBe(true);
    // events from the worklet reach the page
    node.port.onmessage!({ data: { type: 'allOff' } });
    expect(events).toEqual([{ type: 'allOff' }]);
    engine.send({ type: 'noteOn', n: 60 });
    expect(node.port.sent.at(-1)).toEqual({ type: 'noteOn', n: 60 });
  });

  it('falls back to a ScriptProcessor running the same DSP when the worklet will not load', async () => {
    const { Ctx, engine } = setup('fail');
    await expect(engine.start()).resolves.toBe('script');
    const sp = Ctx.last!.script!;
    engine.send({ type: 'params', p: monoParams() });
    engine.send({ type: 'noteOn', n: 60 });
    const chans = [0, 1, 2, 3].map(() => new Float32Array(1024));
    sp.onaudioprocess!({ outputBuffer: { getChannelData: (c) => chans[c] } });
    const [l, r, bl, br] = chans;
    expect(l.some((x) => x !== 0)).toBe(true);
    expect(Array.from(r)).toEqual(Array.from(l));
    // Nothing plays along, so the backing's two channels are silent.
    expect(bl.every((x) => x === 0) && br.every((x) => x === 0)).toBe(true);
  });

  it('splits the fallback into the synth, through the scope and rack, and the backing, straight to the volume', async () => {
    const { Ctx, engine } = setup('fail');
    await expect(engine.start()).resolves.toBe('script');
    const ctx = Ctx.last!;
    const [split] = ctx.script!.outputs;
    // Channels 0 and 1 make the synth, 2 and 3 the backing.
    const [toSynth, , toBack] = split.links.map((k) => k.dest);
    expect(split.links.map((k) => k.output)).toEqual([0, 1, 2, 3]);
    expect(toSynth.outputs).toEqual([engine.analyser]);
    expect(toBack.outputs).toEqual([engine.out]);
    expect((engine.out as unknown as FakeNode).outputs).toEqual([ctx.destination]);
  });

  // `f-look-new-things` t-475
  it('turns the effects and the backing down together in one place, and tells the voice nothing', async () => {
    const { Ctx, engine } = setup('ok');
    engine.setVolume(0.5);
    engine.send({ type: 'params', p: monoParams() });
    await engine.start();
    const out = engine.out as unknown as FakeGain;
    // The level it was left at is there from the first sample, not glided to.
    expect(out.gain.value).toBe(0.25);
    expect(out.gain.targets).toEqual([]);
    // Everything meets there: the rack's output, the backing, and nothing else reaches the speakers.
    expect(out.outputs).toEqual([Ctx.last!.destination]);
    expect((engine.rack!.output as unknown as FakeNode).outputs).toEqual([out]);
    const node = FakeWorkletNode.made[0];
    const sent = node.port.sent.length;
    engine.setVolume(0.8);
    engine.setVolume(3);
    engine.setVolume(-1);
    // Glided, so moving it makes no click, and never louder than the engine's own level.
    expect(out.gain.targets.map((x) => Number(x.toFixed(4)))).toEqual([0.64, 1, 0]);
    // The patch, with its own volume, is as it was.
    expect(node.port.sent).toHaveLength(sent);
    expect(engine.lastParams).toEqual(monoParams());
  });

  it('keeps the volume through Mute and back', async () => {
    const { engine } = setup('ok');
    await engine.start();
    engine.setVolume(0.6);
    await engine.suspend();
    await engine.resume();
    expect(engine.volume).toBe(0.6);
    expect((engine.out as unknown as FakeGain).gain.last).toBeCloseTo(0.36);
  });

  // `f-play-anywhere`: a panic stops no patch that sounds with no key held
  it('rests in silence whatever the voice does, through a resume and a change of volume, until it is played', async () => {
    const { Ctx, engine } = setup('ok');
    engine.send({ type: 'params', p: monoParams() });
    await engine.start();
    const { gain } = engine.out as unknown as FakeGain;
    const { sent } = FakeWorkletNode.made[0].port;
    engine.rest();
    expect(sent.at(-1)).toEqual({ type: 'panic' });
    expect(gain.last).toBe(0);
    engine.setVolume(0.5);
    engine.send({ type: 'noteOff', n: 60 });
    engine.send({ type: 'stopPhrase' });
    Ctx.last!.state = 'interrupted';
    await engine.resume();
    expect(gain.last).toBe(0);
    engine.send({ type: 'noteOn', n: 60 });
    expect(gain.last).toBe(0.25);
    engine.rest();
    // The synth's page sends its settings as it opens: a drone sounds there as it did.
    engine.send({ type: 'params', p: monoParams() });
    expect(gain.last).toBe(0.25);
  });

  it('told to rest while the voice loads, starts at rest', async () => {
    const { engine } = setup('ok');
    engine.send({ type: 'params', p: monoParams() });
    const started = engine.start();
    engine.rest();
    await started;
    expect((engine.out as unknown as FakeGain).gain.value).toBe(0);
  });

  it('closes the context of a start that failed, as a browser allows only so many', async () => {
    const { Ctx, engine } = setup('ok');
    vi.spyOn(Ctx.prototype, 'resume').mockRejectedValue(new Error('refused'));
    await expect(engine.start()).rejects.toThrow('refused');
    expect(Ctx.last!.closed).toBe(1);
    expect(engine.ctx).toBeNull();
  });

  it('plays at its own level at full, and about half as loud halfway', () => {
    expect([volumeGain(0), volumeGain(0.5), volumeGain(1)]).toEqual([0, 0.25, 1]);
  });

  it("moves a pattern's loop events onto the context's clock in the fallback, and reads the frame heard now", async () => {
    const { Ctx, engine, events } = setup('fail');
    expect(engine.frame).toBe(0);
    await expect(engine.start()).resolves.toBe('script');
    const sp = Ctx.last!.script!;
    engine.send({ type: 'params', p: monoParams() });
    const chans = [0, 1, 2, 3].map(() => new Float32Array(1024));
    const buffer = { getChannelData: (c: number) => chans[c] };
    // The first buffer plays at 0.5 s: frame 24,000 of the context
    sp.onaudioprocess!({ outputBuffer: buffer, playbackTime: 0.5 });
    engine.send({ type: 'pattern', loop: { notes: [[0, 60, 0.5]], beats: 1 }, bpm: 120 });
    // The browser skipped a buffer (a long task on the main thread): this one plays at frame 26,048, not 25,024
    sp.onaudioprocess!({ outputBuffer: buffer, playbackTime: 0.5 + 2048 / 48000 });
    expect(events).toContainEqual(
      expect.objectContaining({ type: 'loop', index: 0, frame: 26048 })
    );
    // The frame heard now is the context's clock less its own latency and the output device's after it
    const ctx = Ctx.last! as unknown as {
      currentTime: number;
      outputLatency: number;
      baseLatency: number;
    };
    ctx.currentTime = 1;
    ctx.baseLatency = 0.05;
    ctx.outputLatency = 0.2;
    expect(engine.frame).toBe(36000);
  });

  it('logs a reset the voice reports, passes it on, and logs a processor that failed (t-391)', async () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(logger, 'error').mockImplementation(() => {});
    const { engine, events } = setup('ok');
    await engine.start();
    const node = FakeWorkletNode.made[0] as FakeWorkletNode & { onprocessorerror?: () => void };
    const reset: SynthEvent = { type: 'reset', reason: 'nonFinite', stopped: false };
    node.port.onmessage!({ data: reset });
    expect(events).toEqual([reset]);
    expect(warn).toHaveBeenCalledWith('Synth voice reset after a fault', {
      reason: 'nonFinite',
      stopped: false,
      resets: 1,
    });
    node.onprocessorerror!();
    expect(error).toHaveBeenCalledWith('Synth worklet processor failed', { url: WORKLET_URL });
    warn.mockRestore();
    error.mockRestore();
  });

  it('logs a voice reset over and over once a while, with a count, but at once when it falls silent or plays again', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {});
    const { engine } = setup('ok');
    await engine.start();
    const node = FakeWorkletNode.made[0];
    const reset = (stopped: boolean) =>
      node.port.onmessage!({ data: { type: 'reset', reason: 'nonFinite', stopped } });
    reset(false);
    reset(false);
    reset(false);
    expect(warn).toHaveBeenCalledTimes(1);
    reset(true);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenLastCalledWith('Synth voice reset after a fault', {
      reason: 'nonFinite',
      stopped: true,
      resets: 3,
    });
    reset(true);
    vi.setSystemTime(RESET_LOG_MS);
    reset(true);
    expect(warn).toHaveBeenCalledTimes(3);
    expect(warn).toHaveBeenLastCalledWith('Synth voice reset after a fault', {
      reason: 'nonFinite',
      stopped: true,
      resets: 2,
    });
    warn.mockRestore();
  });

  it('guards the fallback too: silence for a bad sample, then the pattern back on the clock (t-391)', async () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {});
    const { Ctx, engine, events } = setup('fail');
    await expect(engine.start()).resolves.toBe('script');
    const sp = Ctx.last!.script!;
    const chans = [0, 1, 2, 3].map(() => new Float32Array(1024));
    const buffer = { getChannelData: (c: number) => chans[c] };
    engine.send({ type: 'pattern', loop: { notes: [[0, 60, 0.5]], beats: 1 }, bpm: 120 });
    const bad = monoParams();
    bad.filter = { ...bad.filter, cutoff: NaN };
    engine.send({ type: 'params', p: bad });
    sp.onaudioprocess!({ outputBuffer: buffer, playbackTime: 0.5 });
    expect(chans.every((ch) => ch.every((x) => x === 0))).toBe(true);
    expect(events).toContainEqual({ type: 'reset', reason: 'nonFinite', stopped: false });
    expect(warn).toHaveBeenCalledWith('Synth voice reset after a fault', {
      reason: 'nonFinite',
      stopped: false,
      resets: 1,
    });
    // good params: the fresh synth, told the bad ones, fails once more, and is made again with the good ones rather
    // than stopping; it plays the pattern from its start, at the frame the next buffer plays (49,024)
    engine.send({ type: 'params', p: monoParams() });
    sp.onaudioprocess!({ outputBuffer: buffer, playbackTime: 1 });
    expect(events.filter((e) => e.type === 'reset')).toEqual([
      { type: 'reset', reason: 'nonFinite', stopped: false },
      { type: 'reset', reason: 'nonFinite', stopped: false },
    ]);
    events.length = 0;
    sp.onaudioprocess!({ outputBuffer: buffer, playbackTime: 1 + 1024 / 48000 });
    expect(events).toContainEqual(
      expect.objectContaining({ type: 'loop', index: 0, frame: 49024 })
    );
    expect(chans[0].some((x) => x !== 0)).toBe(true);
    expect(chans[0].every((x) => Number.isFinite(x))).toBe(true);
    warn.mockRestore();
  });

  it('keeps the fallback’s pattern frames on the clock after a reset where buffers carry no playbackTime (t-391)', async () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {});
    const { Ctx, engine, events } = setup('fail');
    await engine.start();
    const sp = Ctx.last!.script!;
    const chans = [0, 1, 2, 3].map(() => new Float32Array(1024));
    const buffer = { getChannelData: (c: number) => chans[c] };
    engine.send({ type: 'params', p: monoParams() });
    sp.onaudioprocess!({ outputBuffer: buffer });
    sp.onaudioprocess!({ outputBuffer: buffer });
    engine.send({ type: 'pattern', loop: { notes: [[0, 60, 0.5]], beats: 1 }, bpm: 120 });
    const bad = monoParams();
    bad.filter = { ...bad.filter, cutoff: NaN };
    engine.send({ type: 'params', p: bad });
    // buffer 3 goes bad; the good params then fail once more on the synth told the bad ones (buffer 4)
    sp.onaudioprocess!({ outputBuffer: buffer });
    engine.send({ type: 'params', p: monoParams() });
    sp.onaudioprocess!({ outputBuffer: buffer });
    events.length = 0;
    // buffer 5 is the context's frame 4,096: the pattern starts again there
    sp.onaudioprocess!({ outputBuffer: buffer });
    expect(events).toContainEqual(expect.objectContaining({ type: 'loop', index: 0, frame: 4096 }));
    warn.mockRestore();
  });

  it('asks the context to run while the click still counts, before the worklet has loaded', () => {
    vi.useFakeTimers(); // the hanging load's timeout must not outlive the test
    const { Ctx, engine } = setup('hang');
    void engine.start();
    // Checked before anything is awaited: a resume() behind an await is outside the gesture, and iOS refuses it.
    expect(Ctx.last!.resumes).toBe(1);
    expect(Ctx.last!.state).toBe('running');
  });

  it('asks the context to run synchronously when resumed: the first time, after a suspend, and while starting', async () => {
    vi.useFakeTimers();
    const first = setup('ok');
    void first.engine.resume();
    expect(first.Ctx.last!.resumes).toBe(1);
    await vi.runAllTimersAsync();

    await first.engine.suspend();
    const resumes = first.Ctx.last!.resumes;
    void first.engine.resume();
    expect(first.Ctx.last!.resumes).toBe(resumes + 1);
    expect(first.Ctx.last!.state).toBe('running');

    // A start under way whose own resume() iOS refused (a touch's pointerdown): the next press asks again, at once.
    const slow = setup('hang');
    void slow.engine.start();
    const ctx = slow.Ctx.last!;
    ctx.state = 'suspended';
    void slow.engine.resume();
    expect(ctx.resumes).toBe(2);
    expect(ctx.state).toBe('running');
  });

  it('starts on the context a press asked for before it was here, and makes none of its own (f-play-anywhere t-479)', async () => {
    const { Ctx, engine } = setup('ok');
    claimContext();
    const asked = Ctx.last!;
    await engine.start();
    expect(Ctx.last).toBe(asked);
    expect(engine.ctx).toBe(asked);
    expect(engine.running).toBe(true);
  });

  it("sets Safari's audio session to playback before the context opens, so the silent switch does not mute it", async () => {
    const session = { type: 'auto' };
    vi.stubGlobal('navigator', { audioSession: session });
    const { Ctx, engine } = setup('ok');
    let typeWhenOpened = '';
    vi.stubGlobal('window', {
      AudioContext: class extends Ctx {
        constructor(o: unknown) {
          super(o);
          typeWhenOpened = session.type;
        }
      },
    });
    await engine.start();
    expect(typeWhenOpened).toBe('playback');
    expect(session.type).toBe('playback');
  });

  it('starts as before where there is no audio session to set, or no navigator', async () => {
    vi.stubGlobal('navigator', {});
    const { engine } = setup('ok');
    await expect(engine.start()).resolves.toBe('worklet');
    vi.stubGlobal('navigator', undefined);
    expect(() => playbackSession()).not.toThrow();
  });

  it('runs a context iOS interrupted, or suspended, again on the next gesture', async () => {
    const session = { type: 'auto' };
    vi.stubGlobal('navigator', { audioSession: session });
    const { Ctx, engine } = setup('ok');
    engine.unlock(); // before any start: nothing to run, and the session left to whatever else is playing
    expect(Ctx.last).toBeNull();
    expect(session.type).toBe('auto');
    await engine.start();
    const ctx = Ctx.last!;

    // A phone call: Safari leaves the context interrupted, and the voice silent though the page shows it on.
    ctx.state = 'interrupted';
    expect(engine.running).toBe(false);
    engine.unlock();
    expect(ctx.state).toBe('running');
    expect(engine.running).toBe(true);

    // Back from a backgrounded tab, suspended by the browser, not the user.
    ctx.state = 'suspended';
    engine.unlock();
    expect(ctx.state).toBe('running');

    // Running already: not asked again.
    const resumes = ctx.resumes;
    engine.unlock();
    expect(ctx.resumes).toBe(resumes);

    // Something else may have put the session back: each gesture sets it again.
    session.type = 'ambient';
    engine.unlock();
    expect(session.type).toBe('playback');
  });

  it('leaves the sound off when the user turned it off, until they turn it on', async () => {
    const session = { type: 'auto' };
    vi.stubGlobal('navigator', { audioSession: session });
    const { Ctx, engine } = setup('ok');
    await engine.start();
    const ctx = Ctx.last!;
    await engine.suspend();
    session.type = 'ambient'; // another page's music took the session meanwhile
    engine.unlock();
    expect(ctx.state).toBe('suspended');
    expect(session.type).toBe('ambient');

    await engine.resume();
    ctx.state = 'interrupted';
    engine.unlock();
    expect(ctx.state).toBe('running');
  });

  it('stays off when the sound is turned off while the voice is still loading', async () => {
    vi.useFakeTimers();
    const { Ctx, engine } = setup('hang');
    const starting = engine.start();
    await engine.suspend();
    await vi.advanceTimersByTimeAsync(WORKLET_TIMEOUT_MS);
    await expect(starting).resolves.toBe('script');
    expect(Ctx.last!.state).toBe('suspended');
    expect(engine.running).toBe(false);
  });

  it('clears the load timeout once the worklet has loaded', async () => {
    vi.useFakeTimers();
    const { engine } = setup('ok');
    await engine.start();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('waits out a slow worklet fetch, then gives up and says why', async () => {
    vi.useFakeTimers();
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {});
    const { engine } = setup('hang');
    let settled = false;
    const started = engine.start().finally(() => (settled = true));
    // The prototype's 3 s, sized for a Blob URL, is no longer enough for a network fetch.
    await vi.advanceTimersByTimeAsync(3000);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(WORKLET_TIMEOUT_MS - 3000);
    await expect(started).resolves.toBe('script');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('worklet unavailable'),
      expect.objectContaining({ url: WORKLET_URL, error: 'worklet timeout' })
    );
  });

  it('uses the ScriptProcessor straight away where there is no AudioWorklet, and the prefixed constructor', async () => {
    const { engine } = setup('none', true);
    await expect(engine.start()).resolves.toBe('script');
    expect(engine.mode).toBe('script');
  });

  it('refuses to start without Web Audio', async () => {
    vi.stubGlobal('window', {});
    const engine = new Engine(() => {});
    await expect(engine.start()).rejects.toThrow('Web Audio is not available');
  });

  it('forgets a failed start, and what was queued for it, so a retry boots afresh', async () => {
    vi.stubGlobal('window', {});
    const engine = new Engine(() => {});
    const first = engine.start();
    engine.send({ type: 'noteOn', n: 60 }); // queued behind the start
    await expect(first).rejects.toThrow('Web Audio is not available');
    expect(engine.starting).toBeNull();
    expect(engine.pending).toEqual([]);

    engine.send({ type: 'noteOn', n: 62 }); // nothing is starting: dropped, not queued forever
    expect(engine.pending).toEqual([]);

    // The cause goes away (here: Web Audio appears) and the next press retries rather than replaying the failure.
    setup('ok');
    await expect(engine.resume()).resolves.toBe('worklet');
    expect(engine.running).toBe(true);
  });

  it('suspends with a panic and resumes, starting first if it never started', async () => {
    const { Ctx, engine } = setup('ok');
    await expect(engine.resume()).resolves.toBe('worklet');
    const node = FakeWorkletNode.made[0];
    await engine.suspend();
    expect(node.port.sent.at(-1)).toEqual({ type: 'panic' });
    expect(Ctx.last!.state).toBe('suspended');
    expect(engine.running).toBe(false);
    await expect(engine.resume()).resolves.toBe('worklet');
    expect(engine.running).toBe(true);
    engine.setFx({ on: false });
    expect(engine.lastFx).toEqual({ on: false });
  });

  it('sends the settings again when resumed, so a drone the suspend put to rest sounds', async () => {
    const { engine } = setup('ok');
    await engine.start();
    engine.send({ type: 'params', p: monoParams() });
    await engine.suspend();
    const { sent } = FakeWorkletNode.made[0].port;
    expect(sent.at(-1)).toEqual({ type: 'panic' });

    await engine.resume();

    expect(sent.at(-1)).toEqual({ type: 'params', p: monoParams() });
  });

  it('remembers params and drops other messages until it starts', async () => {
    const { engine } = setup('ok');
    await engine.suspend();
    engine.send({ type: 'noteOn', n: 60 });
    expect(engine.lastParams).toBeNull();
    expect(engine.pending).toEqual([]);
  });

  it('plays what was sent while the voice loaded, in order, once it is up', async () => {
    // The first key press is what starts the audio, so its note arrives before the worklet has loaded.
    const { engine } = setup('ok');
    const starting = engine.start();
    engine.send({ type: 'noteOn', n: 60, v: 0.85 });
    engine.send({ type: 'noteOff', n: 60 });
    engine.send({ type: 'phrase', phrase: null });
    await starting;

    const sent = FakeWorkletNode.made[0].port.sent;
    expect(sent.slice(-3)).toEqual([
      { type: 'noteOn', n: 60, v: 0.85 },
      { type: 'noteOff', n: 60 },
      { type: 'phrase', phrase: null },
    ]);
    expect(engine.pending).toEqual([]);
  });

  it('replays the last tempo when it starts, like the params', async () => {
    const { engine } = setup('ok');
    engine.send({ type: 'tempo', bpm: 120 }); // before any start: nothing to play it on
    engine.send({ type: 'tempo', bpm: 132 });
    await engine.start();
    const sent = FakeWorkletNode.made[0].port.sent;
    expect(sent.filter((m) => (m as { type: string }).type === 'tempo')).toEqual([
      { type: 'tempo', bpm: 132 },
    ]);
  });

  it('waits for a start under way when asked to resume, rather than reporting the sound on early', async () => {
    const { engine } = setup('hang');
    vi.useFakeTimers();
    const starting = engine.start();
    let resumed = false;
    const resume = engine.resume().then(() => {
      resumed = true;
    });
    await vi.advanceTimersByTimeAsync(WORKLET_TIMEOUT_MS - 1);
    expect(resumed).toBe(false); // the worklet is still loading: the context exists, the voice does not
    await vi.advanceTimersByTimeAsync(1);
    await Promise.all([starting, resume]);
    expect(resumed).toBe(true);
    expect(engine.running).toBe(true);
  });
});
