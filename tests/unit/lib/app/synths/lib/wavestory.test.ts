/**
 * Wave story tests: the words the oscilloscope panel says about the trace it is drawing, stage by stage, and
 * which controls, cables and the mod wheel are attributed to each stage as `on` (shaping it now) or `zero`
 * (would, once raised from nothing). Every assertion checks a fact the engine params actually produced — a
 * specific Hz figure, a specific control key in the right on/zero list — not just that some text came back.
 *
 * @see lib/app/synths/lib/wavestory.ts
 */
import { describe, expect, it } from 'vitest';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';
import { presetState } from '@/lib/app/synths/lib/patch';
import { noteAt, waveStory, waveWords } from '@/lib/app/synths/lib/wavestory';
import { getSynthRouting } from '@/lib/app/synths/routing';
import { expMap } from '@/lib/app/synths/lib/maps';
import type {
  ChainParams,
  Control,
  ControlValues,
  EngineContext,
  EngineParams,
  SynthDef,
} from '@/lib/app/synths/contract';
import { makeMiniD, miniToEngine } from '@/tests/fixtures/synths/mini-d';
import { synth } from '@/tests/helpers/tutor';

/** A SynthDef whose toEngine runs the real mini-d mapping, then layers on extra engine fields no control
 * reaches (od, rev, hpf, noise.tone, forced osc semis/syncTo/kbd…) — the only way to drive wavestory's richer
 * text branches without a bigger fixture. */
function withExtra(mutate: (p: EngineParams, v: ControlValues) => EngineParams): SynthDef {
  return makeMiniD({
    toEngine: (v: ControlValues, _ctx: EngineContext) => mutate(miniToEngine(v), v),
  });
}

describe('waveStory — default panel', () => {
  const def = makeMiniD();
  const story = waveStory(def, def.init, [], 0);

  it('reports no error and the filter cutoff in Hz, computed the same way toEngine computes it', () => {
    const expectedCutoff = expMap((0 + 5) / 10, 20, 20000);

    expect(story.error).toBe('');
    expect(story.cutoff).toBeCloseTo(expectedCutoff, 5);
  });

  it('writes one source into the mixer, the loudness contour and the echo, in their own stages', () => {
    const byId = (id: string) => story.stages.find((s) => s.id === id);

    expect(byId('shape')?.text).toContain('One source is in the mixer');
    // the input is open (ext.level 1), but nothing is plugged into it
    expect(byId('mix')?.text).not.toContain('external input');
    expect(byId('filter')?.text).toContain('632 Hz');
    expect(byId('filter')?.text).toContain('low-pass');
    expect(byId('amp')?.text).toContain('The loudness contour sets the height of the trace');
    expect(byId('amp')?.text).toContain('The attack is short');
    expect(byId('move')?.text).toBe(
      'Nothing is modulating the voice, so the trace stands still for as long as the note is held.'
    );
    expect(byId('dirt')?.text).toContain('The echo is on');
    expect(byId('level')?.text).toBe(
      'Output volume is at 70%. It scales the whole trace up and down without changing its shape — turn it up for a clearer picture, not a different sound.'
    );
  });

  it('omits stages with nothing to say: no pulse wave and no second oscillator yet', () => {
    expect(story.stages.find((s) => s.id === 'pitch')).toBeUndefined();
    expect(story.stages.find((s) => s.id === 'width')).toBeUndefined();
  });

  it('attributes a muted oscillator level as "zero" and a moving filter cutoff as "on"', () => {
    const mix = story.stages.find((s) => s.id === 'mix');
    const filter = story.stages.find((s) => s.id === 'filter');

    expect(mix?.zero.map((e) => e.key)).toContain('mix.osc2');
    expect(filter?.on.map((e) => e.key)).toContain('filter.cutoff');
  });

  it('leaves a gated dead control out of every stage: osc2.detune cannot be heard while osc 2 is muted', () => {
    const everyKey = story.stages.flatMap((s) => [...s.on, ...s.zero].map((e) => e.key));

    expect(everyKey).not.toContain('osc2.detune');
  });

  it('attributes the idle mod wheel as "zero" under movement, at its own percentage', () => {
    const move = story.stages.find((s) => s.id === 'move');
    const wheelEntry = move?.zero.find((e) => e.key === '@wheel');

    expect(wheelEntry).toBeDefined();
    expect(wheelEntry?.value).toBe('0%');
    expect(wheelEntry?.name).toBe('Mod wheel');
  });
});

describe('waveStory — cable attribution', () => {
  it('attributes a patched cable as "on" under movement, named by its jacks', () => {
    const def = makeMiniD();
    const story = waveStory(def, def.init, [{ from: 'lfo.tri', to: 'cutoff.in' }], 0);

    const move = story.stages.find((s) => s.id === 'move');
    const cable = move?.on.find((e) => e.key === 'lfo.tri>cutoff.in');

    expect(cable).toBeDefined();
    expect(cable?.kind).toBe('cable');
    expect(cable?.name).toBe('LFO TRI → VCF CV');
  });
});

