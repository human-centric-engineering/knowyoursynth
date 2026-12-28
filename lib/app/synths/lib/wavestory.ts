// Why the oscilloscope trace looks the way it does: the voice as the panel has it set now, and which controls
// shape which part of the picture.
//
// Nothing here is written per synth. The words are read back from the EngineParams that `toEngine()` produces,
// and the attribution is worked out the same way the sound map works it out: move one control, turn the panel into
// EngineParams again, and see which parameters changed. A control whose every move leaves the parameters alone is
// not part of this picture; a control whose every move only switches something on from nothing is not in it yet.
//
// Transliterated from the prototype file `src/lib/wavestory.js` (decision D3).
import {
  cablesToEngine,
  cleanLabel,
  displayName,
  formatValue,
  jackMap,
  type CableLike,
} from '@/lib/app/synths/lib/patch';
import { BUILTIN_NORMALS } from '@/lib/app/synths/audio/dsp-core';
import { sigName } from '@/lib/app/synths/lib/explain';
import { ROUTING_FLOOR } from '@/lib/app/synths/lib/routing';
import { channelsOf, turnedUp } from '@/lib/app/synths/lib/channels';
import { NUDGE, WHEEL, onlyFromZero } from '@/lib/app/synths/lib/soundmap';
import type {
  ChainParams,
  ChannelsParams,
  Control,
  ControlValue,
  ControlValues,
  DualParams,
  EngineParams,
  EnvParams,
  NormalSource,
  OscParams,
  MatriarchParams,
  ProtonParams,
  SynthDef,
  SynthModule,
  TrapParams,
} from '@/lib/app/synths/contract';

const round = (x: number) => Math.round(x * 1000) / 1000;

/** Turned up: above the floor the signal diagram counts from, which a balance turned right over leaves a trace under. */
const up = (level: number | undefined): boolean => (level ?? 0) > ROUTING_FLOOR;

/** EngineParams with the routings and cables keyed by what they connect (see `engineOf`). */
type StoryParams = Omit<
  EngineParams,
  'routes' | 'cables' | 'volume' | 'channels' | 'layer' | 'layer2' | 'dual'
> & {
  volume?: number;
  routes: Record<string, number>;
  cables: Record<string, number>;
  /** The inputs whose own wiring a cable has replaced. */
  cut: Record<string, true>;
  /** How a synth of two modules shares its keys between them and mixes them. */
  dual?: Omit<DualParams, 'b'>;
  /** How a synth of several channels deals out its keys and places each channel. */
  channels?: Omit<ChannelsParams, 'rest'>;
  /** Its voices after the first: a channel, the second module or a layer, each with its own settings. */
  chans?: StoryParams[];
  /** What such a channel takes from the one before it. */
  chain?: ChainParams;
};

/** Panel state → EngineParams, exactly as the app does it for the live voice. */
function engineOf(
  def: SynthDef,
  values: ControlValues,
  cables: CableLike[],
  wheel: number
): StoryParams {
  const patched = Object.fromEntries(
    cables.flatMap((c) => [
      [c.to, true],
      [c.from, true],
    ])
  );
  const full = def.toEngine(values, { wheel, patched });
  const { channels, dual, layer, layer2, ...p } = full;
  const wires = cablesToEngine(def, cables, values);
  /** The cables into voice `k`; one from another voice is named for it, as it is not this one's own LFO. */
  const into = (k: number) => {
    const own = wires.filter((c) => (c.dp || 0) === k);
    return {
      cables: keyed(
        own.map((c) => ((c.sp || 0) === k ? c : { ...c, src: `ch${(c.sp || 0) + 1}:${c.src}` }))
      ),
      cut: cutBy(own),
    };
  };
  const voice = (v: Omit<EngineParams, 'volume' | 'channels' | 'dual'>, k: number): StoryParams => {
    const { layer: _l, layer2: _l2, ...own } = v;
    return { ...own, routes: keyed(v.routes), ...into(k) };
  };
  // the voices after the first; no cable reaches a layer
  const more = channels
    ? channelsOf({ ...full, wheel })
        .slice(1)
        .map((c, i) => voice(c, i + 1))
    : dual
      ? [voice({ ...dual.b, wheel }, 1)]
      : [layer, layer2].flatMap((l, i) => (l ? [voice({ ...l, wheel }, i + 1)] : []));
  // Routings go in keyed by what they connect, not by their place in the list: a depth knob brought up from zero adds
  // a routing, and as a list that shifted every later entry along, which read as a change to all of them.
  return {
    ...p,
    wheel,
    routes: keyed(p.routes),
    ...(channels || dual ? into(0) : { cables: keyed(wires), cut: cutBy(wires) }),
    ...(channels && {
      channels: {
        assign: channels.assign,
        pairs: channels.pairs,
        memory: channels.memory,
        pan: channels.pan,
      },
    }),
    ...(dual && {
      dual: { assign: dual.assign, split: dual.split, level: dual.level, pan: dual.pan },
    }),
    ...(more.length > 0 && { chans: more }),
  };
}

/** The inputs these cables take over: one with `add` is mixed with what is wired there already. */
const cutBy = (list: { dst: string; add?: boolean }[]): Record<string, true> =>
  Object.fromEntries(list.filter((c) => !c.add).map((c) => [c.dst, true as const]));

/** [{ src, dst, amt }] → { 'src>dst': total depth }. Two routings of the same pair add up, as they do in the engine. */
function keyed(
  list: { src: string; dst: string; amt: number }[] | undefined
): Record<string, number> {
  const out: Record<string, number> = {};
  (list || []).forEach((r) => {
    const k = `${r.src}>${r.dst}`;
    out[k] = (out[k] || 0) + (r.amt || 0);
  });
  return out;
}

// ── which part of the picture each engine parameter belongs to ───────────────
// In signal-chain order: sources, then what the filter does to them, then the shape of each note, then movement.

export type StageId =
  'shape' | 'pitch' | 'width' | 'mix' | 'filter' | 'amp' | 'move' | 'dirt' | 'level' | 'other';

const STAGES: [StageId, string, string[]][] = [
  [
    'shape',
    'The shape itself',
    [
      'osc.mix',
      'osc.morph',
      'osc.syncTo',
      'noise.color',
      'noise.tone',
      'ring',
      'chain.sync',
      'chain.fm',
      'proton.fold',
    ],
  ],
  [
    'pitch',
    'How often it repeats',
    [
      'osc.semi',
      'osc.syncWeak',
      'osc.kbd',
      'osc.fixedNote',
      'tune',
      'glide',
      'paraphonic',
      'oscAssign',
      'duo',
      'poly',
      'channels.assign',
      'channels.pairs',
      'channels.memory',
      'arp',
      'drift',
    ],
  ],
  ['width', 'Pulse width', ['osc.pw']],
  [
    'mix',
    'How much of each source',
    [
      'osc.level',
      'osc.subLevel',
      'noise.level',
      'noise.gain',
      'ext.level',
      'preamp',
      'dual.level',
      'proton.noise',
      'proton.ext',
      'matriarch.mix',
    ],
  ],
  [
    'filter',
    'What the filter takes off',
    [
      'filter',
      'hpf',
      'bpf',
      'post',
      'chain.cut',
      'proton.mix',
      'proton.vcf.mode',
      'proton.vcf.cutoff',
      'proton.vcf.res',
      'proton.vcf.env',
      'proton.vcf.soft',
      'proton.vcf.key',
      'matriarch.mode',
      'matriarch.cutoff',
      'matriarch.spacing',
      'matriarch.res',
      'matriarch.env',
      'matriarch.kbd',
    ],
  ],
  [
    'amp',
    'Swell and fall of each note',
    ['env1', 'env2', 'env3', 'trap', 'vca', 'trig', 'proton.bias', 'matriarch.vca'],
  ],
  [
    'move',
    'Movement while you watch',
    [
      'lfo',
      'lfo2',
      'lfo3',
      'routes',
      'cables',
      'cut',
      'normals',
      'wheel',
      'sh',
      'slew',
      'att',
      'envf',
      'chain.phase',
      'proton.vcf.mod',
      'proton.link',
      'proton.asr',
      'proton.cvMix',
      'matriarch.att',
    ],
  ],
  [
    'dirt',
    'Overdrive, chorus, echo and reverb',
    ['od', 'delay', 'rev', 'chorus', 'matriarch.delay'],
  ],
  ['level', 'Overall height', ['volume', 'a440', 'channels.pan', 'dual.pan']],
  ['other', 'Elsewhere in the voice', []],
];

/**
 * `osc.0.mix.saw` → `osc.mix.saw`: the index of an oscillator does not change which part of the picture it is, nor does
 * the channel it is in (`chans.1.osc.0.mix.saw`).
 */
const strip = (path: string) =>
  path
    .replace(/^chans\.\d+\./, '')
    .split('.')
    .filter((s) => !/^\d+$/.test(s))
    .join('.');

function stageOf(path: string): StageId {
  const p = strip(path);
  for (const [id, , prefixes] of STAGES) {
    if (prefixes.some((x) => p === x || p.startsWith(`${x}.`))) return id;
  }
  return 'other';
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

/** Every leaf parameter that differs between two EngineParams, as dotted paths. */
function diffPaths(a: unknown, b: unknown, prefix: string, out: Set<string>): void {
  if (a === b) return;
  if (!isObj(a) || !isObj(b)) {
    out.add(prefix);
    return;
  }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) diffPaths(a[k], b[k], prefix ? `${prefix}.${k}` : k, out);
}

// A parameter that nothing can hear as the panel stands, because the part it belongs to is turned down or switched
// off: a control that changes only these is not shaping anything you can see. This is the cheap half of the test —
// the panel's "Dim unused parts" does the thorough one, by listening.
const GATES: [string[], (p: StoryParams) => boolean][] = [
  [['noise.color', 'noise.tone'], (p) => !(up(p.noise?.level) || reads(p, ['noise', 'pink']))],
  [['od.drive', 'od.tone', 'od.level'], (p) => !(p.od && p.od.on)],
  [['delay.time', 'delay.fb', 'delay.mix'], (p) => !(p.delay && p.delay.on)],
  [['rev.mix', 'rev.decay', 'rev.damp'], (p) => !(p.rev && p.rev.on)],
];

/** True if this parameter belongs to a source or a unit that is off, so changing it cannot show on the trace. */
function gated(path: string, p: StoryParams): boolean {
  const c = /^chans\.(\d+)\.(.*)/.exec(path);
  if (c) {
    const own = p.chans?.[Number(c[1])];
    if (!own) return false;
    return (c[2] !== 'vca.gain' && !voiceOn(p, Number(c[1]) + 1)) || gated(c[2], own);
  }
  if (p.proton) return ptnGated(path, p, p.proton);
  if (p.matriarch && mtGated(path, p, p.matriarch)) return true;
  const m = /^osc\.(\d+)\.(mix|pw|semi|kbd|fixedNote|syncTo|syncWeak)/.exec(path);
  if (m) {
    const i = Number(m[1]);
    const o = (p.osc || [])[i];
    // one at level 0 still counts when a routing or a cable takes its signal, to be heard or to move something
    return !o || !(inMixer(p, i) || o.subLevel || oscRead(p, i));
  }
  const q = strip(path);
  return GATES.some(
    ([leaves, off]) => leaves.some((x) => q === x || q.startsWith(`${x}.`)) && off(p)
  );
}

// ── the words ───────────────────────────────────────────────────────────────

const WAVES = [
  'saw',
  'rsaw',
  'pulse',
  'tri',
  'shark',
  'sine',
  'tmod',
  'notch',
  'ssaw',
  'fbk',
  'tfold',
  'sfold',
  'fnoise',
  'ovt',
  'mnoise',
  'vpm',
  'macro',
  'sub',
] as const;
const WAVE_WORD: Record<string, string> = {
  saw: 'a sawtooth',
  rsaw: 'a reverse sawtooth',
  tri: 'a triangle',
  shark: 'a triangle-saw',
  sine: 'a sine',
  tmod: 'a tone-modulated wave',
  notch: 'a square with a gap in each half',
  ssaw: 'a stack of detuned sawtooths',
  fbk: 'a sawtooth with one harmonic fed back',
  tfold: 'a folded triangle',
  sfold: 'a folded sawtooth',
  fnoise: 'noise tuned by a filter',
  ovt: 'a triangle with an added harmonic',
  mnoise: 'filtered noise',
  vpm: 'a phase-modulated wave',
  macro: 'a wave from its digital model',
  sub: 'a square an octave below',
};
/** A shaped wave with its shaping at nothing is the plain one it starts from. */
const waveWord = (k: string, o: OscParams): string => {
  if (k === 'pulse') return pulseWord(o.pw);
  if (k === 'tfold' && !o.fold) return WAVE_WORD.tri;
  if ((k === 'sfold' && !o.fold) || (k === 'fbk' && !o.fbAmt) || (k === 'ssaw' && !o.ssMix))
    return WAVE_WORD.saw;
  return WAVE_WORD[k];
};
const pulseWord = (pw: number | undefined) =>
  Math.abs((pw == null ? 0.5 : pw) - 0.5) < 0.02 ? 'a square' : 'a pulse';

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const count = (n: number) => COUNT[n] || String(n);
/** Each bit is a sentence of its own, and some of them start with a name the SynthDef supplied in lower case. */
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const sentences = (bits: (string | false | null | undefined)[]) =>
  bits
    .filter((b): b is string => !!b)
    .map(cap)
    .join(' ');

