import type { SynthEvent, SynthMessage } from '@/lib/app/synths/audio/dsp-core';
import {
  closeContext,
  newContext,
  playbackSession,
  takeClaimed,
} from '@/lib/app/synths/audio/claim';
import { createGuardedSynth, type GuardedSynth } from '@/lib/app/synths/audio/guard';
import type { EngineParams } from '@/lib/app/synths/contract';
import { createRack, type Rack } from '@/lib/app/synths/audio/fx';
import { logger } from '@/lib/logging';

// Transliterated from the prototype's `prototype/src/audio/engine.js` (D3). The one change: the prototype embedded the
// worklet as a string and loaded it from a Blob URL; here it is a static file Next serves, built by
// `scripts/build-audio-workers.ts`.

/** Where the bundled AudioWorklet is served from (built by `scripts/build-audio-workers.ts`). */
export const WORKLET_URL = '/worklets/kys-voice.js';

/**
 * How long the worklet may take to load before the engine falls back to a ScriptProcessor. The prototype allowed
 * 3 s for a Blob URL, which loads at once; a static file is a network fetch of ~80 KB, so a slow link needs longer.
 */
export const WORKLET_TIMEOUT_MS = 10_000;

/** At most one log line a while for a voice that keeps being reset (t-391), unless it falls silent or plays again. */
export const RESET_LOG_MS = 5_000;

/** How fast a change of volume lands, as a time constant in seconds: quick to the ear, and no step in the wave. */
const VOLUME_GLIDE = 0.015;

/**
 * The gain for a volume of 0 to 1. Squared, as the ear hears loudness: halfway is 12 dB down, which sounds about half as
 * loud, where a straight half (6 dB) hardly would. 1 is the engine's own level, neither raised nor lowered.
 */
export const volumeGain = (volume: number): number => volume * volume;

/** What brings the sound back after {@link Engine.rest}: the synth's settings, or something to play. */
const WAKES: ReadonlySet<SynthMessage['type']> = new Set([
  'params',
  'noteOn',
  'phrase',
  'pattern',
  'press',
]);

/** How the voice is running: not yet, in an AudioWorklet, or on the main thread in a ScriptProcessor. */
export type EngineMode = 'off' | 'worklet' | 'script';

/**
 * Owns the AudioContext and the voice. Tries an AudioWorklet first (loaded from {@link WORKLET_URL});
 * if the host blocks that, falls back to a ScriptProcessor running the same DSP on the main thread.
 */
export class Engine {
  onEvent: (e: SynthEvent) => void;
  ctx: AudioContext | null;
  node: AudioWorkletNode | ScriptProcessorNode | null;
  local: GuardedSynth | null;
  analyser: AnalyserNode | null;
  lastParams: EngineParams | null;
  /** The riff tempo last sent: like the params, it is the engine's state, so it is replayed when the voice starts. */
  lastTempo: number | null;
  /** Notes and riff commands sent while the voice is starting, played in order once it is up. */
  pending: SynthMessage[];
  lastFx: unknown;
  rack: Rack | null;
  /** The last thing before the speakers, which everything goes through: the volume (`setVolume`). */
  out: GainNode | null;
  /** 0 to 1. */
  volume: number;
  mode: EngineMode;
  starting: Promise<EngineMode> | null;
  /** Turned off with `suspend`: then a gesture is not to bring the sound back (see `unlock`). */
  muted: boolean;
  /** Told to rest, and shut until it is next played (see `rest`). */
  resting: boolean;

  constructor(onEvent: (e: SynthEvent) => void) {
    // The voice's guard made the synth again after a fault (t-391): worth knowing about, never a reason to stop. Logged
    // when the voice falls silent or plays again, and otherwise once per RESET_LOG_MS with a count of what came since,
    // so a voice failing over and over does not flood the log.
    let unlogged = 0;
    let loggedAt = -Infinity;
    let loggedStopped = false;
    this.onEvent = (e) => {
      if (e.type === 'reset') {
        unlogged++;
        const now = Date.now();
        if (e.stopped !== loggedStopped || now - loggedAt >= RESET_LOG_MS) {
          logger.warn('Synth voice reset after a fault', {
            reason: e.reason,
            stopped: e.stopped,
            resets: unlogged,
          });
          unlogged = 0;
          loggedAt = now;
          loggedStopped = e.stopped;
        }
      }
      onEvent(e);
    };
    this.ctx = null;
    this.node = null;
    this.local = null;
    this.analyser = null;
    this.lastParams = null;
    this.lastTempo = null;
    this.pending = [];
    this.lastFx = null;
    this.rack = null;
    this.out = null;
    this.volume = 1;
    this.mode = 'off';
    this.starting = null;
    this.muted = false;
    this.resting = false;
  }

  start(): Promise<EngineMode> {
    this.muted = false;
    if (this.starting) return this.starting;
    // A failed start is forgotten, with what was queued for it: the next start (a retry) boots afresh, and nothing
    // queues behind a voice that will never come.
    this.starting = this.boot().catch((err: unknown) => {
      this.starting = null;
      this.pending = [];
      closeContext(this.ctx);
      this.ctx = null;
      this.node = null;
      throw err;
    });
    return this.starting;
  }