describe('waveStory — diode ladder filter', () => {
  it('names the diode ladder, and reads it as low-pass whatever its mode says', () => {
    const def = withExtra((p) => ({ ...p, filter: { ...p.filter, type: 'diode', mode: 'hp' } }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'filter')?.text;

    expect(text).toContain('The diode ladder filter is low-pass at');
    expect(text).not.toContain('high-pass');
  });
});

describe('waveStory — mix stage', () => {
  it('flags an overloaded mixer when the sources add past what the filter wants', () => {
    const def = makeMiniD();
    const story = waveStory(def, { ...def.init, 'mix.osc2': 10 }, [], 0);

    expect(story.stages.find((s) => s.id === 'mix')?.text).toContain(
      'Together that is more than the filter wants'
    );
  });

  it('takes the single-source phrasing once the external input is silenced', () => {
    const def = withExtra((p) => ({ ...p, ext: { level: 0 } }));
    const story = waveStory(def, def.init, [], 0);

    expect(story.stages.find((s) => s.id === 'mix')?.text).toContain(
      'That is how much of it reaches the filter, and so how tall the trace is.'
    );
  });
});

describe('waveStory — pitch and width', () => {
  it('spans two octaves, flags a hard-synced oscillator and a fixed-pitch one', () => {
    const def = withExtra((p) => {
      const osc = [...p.osc];
      osc[0] = { ...osc[0], semi: -12 };
      osc[1] = { ...osc[1], semi: 12, syncTo: 0 };
      osc[2] = { ...osc[2], level: 0.6, kbd: false };
      return { ...p, osc };
    });
    const story = waveStory(def, { ...def.init, 'mix.osc2': 5 }, [], 0);
    const text = story.stages.find((s) => s.id === 'pitch')?.text ?? '';

    expect(text).toContain('two octaves');
    expect(text).toContain('hard-synced');
    expect(text).toContain('ignores the keyboard');
  });

  it('says a weakly synced oscillator is pulled into step, not restarted', () => {
    const def = withExtra((p) => {
      const osc = [...p.osc];
      osc[1] = { ...osc[1], syncTo: 0, syncWeak: 0.03 };
      return { ...p, osc };
    });
    const story = waveStory(def, { ...def.init, 'mix.osc2': 5 }, [], 0);
    const text = story.stages.find((s) => s.id === 'pitch')?.text ?? '';

    expect(text).toContain('weakly synced');
    expect(text).not.toContain('hard-synced');
  });

  it('names the band-pass beside the filter only while something is heard through it', () => {
    const quiet = withExtra((p) => ({ ...p, bpf: { cutoff: 800, res: 0.5 } }));
    const heard = withExtra((p) => ({
      ...p,
      bpf: { cutoff: 800, res: 0.5 },
      routes: [{ src: 'bpf', dst: 'vcaIn', amt: 1 }],
    }));
    const text = (def: typeof quiet) =>
      waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'filter')?.text ?? '';

    expect(text(quiet)).not.toContain('band-pass');
    expect(text(heard)).toContain('band-pass filter beside it passes only a band round 800 Hz');
  });

  it('reports the gap in semitones for a wide, non-octave spread', () => {
    const def = makeMiniD();
    const story = waveStory(def, { ...def.init, 'mix.osc2': 5, 'osc2.detune': 7 }, [], 0);

    expect(story.stages.find((s) => s.id === 'pitch')?.text).toContain('7 semitones');
  });

  it('reports a slow beat in cents for two oscillators close together', () => {
    const def = makeMiniD();
    const story = waveStory(def, { ...def.init, 'mix.osc2': 5, 'osc2.detune': 0.3 }, [], 0);

    expect(story.stages.find((s) => s.id === 'pitch')?.text).toContain('30 cents apart');
  });

  it('reports a glide time once it is set', () => {
    const def = withExtra((p) => ({ ...p, glide: { time: 0.05, legato: false } }));
    const story = waveStory(def, def.init, [], 0);

    expect(story.stages.find((s) => s.id === 'pitch')?.text).toContain('Glide is set to 50 ms');
  });

  it('describes a square-wave pulse width in its own stage', () => {
    const def = makeMiniD();
    const story = waveStory(def, { ...def.init, 'osc1.wave': 'sq' }, [], 0);
    const text = story.stages.find((s) => s.id === 'width')?.text ?? '';

    expect(text).toContain('Oscillator 1 at 50%');
    expect(text).toContain('it is a square');
  });
});

describe('waveStory — amplitude', () => {
  it('reports a slow attack, a zeroed sustain, a drone bias and LFO retrigger together', () => {
    const def = withExtra((p) => ({
      ...p,
      vca: { ...p.vca, bias: 0.3 },
      trig: { ...p.trig, repeat: true },
    }));
    const story = waveStory(def, { ...def.init, 'env2.attack': 10, 'env2.sustain': 0 }, [], 0);
    const text = story.stages.find((s) => s.id === 'amp')?.text ?? '';

    expect(text).toContain('The attack is slow enough to watch');
    expect(text).toContain('Sustain is at zero');
    expect(text).toContain('held 30% open with no key down');
    expect(text).toContain('retriggered by the LFO');
  });
});