const hz = (f: number) =>
  f >= 1000 ? `${(f / 1000).toFixed(f < 10000 ? 2 : 1)} kHz` : `${Math.round(f)} Hz`;
const secs = (s: number) =>
  s < 0.01
    ? `${Math.round(s * 1000)} ms`
    : s < 1
      ? `${Math.round(s * 1000)} ms`
      : `${s.toFixed(2)} s`;
const pct = (x: number) => `${Math.round(x * 100)}%`;
const list = (xs: string[]) =>
  xs.length < 2 ? xs[0] || '' : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
const cents = (semi: number) => `${Math.round(Math.abs(semi) * 100)} cents`;

const oscName = (def: SynthDef, i: number) =>
  (def.signalNames && def.signalNames[`osc${i + 1}`]) || `oscillator ${i + 1}`;
const envName = (def: SynthDef, key: string) =>
  (def.signalNames && def.signalNames[key]) || `envelope ${/^env([123])/.exec(key)?.[1] ?? '1'}`;

/** A morphing oscillator (EngineParams `osc.morph`, the Kobol's WAVEFORM knob) at position m, in words. */
const morphWord = (m: number) =>
  m < 0.08
    ? 'a triangle wave'
    : m < 0.42
      ? 'a lopsided ramp, part way from triangle to sawtooth'
      : m < 0.58
        ? 'a sawtooth wave'
        : m < 0.64
          ? 'part way from sawtooth to square'
          : m < 0.7
            ? 'a square wave'
            : 'a narrowing pulse wave';

interface Source {
  i: number;
  o: OscParams;
  name: string;
  waves: string[];
  words: string[];
  /** Heard by a path of its own (a routing or a cable), not through the mixer. */
  direct?: boolean;
}

// ── what is heard ───────────────────────────────────────────────────────────
// The fixed voice's sound path followed back from the output, through the wiring inside it, the panel's routings and
// the cables, as the engine connects them (`compile()` in the dsp core).

/** The most a voltage that adds to attenuator 1's knob (`att1Add`) can open it. */
const att1Most = (p: StoryParams): number =>
  Math.min(
    1,
    Object.entries({ ...p.routes, ...p.cables }).reduce(
      (sum, [k, amt]) => (p.att1Add && k.endsWith('>att1CV') ? sum + Math.abs(amt) : sum),
      p.att?.[0] ?? 1
    )
  );
/** What an attenuator lets through of its input: `p.att`, all of it where the synth has none to set. */
const passed = (p: StoryParams, sig: string): number =>
  p.matriarch && /^mtAtt\d$/.test(sig)
    ? Number(mtAttPasses(p, p.matriarch, Number(sig.slice(-1))))
    : sig === 'att1'
      ? p.att1Add
        ? att1Most(p)
        : (p.att?.[0] ?? 1)
      : sig === 'att2'
        ? (p.att?.[1] ?? 1)
        : 1;

/** What reaches input `dst`, and how much of it: every source with some depth. */
function feeds(p: StoryParams, dst: string): [src: string, amt: number][] {
  const n: NormalSource | undefined = { ...BUILTIN_NORMALS, ...p.normals }[dst];
  const wired: [string, number][] =
    !n || p.cut[dst] ? [] : typeof n === 'string' ? [[n, 1]] : [[n[0], n[1]]];
  const sent = [p.routes, p.cables].flatMap((m) =>
    Object.entries(m).flatMap(([k, amt]): [string, number][] =>
      k.endsWith(`>${dst}`) ? [[k.split('>')[0], amt]] : []
    )
  );
  return [...wired, ...sent]
    .map(([src, amt]): [string, number] => [src, amt * passed(p, src)])
    .filter(([, amt]) => amt);
}
const into = (p: StoryParams, dst: string): string[] => feeds(p, dst).map(([src]) => src);

/** The inputs each part of the sound path is made from. */
const FEEDS: Record<string, readonly string[] | undefined> = {
  out: ['delayIn'],
  vca: ['vcaIn'],
  od: ['odIn'],
  vcf1: ['vcfIn', 'vcfBpIn', 'vcfHpIn'],
  vcf2: ['vcfIn', 'vcfBpIn', 'vcfHpIn'],
  vcfHp: ['vcfIn'],
  bpf: ['bpfIn'],
  hp6: ['hp6In'],
  preamp: ['preampIn'],
  rev: ['revIn'],
  ring: ['ringA', 'ringB'],
  att1: ['att1In'],
  att2: ['att2In'],
  slew: ['slewIn'],
  sum1: ['sum1A', 'sum1B'],
  sum2: ['sum2A', 'sum2B'],
  invert: ['invertIn'],
  mult: ['multIn'],
  inv1: ['inv1In', 'inv1A', 'inv1B'],
  inv2: ['inv2In', 'inv2A'],
  inv10: ['inv10In'],
  esw: ['eswA', 'eswB'],
  sh: ['shIn'],
};

/** What the parts of the Matriarch's own sound path are made from: a mixer channel counts while it is up. */
function mtFeeds(p: StoryParams, q: MatriarchParams, sig: string): string[] | undefined {
  const n = sig.slice(-1);
  switch (sig) {
    case 'mixer':
      return [
        ...q.mix.osc.flatMap((x, i) => (up(x) ? [`mtMix${i + 1}`] : [])),
        ...(up(q.mix.noise) ? ['mtNoise'] : []),
      ];
    case 'vcf1':
    case 'vcf2':
      return [`mtVcf${n}In`];
    case 'mtVca1':
    case 'mtVca2':
      return [`mtVca${n}In`];
    case 'mtDly1':
    case 'mtDly2':
      return q.delay.pingPong ? ['mtDly1In', 'mtDly2In'] : [`mtDly${n}In`];
    case 'mtAtt1':
    case 'mtAtt2':
    case 'mtAtt3':
      return up(Math.abs(mtAttOpen(p, q, Number(n)))) ? [`mtAtt${n}In`, `mtAtt${n}Cv`] : [];
    default:
      return undefined;
  }
}
/** What one of its attenuators lets through: its knob, or all of it with a cable moving it. */
const mtAttOpen = (p: StoryParams, q: MatriarchParams, n: number): number =>
  mtMoved(p, n) ? 1 : q.att[n - 1];
const mtMoved = (p: StoryParams, n: number): boolean =>
  Object.keys(p.cables).some((k) => k.endsWith(`>mtAtt${n}Cv`));
/** Whether Attenuator 1 adds into Attenuator 2: until a cable leaves its own OUTPUT. */
const mtJoined = (p: StoryParams): boolean =>
  !Object.keys(p.cables).some((k) => k.startsWith('mtAtt1>'));
const mtAttPasses = (p: StoryParams, q: MatriarchParams, n: number): boolean =>
  mtAttOpen(p, q, n) !== 0 || (n === 2 && mtJoined(p) && mtAttOpen(p, q, 1) !== 0);
/** The voltages out of attenuator `n`, −1..1 of each: its input times its knob and CV IN together. */
function mtAttVolts(
  p: StoryParams,
  q: MatriarchParams,
  n: number,
  seen: string[]
): Map<string, number> {
  const all = new Map<string, number>();
  const add = (m: Map<string, number>, by: number) =>
    m.forEach((x, src) => all.set(src, (all.get(src) ?? 0) + x * by));
  const input = volts(p, `mtAtt${n}In`, seen);
  const moved = mtMoved(p, n);
  // with nothing patched in, a steady voltage times the CV is the CV
  const steady = [...input.keys()].every((src) => src === 'one');
  const cv = moved ? volts(p, `mtAtt${n}Cv`, seen) : new Map<string, number>();
  const still = [...cv.keys()].every((src) => src === 'one');
  // knob and any steady voltage in CV IN set it together, never past full; anything else there may open it all the way
  const open = Math.max(-1, Math.min(1, q.att[n - 1] + (cv.get('one') ?? 0)));
  add(input, still || steady ? open : 1);
  cv.delete('one');
  if (steady) add(cv, input.get('one') ?? 0);
  if (n === 2 && mtJoined(p)) add(mtAttVolts(p, q, 1, [...seen, 'mtAtt1']), 1);
  for (const [src, x] of all) if (!x) all.delete(src);
  return all;
}

/** What some parts do to a voltage on its way through: the inputs each sums, and which way up it comes out. */
const CV_THROUGH: Record<string, [inputs: string[], sign: 1 | -1] | undefined> = {
  att1: [['att1In'], 1],
  att2: [['att2In'], 1],
  mult: [['multIn'], 1],
  slew: [['slewIn'], 1],
  sum1: [['sum1A', 'sum1B'], 1],
  sum2: [['sum2A', 'sum2B'], 1],
  invert: [['invertIn'], -1],
  inv1: [['inv1In', 'inv1A', 'inv1B'], -1],
  inv2: [['inv2In', 'inv2A'], -1],
};
/** The voltages at input `dst` where they start, and how much of each arrives. The wheel at rest sends none. */
function volts(p: StoryParams, dst: string, seen: string[] = []): Map<string, number> {
  const all = new Map<string, number>();
  const add = (src: string, amt: number) => all.set(src, (all.get(src) ?? 0) + amt);
  for (const [src, amt] of feeds(p, dst)) {
    if (p.matriarch && /^mtAtt\d$/.test(src)) {
      if (!seen.includes(src))
        mtAttVolts(p, p.matriarch, Number(src.slice(-1)), [...seen, src]).forEach((x, from) =>
          add(from, x * amt)
        );
      continue;
    }
    const through = seen.includes(src) ? undefined : CV_THROUGH[src];
    if (through)
      for (const d of through[0])
        volts(p, d, [...seen, src]).forEach((x, from) => add(from, x * amt * through[1]));
    else if (src !== 'wheel' || p.wheel) add(src, amt);
  }
  return all;
}

/** The pitch of the keys, whichever key it is of: `kbd2` is the highest held on a synth of two notes. */
const isKeys = (sig: string): boolean => /^(ch\d+:)?kbd2?$/.test(sig);

/**
 * How much of oscillator `i` the mixer gets, a steady voltage at its level included (the 0-COAST's BALANCE is one), and
 * whether something else moves it.
 */
function levelOf(p: StoryParams, i: number): { at: number; moved: boolean } {
  // on the Matriarch, the channels it is wired or patched to
  if (p.matriarch)
    return {
      at: p.matriarch.mix.osc.reduce(
        (sum, x, k) => (into(p, `mtMix${k + 1}`).includes(`osc${i + 1}`) ? sum + x : sum),
        into(p, 'mtNoise').includes(`osc${i + 1}`) ? p.matriarch.mix.noise : 0
      ),
      moved: false,
    };
  const { level } = p.osc[i];
  if (i > 1) return { at: level, moved: false };
  const cv = volts(p, `lvl${i + 1}`);
  return {
    at: Math.max(0, level + (cv.get('one') ?? 0)),
    moved: [...cv].some(([src, amt]) => src !== 'one' && Math.abs(amt) > ROUTING_FLOOR),
  };
}
const inMixer = (p: StoryParams, i: number): boolean => {
  const { at, moved } = levelOf(p, i);
  return up(at) || moved;
};

/** The DFAM's NOISE / EXT channel: a level above nothing, or a cable to raise it. */
const dfamUp = (p: StoryParams): boolean => up(p.dfam?.noise) || into(p, 'dfmNzLvl').length > 0;

/** Every signal these are made from, themselves included, without going back through any of `stop`. */
function back(p: StoryParams, from: string[], stop: readonly string[] = []): Set<string> {
  const seen = new Set<string>();
  const walk = (sig: string): void => {
    if (seen.has(sig) || stop.includes(sig)) return;
    // a ring modulator with one side empty multiplies by nothing
    if (sig === 'ring' && !(into(p, 'ringA').length && into(p, 'ringB').length)) return;
    if (sig === 'dfmNz') {
      if (!dfamUp(p)) return;
      // a cable into EXT AUDIO takes the noise's place
      if (p.cut.dfmExt) into(p, 'dfmExt').forEach(walk);
      else seen.add('noise in the mixer');
    }
    seen.add(sig);
    ((p.matriarch && mtFeeds(p, p.matriarch, sig)) ?? FEEDS[sig] ?? []).forEach((d) =>
      into(p, d).forEach(walk)
    );
    if (p.matriarch) {
      if (sig === 'mtSum') ['vcf1', 'vcf2'].forEach(walk);
      if (sig === 'mtAtt2' && mtJoined(p)) walk('mtAtt1');
      if (sig === 'mixer') {
        seen.add('oscMix');
        if (up(p.matriarch.mix.noise) && into(p, 'mtNoise').includes('noise'))
          seen.add('noise in the mixer');
      }
    } else if (sig === 'mixer') {
      walk('oscMix');
      if (up(p.noise?.level) || into(p, 'noiseLvl').length) seen.add('noise in the mixer');
      if (p.ext?.level > 0 && into(p, 'extIn').length) walk('extIn');
    }
    if (sig === 'extIn') into(p, 'extIn').forEach(walk);
  };
  from.forEach(walk);
  return seen;
}

/** The signals at the output itself. */
const ends = (p: StoryParams): string[] => {
  if (p.matriarch) return mtEnds(p, p.matriarch);
  return (
    p.outAmps
      ? p.outAmps.flatMap((a, i) =>
          a.level > 0 || into(p, `out${i + 1}Lvl`).length ? [`out${i + 1}In`] : []
        )
      : ['dryIn', ...(p.rev?.on ? ['revIn'] : [])]
  ).flatMap((d) => into(p, d));
};