  async boot(): Promise<EngineMode> {
    // The one a press asked for before this engine was here, or a new one.
    const ctx = takeClaimed() ?? newContext();
    if (!ctx) throw new Error('Web Audio is not available in this browser.');
    this.ctx = ctx;
    // Ask to run now, while the click that started us still counts as a user gesture: the worklet may take up to
    // WORKLET_TIMEOUT_MS to load, and a resume() first called after that can be refused. Awaited again at the end.
    // Promise.resolve: an old prefixed webkitAudioContext may return nothing from resume().
    if (ctx.state !== 'running') void Promise.resolve(ctx.resume()).catch(() => {});
    this.analyser = ctx.createAnalyser();
    // 4096 samples ≈ 85 ms at 48 kHz: enough for eight cycles of a low bass note in the big scope view.
    this.analyser.fftSize = 4096;
    this.analyser.smoothingTimeConstant = 0.6;

    let node: AudioWorkletNode | ScriptProcessorNode | null = null;
    // Where the synth and the backing come out: the worklet's outputs 0 and 1, or the fallback's channels split apart.
    let synthOut: AudioNode | null = null;
    let backOut: AudioNode | null = null;
    if (ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
      try {
        let timeout: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            ctx.audioWorklet.addModule(WORKLET_URL),
            new Promise((_, rej) => {
              timeout = setTimeout(() => rej(new Error('worklet timeout')), WORKLET_TIMEOUT_MS);
            }),
          ]);
        } finally {
          clearTimeout(timeout);
        }
        const wn = new AudioWorkletNode(ctx, 'kys-voice', {
          numberOfInputs: 0,
          // The synth, then the play-along backing (drums, count-in, metronome), which skips the effects (t-305).
          numberOfOutputs: 2,
          outputChannelCount: [2, 2],
        });
        wn.port.onmessage = (m: MessageEvent<SynthEvent>) => this.onEvent(m.data);
        // The processor died outside what its guard covers (t-391): there is no sound until the page is loaded again
        wn.onprocessorerror = () =>
          logger.error('Synth worklet processor failed', { url: WORKLET_URL });
        node = wn;
        this.mode = 'worklet';
      } catch (err) {
        // A host that blocks worklets lands here, and so does a missing bundle (`public/worklets/` is built by `npm run
        // dev` and the prebuild hook): say which, since the fallback works either way and would otherwise hide it.
        logger.warn('Synth worklet unavailable; using the main-thread fallback', {
          url: WORKLET_URL,
          error: err instanceof Error ? err.message : String(err),
        });
        node = null;
      }
    }
    if (!node) {
      // A pattern's `loop` event counts frames from the synth's first sample; moved onto the context's clock here,
      // as the worklet does from `currentFrame`. Worked out again for every buffer from when it plays: a buffer the
      // browser skips (a long task on the main thread) moves the context's clock on but not the synth's count.
      let offset = 0;
      let played = 0;
      // the guard made the synth again: its count starts from zero at the next buffer (t-391)
      let restarted = false;
      const local = createGuardedSynth(
        ctx.sampleRate,
        (e) => this.onEvent(e.type === 'loop' ? { ...e, frame: e.frame + offset } : e),
        () => {
          restarted = true;
        }
      );
      this.local = local;
      // Four channels: the synth's two, then the backing's two, split apart below as the worklet's two outputs are.
      const sp = ctx.createScriptProcessor(1024, 0, 4);
      sp.onaudioprocess = (e) => {
        if (restarted) {
          // the new synth's frame 0 is this buffer: where the old count had got to, if there is no playbackTime
          offset += played;
          played = 0;
          restarted = false;
        }
        if (e.playbackTime) offset = Math.round(e.playbackTime * ctx.sampleRate) - played;
        const b = e.outputBuffer;
        const l = b.getChannelData(0);
        local.process(l, l.length, b.getChannelData(1), b.getChannelData(2), b.getChannelData(3));
        played += l.length;
      };
      const split = ctx.createChannelSplitter(4);
      const merged = ctx.createChannelMerger(2);
      const backMerged = ctx.createChannelMerger(2);
      sp.connect(split);
      split.connect(merged, 0, 0);
      split.connect(merged, 1, 1);
      split.connect(backMerged, 2, 0);
      split.connect(backMerged, 3, 1);
      node = sp;
      synthOut = merged;
      backOut = backMerged;
      this.mode = 'script';
    }
    this.node = node;
    // The scope reads the synth itself; the effects rack sits after it, before the speakers.
    this.rack = createRack(ctx);
    if (this.lastFx) this.rack.set(this.lastFx);
    // The volume comes after everything, so the synth, its effects and what plays along are turned down together, and the
    // scope still shows the patch at its own level (t-475).
    const out = ctx.createGain();
    out.gain.value = this.level;
    out.connect(ctx.destination);
    this.out = out;
    // The drums, count-in and metronome go straight there, past the scope and the rack (t-305).
    if (synthOut && backOut) {
      synthOut.connect(this.analyser);
      backOut.connect(out);
    } else {
      node.connect(this.analyser, 0);
      node.connect(out, 1);
    }
    this.analyser.connect(this.rack.input);
    this.rack.output.connect(out);
    if (this.lastParams) this.tell({ type: 'params', p: this.lastParams });
    if (this.lastTempo) this.tell({ type: 'tempo', bpm: this.lastTempo });
    // What was played while the voice loaded (the first key press is what starts it): played now, in order.
    const pending = this.pending;
    this.pending = [];
    pending.forEach((m) => this.tell(m));
    // Not if the sound was turned off while the voice loaded: that stays off.
    if (ctx.state !== 'running' && !this.muted) await ctx.resume();
    return this.mode;
  }

  /**
   * The frame the listener hears now, on the clock a pattern's `loop` events use: with `createPlayhead` it places the
   * sequencer's playhead. 0 before the voice exists. The delay is the context's own (`baseLatency`) and the output
   * device's after it (`outputLatency`); either may be missing.
   */
  get frame(): number {
    if (!this.ctx) return 0;
    const latency = (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0);
    return Math.max(0, (this.ctx.currentTime - latency) * this.ctx.sampleRate);
  }

  get running(): boolean {
    return !!this.ctx && this.ctx.state === 'running' && !!this.node;
  }

  async suspend(): Promise<void> {
    this.muted = true;
    this.send({ type: 'panic' });
    if (this.ctx) await this.ctx.suspend();
  }

  /** Running again after `suspend`. Before the voice exists, this is `start` (and waits for a start under way). */
  async resume(): Promise<EngineMode> {
    this.muted = false;
    if (!this.ctx) return this.start();
    // Before any await, so it is still inside the gesture: also while a start is under way, whose own resume() iOS
    // may have refused (a touch's pointerdown is not a gesture there; its pointerup is).
    const resumed = this.ctx.state === 'running' ? null : Promise.resolve(this.ctx.resume());
    if (!this.node) {
      void resumed?.catch(() => {});
      return this.start();
    }
    // `suspend` sent a panic, which puts an `awake` synth to rest until its next settings: a drone sounds again
    if (this.lastParams) this.tell({ type: 'params', p: this.lastParams });
    await resumed;
    return this.mode;
  }

  /**
   * Called from any gesture on the page, synchronously in its handler. The context is running again if something
   * other than the user stopped it: iOS leaves it `interrupted` after a call or Siri, and `suspended` when a tab comes
   * back or when the first tap's resume() was refused. Nothing to do before a start, or when the sound was turned off.
   */
  unlock(): void {
    const ctx = this.ctx;
    // Nor is the audio session claimed for a page that never played, or whose sound is off: on iOS it stops other music.
    if (!ctx || this.muted) return;
    playbackSession();
    // `interrupted` is Safari's own state, outside the standard AudioContextState.
    const state: string = ctx.state;
    if (state === 'suspended' || state === 'interrupted')
      void Promise.resolve(ctx.resume()).catch(() => {});
  }

  /** How loud everything is, 0 to 1. The voice and the panel's own volume know nothing of it. */
  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
    this.glide();
  }

  /** The gain everything goes out at now. */
  private get level(): number {
    return this.resting ? 0 : volumeGain(this.volume);
  }

  private glide(): void {
    if (!this.out || !this.ctx) return;
    this.out.gain.setTargetAtTime(this.level, this.ctx.currentTime, VOLUME_GLIDE);
  }

  /**
   * Everything stops, and nothing is heard until the synth's settings or something to play are sent. A panic lets go of
   * every key, which is not enough for a patch that sounds with none held (a VCS3's drone, a self-running sequencer):
   * away from the synth's own page there would be nothing to stop it with (`f-play-anywhere`).
   */
  rest(): void {
    this.send({ type: 'panic' });
    this.resting = true;
    this.glide();
  }

  /** The outboard rack's setting: anything stored or partial (see `normalizeFx`). */
  setFx(fx: unknown): void {
    this.lastFx = fx;
    if (this.rack) this.rack.set(fx);
  }

  send(msg: SynthMessage): void {
    if (msg.type === 'params') this.lastParams = msg.p;
    if (msg.type === 'tempo') this.lastTempo = msg.bpm;
    if (this.resting && WAKES.has(msg.type)) {
      this.resting = false;
      this.glide();
    }
    this.tell(msg);
  }

  private tell(msg: SynthMessage): void {
    if (!this.node) {
      // While starting, keep what was played. Params and tempo are replayed from `last*` anyway; with no start under
      // way, a note has nothing to play on and is dropped, as before.
      if (this.starting && msg.type !== 'params' && msg.type !== 'tempo') this.pending.push(msg);
      return;
    }
    if (this.local) this.local.handle(msg);
    else if ('port' in this.node) this.node.port.postMessage(msg);
  }
}