describe('waveStory — filter', () => {
  it('describes a band-pass filter at self-oscillation with a downward env sweep and a high-pass pre-stage', () => {
    const def = withExtra((p) => ({
      ...p,
      filter: { ...p.filter, mode: 'bp', res: 0.97, envAmt: -1 },
      hpf: { cutoff: 150, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
    }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'filter')?.text ?? '';

    expect(text).toContain('band-pass');
    expect(text).toContain('self-oscillation');
    expect(text).toContain('down on each note');
    expect(text).toContain('high-pass stage before it, at 150 Hz');
  });

  it('describes a high-pass filter ringing at resonance with an upward env sweep', () => {
    const def = withExtra((p) => ({
      ...p,
      filter: { ...p.filter, mode: 'hp', res: 0.5, envAmt: 1.2 },
    }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'filter')?.text ?? '';

    expect(text).toContain('throws away the slow part');
    expect(text).toContain('that is the ringing you see');
    expect(text).toContain('up on each note');
  });

  it('describes a notch filter (an SVF morph knob parked halfway between low- and high-pass)', () => {
    const def = withExtra((p) => ({ ...p, filter: { ...p.filter, mode: 'morph', morph: 0.5 } }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'filter')?.text ?? '';

    expect(text).toContain('notch takes out a band of harmonics');
  });
});

describe('waveStory — dirt', () => {
  it('describes overdrive and reverb alongside the always-on echo', () => {
    const def = withExtra((p) => ({
      ...p,
      od: { on: true, drive: 0.6 },
      rev: { on: true, mix: 0.4 },
    }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'dirt')?.text ?? '';

    expect(text).toContain('The overdrive is on with drive at 60%');
    expect(text).toContain('The spring reverb is on at 40%');
    expect(text).toContain('The echo is on');
  });
});

describe('waveStory — noise', () => {
  it('describes white noise mixed in by default once the noise level is raised', () => {
    const def = makeMiniD();
    const story = waveStory(def, { ...def.init, 'mix.noise': 5 }, [], 0);

    expect(story.stages.find((s) => s.id === 'shape')?.text).toContain('white noise is mixed in');
  });

  it('describes low-frequency noise when the tone control reads low', () => {
    const def = withExtra((p) => ({ ...p, noise: { ...p.noise, tone: 0.1 } }));
    const story = waveStory(def, { ...def.init, 'mix.noise': 5 }, [], 0);

    expect(story.stages.find((s) => s.id === 'shape')?.text).toContain(
      'low-frequency noise is mixed in'
    );
  });
});

describe('waveStory — movement', () => {
  it('describes the running LFO, the routing it drives and the raised mod wheel together', () => {
    const def = makeMiniD();
    const values = { ...def.init, 'mod.toOsc': true, 'mod.depth': 10 };
    const story = waveStory(def, values, [], 0.5);
    const move = story.stages.find((s) => s.id === 'move');

    expect(move?.text).toContain('The LFO is running at 3.16 Hz on triangle');
    expect(move?.text).toContain('Pitch is being moved as the note plays');
    expect(move?.text).toContain('The mod wheel is up at 50%');
    expect(move?.on.map((e) => e.key)).toEqual(
      expect.arrayContaining(['@wheel', 'mod.toOsc', 'mod.depth'])
    );
  });
});

describe('waveStory — error path', () => {
  it('reports the panel error instead of a story when toEngine throws', () => {
    const def = makeMiniD({
      toEngine: () => {
        throw new Error('bad patch');
      },
    });

    const story = waveStory(def, def.init, [], 0);

    expect(story.error).toBe('bad patch');
    expect(story.stages).toEqual([]);
    expect(story.cutoff).toBeNull();
  });
});

describe('noteAt', () => {
  it('names concert A as A4 with no cents error', () => {
    expect(noteAt(440)).toEqual({ name: 'A4', cents: 0 });
  });

  it('reports a positive cents offset for a frequency sharp of the nearest note', () => {
    const r = noteAt(450);

    expect(r?.name).toBe('A4');
    expect(r?.cents).toBeGreaterThan(0);
    expect(r?.cents).toBeLessThan(50);
  });

  it('returns null outside the recognised range, and for no frequency at all', () => {
    expect(noteAt(null)).toBeNull();
    expect(noteAt(undefined)).toBeNull();
    expect(noteAt(0)).toBeNull();
    expect(noteAt(10)).toBeNull();
    expect(noteAt(9000)).toBeNull();
  });
});

describe('waveStory — morphing oscillator (EngineParams osc.morph, the Kobol WAVEFORM knob)', () => {
  /** Oscillator 1 forced into morph mode at `m`; everything else stays at the default panel. */
  const shapeAt = (m: number): string => {
    const def = withExtra((p) => {
      const osc = [...p.osc];
      osc[0] = { ...osc[0], morph: m };
      return { ...p, osc };
    });
    return waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'shape')?.text ?? '';
  };

  it('reads every position of the morph knob as its own waveform, instead of the mix', () => {
    expect(shapeAt(0.03)).toContain('oscillator 1 is a triangle wave');
    expect(shapeAt(0.25)).toContain(
      'oscillator 1 is a lopsided ramp, part way from triangle to sawtooth'
    );
    expect(shapeAt(0.5)).toContain('oscillator 1 is a sawtooth wave');
    expect(shapeAt(0.6)).toContain('oscillator 1 is part way from sawtooth to square');
    expect(shapeAt(0.67)).toContain('oscillator 1 is a square wave');
    expect(shapeAt(0.9)).toContain('oscillator 1 is a narrowing pulse wave');
  });
});

describe('waveStory — gated dead controls (module switched off)', () => {
  it('excludes controls whose only effect lands on noise tone, overdrive, delay or reverb while each is off', () => {
    const gateControls: Control[] = [
      {
        id: 'gate.noiseTone',
        type: 'knob',
        style: 'd-silver',
        r: 25,
        x: 0,
        y: 0,
        module: 'mixer',
        kind: 'cont',
        min: 0,
        max: 10,
        def: 5,
        label: 'Noise Tone',
        help: 'Test-only control: feeds noise.tone while the noise source is off.',
      },
      {
        id: 'gate.odDrive',
        type: 'knob',
        style: 'd-silver',
        r: 25,
        x: 0,
        y: 0,
        module: 'fx',
        kind: 'cont',
        min: 0,
        max: 10,
        def: 5,
        label: 'OD Drive',
        help: 'Test-only control: feeds od.drive while the overdrive is off.',
      },
      {
        id: 'gate.delayTime',
        type: 'knob',
        style: 'd-silver',
        r: 25,
        x: 0,
        y: 0,
        module: 'fx',
        kind: 'cont',
        min: 0,
        max: 10,
        def: 5,
        label: 'Delay Time',
        help: 'Test-only control: feeds delay.time while the echo is off.',
      },
      {
        id: 'gate.revMix',
        type: 'knob',
        style: 'd-silver',
        r: 25,
        x: 0,
        y: 0,
        module: 'fx',
        kind: 'cont',
        min: 0,
        max: 10,
        def: 5,
        label: 'Reverb Mix',
        help: 'Test-only control: feeds rev.mix while the reverb is off.',
      },
    ];
    const def = makeMiniD({
      controls: [...makeMiniD().controls, ...gateControls],
      toEngine: (v: ControlValues, _ctx: EngineContext) => ({
        ...miniToEngine(v),
        noise: { ...miniToEngine(v).noise, tone: Number(v['gate.noiseTone']) / 10 },
        od: { on: false, drive: Number(v['gate.odDrive']) / 10 },
        delay: { on: false, time: Number(v['gate.delayTime']) / 10, fb: 0, mix: 0 },
        rev: { on: false, mix: Number(v['gate.revMix']) / 10 },
      }),
    });

    const story = waveStory(def, def.init, [], 0);
    const everyKey = story.stages.flatMap((s) => [...s.on, ...s.zero].map((e) => e.key));

    expect(everyKey).not.toContain('gate.noiseTone');
    expect(everyKey).not.toContain('gate.odDrive');
    expect(everyKey).not.toContain('gate.delayTime');
    expect(everyKey).not.toContain('gate.revMix');
  });
});

describe('waveStory — nothing in the mixer', () => {
  it('reports a flat line and drops every per-source stage once no oscillator and no noise reaches the mixer', () => {
    const def = withExtra((p) => ({ ...p, ext: { level: 0 } }));
    const story = waveStory(def, { ...def.init, 'mix.osc1': 0 }, [], 0);

    expect(story.stages.find((s) => s.id === 'shape')?.text).toBe(
      'Nothing is reaching the mixer, so the trace is a flat line. Turn an oscillator or the noise up.'
    );
    expect(story.stages.find((s) => s.id === 'pitch')).toBeUndefined();
    expect(story.stages.find((s) => s.id === 'mix')).toBeUndefined();
  });

  it('describes pure noise once every oscillator is muted but the noise source is not', () => {
    const def = withExtra((p) => ({ ...p, ext: { level: 0 } }));
    const story = waveStory(def, { ...def.init, 'mix.osc1': 0, 'mix.noise': 5 }, [], 0);

    expect(story.stages.find((s) => s.id === 'shape')?.text).toBe(
      'White noise is what you hear: it has no repeating shape, so it shows as fuzz on the line.'
    );
  });
});

describe('waveStory — noise tone (the rest of the range)', () => {
  it('describes pink noise once the tone control reads near the middle of its range', () => {
    const def = withExtra((p) => ({ ...p, noise: { ...p.noise, tone: 0.5 } }));
    const story = waveStory(def, { ...def.init, 'mix.noise': 5 }, [], 0);

    expect(story.stages.find((s) => s.id === 'shape')?.text).toContain(
      'pink noise is mixed in as well'
    );
  });

  it('describes white noise when the tone control itself (not the default) reads high', () => {
    const def = withExtra((p) => ({ ...p, noise: { ...p.noise, tone: 0.9 } }));
    const story = waveStory(def, { ...def.init, 'mix.noise': 5 }, [], 0);

    expect(story.stages.find((s) => s.id === 'shape')?.text).toContain(
      'white noise is mixed in as well'
    );
  });
});

describe('waveStory — filter (morph knob parked at either end)', () => {
  it('reads a morph filter parked low as low-pass', () => {
    const def = withExtra((p) => ({ ...p, filter: { ...p.filter, mode: 'morph', morph: 0.1 } }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'filter')?.text ?? '';

    expect(text).toContain('low-pass');
    expect(text).toContain('rounds the corners off');
  });

  it('reads a morph filter parked high as high-pass', () => {
    const def = withExtra((p) => ({ ...p, filter: { ...p.filter, mode: 'morph', morph: 0.9 } }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'filter')?.text ?? '';

    expect(text).toContain('high-pass');
    expect(text).toContain('throws away the slow part');
  });

  it('falls back to generic envelope names once the synth defines no signalNames', () => {
    const def = makeMiniD({ signalNames: undefined });
    const story = waveStory(def, { ...def.init, 'filter.contour': 5, 'env2.attack': 10 }, [], 0);

    expect(story.stages.find((s) => s.id === 'filter')?.text).toContain(
      'Envelope 1 moves the cutoff'
    );
    expect(story.stages.find((s) => s.id === 'amp')?.text).toContain('Envelope 2 sets the height');
  });
});

describe('waveStory — filter cutoff in kHz', () => {
  it('formats a cutoff at the very top of the range in kHz with one decimal', () => {
    const story = waveStory(makeMiniD(), { ...makeMiniD().init, 'filter.cutoff': 5 }, [], 0);

    expect(story.stages.find((s) => s.id === 'filter')?.text).toContain('20.0 kHz');
  });

  it('formats a mid-high cutoff in kHz with two decimals', () => {
    const story = waveStory(makeMiniD(), { ...makeMiniD().init, 'filter.cutoff': 2 }, [], 0);

    expect(story.stages.find((s) => s.id === 'filter')?.text).toContain('2.52 kHz');
  });
});

describe('waveStory — pulse width edge cases', () => {
  it('describes an off-centre pulse as "a pulse", not a square, at its own percentage', () => {
    const def = withExtra((p) => {
      const osc = [...p.osc];
      osc[0] = { ...osc[0], pw: 0.2 };
      return { ...p, osc };
    });
    const story = waveStory(def, { ...def.init, 'osc1.wave': 'sq' }, [], 0);

    expect(story.stages.find((s) => s.id === 'shape')?.text).toContain('oscillator 1 is a pulse');
    expect(story.stages.find((s) => s.id === 'width')?.text).toContain('Oscillator 1 at 20%');
  });

  it('treats a missing pulse width as 50%, reading as a square', () => {
    const def = withExtra((p) => {
      const osc = [...p.osc];
      osc[0] = { ...osc[0], pw: undefined };
      return { ...p, osc };
    });
    const story = waveStory(def, { ...def.init, 'osc1.wave': 'sq' }, [], 0);

    expect(story.stages.find((s) => s.id === 'shape')?.text).toContain('oscillator 1 is a square');
    expect(story.stages.find((s) => s.id === 'width')?.text).toContain('Oscillator 1 at 50%');
  });
});

describe('waveStory — pitch (further branches)', () => {
  it('uses plural phrasing once more than one oscillator ignores the keyboard', () => {
    const def = withExtra((p) => {
      const osc = [...p.osc];
      osc[0] = { ...osc[0], kbd: false };
      osc[1] = { ...osc[1], kbd: false };
      osc[2] = { ...osc[2], level: 0.5, kbd: true };
      return { ...p, osc };
    });
    const story = waveStory(def, { ...def.init, 'mix.osc2': 5 }, [], 0);
    const text = story.stages.find((s) => s.id === 'pitch')?.text ?? '';

    expect(text).toContain('Oscillator 1 and oscillator 2 ignore the keyboard');
    expect(text).toContain('those parts stay put');
  });

  it('reports a single-octave spread as "an octave", not "two octaves"', () => {
    const def = withExtra((p) => {
      const osc = [...p.osc];
      osc[1] = { ...osc[1], semi: 12 };
      return { ...p, osc };
    });
    const story = waveStory(def, { ...def.init, 'mix.osc2': 5 }, [], 0);

    expect(story.stages.find((s) => s.id === 'pitch')?.text).toContain(
      'an octave, so the higher one puts a ripple'
    );
  });

  it('reports the closest pair, skipping an update when a later pair is not actually closer', () => {
    // Three oscillators at 0, 0.3 and 0.5 semitones: pair (osc1, osc3) at 0.5 is checked after the
    // 0.3 beat is already found and is not closer, so the running minimum must not update to it —
    // only the final (osc2, osc3) pair at 0.2 should win.
    const def = withExtra((p) => {
      const osc = [...p.osc];
      osc[2] = { ...osc[2], level: 0.5, semi: 0.5 };
      return { ...p, osc };
    });
    const story = waveStory(def, { ...def.init, 'mix.osc2': 5, 'osc2.detune': 0.3 }, [], 0);

    expect(story.stages.find((s) => s.id === 'pitch')?.text).toContain('20 cents apart');
  });
});

describe('waveStory — amplitude source selection', () => {
  it('names the filter contour when the amplifier follows envelope 1 instead of 2', () => {
    const def = withExtra((p) => ({ ...p, vca: { envSrc: 'env1', bias: 0 } }));
    const story = waveStory(def, def.init, [], 0);

    expect(story.stages.find((s) => s.id === 'amp')?.text).toContain(
      'The filter contour sets the height of the trace'
    );
  });

  it('skips the envelope sentence entirely when the amplifier follows no envelope ("none")', () => {
    const def = withExtra((p) => ({ ...p, vca: { envSrc: 'none', bias: 0.2 } }));
    const story = waveStory(def, def.init, [], 0);
    const text = story.stages.find((s) => s.id === 'amp')?.text ?? '';

    expect(text).toContain('The amplifier is held 20% open');
    expect(text).not.toContain('sets the height of the trace');
  });
});

describe('waveStory — dirt (degenerate effect params and switched off)', () => {
  // The prototype prints "NaN" for a missing figure here (an inherited defect, Hub idea #1). This pins only that the
  // stage still renders, so fixing the text doesn't fail a test.
  it('still describes an active effect that is missing its own detail fields', () => {
    const def = withExtra((p) => ({
      ...p,
      od: { on: true, drive: undefined },
      delay: { on: true, time: undefined, fb: 0, mix: undefined },
    }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'dirt')?.text ?? '';

    expect(text).toMatch(/drive at/);
    expect(text).toMatch(/% mix/);
  });

  it('omits the echo sentence, and the whole dirt stage, once delay is switched off', () => {
    const def = withExtra((p) => ({ ...p, delay: { on: false, time: 0.3, fb: 0.3, mix: 0.4 } }));
    const story = waveStory(def, def.init, [], 0);

    expect(story.stages.find((s) => s.id === 'dirt')).toBeUndefined();
  });
});

describe('waveStory — movement (further branches)', () => {
  it('falls back to the raw key for an LFO shape the explainer has no word for', () => {
    // A shape outside LfoMix's names, as a definition from outside the type system could send.
    const weird: Record<string, number> = { weird: 1 };
    const def = withExtra((p) => ({ ...p, lfo: { ...p.lfo, mix: weird } }));
    const story = waveStory(def, { ...def.init, 'mod.toOsc': true, 'mod.depth': 10 }, [], 0);

    expect(story.stages.find((s) => s.id === 'move')?.text).toContain('on weird');
  });

  it('describes a running LFO with no shape mixed in at all', () => {
    const def = withExtra((p) => ({ ...p, lfo: { ...p.lfo, mix: {} } }));
    const story = waveStory(def, { ...def.init, 'mod.toOsc': true, 'mod.depth': 10 }, [], 0);

    expect(story.stages.find((s) => s.id === 'move')?.text).toContain(
      'running at 3.16 Hz. At that rate'
    );
  });

  it('names more than one moved destination with plural phrasing', () => {
    const def = makeMiniD();
    const values = { ...def.init, 'mod.toOsc': true, 'mod.depth': 10 };
    const story = waveStory(def, values, [{ from: 'lfo.tri', to: 'cutoff.in' }], 0);

    expect(story.stages.find((s) => s.id === 'move')?.text).toContain(
      'Pitch and the filter cutoff are being moved'
    );
  });

  it('probes the mod wheel from the high side once it reads past the midpoint', () => {
    const story = waveStory(makeMiniD(), makeMiniD().init, [], 0.8);

    expect(story.stages.find((s) => s.id === 'move')?.text).toContain('The mod wheel is up at 80%');
  });
});

describe('waveStory — cable attribution (further branches)', () => {
  it('excludes a cable patched into a decoy jack with no real destination', () => {
    const def = makeMiniD();
    const story = waveStory(def, def.init, [{ from: 'lfo.tri', to: 'dead.in' }], 0);
    const everyKey = story.stages.flatMap((s) => [...s.on, ...s.zero].map((e) => e.key));

    expect(everyKey).not.toContain('lfo.tri>dead.in');
  });
});

describe('waveStory — tolerates a synth def missing optional EngineParams fields', () => {
  it('treats a synth that omits routes entirely the same as one with no routings', () => {
    const def = withExtra((p) => {
      const { routes, ...rest } = p;
      void routes;
      return rest;
    });
    const story = waveStory(def, def.init, [], 0);

    expect(story.stages.find((s) => s.id === 'move')?.text).toBe(
      'Nothing is modulating the voice, so the trace stands still for as long as the note is held.'
    );
  });

  it('treats a missing filter as "no filter to describe" and a null cutoff', () => {
    // filter is a required EngineParams field; a synth def that still omits it is malformed, but
    // wavestory must degrade rather than throw — this cast simulates that malformed input.
    const def = withExtra((p) => {
      const { filter, ...rest } = p;
      void filter;
      return rest as unknown as EngineParams;
    });
    const story = waveStory(def, def.init, [], 0);

    expect(story.cutoff).toBeNull();
    expect(story.stages.find((s) => s.id === 'filter')).toBeUndefined();
  });

  it('treats a missing volume as "nothing to report" rather than 0%', () => {
    const def = withExtra((p) => {
      const { volume, ...rest } = p;
      void volume;
      return rest as unknown as EngineParams;
    });
    const story = waveStory(def, def.init, [], 0);

    expect(story.stages.find((s) => s.id === 'level')).toBeUndefined();
  });
});

describe('waveStory — error path (non-Error throw)', () => {
  it('stringifies a thrown non-Error value when toEngine fails', () => {
    const def = makeMiniD({
      toEngine: () => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- deliberately non-Error, to test the fallback
        throw 'bad patch string';
      },
    });

    const story = waveStory(def, def.init, [], 0);

    expect(story.error).toBe('bad patch string');
    expect(story.stages).toEqual([]);
    expect(story.cutoff).toBeNull();
  });
});

describe('waveStory — a synth of several channels', () => {
  // the panel's CUTOFF works the second channel, which is the only one turned up; the third repeats it
  const def = withExtra((p) => {
    const second = { ...p, filter: { ...p.filter, cutoff: p.filter.cutoff } };
    const still = { ...p.filter, cutoff: 5000 };
    return {
      ...p,
      filter: still,
      vca: { ...p.vca, gain: 0 },
      channels: { rest: [second, second], assign: 'poly', pan: [0, 0, 0] },
    };
  });
  const story = waveStory(def, def.init, [], 0);
  const filter = story.stages.find((s) => s.id === 'filter');

  it('describes the channels that are turned up, and tells two alike together', () => {
    expect(filter?.text).toMatch(/^Channels 2 and 3: /);
    expect(filter?.text).toContain('632 Hz');
    expect(filter?.text).not.toContain('5.00 kHz');
  });

  it("files a later channel's control under the part of the picture it shapes", () => {
    const plain = waveStory(makeMiniD(), makeMiniD().init, [], 0);
    const keys = (s: typeof story, id: string) =>
      s.stages.find((x) => x.id === id)?.on.map((e) => e.key);
    expect(keys(story, 'filter')).toEqual(keys(plain, 'filter'));
    expect(keys(story, 'amp')).toEqual(keys(plain, 'amp'));
  });

  /** Two channels, the first turned down unless `up`: the words of one stage. */
  const words = (
    id: string,
    chain: ChainParams,
    o: { up?: boolean; wheel?: number; jack?: number } = {}
  ): string | undefined => {
    const two = withExtra((p) => ({
      ...p,
      lfo: { ...p.lfo, rate: 5 },
      vca: { ...p.vca, gain: o.up ? 1 : 0 },
      channels: {
        rest: [
          {
            ...p,
            lfo: { ...p.lfo, rate: 0.1 },
            routes: o.jack == null ? [{ src: 'lfo', dst: 'cutoff', amt: 1 }] : [],
            chain,
          },
        ],
        assign: 'unison',
        pan: [0, 0],
      },
    }));
    const jack = { x: 0, y: 0, r: 12, help: 'x', part: 1 } as const;
    two.jacks = [
      ...two.jacks,
      { ...jack, id: 'lfo.2', label: 'LFO 2', dir: 'out', signal: 'lfo' },
      { ...jack, id: 'cut.2', label: 'CUTOFF 2', dir: 'in', dest: 'cutoff', amt: 1, add: true },
    ];
    const cables = o.jack == null ? [] : [{ from: o.jack ? 'lfo.2' : 'lfo.tri', to: 'cut.2' }];
    return waveStory(two, two.init, cables, o.wheel ?? 0).stages.find((s) => s.id === id)?.text;
  };

  it("gives a synced LFO the rate it follows, not its own knob's", () => {
    expect(words('move', {})).toContain('0.10 Hz');
    expect(words('move', { sync: 'lfo' })).toMatch(/Channel 2: The LFO is running at 5\.00 Hz/);
  });

  it('puts a cable on the channel it goes into, and names an LFO only as that channel’s own', () => {
    expect(words('move', {}, { jack: 1 })).toMatch(
      /Channel 2: The LFO is running at 0\.10 Hz.*cutoff/
    );
    const across = words('move', {}, { jack: 0 });
    expect(across).toMatch(/Channel 2: The filter cutoff is being moved/);
    expect(across).not.toContain('LFO is running');
  });

  it('says the mod wheel reaches every channel', () => {
    expect(
      words('move', {}, { up: true, wheel: 0.6 })?.match(/mod wheel is up at 60%/g)
    ).toHaveLength(2);
  });

  it('tells what a channel takes from the one before, and describes that one even turned down', () => {
    expect(words('pitch', { sync: 'osc' })).toContain('hard-synced to the channel before it');
    expect(words('pitch', { fm: 1 })).toContain('(FM)');
    expect(words('filter', { cut: 1 })).toContain(
      'the channel before it moves the cutoff'.slice(4)
    );
    expect(words('move', { fm: 1 }, { jack: 1 })).toContain('The channel before it is part of');
    // turned down, it is told of as what drives the next one, never as a sound of its own
    expect(words('shape', { fm: 1 })).toMatch(/^Channel 1: .*not turned up itself.*Channel 2: One/);
    expect(words('filter', { fm: 1 })).toMatch(/^Channel 2: /);
    expect(words('mix', { fm: 1 })).toMatch(/^Channel 2: /);
    expect(words('filter', {})).toMatch(/^Channel 2: /);
  });
});

/** What a stage says for a synth of the registry, its values over the Default patch. */
const says = (
  id: string,
  stage: string,
  over: ControlValues = {},
  cables: [string, string][] = []
) => {
  const def = synth(id);
  const patch = presetState(def);
  return (
    waveStory(
      def,
      { ...patch.values, ...over },
      [...patch.cables, ...cables.map(([from, to]) => ({ from, to }))],
      0
    ).stages.find((s) => s.id === stage)?.text ?? ''
  );
};

describe('waveStory: the filter’s slope (idea #46)', () => {
  const filterOf = (over: Partial<EngineParams['filter']>) => {
    const def = withExtra((p) => ({ ...p, filter: { ...p.filter, type: 'ladder', ...over } }));
    return waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'filter')?.text ?? '';
  };

  it('is 6 dB for each pole the low-pass is taken after, and 24 dB with none named', () => {
    expect(filterOf({ mode: 'lp' })).toContain('The 24 dB filter is low-pass');
    for (const poles of [1, 2, 3, 4] as const)
      expect(filterOf({ mode: 'lp', poles })).toContain(`The ${poles * 6} dB filter is low-pass`);
  });

  it('leaves the low-pass’s poles out of the high-pass, and gives the band-pass no figure', () => {
    expect(filterOf({ mode: 'hp', poles: 2 })).toContain('The 24 dB filter is high-pass');
    expect(filterOf({ mode: 'hp', hpPoles: 1 })).toContain('The 6 dB filter is high-pass');
    expect(filterOf({ mode: 'bp', poles: 4 })).toContain('The filter is band-pass');
  });

  it('gives no figure for a state-variable filter, or one whose slope is not published', () => {
    expect(filterOf({ type: 'svf', mode: 'lp', poles: 4 })).toContain('The filter is low-pass');
    expect(says('jupiter-4', 'filter')).toContain('The filter is low-pass');
  });

  it('gives only a figure the synth’s own routing diagram gives, whatever the panel’s switches say', () => {
    for (const def of SYNTH_DEFS) {
      const slopes = (getSynthRouting(def)?.blocks ?? [])
        .flatMap((b) => b.specs ?? [])
        .filter((s) => /^Slopes?$/.test(s.label))
        .map((s) => s.value)
        .join(' ');
      if (!slopes) continue;
      const { values, cables } = presetState(def);
      const panels = [
        values,
        ...def.controls.flatMap((c) =>
          c.kind === 'enum' && c.module === 'filter'
            ? c.options.map((o) => ({ ...values, [c.id]: o.v }))
            : []
        ),
      ];
      for (const v of panels) {
        const text = waveWords(def, v, cables, 0).find((s) => s.id === 'filter')?.text ?? '';
        const said = /The (\d+) dB filter/.exec(text)?.[1];
        if (said)
          expect(slopes, def.id).toMatch(new RegExp(`\\b${said}\\b|${Number(said) / 6}-pole`));
      }
    }
  });
});

describe('waveStory: the third envelope (idea #48)', () => {
  it('gives the times of envelope 3, not envelope 1’s', () => {
    const def = withExtra((p) => ({
      ...p,
      env3: { a: 0.3, d: 0.4, s: 0.5, r: 0.6 },
      vca: { ...p.vca, envSrc: 'env3' },
    }));
    expect(waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'amp')?.text).toContain(
      'Envelope 3 sets the height of the trace over time: attack 300 ms, decay 400 ms, sustain 50%, release 600 ms.'
    );
  });

  it('reads the MicroFreak’s key gate, which holds while a key is down', () => {
    expect(says('microfreak', 'amp')).toContain(
      'The key gate sets the height of the trace over time: attack 2 ms, decay 10 ms, sustain 100%'
    );
  });
});

describe('waveStory: a source sent on by a routing or a cable (idea #49)', () => {
  it('counts an SH-5 oscillator sent to the band-pass alone, with nothing in the mixer', () => {
    const text = says('sh-5', 'shape', { 'mixer.vco1_dest': 'bpf', 'bpf.level': 10 });
    expect(text).toContain('One source is heard: oscillator 1 is a sawtooth.');
    expect(text).not.toContain('Nothing is reaching');
  });

  it('counts the TEO-5’s second oscillator past the filter', () => {
    expect(
      says('teo-5', 'shape', {
        'osc2.bypass': 'on',
        'osc2.saw': true,
        'mix.osc2': true,
        'mix.osc2Lvl': 100,
      })
    ).toContain('Oscillator 2 is');
  });

  it('lists the controls of an oscillator heard only by its routing, and no figure for its level', () => {
    const def = withExtra((p) => ({
      ...p,
      osc: p.osc.map((o, i) => (i === 1 ? { ...o, level: 0 } : o)),
      routes: [{ src: 'osc2', dst: 'vcaIn', amt: 0.5 }],
    }));
    const story = waveStory(def, def.init, [], 0);
    const pitch = story.stages.find((s) => s.id === 'pitch');
    // at no detune it is one that would be heard if it were moved
    expect(pitch?.zero.map((e) => e.key)).toContain('osc2.detune');
    expect(story.stages.find((s) => s.id === 'mix')?.text).not.toContain('scillator 2');
  });

  it('names what knocks a filter with nothing else in it', () => {
    expect(says('neutron', 'shape', {}, [['j.env2', 'j.vcfIn']])).toBe(
      'No oscillator or noise is heard. What you see is the filter, knocked by Envelope 2.'
    );
  });

  it('leaves the mixer out when a cable takes the place of its wire to the filter', () => {
    const text = says('model-15', 'shape', {}, [['j.white', 'j.filter_in']]);
    expect(text).toContain('White noise is what you hear');
    expect(text).not.toContain('scillator 1');
  });
});

describe('waveStory: a synth of several voices', () => {
  it('tells the CS-80’s two channels apart, and leaves out one turned right down', () => {
    expect(says('cs-80', 'shape')).toMatch(/^Channel I: One source/);
    const both = says('cs-80', 'filter', { 'mix.mix': 5, 'ch2.lpf': 0 });
    expect(both).toContain('Channel I: The filter is low-pass');
    expect(both).toContain('Channel II: The filter is low-pass');
  });

  it('names the 2-XM’s modules and leaves out the controls of one that is not heard', () => {
    expect(says('2-xm', 'filter')).toMatch(/^XM1: /);
    const def = synth('2-xm');
    const keys = waveStory(def, presetState(def).values, [], 0).stages.flatMap((s) =>
      s.on.map((e) => e.key)
    );
    expect(keys).toContain('xm1_vcf.frequency');
    expect(keys).not.toContain('xm2_vcf.frequency');
  });
});

describe('waveStory: a sound path of its own', () => {
  it('says nothing of the fixed voice, and marks no cutoff, on the System 55 and the Easel', () => {
    for (const id of ['system-55', 'buchla-easel', 'solar-42n', 'labyrinth']) {
      const def = synth(id);
      const { values, cables } = presetState(def);
      const story = waveStory(def, values, cables, 0);
      expect(story.stages.map((s) => s.id).filter((s) => s !== 'level' && s !== 'dirt')).toEqual(
        []
      );
      expect(story.cutoff).toBeNull();
    }
  });

  it('gives the VCS3’s trapezoid its own times', () => {
    expect(says('syntrx-ii', 'amp')).toContain('held at the top for');
  });
});

describe('waveStory: says only what is heard (t-439)', () => {
  /** A stage with the panel's own cables off, and these in. */
  const alone = (id: string, stage: string, over: ControlValues, cables: [string, string][]) => {
    const def = synth(id);
    return (
      waveStory(
        def,
        { ...presetState(def).values, ...over },
        cables.map(([from, to]) => ({ from, to })),
        0
      ).stages.find((s) => s.id === stage)?.text ?? ''
    );
  };

  it('reads the DFAM’s noise from its own knob, and from a cable that raises it', () => {
    for (const id of ['dfam', 'edge']) {
      expect(says(id, 'shape', { 'mix.noise': 0 })).not.toContain('noise');
      expect(says(id, 'mix', { 'mix.noise': 0 })).not.toContain('noise');
      const up = says(id, 'mix', { 'mix.noise': 5 });
      expect(up).toContain('noise at ');
      expect(up).not.toContain('noise at 100%');
      expect(says(id, 'shape', { 'mix.noise': 0 }, [['j.pitch_out', 'j.noise_level']])).toContain(
        'noise is mixed in'
      );
    }
  });

  it('hears a keyboard cable as following the keys, and compares fixed notes as they are', () => {
    expect(says('ems-vcs3', 'pitch')).not.toContain('ignores the keyboard');
    const out: [string, string][] = [
      ['r.osc1sine', 'c.out1'],
      ['r.osc2tri', 'c.out1'],
    ];
    const levels = { 'osc1.sine': 8, 'osc2.tri': 8, 'osc1.freq': 5 };
    const apart = alone('ems-vcs3', 'pitch', { ...levels, 'osc2.freq': 6 }, out);
    expect(apart).toContain('ignore the keyboard');
    expect(apart).toContain('so those parts stay put');
    expect(apart).not.toContain('same pitch');
    expect(alone('ems-vcs3', 'pitch', { ...levels, 'osc2.freq': 5 }, out)).toContain('same pitch');
    // one on the keys and one off them have no fixed gap between them
    const mixed = alone('ems-vcs3', 'pitch', { ...levels, 'osc2.freq': 5, 'in.ch1': 4.94 }, [
      ...out,
      ['r.in1', 'c.osc1'],
    ]);
    expect(mixed).toContain('scillator 2 ignores the keyboard');
    expect(mixed).toContain('that part of the trace stays put');
    expect(mixed).not.toMatch(/same pitch|span/);
  });

  it('says multiplied, not added, of two oscillators heard only through the ring modulator', () => {
    const ring = { 'vco2.wave': 'ring', 'mix.vco1': 0, 'mix.vco2': 8 };
    const only = says('k2', 'shape', ring);
    expect(only).toContain('are multiplied in the ring modulator');
    expect(only).not.toMatch(/added together|heard together|is their sum/);
    expect(says('k2', 'pitch', ring)).not.toMatch(/add up to|add into/);
    // with one of them in the mixer too, both are said
    const both = says('k2', 'shape', { ...ring, 'mix.vco1': 8 });
    expect(both).toContain('One source is in the mixer');
    expect(both).toContain('The ring modulator multiplies');
  });

  it('leaves the 0-COAST’s overtones out while OVERTONE’s way into the balance is shut', () => {
    expect(says('0-coast', 'shape')).toContain('One source');
    expect(says('0-coast', 'pitch')).not.toContain('hard-synced');
    expect(says('0-coast', 'shape', { 'balance.amount': 5 })).toContain('wo sources');
  });

  it('names the MOTOR’s cross modulation when it rings', () => {
    const ring = { 'xmod.mode': 'ring', 'xmod.depth': 80 };
    expect(says('motor-synth-mkii', 'shape', ring)).toContain(
      'The motor is multiplied by Voice 2’s motor'
    );
    expect(says('motor-synth-mkii', 'shape', { ...ring, 'xmod.depth': 0 })).not.toContain(
      'multiplied'
    );
  });

  it('says a sample and hold has had a sound that goes through it', () => {
    const text = alone(
      'syntrx-ii',
      'shape',
      { 'osc2.saw': 7, 'snh.select': 'snh', 'snh.level': 7 },
      [
        ['r.osc2', 'c.sh'],
        ['r.osc3sh', 'c.out1'],
      ]
    );
    expect(text).toContain('once the sample and hold has had it');
  });

  it('calls pink noise pink', () => {
    expect(says('model-15', 'shape', {}, [['j.pink', 'j.filter_in']])).toContain('Pink noise');
    expect(says('model-15', 'shape', {}, [['j.white', 'j.filter_in']])).toContain('White noise');
  });

  it('says the filter has had the sound only where it has', () => {
    const vcs3 = says('ems-vcs3', 'shape');
    expect(vcs3).toContain('Its shape is what you see');
    expect(vcs3).not.toContain('the filter');
    expect(says('crema', 'shape')).not.toContain('the filter');
    expect(says('crema', 'mix')).not.toContain('reaches the filter');
    // the MULTI ENGINE sent round the filter
    const post = { 'mix.vco1': 0, 'mix.vco2': 0, 'mix.multi': 1023, 'multi.routing': 'post' };
    expect(says('minilogue-xd', 'shape', post)).toContain('once the amplifier has had it');
    expect(says('minilogue-xd', 'filter', post)).toBe('');
    expect(says('model-d', 'shape')).toContain('the filter and the amplifier have had it');
  });

  it('leaves out an oscillator a balance is turned right away from', () => {
    const def = withExtra((p) => ({
      ...p,
      osc: p.osc.map((o, i) => (i === 1 ? { ...o, level: 1e-17 } : o)),
    }));
    const text = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'shape')?.text;
    expect(text).toContain('One source');
  });

  it('names what a cable brings in where nothing else is heard', () => {
    const text = says('0-coast', 'shape', { 'balance.amount': 0 }, [
      ['j.slope_out', 'j.balance_in'],
    ]);
    expect(text).toContain('What you see is ');
    expect(text).not.toContain('the external input');
  });

  it('counts the upper key of two as the keyboard, and compares it with the lower on one key', () => {
    const over = { 'mixer.gen1': 5, 'mixer.gen2': 5, 'gen2.detune': 0.4 };
    for (const voices of ['1', '2']) {
      const text = says('polivoks', 'pitch', { ...over, 'kbd.voices': voices });
      expect(text).not.toContain('the keyboard');
      expect(text).toContain('cents apart');
      expect(text.startsWith('With one key held, ')).toBe(voices === '2');
    }
  });

  it('reads the 0-COAST’s BALANCE as the level of its two sources', () => {
    const at = (amount: number, cables: [string, string][] = []) => ({
      shape: alone('0-coast', 'shape', { 'balance.amount': amount }, cables),
      mix: alone('0-coast', 'mix', { 'balance.amount': amount }, cables),
    });
    expect(at(5).mix).toContain('The triangle (FUND) at 50% and the overtones (OVRTN) at 50%');
    expect(at(10).mix).toContain('The overtones (OVRTN) at 100%');
    expect(at(10).shape).not.toContain('FUND');
    expect(at(0).shape).not.toContain('OVRTN');
    // a voltage at BALANCE CV moves it, so both can be heard wherever the knob is
    expect(at(10, [['j.slope_out', 'j.balance_cv']]).shape).toContain('FUND');
  });

  it('calls the 0-COAST’s low-pass gate by its name, and never a filter', () => {
    const text = (over: ControlValues, cables: [string, string][] = []) => {
      const stages = ['shape', 'pitch', 'mix', 'filter', 'amp', 'move'];
      return stages.map((stage) => alone('0-coast', stage, over, cables)).join(' ');
    };
    const one = text({ 'balance.amount': 10 });
    expect(one).toContain('once DYNAMICS has had it');
    expect(one).toContain('reaches DYNAMICS');
    expect(one).toContain('CONTOUR makes the sound louder and brighter together.');
    expect(one).toContain('Loudness and brightness are being moved');
    expect(one).not.toMatch(/filter|amplifier/);
    // a cable at DYNAMICS CV takes CONTOUR's place
    expect(text({}, [['j.slope_out', 'j.dynamics_cv']])).not.toContain('CONTOUR');
  });

  it('says a synced oscillator is cut off only away from its master’s pitch', () => {
    expect(says('0-coast', 'pitch', { 'balance.amount': 5 })).toBe(
      'Every oscillator is on the same pitch, so their shapes line up and add into one steady wave. The overtones are made from the same oscillator as the triangle, so they always share its pitch.'
    );
    const synced = (semi: number) => {
      const def = withExtra((p) => ({
        ...p,
        osc: p.osc.map((o, i) => ({ ...o, level: 0.5, semi: i && semi, syncTo: i ? 0 : -1 })),
      }));
      return waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'pitch')?.text;
    };
    expect(synced(7)).toContain('hard-synced');
    expect(synced(0)).not.toContain('hard-synced');
  });

  it('gives no level above 100%', () => {
    const def = withExtra((p) => ({ ...p, osc: p.osc.map((o) => ({ ...o, level: 1.6 })) }));
    const mix = waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'mix')?.text;
    expect(mix).toContain('at 100%');
    expect(mix).not.toContain('160%');
  });

  it('does not say noise is all there is while the filter rings as well', () => {
    const at = (res: number) => {
      const def = withExtra((p) => ({
        ...p,
        ext: { level: 0 },
        filter: { ...p.filter, res },
      }));
      return waveStory(def, { ...def.init, 'mix.osc1': 0, 'mix.noise': 5 }, [], 0).stages.find(
        (s) => s.id === 'shape'
      )?.text;
    };
    expect(at(0.9)).toContain('is what you hear');
    expect(at(1)).not.toContain('is what you hear');
  });

  it('says a synth in POLY gives each key one oscillator, not the sum of them', () => {
    const poly = (stage: string) => says('poly-d', stage, { 'voice.mode': 'poly' });
    const mono = (stage: string) => says('poly-d', stage, { 'voice.mode': 'mono' });
    expect(mono('shape')).toContain('added together');
    expect(mono('mix')).toContain('squashed flat');
    expect(poly('shape')).toContain('each key you hold takes one of them in turn');
    expect(poly('shape')).not.toContain('added together');
    expect(poly('pitch')).not.toMatch(/same pitch|span|apart/);
    expect(poly('mix')).not.toContain('squashed flat');
    // off the keyboard, Oscillator 4 is no part of the turn
    expect(says('poly-d', 'shape', { 'voice.mode': 'poly', 'osc4.kbd': false })).toMatch(
      /^Three oscillators are up.*Oscillator 4 is a sawtooth, and sounds under every key\.$/
    );
    // the ring modulator hears both of its oscillators, whichever the key took
    const ring = says('d-mini', 'shape', { 'voice.mode': 'ringPoly' });
    expect(ring).toContain('multiplied in the ring modulator');
    expect(ring).toContain('sets the pitch of one of them in turn');
  });

  it('gives no gap between two oscillators where something else moves one of them', () => {
    const with2 = (routes: EngineParams['routes']) => {
      const def = withExtra((p) => ({
        ...p,
        osc: p.osc.map((o) => ({ ...o, level: 0.5, semi: 0 })),
        routes,
      }));
      return waveStory(def, def.init, [], 0).stages.find((s) => s.id === 'pitch')?.text ?? '';
    };
    expect(with2([])).toContain('same pitch');
    expect(with2([{ src: 'joyX', dst: 'pitch1', amt: 3 }])).not.toMatch(/same pitch|span|apart/);
    // a drift too small to see leaves it true
    expect(with2([{ src: 'sh', dst: 'pitch1', amt: 0.05 }])).toContain('same pitch');
    // what moves them all leaves the gap as it is, and a steady voltage is part of it
    expect(with2([{ src: 'lfo', dst: 'pitchAll', amt: 3 }])).toContain('same pitch');
    expect(with2([{ src: 'one', dst: 'pitch1', amt: 7 }])).toContain('7 semitones');
  });
});