const heardMemo = new WeakMap<StoryParams, Set<string>>();

/** Every signal heard at the output of the fixed voice. */
function heard(p: StoryParams): Set<string> {
  const known = heardMemo.get(p);
  if (known) return known;
  const seen = back(p, ends(p));
  heardMemo.set(p, seen);
  return seen;
}

/** Whether a routing, a cable or a changed wire inside takes any of these signals. */
function reads(p: StoryParams, sigs: string[]): boolean {
  const from = [p.routes, p.cables].flatMap((m) =>
    Object.entries(m).flatMap(([k, amt]) => (amt ? [k.split('>')[0]] : []))
  );
  const wired = Object.keys(p.normals ?? {}).flatMap((d) => (p.cut[d] ? [] : into(p, d)));
  return [...from, ...wired].some((s) => sigs.includes(s));
}

/** Oscillator `i`'s own signals: all of it, and each wave at a jack of its own. */
const oscSignals = (i: number): string[] => [
  `osc${i + 1}`,
  ...['saw', 'pulse', 'tri', 'sine'].map((w) => `o${i + 1}${w}`),
  ...(i === 1 ? ['sub'] : []),
];

/** Whether anything takes oscillator `i` before the mixer, another oscillator's FM or ring among them. */
const oscRead = (p: StoryParams, i: number): boolean =>
  reads(p, oscSignals(i)) ||
  p.osc.some((o) => (o.fmLin?.depth && o.fmLin.from === i) || o.motor?.ring?.from === i);

/** Whether the noise is heard, and through the mixer or by a path of its own. */
function noiseHeard(p: StoryParams, on = heard(p)): 'mixer' | 'direct' | null {
  if (!p.noise) return null;
  if (on.has('noise in the mixer')) return 'mixer';
  return on.has('noise') || on.has('pink') || (p.noise.asOsc1 && on.has('osc1')) ? 'direct' : null;
}

/** The signals cables bring in through the external input; some synths wire a source of their own to it. */
function extHeard(p: StoryParams, on = heard(p)): string[] {
  if (p.matriarch) return mtPatchedIn(p, on);
  const at = p.dfam
    ? p.cut.dfmExt && on.has('dfmNz')
      ? 'dfmExt'
      : ''
    : on.has('extIn') && 'extIn';
  return at
    ? Object.entries(p.cables).flatMap(([k, amt]) => {
        const [src, dst] = k.split('>');
        return amt * passed(p, src) && dst === at ? [src] : [];
      })
    : [];
}
/** Its level: the DFAM's is its own knob. */
const extLevel = (p: StoryParams): number => p.dfam?.noise ?? p.ext.level;

/** The signals that a filter has had, those heard through none of them left out. */
const FILTERS = ['vcf1', 'vcf2', 'vcfHp', 'bpf'];
const filtered = (p: StoryParams): Set<string> =>
  back(
    p,
    FILTERS.filter((f) => heard(p).has(f))
  );

/** The engine's filter wide open with nothing to move it, on a synth that has none then (`openIsNoFilter`). */
const filterless = (def: SynthDef, p: StoryParams): boolean =>
  !!def.openIsNoFilter &&
  p.filter.cutoff >= 20000 &&
  !p.filter.envAmt &&
  !p.filter.kbd &&
  !into(p, 'cutoff').length;

/**
 * Whether the filter shapes anything heard: one that every source goes round is out of the picture, unless it rings by
 * itself.
 */
function filterIn(def: SynthDef, p: StoryParams): boolean {
  if (!p.filter || filterless(def, p) || !FILTERS.some((f) => heard(p).has(f))) return false;
  const any = (on: Set<string>) =>
    sources(def, p, on).length > 0 || !!noiseHeard(p, on) || extHeard(p, on).length > 0;
  return p.filter.res >= 1 || !any(heard(p)) || any(filtered(p));
}

/** A synth whose sound path is an engine of its own, which the fixed voice's settings say nothing about. */
const ownVoice = (p: StoryParams): boolean => !!(p.easel || p.moog || p.solar || p.labyrinth);

/**
 * The oscillators whose pitch and width show: those in the mixer, and on the PROTON one heard by its own jack as well.
 */
function pitched(def: SynthDef, p: StoryParams): Source[] {
  if (p.subharm) return [];
  if (!p.proton) return sources(def, p);
  const on = ptnHeard(p, p.proton);
  const osc = p.osc.map((o, i) => ({ ...o, level: on.has(`osc${i + 1}`) ? 1 : 0 }));
  return mixed(def, { ...p, osc });
}

/** Whether oscillator `i`'s pulse is silent (`OscParams.pwMute`): its width at or past an end, and nothing moving it. */
function pulseShut(p: StoryParams, i: number): boolean {
  const o = p.osc[i];
  if (!o.pwMute) return false;
  const cv = volts(p, `pw${i + 1}`);
  const width = (o.pw ?? 0.5) + (cv.get('one') ?? 0);
  return (
    (width <= 0 || width >= 1) &&
    ![...cv].some(([src, amt]) => src !== 'one' && Math.abs(amt) > ROUTING_FLOOR)
  );
}

/** The oscillators that reach the mixer, with the waveforms each of them is putting out. */
function sources(def: SynthDef, p: StoryParams, on = heard(p)): Source[] {
  if (p.proton) return ptnHeard(p, p.proton).has('oscMix') ? mixed(def, p) : [];
  return p.osc.flatMap((o, i): Source[] => {
    const name = oscName(def, i);
    const inMix = on.has('oscMix') && inMixer(p, i);
    const whole = on.has(`osc${i + 1}`) && !(i === 0 && p.noise?.asOsc1);
    const words = new Map<string, string>();
    if (inMix || whole) {
      if (o.motor) words.set('motor', 'read off its spinning rotor');
      else if (o.morph != null) words.set('morph', morphWord(o.morph));
      else
        for (const k of WAVES)
          if ((o.mix?.[k] ?? 0) > 0 && !(k === 'pulse' && pulseShut(p, i)))
            words.set(k, waveWord(k, o));
    }
    for (const w of ['saw', 'pulse', 'tri', 'sine'] as const)
      if (on.has(`o${i + 1}${w}`)) words.set(w, waveWord(w, o));
    const sub = up(o.subLevel) && on.has('oscMix');
    if (sub || (i === 1 && on.has('sub'))) words.set('sub', WAVE_WORD.sub);
    if (!words.size) return [];
    return [
      { i, o, name, waves: [...words.keys()], words: [...words.values()], direct: !inMix && !sub },
    ];
  });
}

/** Every oscillator of the PROTON that is turned up, wherever it goes. */
function mixed(def: SynthDef, p: StoryParams): Source[] {
  const out: Source[] = [];
  (p.osc || []).forEach((o, i) => {
    if (!o || !up(o.level)) return;
    const mix = o.mix || {};
    // its sub is a source of its own, faded against the wave by SUB MIX
    const waves = WAVES.filter((k) => (mix[k] ?? 0) > 0);
    if (!waves.length) return;
    out.push({
      i,
      o,
      name: oscName(def, i),
      waves: [...waves],
      words: waves.map((k) => waveWord(k, o)),
    });
  });
  return out;
}

/** The sources that reach the output only by way of the ring modulator, and those with a way round it. */
function rung(def: SynthDef, p: StoryParams): { only: Source[]; plain: Source[] } {
  const src = sources(def, p);
  if (p.proton || !heard(p).has('ring')) return { only: [], plain: src };
  const round = sources(def, p, back(p, ends(p), ['ring']));
  return {
    only: src.filter((s) => !round.some((x) => x.i === s.i)),
    plain: round,
  };
}

const PRODUCT = 'made of the sums and differences of their frequencies';

/** What the ring modulator does with the sources, `only` being those heard no other way. */
function ringText(def: SynthDef, p: StoryParams, only: Source[], alone: boolean): string {
  const [a, b] = ['ringA', 'ringB'].map((d) => into(p, d));
  const inA = sources(def, p, back(p, a));
  const inB = sources(def, p, back(p, b));
  const is = (s: Source) => `${s.name} is ${list(s.words)}`;
  if (alone && only.length > 1)
    return `${count(only.length)} sources are multiplied in the ring modulator — ${list(only.map(is))} — so the trace is their product, not their sum: it is ${PRODUCT}.`;
  const side = (src: Source[], sigs: string[]) =>
    src.length ? src.map((s) => s.name) : sigs.map((sig) => sigName(def, sig));
  const [first, second] = inA.length ? [side(inA, a), side(inB, b)] : [side(inB, b), side(inA, a)];
  const by = list(first) === list(second) ? 'itself' : list(second);
  if (alone)
    return `One source is heard, through the ring modulator: ${only.map(is).join('')}. It is multiplied there by ${by}, so the trace is the product of the two, ${PRODUCT}.`;
  return `The ring modulator multiplies ${list(first)} by ${by} and that is heard as well, ${PRODUCT}${only.length ? `: ${list(only.map(is))}` : ''}.`;
}

/** What a low-pass gate is called, on a synth whose filter and amplifier are one (`lowPassGate`). */
const gateName = (def: SynthDef): string =>
  def.lowPassGate ? (def.signalNames?.vca ?? 'the low-pass gate') : '';

/** The amplifiers in its sound path. */
const amps = (p: StoryParams): string[] => (p.matriarch ? ['mtVca1', 'mtVca2'] : ['vca']);

/** What the sound at the output has been through, for the one source `s`. */
function hadBy(def: SynthDef, p: StoryParams, s: Source): string {
  const has = (on: Set<string>) => sources(def, p, on).some((x) => x.i === s.i);
  const by = [
    ...(heard(p).has('sh') && has(back(p, ['sh'])) ? ['the sample and hold'] : []),
    ...(filterIn(def, p) && has(filtered(p)) ? [gateName(def) || 'the filter'] : []),
    ...(!gateName(def) && amps(p).some((a) => heard(p).has(a)) && has(back(p, amps(p)))
      ? ['the amplifier']
      : []),
  ];
  return by.length ? `, once ${list(by)} ${by.length > 1 ? 'have' : 'has'} had it` : '';
}

/** What the noise is called: the pink jack's, or the kind the one source is set to. */
function noiseWord(p: StoryParams, on: Set<string>): string {
  const set =
    p.noise.tone != null
      ? p.noise.tone > 0.66
        ? 'white'
        : p.noise.tone < 0.33
          ? 'low'
          : 'pink'
      : p.noise.color || 'white';
  const word = set === 'low' ? 'low-frequency' : set === 'pink' ? 'pink' : 'white';
  const own = on.has('noise in the mixer') || on.has('noise') || (p.noise.asOsc1 && on.has('osc1'));
  if (!on.has('pink')) return word;
  return own && word !== 'pink' ? `${word} and pink` : 'pink';
}

/** Of these, the oscillators that each key held takes one of in turn (the Poly D's POLY), which are not one sound. */
const dealt = (p: StoryParams, src: Source[]): Source[] =>
  p.oscAssign?.mode === 'poly' ? src.filter((s) => s.o.kbd !== false) : [];

function shapeText(def: SynthDef, p: StoryParams): string {
  if (p.proton) return ptnShape(def, p, p.proton);
  // the Subharmonicon's oscillators are an engine of their own
  if (p.subharm) return '';
  const on = heard(p);
  const { only, plain: src } = rung(def, p);
  const noise = noiseHeard(p);
  if (!src.length && !only.length && !noise) return quietText(def, p);
  const parts = src.map((s) => `${s.name} is ${list(s.words)}`);
  const mixedIn = src.every((s) => !s.direct);
  const bits: string[] = [];
  const multiplied = p.matriarch ? mtRings(p, src) : null;
  if (multiplied) bits.push(multiplied);
  else if (src.length === 1)
    bits.push(
      `One source is ${mixedIn ? 'in the mixer' : 'heard'}: ${parts[0]}. Its shape is what you see${hadBy(def, p, src[0])}.`
    );
  else if (src.length && dealt(p, src).length > 1) {
    const rest = src.filter((s) => !dealt(p, src).includes(s));
    bits.push(
      `${count(dealt(p, src).length)} oscillators are up — ${list(dealt(p, src).map((s) => `${s.name} is ${list(s.words)}`))} — and each key you hold takes one of them in turn, so one key shows the shape of one, and only a chord adds them together.`
    );
    if (rest.length)
      bits.push(
        `${cap(list(rest.map((s) => `${s.name} is ${list(s.words)}`)))}, and ${rest.length === 1 ? 'sounds' : 'they sound'} under every key.`
      );
  } else if (src.length)
    bits.push(
      `${count(src.length)} sources are ${mixedIn ? 'added together in the mixer' : 'heard together'} — ${list(parts)} — so the trace is their sum, not any one of them.`
    );
  if (on.has('ring') && (src.length || only.length)) {
    bits.push(ringText(def, p, only, !src.length));
    if (dealt(p, only).length > 1)
      bits.push(
        'Each key you hold sets the pitch of one of them in turn, and the other keeps its last.'
      );
  }
  for (const s of src) {
    const by = s.o.motor?.ring;
    if (by && up(by.depth))
      bits.push(
        `${cap(s.name)} is multiplied by ${oscName(def, by.from)} on its way (ring modulation).`
      );
  }
  if (noise) {
    const word = noiseWord(p, on);
    // a cable at the external input can bring in another sound, or the noise itself
    const alone =
      !src.length &&
      !only.length &&
      extHeard(p).every((sig) => /noise|pink/.test(sig)) &&
      // a filter that rings adds a tone of its own
      !(filterIn(def, p) && p.filter.res >= 0.95);
    bits.push(
      on.has('ring') && !noiseHeard(p, back(p, ends(p), ['ring']))
        ? `${word} noise goes through the ring modulator, so it shows as fuzz on the line.`
        : `${word} noise is ${alone ? 'what you hear' : 'mixed in as well'}: it has no repeating shape, so it shows as fuzz on the line.`
    );
  }
  return cap(bits.join(' '));
}

/** What the trace is with no oscillator and no noise in it. */
function quietText(def: SynthDef, p: StoryParams): string {
  const on = heard(p);
  const ext = extHeard(p);
  if (ext.length)
    return `No oscillator or noise is heard. What you see is ${list(ext.map((sig) => sigName(def, sig)))}, patched in as a sound.`;
  if ((on.has('vcf1') || on.has('vcf2')) && p.filter.res >= 1)
    return 'No oscillator or noise reaches the filter. What you see is the filter ringing by itself, close to a plain sine at the cutoff.';
  // a gate or an envelope patched into the filter's sound path knocks it into ringing
  const struck = ['vcfIn', 'vcfBpIn', 'vcfHpIn', 'bpfIn']
    .flatMap((d) => (['vcf1', 'vcf2', 'bpf'].some((f) => on.has(f)) ? into(p, d) : []))
    .filter((sig) => /^(env|gate|lfo|velp|eo|sh)/.test(sig));
  if (struck.length)
    return `No oscillator or noise is heard. What you see is the filter, knocked by ${list(struck.map((sig) => sigName(def, sig)))}.`;
  return on.has('oscMix')
    ? 'Nothing is reaching the mixer, so the trace is a flat line. Turn an oscillator or the noise up.'
    : 'No oscillator or noise is reaching the output as it is patched. Check the cables and the switches on its way out.';
}

/**
 * What reaches oscillator `i`'s own pitch input: on the Matriarch, the last PITCH IN cabled at or before it as well. A
 * steady voltage at Oscillator 2's linear FM input is told in semitones; one that moves counts as far as it goes up.
 */
function ownPitch(p: StoryParams, i: number): Map<string, number> {
  const all = volts(p, `pitch${i + 1}`);
  if (i === 1)
    volts(p, 'linFm2').forEach((x, src) =>
      all.set(src, (all.get(src) ?? 0) + 12 * Math.log2(Math.max(1 + x, 1e-3)))
    );
  if (!p.matriarch) return all;
  for (let k = i + 1; k > 0; k--) {
    if (!Object.keys(p.cables).some((c) => c.endsWith(`>mtPitch${k}`))) continue;
    volts(p, `mtPitch${k}`).forEach((x, src) => all.set(src, (all.get(src) ?? 0) + x));
    break;
  }
  return all;
}
/** What reaches oscillator `i`'s pitch, by its own input and the one all share. */
const pitchVolts = (p: StoryParams, i: number): [string, number][] => [
  ...ownPitch(p, i),
  ...volts(p, 'pitchAll'),
];
/** Semitones oscillator `i` moves for each key: one by its own keyboard control, more or less by a voltage. */
const perKey = (p: StoryParams, i: number): number =>
  pitchVolts(p, i).reduce(
    (sum, [src, amt]) => (isKeys(src) ? sum + amt / 12 : sum),
    p.osc[i].kbd === false ? 0 : 1
  );
/** Whether the keys reach its pitch at all, sampled or switched on the way included, and are not cancelled there. */
const onKeys = (p: StoryParams, i: number): boolean =>
  Math.abs(perKey(p, i)) >= 0.02 ||
  [
    ...back(
      p,
      pitchVolts(p, i)
        .map(([src]) => src)
        .filter((src) => !isKeys(src))
    ),
  ].some(isKeys);
/** The note it plays with C4 held, a steady voltage at its pitch included. */
const noteOf = (p: StoryParams, i: number): number => {
  const o = p.osc[i];
  return (
    (o.kbd === false ? (o.fixedNote ?? 60) : 60) + (o.semi || 0) + (ownPitch(p, i).get('one') ?? 0)
  );
};
/**
 * What else moves its pitch apart from the others', from a tenth of a semitone up: two are a fixed gap apart only while
 * this is the same for both.
 */
const bentBy = (p: StoryParams, i: number): string =>
  [...ownPitch(p, i)]
    .filter(([src, amt]) => !isKeys(src) && src !== 'one' && Math.abs(amt) >= 0.1)
    .map(([src, amt]) => `${src} ${amt.toFixed(2)}`)
    .sort()
    .join();

function pitchText(def: SynthDef, p: StoryParams): string {
  const src = pitched(def, p);
  if (!src.length) return '';
  const bits: string[] = [];
  const fixed = src.filter((s) => !onKeys(p, s.i));
  if (fixed.length) {
    bits.push(
      `${list(fixed.map((s) => s.name))} ${fixed.length === 1 ? 'ignores' : 'ignore'} the keyboard and ${fixed.length === 1 ? 'sits' : 'sit'} on a fixed pitch, so ${fixed.length === 1 ? 'that part of the trace stays' : 'those parts stay'} put as you play up the keyboard.`
    );
  }
  const { only, plain } = rung(def, p);
  const multiplied = !p.proton && !plain.length && only.length > 1;
  const all = p.proton || multiplied ? src : src.filter((s) => plain.some((x) => x.i === s.i));
  // the gap between two is one figure only while they move together, so of a mixture the ones on the keys are compared
  const rate = (s: Source) => Math.round(perKey(p, s.i) * 50);
  const played = all.filter((s) => rate(s));
  const compared = all.every((s) => rate(s) === rate(all[0])) ? all : played;
  if (
    compared.length > 1 &&
    dealt(p, compared).length < 2 &&
    compared.every(
      (s) => rate(s) === rate(compared[0]) && bentBy(p, s.i) === bentBy(p, compared[0].i)
    )
  ) {
    const they = compared.length === all.length ? 'they' : list(compared.map((s) => s.name));
    // one on the lowest key held and one on the highest are this far apart only on a single key
    const top = (s: Source) => pitchVolts(p, s.i).some(([src]) => src === 'kbd2');
    const held = p.duo && new Set(compared.map(top)).size > 1 ? 'with one key held, ' : '';
    const notes = compared.map((s) => noteOf(p, s.i));
    const spread = Math.max(...notes) - Math.min(...notes);
    // The smallest gap between any two of them: a gap under a semitone is beating, and beating is the thing you see.
    let beat = 0;
    for (let i = 0; i < notes.length; i++) {
      for (let k = i + 1; k < notes.length; k++) {
        const d = Math.abs(notes[i] - notes[k]);
        if (d > 0.001 && d < 0.6 && (!beat || d < beat)) beat = d;
      }
    }
    if (spread <= 0.001)
      bits.push(
        multiplied
          ? `${held}every oscillator is on the same pitch, so multiplying them gives one steady wave.`
          : `${held}${they === 'they' ? 'every oscillator is' : `${they} are`} on the same pitch, so their shapes line up and add into one steady wave.`
      );
    else if (multiplied)
      bits.push(
        `${held}${they} are ${spread < 0.6 ? cents(spread) : `${Math.round(spread)} semitones`} apart, and it is the sums and differences of the two frequencies that come out.`
      );
    else if (Math.abs(spread - 12) < 0.6 || Math.abs(spread - 24) < 0.6)
      bits.push(
        `${held}${they} span ${spread > 18 ? 'two octaves' : 'an octave'}, so the higher one puts a ripple inside each cycle of the lower one.`
      );
    else if (spread >= 0.6)
      bits.push(
        `${held}${they} span ${Math.round(spread)} semitones, so the shape they add up to repeats over a longer stretch than any one of them alone.`
      );
    if (beat && !multiplied)
      bits.push(
        `${held}two of them are only ${cents(beat)} apart: that is the slow swelling you see, the two shapes drifting in and out of step, adding up and then cancelling as they go.`
      );
  }
  // hard-synced at its master's own pitch, it is restarted where its cycle ends anyway: nothing is cut off
  const uncut = ({ i, o }: Source) => {
    const by = o.syncTo ?? -1;
    return (
      by >= 0 &&
      !((o.syncWeak ?? 0) > 0) &&
      noteOf(p, i) === noteOf(p, by) &&
      bentBy(p, i) === bentBy(p, by) &&
      Math.abs(perKey(p, i) - perKey(p, by)) < 0.02
    );
  };
  if (def.sameOscillator && src.some(uncut)) bits.push(def.sameOscillator);
  const sync = src.find((s) => (s.o.syncTo ?? -1) >= 0 && !uncut(s));
  if (sync && (sync.o.syncWeak ?? 0) > 0)
    bits.push(
      `${sync.name} is weakly synced: tuned close to a simple interval with its master it is pulled into step and holds still on the screen, and tuned between them it runs free.`
    );
  else if (sync)
    bits.push(
      `${sync.name} is hard-synced: it is restarted by its master every cycle, so its shape is cut off part-way through and the trace keeps a fixed number of cycles across the screen however far you tune it.`
    );
  if (p.chain?.sync === 'osc')
    bits.push(
      'it is hard-synced to the channel before it, which restarts it every cycle: its shape is cut off part-way through and repeats at that channel’s pitch.'
    );
  if (p.chain?.fm)
    bits.push(
      'the channel before it bends its frequency many times a cycle (FM), so the wave is squeezed and stretched into a new shape.'
    );
  if (p.glide && p.glide.time > 0.01)
    bits.push(
      `glide is set to ${secs(p.glide.time)}, so after a new note the cycles take that long to settle at their new width.`
    );
  return sentences(bits);
}

function widthText(def: SynthDef, p: StoryParams): string {
  const src = pitched(def, p).filter((s) => s.waves.includes('pulse'));
  if (!src.length) return '';
  const each = src.map((one) => `${one.name} at ${pct(one.o.pw == null ? 0.5 : one.o.pw)}`);
  return sentences([
    `${list(each)}: that is how much of each cycle the pulse spends high, the rest of it low.`,
    'At 50% it is a square, which has only odd harmonics; the further off 50% it goes, the thinner the pulse looks and the more harmonics come with it.',
  ]);
}

function mixText(def: SynthDef, p: StoryParams): string {
  if (p.proton) return ptnMix(def, p, p.proton);
  if (p.subharm) return '';
  // one heard by a path of its own has no level in the mixer to read
  const src = sources(def, p).filter((s) => !s.direct);
  const noise = noiseHeard(p) === 'mixer' ? (p.dfam?.noise ?? p.noise.level) : 0;
  const ext = extHeard(p);
  const filter = filterIn(def, p);
  const levels = src.flatMap((s) => [
    ...(up(levelOf(p, s.i).at) ? [`${s.name} at ${pct(Math.min(1, levelOf(p, s.i).at))}`] : []),
    ...(s.o.subLevel ? [`${s.name}’s sub at ${pct(s.o.subLevel)}`] : []),
  ]);
  if (up(noise)) levels.push(`noise at ${pct(noise)}`);
  if (ext.length && up(extLevel(p)))
    levels.push(`${list(ext.map((sig) => sigName(def, sig)))}, patched in, at ${pct(extLevel(p))}`);
  if (!levels.length) return '';
  const poly = dealt(p, src);
  const sum = (xs: Source[]) =>
    xs.reduce((t, x) => t + levelOf(p, x.i).at + (x.o.subLevel ?? 0), 0);
  // one key has one of the oscillators dealt out, so the loudest of them is the most it can come to
  const total =
    noise +
    (poly.length > 1
      ? sum(src.filter((s) => !poly.includes(s))) + Math.max(...poly.map((s) => sum([s])))
      : sum(src));
  return sentences([
    `${list(levels)}.`,
    total > 1.2 && filter
      ? 'together that is more than the filter wants, so the peaks are being squashed flat — that is the overload, and it is part of the shape you see.'
      : levels.length === 1
        ? `that is how much of it ${filter ? `reaches ${gateName(def) || 'the filter'}` : 'goes on'}, and so how tall the trace is.`
        : poly.length > 1
          ? 'that sets how tall the trace is for the key each one takes.'
          : 'that sets how much each one counts towards the height of the trace.',
  ]);
}

const MODE_WORD: Record<string, string | undefined> = {
  lp: 'low-pass',
  hp: 'high-pass',
  bp: 'band-pass',
  notch: 'set to a notch',
};

/**
 * How steep the filter is, where that is known: its ladder's low-pass is 6 dB a stage (`poles`, four unless set) and its
 * high-pass 24 dB, or 6 taken after one stage (`hpPoles: 1`, the MS-5). A band-pass has a slope each side and the
 * state-variable filter stands in for more than one circuit, so neither gives a figure; nor does a synth whose own
 * slope is not the engine's or not published (`slopeUnstated`).
 */
function slopeWord(def: SynthDef, f: StoryParams['filter'], mode: string): string {
  if (f.type !== 'ladder' || def.slopeUnstated) return '';
  if (mode === 'lp') return `${(f.poles ?? 4) * 6} dB `;
  return mode === 'hp' ? `${f.hpPoles === 1 ? 6 : 24} dB ` : '';
}

function filterText(def: SynthDef, p: StoryParams): string {
  if (p.proton) return ptnFilter(def, p, p.proton);
  if (p.matriarch) return mtFilter(def, p, p.matriarch);
  // told with the loudness, which it is one with
  if (gateName(def)) return '';
  const f = p.filter;
  const on = heard(p);
  if (!['vcf1', 'vcf2', 'vcfHp'].some((s) => on.has(s)) || !filterIn(def, p)) return '';
  // `morph` (the SEM's NOTCH knob, the Dark Energy II's MODE) reads as the response it is nearest
  const morph = f.morph ?? NaN;
  // the diode ladder is low-pass whatever its mode says
  const fm =
    f.type === 'diode'
      ? 'lp'
      : f.mode === 'morph'
        ? morph < 0.3
          ? 'lp'
          : morph > 1.5
            ? 'bp'
            : morph > 0.7
              ? 'hp'
              : 'notch'
        : f.mode;
  const mode = MODE_WORD[fm] || fm;
  const kind = f.type === 'diode' ? 'diode ladder ' : slopeWord(def, f, fm);
  const bits = [`The ${kind}filter is ${mode} at ${hz(f.cutoff)}.`];
  if (fm === 'lp')
    bits.push(
      'Every corner in the wave is made of high harmonics, so a low-pass setting rounds the corners off: the lower the cutoff, the rounder the trace.'
    );
  else if (fm === 'hp')
    bits.push(
      'A high-pass setting throws away the slow part of the wave, so the flat stretches sag back towards the middle line and only the edges survive.'
    );
  else if (fm === 'notch')
    bits.push(
      'A notch takes out a band of harmonics around the cutoff and keeps everything above and below it, so the trace keeps its outline but changes its detail as the notch moves.'
    );
  else
    bits.push(
      'A band-pass setting keeps a slice around the cutoff, so the trace tends towards a plain wave at that pitch.'
    );
  if (f.res >= 0.95)
    bits.push(
      `Resonance is at ${f.res.toFixed(2)} — at or past self-oscillation, so the filter is adding a tone of its own at the cutoff.`
    );
  else if (f.res > 0.25)
    bits.push(
      `Resonance is at ${f.res.toFixed(2)}: that is the ringing you see after each edge, a wobble at the cutoff pitch that dies away across the cycle.`
    );
  if (f.envAmt)
    bits.push(
      `${envName(def, f.envSrc || 'env1')} moves the cutoff by ${Math.abs(f.envAmt).toFixed(1)} octaves ${f.envAmt > 0 ? 'up' : 'down'} on each note, so hold a note and watch the corners ${f.envAmt > 0 ? 'sharpen and then soften' : 'soften'} as the envelope moves.`
    );
  if (p.chain?.cut)
    bits.push(
      'the channel before it moves the cutoff at the speed of its own note, which adds a rasp to the edges.'
    );
  if (p.hpf) bits.push(`there is also a high-pass stage before it, at ${hz(p.hpf.cutoff)}.`);
  // the SH-5's band-pass beside it, when something is heard through it
  if (p.bpf && on.has('bpf'))
    bits.push(
      `a band-pass filter beside it passes only a band round ${hz(p.bpf.cutoff)}, the hump in the middle of the harmonics that gives a vowel its colour.`
    );
  return sentences(bits);
}

/** The envelope a signal names (`env1v` / `env2v` are the same envelopes scaled by velocity). */
const envFor = (p: StoryParams, src: string): EnvParams =>
  src.startsWith('env3') ? (p.env3 ?? p.env1) : src.startsWith('env2') ? p.env2 : p.env1;

function trapText(def: SynthDef, src: string, t: TrapParams): string {
  return sentences([
    `${envName(def, src)} sets the height of the trace over time: attack ${secs(t.a)}, held at the top for ${secs(t.on)}, decay ${secs(t.d)}.`,
    t.auto && `it repeats by itself, after ${secs(t.off)} at rest.`,
  ]);
}

function ampText(def: SynthDef, p: StoryParams): string {
  if (p.proton) return ptnAmp(def, p, p.proton);
  if (p.matriarch) return mtAmp(def, p, p.matriarch);
  // a sound that goes round the amplifier is not shaped by it
  if (!heard(p).has('vca')) return '';
  if (gateName(def)) {
    const by = [...volts(p, 'amp').keys()].find((sig) => /^env[123]v?$/.test(sig));
    return `${cap(gateName(def))} is a low-pass gate: ${by ? envName(def, by) : 'one voltage'} makes the sound louder and brighter together.`;
  }
  // the envelope wired to it, or the one a wire inside, a routing or a cable opens it with
  const own = p.vca && p.vca.envSrc;
  const src =
    own && own !== 'none'
      ? own
      : [...into(p, 'amp'), ...into(p, 'ampExp')].find((s) => /^env[123]v?$/.test(s));
  // the VCS3's trapezoid stands in Envelope 1's place, with times of its own
  if (p.trap && src?.startsWith('env1')) return trapText(def, src, p.trap);
  // `env1v` / `env2v` are the same envelopes scaled by velocity
  const e = src ? envFor(p, src) : null;
  const bits: string[] = [];
  if (e && src) {
    bits.push(
      `${envName(def, src)} sets the height of the trace over time: attack ${secs(e.a)}, decay ${secs(e.d)}, sustain ${pct(e.s)}, release ${secs(e.r)}.`
    );
    bits.push(
      e.a > 0.15
        ? 'The attack is slow enough to watch: press a key and the wave grows from nothing to full height over that time.'
        : 'The attack is short, so the wave is at full height almost as soon as you press a key.'
    );
    if (e.s === 0)
      bits.push(
        'Sustain is at zero, so the trace falls back to a flat line while the key is still down.'
      );
  }
  // a cable that scales the VCA: a drone's level is then the cable's alone
  const by = list(into(p, 'ampMul').map((s) => named(def, s)));
  if (by)
    bits.push(
      p.vca.bias > 0
        ? `${by} alone sets how far the amplifier opens, key or no key, and at zero or below the trace is flat.`
        : `${by} multiplies that height, and at zero or below the trace is flat.`
    );
  else if (p.vca && p.vca.bias > 0)
    bits.push(
      `The amplifier is held ${pct(p.vca.bias)} open with no key down (a drone), so there is a trace on screen even when you are not playing.`
    );
  if (p.trig && (p.trig.repeat || (p.trig.src ?? []).some((s) => s === 'lfo')))
    bits.push('the envelopes are being retriggered by the LFO, so the height pulses on its own.');
  return sentences(bits);
}

/** Every modulation routing with a depth, panel routings and cables together, back out of the keyed form. */
function routings(p: StoryParams): { src: string; dst: string; amt: number }[] {
  const sum: Record<string, number> = {};
  [p.routes, p.cables].forEach((m) =>
    Object.entries(m || {}).forEach(([k, amt]) => {
      sum[k] = (sum[k] || 0) + amt;
    })
  );
  return Object.entries(sum)
    .filter(([, amt]) => amt)
    .map(([k, amt]) => {
      const [src, dst] = k.split('>');
      return { src, dst, amt };
    });
}

const LFO_WORD: Record<string, string | undefined> = {
  tri: 'triangle',
  saw: 'sawtooth',
  rsaw: 'reverse sawtooth',
  sq: 'square',
  sine: 'sine',
  shg: 'smooth random',
};
const MOVED: Record<string, string | undefined> = {
  pitchAll: 'pitch',
  pitch1: 'pitch',
  pitch2: 'pitch',
  pitch3: 'pitch',
  pitch4: 'pitch',
  pw1: 'pulse width',
  pw2: 'pulse width',
  pw3: 'pulse width',
  pw4: 'pulse width',
  cutoff: 'the filter cutoff',
  cutoffLin: 'the filter cutoff',
  res: 'resonance',
  amp: 'loudness',
  ampMul: 'loudness',
  linFm2: 'pitch',
  ...Object.fromEntries([1, 2, 3, 4].map((n) => [`mtPitch${n}`, 'pitch'])),
  mtCut1: 'the filter cutoff',
  mtCut2: 'the filter cutoff',
  mtVca1Cv: 'loudness',
  mtVca2Cv: 'loudness',
  mtTime1: 'the delay time',
  mtTime2: 'the delay time',
  mtFb1: 'the delay feedback',
  mtDlyMix: 'the delay mix',
};

function moveText(def: SynthDef, p: StoryParams): string {
  if (p.proton) return ptnMove(def, p, p.proton);
  const bits: string[] = [];
  const routes = routings(p);
  const lfoUsed = routes.some((r) => /^(lfo(?![23])|vib)/.test(r.src));
  if (p.lfo && lfoUsed) {
    const shapes = Object.entries(p.lfo.mix || {})
      .filter(([, g]) => (g ?? 0) > 0)
      .map(([k]) => LFO_WORD[k] || k);
    bits.push(
      `The LFO is running at ${p.lfo.rate.toFixed(2)} Hz${shapes.length ? ` on ${list(shapes)}` : ''}. At that rate the trace takes about ${secs(1 / p.lfo.rate)} to go through one sweep, so let the note run and watch it move rather than trying to read it from a still picture.`
    );
  }
  for (const [sig, lfo] of [
    ['lfo2', p.lfo2],
    ['lfo3', p.lfo3],
  ] as const)
    if (lfo && routes.some((r) => r.src.startsWith(sig)))
      bits.push(
        `${def.signalNames?.[sig] ?? `LFO ${sig.slice(3)}`} is running at ${lfo.rate.toFixed(2)} Hz.`
      );
  if (lfoUsed && p.chain?.sync === 'lfo')
    bits.push('that is the LFO of the channel before it, which this one runs in step with.');
  if (p.chain?.fm || p.chain?.cut)
    bits.push(
      'the channel before it is part of the movement: a change to that one shows here too.'
    );
  const moved = (dst: string) => (dst === 'cutoff' && gateName(def) ? 'brightness' : MOVED[dst]);
  // a steady voltage moves nothing
  const moving = routes.filter((r) => r.src !== 'one');
  const named = [...new Set(moving.map((r) => moved(r.dst)).filter((x): x is string => !!x))];
  if (named.length)
    bits.push(
      `${list(named)} ${named.length > 1 ? 'are' : 'is'} being moved as the note plays, not just set once, so the picture does not sit still.`
    );
  if ((p.wheel ?? 0) > 0.02)
    bits.push(
      `the mod wheel is up at ${pct(p.wheel ?? 0)}, so whatever it feeds is part of what you see.`
    );
  if (!bits.length)
    return 'Nothing is modulating the voice, so the trace stands still for as long as the note is held.';
  return sentences(bits);
}

function dirtText(_def: SynthDef, p: StoryParams): string {
  if (p.matriarch) return mtDelay(p, p.matriarch);
  const bits: string[] = [];
  if (p.od && p.od.on)
    bits.push(
      `The overdrive is on with drive at ${pct(p.od.drive ?? NaN)}: it flattens the peaks, which squares the trace off and adds the harmonics that come with a hard corner.`
    );
  if (p.delay && p.delay.on)
    bits.push(
      `The echo is on (${secs(p.delay.time ?? NaN)}, ${pct(p.delay.mix ?? NaN)} mix): each repeat lands on top of what is already there, so the wave does not repeat exactly.`
    );
  if (p.rev && p.rev.on)
    bits.push(
      `the spring reverb is on at ${pct(p.rev.mix)}, which adds a wash that shows as a thickening of the line.`
    );
  return sentences(bits);
}

function levelText(_def: SynthDef, p: StoryParams): string {
  if (p.volume == null) return '';
  return `Output volume is at ${pct(p.volume)}. It scales the whole trace up and down without changing its shape — turn it up for a clearer picture, not a different sound.`;
}

// ── the Matriarch's own path ────────────────────────────────────────────────
// Two filters, two VCAs and a stereo delay, read from `EngineParams.matriarch`; `mtFeeds` says what each hears.

const mtCabled = (p: StoryParams, dst: string): boolean =>
  Object.keys(p.cables).some((k) => k.endsWith(`>${dst}`));
const mtWet = (p: StoryParams, q: MatriarchParams): boolean =>
  up(q.delay.mix) || mtCabled(p, 'mtDlyMix');
/** What its two outputs carry: the VCAs, the delays, or some of each. */
const mtEnds = (p: StoryParams, q: MatriarchParams): string[] => [
  ...(q.delay.mix < 0.995 || mtCabled(p, 'mtDlyMix') ? ['mtVca1', 'mtVca2'] : []),
  ...(mtWet(p, q) ? ['mtDly1', 'mtDly2'] : []),
];
/** The signals cabled into its sound path that are none of its own sources of sound or stages. */
const mtPatchedIn = (p: StoryParams, on: Set<string>): string[] => {
  const { matriarch: q } = p;
  if (!q) return [];
  const inputs = [...on].flatMap((sig) => mtFeeds(p, q, sig) ?? []);
  return [
    ...new Set(
      inputs
        .filter((d) => p.cut[d])
        .flatMap((d) => into(p, d))
        .filter((sig) => !/^(osc\d|noise|mixer|vcf[12]|mt.*)$/.test(sig))
    ),
  ];
};
/** Two of its oscillators multiplied in an attenuator, when no other is heard beside them. */
function mtRings(p: StoryParams, src: Source[]): string | null {
  const [a, b] = src;
  if (src.length !== 2) return null;
  for (const n of [1, 2, 3]) {
    const [by, other] = [`mtAtt${n}In`, `mtAtt${n}Cv`].map((d) => into(p, d));
    const pair = [a, b].map((s) => `osc${s.i + 1}`);
    if (!heard(p).has(`mtAtt${n}`) || src.some((s) => !s.direct)) continue;
    const first = pair.findIndex((o) => by.includes(o));
    if (first < 0 || !other.includes(pair[1 - first])) continue;
    const [x, y] = first ? [b, a] : [a, b];
    const leak = up(Math.abs(p.matriarch?.att[n - 1] ?? 0))
      ? ` Its knob is off the centre, so ${x.name} comes through as well.`
      : '';
    return `Attenuator ${n} multiplies ${x.name} by ${y.name}, so the trace is their product, ${PRODUCT}: ${x.name} is ${list(x.words)} and ${y.name} is ${list(y.words)}.${leak}`;
  }
  return null;
}
/** Its filters that are heard, the low-pass CUTOFF names first. */
const mtFilters = (p: StoryParams): (1 | 2)[] =>
  ([2, 1] as const).filter((n) => heard(p).has(`vcf${n}`));
const mtCutoff = (q: MatriarchParams, n: 1 | 2): number =>
  Math.max(20, Math.min(20000, n === 1 ? q.cutoff * Math.pow(2, q.spacing) : q.cutoff));

/** `gated` for what is the Matriarch's own: a filter, a delay or an attenuator that nothing hears. */
function mtGated(path: string, p: StoryParams, q: MatriarchParams): boolean {
  const [head, a, b] = path.split('.');
  const on = heard(p);
  if (head === 'filter') return true;
  if (head === 'lfo2') return !reads(p, ['lfo2', 'lfo2Sq']);
  if (head !== 'matriarch') return false;
  switch (a) {
    case 'spacing':
      return !on.has('vcf1');
    case 'res':
      return !on.has(b === '0' ? 'vcf1' : 'vcf2');
    case 'cutoff':
    case 'env':
    case 'kbd':
      return !on.has('vcf1') && !on.has('vcf2');
    case 'delay':
      return b !== 'mix' && !mtWet(p, q);
    case 'att':
      return !(reads(p, [`mtAtt${Number(b) + 1}`]) || (b === '0' && reads(p, ['mtAtt2'])));
    default:
      return false;
  }
}

function mtFilter(def: SynthDef, p: StoryParams, q: MatriarchParams): string {
  const filters = mtFilters(p).reverse();
  if (!filters.length) return '';
  const both = filters.length === 2;
  const how = (n: 1 | 2) => (n === 1 && q.mode !== 'stereo' ? 'hp' : 'lp');
  const bits = filters.map((n) => {
    const res = q.res[n - 1];
    const ring =
      res >= 0.98
        ? ' Its resonance is high enough to ring by itself, a tone of its own at the cutoff.'
        : res > 0.25
          ? ` Its resonance is at ${pct(res / 1.12)}: a wobble at the cutoff pitch after each edge.`
          : '';
    return `Filter ${n} is a 24 dB ${MODE_WORD[how(n)]} at ${hz(mtCutoff(q, n))}.${ring}`;
  });
  if (both)
    bits.push(
      {
        series:
          'they run in a row, high-pass into low-pass, so only the harmonics between the two cutoffs are left.',
        stereo: 'they run side by side, Filter 1 on the left and Filter 2 on the right.',
        parallel:
          'they run side by side and are added together, so what is taken out lies between the two cutoffs.',
      }[q.mode]
    );
  if (filters.some((n) => how(n) === 'lp'))
    bits.push(
      'a low-pass filter rounds the corners off the wave: the lower the cutoff, the rounder.'
    );
  if (q.env)
    bits.push(
      `${envName(def, 'env1')} moves ${both ? 'both cutoffs' : 'the cutoff'} by ${Math.abs(q.env).toFixed(1)} octaves ${q.env > 0 ? 'up' : 'down'} on each note.`
    );
  return sentences(bits);
}

function mtAmp(def: SynthDef, p: StoryParams, q: MatriarchParams): string {
  const on = heard(p);
  const vcas = ([1, 2] as const).filter((n) => on.has(`mtVca${n}`));
  if (!vcas.length) return '';
  const bits: string[] = [];
  const envText = (sig: 'env1' | 'env2', what: string) => {
    const e = envFor(p, sig);
    bits.push(
      `${envName(def, sig)} sets the height of ${what} over time: attack ${secs(e.a)}, decay ${secs(e.d)}, sustain ${pct(e.s)}, release ${secs(e.r)}.`
    );
    if (e.s === 0)
      bits.push('Sustain is at zero, so it falls back to a flat line while the key is still down.');
  };
  if (q.vca === 'env') envText('env2', 'the trace');
  if (q.vca === 'split')
    vcas.forEach((n) => envText(`env${n}`, n === 1 ? 'the left side' : 'the right side'));
  if (q.vca === 'drone' && vcas.some((n) => !mtCabled(p, `mtVca${n}Cv`)))
    bits.push(
      'VCA MODE is on DRONE, which holds the amplifiers open with no key down, so there is a trace on screen even when you are not playing.'
    );
  for (const n of vcas) {
    const by = into(p, `mtVca${n}Cv`).map((s) => named(def, s));
    if (by.length)
      bits.push(
        `${list(by)}, patched into VCA ${n} CV IN, ${q.vca === 'drone' ? 'sets' : 'scales'} the ${n === 1 ? 'left' : 'right'} side.`
      );
  }
  return sentences(bits);
}

function mtDelay(p: StoryParams, q: MatriarchParams): string {
  if (!mtWet(p, q)) return '';
  const [left, right] = q.delay.time.map(secs);
  return sentences([
    `The stereo delay is on (${left === right ? left : `${left} on the left, ${right} on the right`}, ${pct(q.delay.mix)} mix): each repeat lands on top of what is already there, so the wave does not repeat exactly.`,
    q.delay.pingPong && 'PING PONG sends each repeat to the other side.',
    q.delay.fb >= 0.995 && 'Feedback is high enough for the repeats never to die away.',
  ]);
}

// ── the PROTON's own path ───────────────────────────────────────────────────
// Its folder, two filters and two VCAs are not the fixed voice's, so what they do is read from `EngineParams.proton`.

const named = (def: SynthDef, sig: string) => def.signalNames?.[sig] ?? sig;

/** The cables into one of its inputs: what is on each, and how much of it, which is none from an ATTEN at its centre. */
const ptnCables = (p: StoryParams, dst: string): [src: string, amt: number][] =>
  Object.entries(p.cables)
    .filter(([k]) => k.endsWith(`>${dst}`))
    .map(([k, amt]) => {
      const src = k.slice(0, -dst.length - 1);
      return [src, /^att[12]$/.test(src) ? amt * (p.att?.[src === 'att1' ? 0 : 1] ?? 0) : amt];
    });

/** What a definition sends one of its inputs by `routes`, which add to whatever else is there. */
const ptnRouted = (p: StoryParams, dst: string): string[] =>
  Object.entries(p.routes)
    .filter(([k, amt]) => amt && k.endsWith(`>${dst}`))
    .map(([k]) => k.slice(0, -dst.length - 1));

/**
 * What reaches one of its inputs: the cables there that carry anything, or the wiring inside with no cable in, and the
 * routes.
 */
const ptnInto = (p: StoryParams, dst: string): string[] => [
  ...ptnWired(p, dst),
  ...ptnRouted(p, dst),
];
function ptnWired(p: StoryParams, dst: string): string[] {
  const cabled = ptnCables(p, dst);
  if (cabled.length) return cabled.filter(([, amt]) => amt).map(([src]) => src);
  // the one wire inside that the definition leaves to the engine is VCA 1 to the output
  const n = p.normals?.[dst] ?? (dst === 'delayIn' ? 'vca' : undefined);
  const [sig, amt] = Array.isArray(n) ? n : [n, 1];
  return typeof sig === 'string' && amt ? [sig] : [];
}

/** Whether a cable can raise FOLDS: an ASR with INV on only ever goes below zero. */
const ptnFoldsUp = (p: StoryParams, q: ProtonParams): boolean =>
  ptnCables(p, 'ptnFolds').some(
    ([src, amt]) => amt && !(/^ptnAsr/.test(src) && q.asr[src === 'ptnAsr1' ? 0 : 1].invert)
  );

/** The folder passes nothing: FOLDS at zero with no cable to raise it, in any mode but bypass. */
const ptnShut = (p: StoryParams, q: ProtonParams): boolean =>
  q.fold.mode !== 'bypass' && !(q.fold.folds > 0) && !ptnFoldsUp(p, q);

/** Its two VCAs: what each hears, and what opens it. */
const PTN_VCAS = [
  { sig: 'vca', name: 'VCA 1', input: 'vcaIn', cv: 'amp', n: 0 },
  { sig: 'ptnVca2', name: 'VCA 2', input: 'ptnVca2In', cv: 'ptnVca2Cv', n: 1 },
] as const;
/** What gets through a VCA: nothing, with no BIAS and nothing opening it. */
const ptnThrough = (p: StoryParams, q: ProtonParams, n: 0 | 1): string[] =>
  q.bias[n] > 0 || ptnInto(p, PTN_VCAS[n].cv).length ? ptnInto(p, PTN_VCAS[n].input) : [];

/** Every signal that `sig` is made from, `sig` included, gathered into `seen`: back through the panel's sound path. */
function ptnWalk(p: StoryParams, q: ProtonParams, sig: string, seen: Set<string>): Set<string> {
  if (seen.has(sig)) return seen;
  seen.add(sig);
  const inputs = (...dsts: string[]) => dsts.flatMap((d) => ptnInto(p, d));
  const filter = (n: 1 | 2) => [
    ...inputs(`ptnVcf${n}In`),
    ...(q.noise > 0 ? ['noise'] : []),
    ...(q.ext > 0 ? inputs('extIn') : []),
  ];
  const from: Record<string, (() => string[]) | undefined> = {
    vca: () => ptnThrough(p, q, 0),
    ptnVca2: () => ptnThrough(p, q, 1),
    ptnMix: () => [...(q.mix < 0.995 ? ['vcf1'] : []), ...(q.mix > 0.005 ? ['vcf2'] : [])],
    vcf1: () => filter(1),
    vcf2: () => filter(2),
    ptnWf: () => (q.fold.mode === 'bypass' ? ['oscMix'] : ptnShut(p, q) ? [] : inputs('ptnWfIn')),
    oscMix: () => p.osc.flatMap((o, i) => (o.level > 0 ? [`osc${i + 1}`] : [])),
    ptnSub1: () => ['osc1'],
    ptnSub2: () => ['osc2'],
    att1: () => inputs('att1In'),
    att2: () => inputs('att2In'),
    sum1: () => inputs('sum1A', 'sum1B'),
    mult: () => inputs('multIn'),
    ptnCv: () => [
      ...(q.cvMix < 1 ? inputs('ptnCvA') : []),
      ...(q.cvMix > 0 ? inputs('ptnCvB') : []),
    ],
    lfoUni: () => ['lfo'],
    lfoTri: () => ['lfo'],
    lfoSq: () => ['lfo'],
    lfo2Uni: () => ['lfo2'],
  };
  (from[sig]?.() ?? []).forEach((x) => ptnWalk(p, q, x, seen));
  return seen;
}

/** Everything heard at the main output. */
function ptnHeard(p: StoryParams, q: ProtonParams): Set<string> {
  const seen = new Set<string>();
  ptnInto(p, 'delayIn').forEach((s) => ptnWalk(p, q, s, seen));
  return seen;
}

/** Whether input `dst` does anything, with the signals in `on` in use: its part is one of them and no knob shuts it. */
function ptnTakes(p: StoryParams, q: ProtonParams, dst: string, on: Set<string>): boolean {
  const mod = (n: 1 | 2) => on.has(`vcf${n}`) && q.vcf[n - 1].mod > 0;
  const osc = /^(pitch|pw|wave)([12])$/.exec(dst);
  if (osc) return on.has(`osc${osc[2]}`);
  switch (dst) {
    case 'pitchAll':
      return on.has('osc1') || on.has('osc2');
    case 'ptnWfIn':
      return on.has('ptnWf') && q.fold.mode !== 'bypass' && !ptnShut(p, q);
    case 'ptnFolds':
      return on.has('ptnWf') && q.fold.mode !== 'bypass';
    case 'ptnSym':
      return on.has('ptnWf') && (q.fold.mode === 'half' || q.fold.mode === 'full');
    case 'ptnMod1':
      return mod(1) || (q.link !== 0 && mod(2));
    case 'ptnMod2':
      return !q.link && mod(2);
    case 'ptnVcf1In':
    case 'res':
      return on.has('vcf1');
    case 'ptnVcf2In':
    case 'ptnRes2':
      return on.has('vcf2');
    case 'extIn':
      return q.ext > 0 && (on.has('vcf1') || on.has('vcf2'));
    case 'vcaIn':
      return on.has('vca');
    case 'amp':
      return on.has('vca') && q.bias[0] < 1;
    case 'ptnVca2In':
      return on.has('ptnVca2');
    case 'ptnVca2Cv':
      return on.has('ptnVca2') && q.bias[1] < 1;
    case 'att1In':
    case 'att2In':
      return on.has(dst.slice(0, 4));
    case 'sum1A':
    case 'sum1B':
      return on.has('sum1');
    case 'multIn':
      return on.has('mult');
    case 'ptnCvA':
      return on.has('ptnCv') && q.cvMix < 1;
    case 'ptnCvB':
      return on.has('ptnCv') && q.cvMix > 0;
    case 'lfoRate':
    case 'lfoTrig':
    case 'lfoShape':
      return on.has('lfo');
    case 'lfo2Rate':
    case 'lfo2Trig':
    case 'lfo2Shape':
      return on.has('lfo2');
    case 'ptnGate1':
    case 'ptnGate2':
      return on.has(`ptnAsr${dst.slice(-1)}`);
    default:
      return true;
  }
}

/** Everything in use: what is heard, what moves it, what moves that, and so on. */
function ptnUsed(p: StoryParams, q: ProtonParams): Set<string> {
  const on = ptnHeard(p, q);
  const dsts = new Set([
    ...Object.keys(p.normals ?? {}),
    ...Object.keys({ ...p.cables, ...p.routes }).map((k) => k.split('>')[1]),
  ]);
  for (let before = -1; before !== on.size;) {
    before = on.size;
    // synced, Oscillator 2 takes its restarts from Oscillator 1
    if (on.has('osc2') && (p.osc[1]?.syncTo ?? -1) >= 0) on.add('osc1');
    for (const d of dsts)
      if (ptnTakes(p, q, d, on)) ptnInto(p, d).forEach((s) => ptnWalk(p, q, s, on));
  }
  return on;
}

/** `gated` for the PROTON: whether the part this parameter belongs to is out of use as it is patched. */
function ptnGated(path: string, p: StoryParams, q: ProtonParams): boolean {
  // copies of VCF 1 and VCA 1, for whatever reads a filter; the PROTON's own are under `proton`
  if (/^(filter|vca)\./.test(path)) return true;
  const on = ptnUsed(p, q);
  const [head, a, b, c] = path.split('.');
  if (head === 'cables') return !ptnTakes(p, q, path.split('>')[1], on);
  if (head === 'cut') return !ptnTakes(p, q, a, on);
  if (head === 'osc') return !on.has(b === 'level' ? 'oscMix' : `osc${Number(a) + 1}`);
  if (head === 'lfo' || head === 'lfo2') return !on.has(head);
  if (head !== 'proton') return false;
  switch (a) {
    case 'fold':
      return b === 'sym'
        ? !ptnTakes(p, q, 'ptnSym', on)
        : b === 'folds'
          ? !ptnTakes(p, q, 'ptnFolds', on)
          : !on.has('ptnWf');
    case 'vcf':
      // LINK leaves VCF 2 with VCF 1's source, so its MOD DEPTH still counts
      return (
        !on.has(`vcf${Number(b) + 1}`) ||
        (c === 'mod' && !ptnSource(p, q, b === '0' ? 1 : 2).length)
      );
    case 'link':
      return !on.has('vcf2');
    case 'mix':
      return !on.has('ptnMix');
    case 'noise':
    case 'ext':
      return !on.has('vcf1') && !on.has('vcf2');
    case 'bias':
      return !on.has(b === '0' ? 'vca' : 'ptnVca2');
    case 'asr':
      return !on.has(`ptnAsr${Number(b) + 1}`);
    case 'cvMix':
      return !on.has('ptnCv');
    default:
      return false;
  }
}

/** What moves the cutoff of filter `n`, through its MOD DEPTH. */
const ptnSource = (p: StoryParams, q: ProtonParams, n: 1 | 2): string[] =>
  ptnInto(p, n === 2 && !q.link ? 'ptnMod2' : 'ptnMod1');

/** The filters heard, by number. */
const ptnFilters = (on: Set<string>): (1 | 2)[] =>
  ([1, 2] as const).filter((n) => on.has(`vcf${n}`));

/** Its audio inputs, each with what it feeds. */
const PTN_AUDIO: [string, string][] = [
  ['ptnWfIn', 'the wavefolder'],
  ['ptnVcf1In', 'VCF 1'],
  ['ptnVcf2In', 'VCF 2'],
  ['extIn', 'both filters'],
  ['vcaIn', 'VCA 1'],
  ['ptnVca2In', 'VCA 2'],
];

function ptnShape(def: SynthDef, p: StoryParams, q: ProtonParams): string {
  const on = ptnHeard(p, q);
  const src = sources(def, p);
  const parts = src.map((s) => `${s.name} is ${list(s.words)}`);
  const cabled = PTN_AUDIO.flatMap(([dst, where]): [string[], string][] => {
    const from = ptnCables(p, dst).length && ptnTakes(p, q, dst, on) ? ptnInto(p, dst) : [];
    return from.length ? [[from, def.destNames?.[dst] ?? where]] : [];
  });
  const ringing = ptnFilters(on).filter((n) => q.vcf[n - 1].res >= 0.98 && !q.vcf[n - 1].soft);
  const rings = ringing.length
    ? `${list(ringing.map((n) => `VCF ${n}`))} ringing, close to a plain sine at the cutoff`
    : '';
  const alone = !src.length && !cabled.length;
  const bits: string[] = [];
  if (src.length)
    bits.push(
      src.length === 1
        ? `one source is in the oscillator mix: ${parts[0]}.`
        : `${count(src.length)} sources are added together in the oscillator mix: ${list(parts)}.`
    );
  // a folder with a floor (the West Pest's) passes the plain wave there, and its knob is what is above it
  const floor = q.fold.floor ?? 0;
  const folded = (q.fold.folds - floor) / (1 - floor);
  const movers = ptnRouted(p, 'ptnFolds');
  const moved = ptnCables(p, 'ptnFolds').some(([, amt]) => amt)
    ? ' and a cable moving it from there'
    : movers.length
      ? ` and ${list(movers.map((s) => named(def, s)))} moving it from there`
      : '';
  if (on.has('ptnWf') && q.fold.mode !== 'bypass' && !ptnShut(p, q))
    bits.push(
      floor && folded < 0.005 && !moved
        ? 'the wavefolder is at its lowest, where a single wave passes as it is.'
        : q.fold.mode === 'am'
          ? 'the wavefolder is on AM, which only sets how loud it lets them on.'
          : `the wavefolder bends the peaks back on themselves${q.fold.mode === 'half' ? ' at half intensity' : ''}, with ${def.destNames?.ptnFolds ?? 'FOLDS'} at ${pct(folded)}${moved}: the more folds, the more ripples in each cycle.`
    );
  if (on.has('noise'))
    bits.push(
      alone && rings
        ? `white noise sets off what you see: ${rings}, with the noise as fuzz on the line.`
        : `white noise ${alone ? 'is what you hear' : 'is mixed in as well'}: it has no repeating shape, so it shows as fuzz on the line.`
    );
  cabled.forEach(([from, where]) =>
    bits.push(`a cable feeds ${list(from.map((s) => named(def, s)))} into ${where}.`)
  );
  if (bits.length) return sentences(bits);
  if (rings) return `No oscillator or noise reaches the filters. What you see is ${rings}.`;
  return on.has('ptnWf') && ptnShut(p, q)
    ? 'FOLDS is at zero, and the wavefolder passes nothing there, so the trace is a flat line. Turn FOLDS up or set the wavefolder to BP.'
    : 'No oscillator or noise is reaching the output, so there is no wave to see. Turn one up, or check the cables on its way out.';
}

function ptnMix(def: SynthDef, p: StoryParams, q: ProtonParams): string {
  const on = ptnHeard(p, q);
  const levels = sources(def, p).map((s) => `${s.name} at ${pct(s.o.level)}`);
  if (on.has('noise')) levels.push(`noise at ${pct(q.noise)}`);
  if (q.ext > 0 && ptnFilters(on).length) levels.push(`the external input at ${pct(q.ext)}`);
  if (!levels.length) return '';
  return sentences([
    `${list(levels)}.`,
    levels.length === 1
      ? 'that is how much of it goes on, and so how tall the trace is.'
      : 'that sets how much each one counts towards the height of the trace.',
  ]);
}

function ptnFilter(def: SynthDef, p: StoryParams, q: ProtonParams): string {
  const on = ptnHeard(p, q);
  const heard = ptnFilters(on);
  const bits = heard.map((n) => {
    const f = q.vcf[n - 1];
    const own = [`${cap(named(def, `vcf${n}`))} is ${MODE_WORD[f.mode]} at ${hz(f.cutoff)}.`];
    if (f.res >= 0.98 && !f.soft)
      own.push('Its resonance is high enough to ring by itself, a tone of its own at the cutoff.');
    else if (f.res > 0.25)
      own.push(
        `Its resonance is at ${pct(f.res / 1.05)}: a wobble at the cutoff pitch after each edge.`
      );
    if (f.env)
      own.push(
        `${cap(envName(def, 'env1'))} moves its cutoff by ${Math.abs(f.env).toFixed(1)} octaves ${f.env > 0 ? 'up' : 'down'} on each note.`
      );
    return own.join(' ');
  });
  if (heard.length === 2 && on.has('ptnMix') && q.mix > 0.005 && q.mix < 0.995)
    bits.push(
      `FLT MIX adds the two side by side, ${pct(1 - q.mix)} of VCF 1 and ${pct(q.mix)} of VCF 2.`
    );
  if (heard.some((n) => q.vcf[n - 1].mode === 'lp'))
    bits.push(
      'A low-pass filter rounds the corners off the wave: the lower the cutoff, the rounder.'
    );
  return sentences(bits);
}

function ptnAmp(def: SynthDef, p: StoryParams, q: ProtonParams): string {
  const on = ptnHeard(p, q);
  const bits: string[] = [];
  const out = ptnInto(p, 'delayIn').filter((s) => s !== 'vca');
  if (out.length)
    bits.push(
      `a cable in OUT(IN) sends ${list(out.map((s) => named(def, s)))} to the output instead of VCA 1.`
    );
  // the last VCA sets the height of the trace; one before it, only what goes on to the next part
  const ends = ptnInto(p, 'delayIn');
  for (const { sig, input, cv, n } of PTN_VCAS) {
    if (!on.has(sig)) continue;
    const name = named(def, sig);
    const bias = q.bias[n];
    const last = ends.includes(sig);
    const openers = bias < 1 ? ptnInto(p, cv) : [];
    if (!openers.length && !(bias > 0))
      bits.push(
        `nothing is opening ${name}, so it lets nothing through. Turn its BIAS up or change what is patched into its CV.`
      );
    const sets = last ? 'the height of the trace' : 'how much goes on from there';
    for (const src of openers) {
      if (src !== 'env1' && src !== 'env2') {
        bits.push(`${named(def, src)} opens and closes ${name}, and so sets ${sets}.`);
        continue;
      }
      const e = envFor(p, src);
      bits.push(
        `${envName(def, src)} opens ${name}, which sets ${sets} over time: attack ${secs(e.a)}, decay ${secs(e.d)}, sustain ${pct(e.s)}, release ${secs(e.r)}.`
      );
    }
    if (!(bias > 0)) continue;
    // a drone, unless all it hears comes through the other VCA, which shuts between notes
    const other = PTN_VCAS[n ? 0 : 1];
    const feeds = ptnInto(p, input);
    const shutBefore =
      q.bias[other.n] <= 0 && feeds.length > 0 && feeds.every((x) => x === other.sig);
    bits.push(
      last && !shutBefore
        ? `${name} is held ${pct(bias)} open with no key down (a drone), so there is a trace on screen even when you are not playing.`
        : `${name} is held ${pct(bias)} open by its BIAS.`
    );
  }
  return sentences(bits);
}

/** What each of its inputs moves. The two cutoffs are worked out apart, as LINK and the MOD DEPTH knobs steer them. */
const PTN_MOVED: Record<string, string | undefined> = {
  pitchAll: 'the pitch of both oscillators',
  pitch1: 'the pitch of Oscillator 1',
  pitch2: 'the pitch of Oscillator 2',
  pw1: 'the pulse width of Oscillator 1',
  pw2: 'the pulse width of Oscillator 2',
  wave1: 'the shape of Oscillator 1',
  wave2: 'the shape of Oscillator 2',
  ptnFolds: 'FOLDS',
  ptnSym: 'SYMMETRY',
  res: 'the resonance of VCF 1',
  ptnRes2: 'the resonance of VCF 2',
  amp: 'the loudness',
  ptnVca2Cv: 'the loudness of VCA 2',
};

/** One of its ASRs in words. INV sends it below zero; REV swaps its two times. */
function ptnAsrText(name: string, e: ProtonParams['asr'][number]): string {
  const [first, second] = (e.reverse ? [e.r, e.a] : [e.a, e.r]).map(secs);
  const how = e.reverse ? ' is reversed: it' : '';
  return e.invert
    ? `${name}${how} falls below zero over ${first} and comes back up over ${second}.`
    : `${name}${how} rises over ${first} and falls over ${second}.`;
}

function ptnMove(def: SynthDef, p: StoryParams, q: ProtonParams): string {
  const on = ptnUsed(p, q);
  const moves = new Map<string, string[]>();
  const add = (src: string, what: string) => moves.set(src, [...(moves.get(src) ?? []), what]);
  for (const [k, amt] of Object.entries({ ...p.cables, ...p.routes })) {
    const [src, dst] = k.split('>');
    const what = PTN_AUDIO.some(([d]) => d === dst)
      ? undefined
      : (def.destNames?.[dst] ?? PTN_MOVED[dst]);
    if (what && amt && ptnInto(p, dst).includes(src) && ptnTakes(p, q, dst, on)) add(src, what);
  }
  for (const n of ptnFilters(on))
    if (q.vcf[n - 1].mod > 0)
      ptnSource(p, q, n).forEach((src) => add(src, `the cutoff of VCF ${n}`));
  if (!moves.size)
    return 'Nothing is modulating the voice, so the trace stands still for as long as the note is held.';
  const bits = [...moves].map(
    ([src, whats]) => `${named(def, src)} moves ${list([...new Set(whats)])} as the note plays.`
  );
  const lfos: [string, number | undefined][] = [
    ['lfo', p.lfo?.rate],
    ['lfo2', p.lfo2?.rate],
  ];
  for (const [sig, rate] of lfos)
    if (rate && ['', 'Uni', 'Tri', 'Sq'].some((form) => moves.has(sig + form)))
      bits.push(
        `${named(def, sig)} runs at ${rate.toFixed(2)} Hz, so one sweep takes about ${secs(1 / rate)}.`
      );
  q.asr.forEach((e, i) => {
    if (moves.has(`ptnAsr${i + 1}`)) bits.push(ptnAsrText(`ASR ${i + 1}`, e));
  });
  return sentences(bits);
}

/** The cutoff the scope marks: of the PROTON's two filters, the one heard, or of both the one FLT MIX favours. */
function cutoffOf(def: SynthDef, p: StoryParams): number | null {
  if (p.proton) {
    const heard = ptnFilters(ptnHeard(p, p.proton));
    const n = heard.length === 2 ? (p.proton.mix > 0.5 ? 2 : 1) : heard[0];
    return n ? p.proton.vcf[n - 1].cutoff : null;
  }
  if (p.matriarch) {
    const n = mtFilters(p)[0];
    return n ? mtCutoff(p.matriarch, n) : null;
  }
  return p.filter && !ownVoice(p) && !filterless(def, p) ? p.filter.cutoff : null;
}

const TEXT: Record<StageId, (def: SynthDef, p: StoryParams) => string> = {
  shape: shapeText,
  pitch: pitchText,
  width: widthText,
  mix: mixText,
  filter: filterText,
  amp: ampText,
  move: moveText,
  dirt: dirtText,
  level: levelText,
  other: () => '',
};

/** The stages that each voice of a synth of several has to itself; the rest are the whole synth's. */
const OWN_STAGES: StageId[] = ['shape', 'pitch', 'width', 'mix', 'filter', 'amp', 'move'];

/** Whether voice `i` of a synth of several is heard, or shapes one that is. */
function voiceOn(p: StoryParams, i: number): boolean {
  const all = [p, ...(p.chans ?? [])];
  // one turned down still shapes the trace through a next one that it syncs or modulates
  const link = all[i + 1]?.chain;
  return voiceUp(p, i) || (!!(link?.sync || link?.fm || link?.cut) && voiceOn(p, i + 1));
}
/** Whether voice `i` is turned up itself. */
const voiceUp = (p: StoryParams, i: number): boolean =>
  p.dual ? p.dual.level[i] > 0 : turnedUp([p, ...(p.chans ?? [])][i]);

/** A stage of a voice turned down, which shows only through the next one: what it is, and what moves it. */
function behindText(id: StageId, def: SynthDef, p: StoryParams): string {
  if (id === 'pitch' || id === 'move') return TEXT[id](def, p);
  const src = id === 'shape' ? sources(def, p) : [];
  return src.length
    ? sentences([
        `${list(src.map((s) => `${s.name} is ${list(s.words)}`))}.`,
        'it is not turned up itself: you hear it only in what it does to the channel after it.',
      ])
    : '';
}

/** What the voices numbered `nos` are called: their names on the panel (`voiceParts`), or channels by number. */
function voiceNames(def: SynthDef, nos: number[]): string {
  const names = nos.map((n) => def.voiceParts?.[n - 1]?.name);
  if (names.every((n): n is string => !!n)) return list(names);
  return `Channel${nos.length > 1 ? 's' : ''} ${list(nos.map(String))}`;
}

/** A stage in words: on a synth of several voices, each one heard in turn, those that read alike told together. */
function stageText(id: StageId, def: SynthDef, p: StoryParams): string {
  const own = OWN_STAGES.includes(id);
  if (own && ownVoice(p)) return '';
  if (!p.chans?.length || !own) return TEXT[id](def, p);
  const told: { nos: number[]; text: string }[] = [];
  [p, ...p.chans].forEach((c, i) => {
    const part = def.voiceParts?.[i]?.signalNames;
    const named = part ? { ...def, signalNames: { ...def.signalNames, ...part } } : def;
    const text = voiceUp(p, i) ? TEXT[id](named, c) : voiceOn(p, i) ? behindText(id, named, c) : '';
    if (!text) return;
    const same = told.find((t) => t.text === text);
    if (same) same.nos.push(i + 1);
    else told.push({ nos: [i + 1], text });
  });
  return told.map(({ nos, text }) => `${voiceNames(def, nos)}: ${text}`).join(' ');
}

// ── who is responsible ──────────────────────────────────────────────────────

/** The moves that ask "does this control matter?": a slight adjustment each way, or the other positions of a switch. */
function movesOf(c: Control, cur: ControlValue | undefined): [ControlValue[], ControlValue[]] {
  if (c.kind === 'cont') {
    const n = Number(cur);
    const span = c.max - c.min;
    const near = [n - span * NUDGE, n + span * NUDGE]
      .filter((x) => x >= c.min && x <= c.max)
      .map(round);
    const ends = [c.max, c.min].filter((x) => x !== cur);
    return [near, ends];
  }
  if (c.kind === 'bool') return [[!cur], []];
  return [c.options.map((o) => o.v).filter((x) => x !== cur), []];
}

/** One control, cable or the mod wheel, listed under a stage. */
export interface StoryEntry {
  key: string;
  kind: 'control' | 'cable' | 'wheel';
  name: string;
  value: string;
  module: SynthModule;
}

type Filed = Partial<Record<StageId, StoryEntry[]>>;

/**
 * Which controls, cables and the mod wheel shape which part of the picture.
 * → { on: { stageId: [entry] }, zero: { stageId: [entry] } } with entry = { key, name, value, module }.
 * `on` is in the picture now; `zero` can be heard if it is moved, but as it stands everything it feeds is zero or off.
 * A control whose every move leaves the engine parameters alone is left out altogether — it has nothing to do with this trace.
 */
function attribute(
  def: SynthDef,
  values: ControlValues,
  cables: CableLike[],
  wheel: number,
  base: StoryParams
): { on: Filed; zero: Filed } {
  const baseJson = JSON.stringify(base);
  const on: Filed = {};
  const zero: Filed = {};
  const file = (entry: StoryEntry, stages: StageId[], state: 'on' | 'zero') => {
    const into = state === 'zero' ? zero : on;
    stages.forEach((s) => {
      (into[s] = into[s] || []).push(entry);
    });
  };
  const test = (variants: (() => StoryParams)[]) => {
    const paths = new Set<string>();
    let live = false;
    let fromZero = true;
    for (const make of variants) {
      let p: StoryParams;
      try {
        p = make();
      } catch {
        continue;
      }
      if (JSON.stringify(p) === baseJson) continue;
      live = true;
      diffPaths(base, p, '', paths);
      if (!onlyFromZero(base, p)) fromZero = false;
    }
    const heard = [...paths].filter((x) => !gated(x, base));
    return { live: live && heard.length > 0, fromZero, stages: [...new Set(heard.map(stageOf))] };
  };

  for (const c of def.controls) {
    if (c.ui) continue;
    const cur = values[c.id];
    const [near, ends] = movesOf(c, cur);
    const withValue = (x: ControlValue) => () =>
      engineOf(def, { ...values, [c.id]: x }, cables, wheel);
    let r = test(near.map(withValue));
    // A control that a slight adjustment does not move at all (a two-position knob, a stepped switch): try its ends.
    if (!r.live && ends.length) r = test(ends.map(withValue));
    if (!r.live) continue;
    // A many-position switch is never "off": a position that happens to feed the engine a 0 is still a choice.
    const state = c.kind !== 'enum' && r.fromZero ? 'zero' : 'on';
    file(
      {
        key: c.id,
        kind: 'control',
        name: displayName(def, c),
        value: formatValue(c, cur, values),
        module: c.module,
      },
      r.stages,
      state
    );
  }

  const jm = jackMap(def);
  cables.forEach((cb) => {
    const r = test([
      () =>
        engineOf(
          def,
          values,
          cables.filter((x) => x !== cb),
          wheel
        ),
    ]);
    if (!r.live) return;
    const from = jm[cb.from];
    const to = jm[cb.to];
    const name = `${(from && (from.name || cleanLabel(from))) || cb.from} → ${(to && (to.name || cleanLabel(to))) || cb.to}`;
    file(
      { key: `${cb.from}>${cb.to}`, kind: 'cable', name, value: 'patched', module: 'patch' },
      r.stages,
      'on'
    );
  });

  const wheelTest = test([() => engineOf(def, values, cables, wheel > 0.5 ? 0 : 1)]);
  if (wheelTest.live)
    file(
      { key: WHEEL, kind: 'wheel', name: 'Mod wheel', value: pct(wheel), module: 'mod' },
      wheelTest.stages,
      wheel > 0.02 ? 'on' : 'zero'
    );

  return { on, zero };
}

const byName = (a: StoryEntry, b: StoryEntry) => a.name.localeCompare(b.name);

/** The part of the synth each stage is about. */
const STAGE_MODULES: Record<StageId, SynthModule> = {
  shape: 'osc',
  pitch: 'osc',
  width: 'osc',
  mix: 'mixer',
  filter: 'filter',
  amp: 'env',
  move: 'mod',
  dirt: 'fx',
  level: 'amp',
  other: 'util',
};

/** One stage of the story: what this part of the picture is, and who is shaping it. */
export interface StoryStage {
  id: StageId;
  /** The part of the synth it is about, whose colour and sign it has in the scope. */
  module: SynthModule;
  title: string;
  text: string;
  on: StoryEntry[];
  zero: StoryEntry[];
}

/** Everything the scope panel says in words. `error` is set (and `stages` empty) when the panel cannot be read. */
export interface WaveStory {
  error: string;
  stages: StoryStage[];
  cutoff: number | null;
}

/**
 * Everything the scope panel says in words: what the picture is, and stage by stage what makes it look like that
 * and which controls are doing it. Pure, and cheap enough to run whenever the panel changes (no audio is rendered).
 */
export function waveStory(
  def: SynthDef,
  values: ControlValues,
  cables: CableLike[],
  wheel: number
): WaveStory {
  let base: StoryParams;
  try {
    base = engineOf(def, values, cables, wheel);
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err), stages: [], cutoff: null };
  }
  const { on, zero } = attribute(def, values, cables, wheel, base);
  const stages = STAGES.map(([id, title]) => {
    const text = stageText(id, def, base);
    const onList = (on[id] || []).sort(byName);
    const zeroList = (zero[id] || []).sort(byName);
    return { id, module: STAGE_MODULES[id], title, text, on: onList, zero: zeroList };
  }).filter((s) => s.text);
  // the first voice heard, on a synth of several
  const shown = [base, ...(base.chans ?? [])].find((_, i) => voiceOn(base, i)) ?? base;
  return {
    error: '',
    stages,
    cutoff: cutoffOf(def, shown),
  };
}

/** The story's words alone, without working out which controls shape each stage: for a reader that only needs to say it. */
export function waveWords(
  def: SynthDef,
  values: ControlValues,
  cables: CableLike[],
  wheel: number
): { id: StageId; text: string }[] {
  const base = engineOf(def, values, cables, wheel);
  return STAGES.map(([id]) => ({ id, text: stageText(id, def, base) })).filter((s) => s.text);
}

/** One source of sound the story names: an oscillator by its number, with what it puts out, or the noise. */
export interface WaveSource {
  /** Which voice it is in, on a synth of several: 0 for the first. */
  voice: number;
  source: `osc${number}` | 'noise';
  waves: string[];
}

/**
 * The sources the story says are heard, for holding it against the signal diagram. Null for a synth whose engine is
 * its own, which the story says nothing of.
 */
export function waveSources(
  def: SynthDef,
  values: ControlValues,
  cables: CableLike[]
): WaveSource[] | null {
  const base = engineOf(def, values, cables, 0);
  if (ownVoice(base) || base.subharm) return null;
  return [base, ...(base.chans ?? [])].flatMap((p, voice) =>
    voiceUp(base, voice)
      ? [
          ...sources(def, p).map((s): WaveSource => ({
            voice,
            source: `osc${s.i + 1}`,
            waves: s.waves,
          })),
          ...((p.proton ? ptnHeard(p, p.proton).has('noise') : noiseHeard(p))
            ? [{ voice, source: 'noise' as const, waves: [] }]
            : []),
        ]
      : []
  );
}

/** The note name nearest a frequency, with how far off it is. → { name: 'A2', cents: -12 } or null. */
const NOTES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
export function noteAt(freq: number | null | undefined): { name: string; cents: number } | null {
  if (!freq || freq < 20 || freq > 8000) return null;
  const midi = 69 + 12 * Math.log2(freq / 440);
  const near = Math.round(midi);
  return {
    name: `${NOTES[((near % 12) + 12) % 12]}${Math.floor(near / 12) - 1}`,
    cents: Math.round((midi - near) * 100),
  };
}
