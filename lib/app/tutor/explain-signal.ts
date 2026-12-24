import { z } from 'zod';
import { logger } from '@/lib/logging';
import { getLessonSteps } from '@/lib/app/catalogue/lesson-steps';
import { readPage, readPanel, type TutorPanel } from '@/lib/app/tutor/panel';
import { areaOf } from '@/lib/app/synths/lib/areas';
import { jackName } from '@/lib/app/synths/lib/explain';
import { controlMap, displayName, formatValue, isShown, jackMap } from '@/lib/app/synths/lib/patch';
import {
  holds,
  reachBack,
  routingState,
  wheelReach,
  type RoutingCableState,
  type RoutingState,
} from '@/lib/app/synths/lib/routing';
import { waveWords, type StageId } from '@/lib/app/synths/lib/wavestory';
import { getSynthRouting } from '@/lib/app/synths/routing';
import {
  maxAtBottom,
  type Control,
  type RoutingBlock,
  type RoutingEdge,
  type RoutingLevel,
  type RoutingWhen,
  type SynthRouting,
} from '@/lib/app/synths/contract';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

const schema = z.object({ stage: z.string().trim().min(1).max(64).optional() }).strict();

type Args = z.infer<typeof schema>;

export interface SignalData {
  synthId: string;
  text: string;
}

/**
 * The most each list takes up. The tool loop sends a result again on every later step, so a heavily patched panel is
 * cut short, and says so, rather than sent whole. The measurements behind them are in `.context/app/tutor.md`.
 */
const LIST_CHARS = {
  path: 2200,
  story: 2400,
  modulation: 1500,
  cables: 1500,
  also: 900,
  idle: 1100,
  lesson: 900,
} as const;
/** The most one result can be, its headings and notes included. The lists share it, the sound path taking first. */
export const SIGNAL_MAX_CHARS = 6500;
/** Of that, what the headings, the notes and each list's "and 3 more" can come to. */
const FRAME_CHARS = 1000;
/** Ids named on one row of the whole path; a stage asked for by itself names up to what one stop can light. */
const ROW_IDS = 5;
const STAGE_IDS = 16;
/** The most parts one question about a stage describes: a kind such as `osc` can be a dozen on a modular. */
const STAGE_PARTS = 3;

/** Rows as they are, up to `max` characters, then how many were left out. */
function fit(rows: string[], max: number): string {
  const kept: string[] = [];
  let size = 0;
  for (const row of rows) {
    size += row.length + 1;
    if (size > max) break;
    kept.push(row);
  }
  const left = rows.length - kept.length;
  if (left) kept.push(`and ${left} more, left out for length: ask for one stage`);
  return kept.join('\n');
}

/** Up to `max` of a list, then how many more there are. */
const some = (xs: string[], max: number): string =>
  xs.length > max ? `${xs.slice(0, max).join(', ')} and ${xs.length - max} more` : xs.join(', ');

/** `x1i1`, `x1i2`…: one name for each number up to `n`. */
const numbered = <T>(n: number, name: (i: number) => T): T[] =>
  Array.from({ length: n }, (_, i) => name(i + 1));

/**
 * Inputs that take sound, so a cable into one is part of the sound path whatever it carries. One that takes the place
 * of a sound wire inside needs no entry. `explain-signal.test.ts` fails on a synth's input that is in neither list here
 * nor in its own list of control inputs.
 */
export const SOUND_INPUTS: ReadonlySet<string> = new Set([
  'extIn',
  'vcfIn',
  'vcfBpIn',
  'vcfHpIn',
  'bpfIn',
  'hp6In',
  'odIn',
  'vcaIn',
  'delayIn',
  'dryIn',
  'revIn',
  'preampIn',
  'out1In',
  'out2In',
  'ringA',
  'ringB',
  // the Easel, the SOLAR 42N and the Labyrinth
  'lpg2In',
  'solExt',
  'lbUmix2',
  // the 900-series modulars: filters, amplifiers and mixers
  'fb914In',
  'lp904In',
  'hp904In',
  'lp923In',
  'hp923In',
  ...numbered(5, (n) => `a${n}ip`),
  ...numbered(5, (n) => `a${n}in`),
  ...numbered(3, (m) => m).flatMap((m) => numbered(4, (n) => `x${m}i${n}`)),
]);

/**
 * Inputs of the parts that hand on whatever they are given: multiples, attenuators, sums, inverters, a spare VCA, a
 * sample and hold. A cable into one carries sound when the part's own output goes on as sound.
 */
export const PASS_INPUTS: ReadonlySet<string> = new Set([
  'multIn',
  'att1In',
  'att2In',
  'slewIn',
  'sum1A',
  'sum1B',
  'sum2A',
  'sum2B',
  'invertIn',
  'shIn',
  'inv1In',
  'inv2In',
  'inv10In',
  'eswA',
  'eswB',
  ...numbered(4, (n) => `t${n}In`),
  ...numbered(6, (n) => `q${n}In`),
  ...numbered(3, (n) => `mtAtt${n}In`),
]);

/**
 * Control inputs of the same parts that take sound as well (the Matriarch's attenuators, which are ring modulators with
 * a sound in each input): a cable into one carries sound when it comes from a part that makes sound or has some patched into it.
 */
const RING_INPUTS: ReadonlySet<string> = new Set(numbered(3, (n) => `mtAtt${n}Cv`));
const SOUNDING: ReadonlySet<string> = new Set(['osc', 'mixer', 'filter', 'amp']);

/**
 * What an audio connection is labelled where it moves the part it reaches instead of being heard through it: it belongs
 * with the modulation, and the part it leaves is not on the sound path for it.
 */
const MODULATING: ReadonlySet<string> = new Set([
  'sync',
  'FM',
  'cross mod',
  'X-Mod',
  'FM or AM',
  'RING or FM',
  'pitch',
  'pitch (FM)',
  'pulse width',
  'cutoff',
  'cutoff (FM)',
]);
const heardThrough = (e: RoutingEdge): boolean =>
  e.signal === 'audio' && !MODULATING.has(e.label ?? '');

/** The synth as it is patched, with everything the words below need. */
interface Signal {
  panel: TutorPanel;
  routing: SynthRouting;
  state: RoutingState;
  name: (block: string) => string;
  /** Whether each cable carries sound rather than control. */
  sound: (c: RoutingCableState) => boolean;
  /** Wires inside between spare parts that carry sound patched into the first (`inner`). */
  inner: ReadonlySet<RoutingEdge>;
  /** Live connections that carry sound, between blocks; one that leads nowhere on the path is in here too. */
  audio: [from: string, to: string][];
  /** The blocks the sound passes through, in order. */
  path: RoutingBlock[];
}

function readSignal(panel: TutorPanel, routing: SynthRouting): Signal {
  const { def, values } = panel;
  const cables = panel.cables.map(([from, to]) => ({ from, to }));
  const state = routingState(def, routing, { values, cables });
  const byId = new Map(routing.blocks.map((b) => [b.id, b]));
  const jacks = jackMap(def);
  const into = (c: RoutingCableState): string => {
    const to = jacks[c.to];
    return to?.dir === 'in' ? (to.dest ?? '') : '';
  };
  const carrying = new Set(
    state.cables.filter(
      (c) =>
        c.signal === 'audio' ||
        routing.edges.some((e) => e.breaks === c.to && e.signal === 'audio') ||
        SOUND_INPUTS.has(into(c))
    )
  );
  const sound = (c: RoutingCableState) => carrying.has(c);
  // Parts that make sound, and those a cable brings it to: a ring input's cable carries sound when it comes from one
  const patch = (id: string) => byId.get(id)?.module === 'patch';
  const sounding = new Set(routing.blocks.filter((b) => SOUNDING.has(b.module)).map((b) => b.id));
  /** Wires inside from one spare part to the next, which carry what is patched into the first (Attenuator 1 into 2). */
  const inner = routing.edges.filter((e) => state.edges[e.id] && patch(e.from) && patch(e.to));
  for (let before = -1; before !== sounding.size;) {
    before = sounding.size;
    for (const c of state.cables)
      if (c.live && patch(c.toBlock) && sounding.has(c.fromBlock)) sounding.add(c.toBlock);
    for (const e of inner) if (sounding.has(e.from)) sounding.add(e.to);
  }
  const innerSound = new Set<RoutingEdge>();
  const links = (): [string, string][] => [
    ...[...innerSound].map((e): [string, string] => [e.from, e.to]),
    ...routing.edges
      .filter((e) => state.edges[e.id] && heardThrough(e))
      .map((e): [string, string] => [e.from, e.to]),
    ...state.cables
      .filter((c) => c.live && sound(c))
      .map((c): [string, string] => [c.fromBlock, c.toBlock]),
  ];
  // back through the parts that hand a signal on, one after another; one with sound wired out of it inside is a stage
  // of the path itself, where this input is a control (the 0-COAST's DYNAMICS). A sample and hold's is never that
  const passing = state.cables.filter(
    (c) =>
      c.live &&
      !sound(c) &&
      (PASS_INPUTS.has(into(c)) || (RING_INPUTS.has(into(c)) && sounding.has(c.fromBlock))) &&
      (into(c) === 'shIn' ||
        !routing.edges.some((e) => e.from === c.toBlock && e.signal === 'audio'))
  );
  for (let before = -1; before !== carrying.size + innerSound.size;) {
    before = carrying.size + innerSound.size;
    const reach = reachBack(routing.out, links());
    for (const e of inner) if (reach.has(e.to) && sounding.has(e.from)) innerSound.add(e);
    for (const c of passing) if (reach.has(c.toBlock)) carrying.add(c);
  }
  const audio = links();
  return {
    panel,
    routing,
    state,
    name: (id) => byId.get(id)?.name ?? id,
    sound,
    inner: innerSound,
    audio,
    path: inOrder(routing, audio),
  };
}

/**
 * The sound path of a panel: its blocks in order, and the live connections that carry sound between any two. For
 * holding the diagram against what the wave story hears.
 */
export function soundPath(
  panel: TutorPanel,
  routing: SynthRouting
): { path: string[]; links: [from: string, to: string][]; live: Record<string, boolean> } {
  const s = readSignal(panel, routing);
  return { path: s.path.map((b) => b.id), links: s.audio, live: s.state.blocks };
}

/** The blocks with a way to the output over `links`, each after everything that feeds it (a feedback loop aside). */
function inOrder(routing: SynthRouting, links: [string, string][]): RoutingBlock[] {
  const order: string[] = [];
  const seen = new Set<string>();
  const visit = (id: string): void => {
    if (seen.has(id)) return;
    seen.add(id);
    // in the diagram's order, which reads as the panel does
    for (const b of routing.blocks) if (links.some(([f, t]) => f === b.id && t === id)) visit(b.id);
    order.push(id);
  };
  visit(routing.out);
  const byId = new Map(routing.blocks.map((b) => [b.id, b]));
  return order.flatMap((id) => byId.get(id) ?? []);
}

/** `name [id]`, the id being what `stage` takes. */
const tag = (b: Pick<RoutingBlock, 'id' | 'name'>): string => `${b.name} [${b.id}]`;

/** A block's controls that the panel draws as it is set: a menu's other pages and effects are left out. */
function shownControls({ def, values }: TutorPanel, b: RoutingBlock): Control[] {
  const controls = controlMap(def);
  return (b.controls ?? []).flatMap((id) => {
    const c = controls[id];
    return c && isShown(c, values) ? [c] : [];
  });
}

/** What to light for a block on one row: its controls, or its jacks where it has none. */
function lights({ panel, routing }: Signal, b: RoutingBlock, max: number): string {
  const controls = shownControls(panel, b).map((c) => c.id);
  if (controls.length) return some(controls, max);
  const jacks = jacksOf(routing, b);
  return jacks.length ? `jacks ${some(jacks, max)}` : 'nothing on the panel';
}

const jacksOf = (routing: SynthRouting, b: RoutingBlock): string[] =>
  Object.entries(routing.jacks).flatMap(([jack, block]) => (block === b.id ? [jack] : []));

/** The controls a condition or a level reads. */
const whenIds = (w: RoutingWhen): string[] =>
  'all' in w ? w.all.flatMap(whenIds) : 'any' in w ? w.any.flatMap(whenIds) : [w.id];
const levelIds = (l: RoutingLevel): string[] =>
  typeof l === 'string' ? [l] : 'sum' in l ? l.sum.flatMap(levelIds) : [l.id];
/** The panel controls that set how much an edge carries; the mod wheel is not one. */
const amountIds = (e: RoutingEdge): string[] =>
  [...new Set((e.levels ?? []).flatMap(levelIds))].filter((id) => !id.startsWith('@'));

/** Every live connection that is not on the sound path: from, to, what it moves, and the knobs that set how much. */
function modulation(s: Signal): string[] {
  const onPath = new Set(s.path.map((b) => b.id));
  const rows = s.routing.edges
    .filter((e) => s.state.edges[e.id] && !s.inner.has(e) && !(heardThrough(e) && onPath.has(e.to)))
    .map((e) => {
      const by = amountIds(e);
      return `${s.name(e.from)} > ${s.name(e.to)}${e.label ? `: ${e.label}` : ''}${e.signal === 'gate' ? ' (gate)' : ''}${by.length ? ` | amount ${some(by, ROW_IDS)}` : ''}`;
    });
  const cabled = s.state.cables
    .filter((c) => c.live && !s.sound(c))
    .map((c) => `${s.name(c.fromBlock)} > ${s.name(c.toBlock)} | cable ${c.from} > ${c.to}`);
  // the panel's own connections, then the learner's, the plain key gates last
  const gate = (row: string) => (row.includes('(gate)') ? 1 : 0);
  return [...cabled, ...rows.sort((a, b) => gate(a) - gate(b))];
}

/** The wiring inside that a cable has taken the place of. */
function replaces(s: Signal, jack: string): RoutingEdge | undefined {
  return s.routing.edges.find(
    (e) => e.breaks === jack && (!e.breaksWhen || holds(e.breaksWhen, s.panel.values))
  );
}

function cableRow(s: Signal, c: RoutingCableState): string {
  const jacks = jackMap(s.panel.def);
  const label = (id: string) => {
    const j = jacks[id];
    return j ? jackName(j).replace(/\n/g, ' ') : id;
  };
  const cut = replaces(s, c.to);
  return [
    `${c.from} > ${c.to}`,
    `${label(c.from)} to ${label(c.to)}, ${s.sound(c) ? 'sound' : 'control'}`,
    ...(cut
      ? [`replaces the wire inside from ${s.name(cut.from)}${cut.label ? ` (${cut.label})` : ''}`]
      : []),
    ...(c.live ? [] : ['not heard as things stand']),
  ].join(' | ');
}

/** Which kind of part each line of the wave story is about. */
const STORY_FOR: Partial<Record<StageId, string[]>> = {
  shape: ['osc', 'noise'],
  pitch: ['osc'],
  width: ['osc'],
  mix: ['mixer'],
  filter: ['filter'],
  amp: ['amp', 'env'],
  dirt: ['fx'],
};
const STORY_NAME: Partial<Record<StageId, string>> = {
  shape: 'Sources',
  pitch: 'Pitch',
  width: 'Pulse width',
  mix: 'Mix',
  filter: 'Filter',
  amp: 'Loudness',
  dirt: 'Effects',
};
const kindOf = (b: RoutingBlock): string => b.symbol ?? b.module;

/**
 * The wave story's lines about these parts, those of them that are in use. What the sound starts from is said of the
 * whole path whatever is live, and of a filter with no source before it, which is then ringing by itself.
 */
function story({ panel, state, path }: Signal, blocks: RoutingBlock[], whole = false): string[] {
  const { def, values } = panel;
  const kinds = new Set(blocks.filter((b) => state.blocks[b.id]).map(kindOf));
  const sourced = path.some((b) => STORY_FOR.shape?.includes(kindOf(b)));
  const shape = whole || (kinds.has('filter') && !sourced);
  const cables = panel.cables.map(([from, to]) => ({ from, to }));
  return waveWords(def, values, cables, 0).flatMap(({ id, text }) =>
    (id === 'shape' && shape) || STORY_FOR[id]?.some((k) => kinds.has(k))
      ? [`${STORY_NAME[id]}: ${text}`]
      : []
  );
}

/** The whole path: what is live in signal order, what each stage does, what moves what, the cables, and what is idle. */
function wholeText(s: Signal): string {
  const { panel, routing, state } = s;
  const path = s.path.map((b) => {
    const from = routing.blocks.filter((x) => s.audio.some(([f, t]) => f === x.id && t === b.id));
    return `${tag(b)}${
      from.length
        ? ` < ${some(
            from.map((x) => x.name),
            ROW_IDS
          )}`
        : ''
    } | ${lights(s, b, ROW_IDS)}`;
  });
  const onPath = new Set(s.path.map((b) => b.id));
  const also = routing.blocks
    .filter((b) => state.blocks[b.id] && !onPath.has(b.id))
    .map((b) => `${tag(b)} | ${lights(s, b, ROW_IDS)}`);
  const words = story(s, routing.blocks, true);
  const moves = modulation(s);
  const idle = routing.blocks.filter((b) => !state.blocks[b.id]).map(tag);
  const wheel = wheelReach(panel.def, routing, {
    values: panel.values,
    cables: panel.cables.map(([from, to]) => ({ from, to })),
  });
  let room = SIGNAL_MAX_CHARS - FRAME_CHARS;
  const take = (rows: string[], max: number, write = fit): string => {
    const text = write(rows, Math.min(max, Math.max(0, room)));
    room -= text.length;
    return text;
  };
  return [
    s.path.length > 1
      ? `SOUND PATH NOW, in order (part [stage id] < what feeds it | ids to light)\n${take(path, LIST_CHARS.path)}`
      : `Nothing reaches the output of the ${panel.def.name} as it is set, so there is no sound path to show.`,
    words.length > 0 &&
      `WHAT EACH STAGE IS DOING ("the trace" is the wave on the scope)\n${take(words, LIST_CHARS.story)}`,
    also.length > 0 &&
      `ALSO IN USE, moving the sound or timing it (part [stage id] | ids to light)\n${take(also, LIST_CHARS.also)}`,
    `WHAT MOVES WHAT (from > to: what it moves | ids)\n${moves.length ? take(moves, LIST_CHARS.modulation) : 'Nothing is modulating anything.'}`,
    `CABLES IN\n${
      state.cables.length
        ? take(
            oncePerCable(state.cables).map((c) => cableRow(s, c)),
            LIST_CHARS.cables
          )
        : 'None.'
    }`,
    idle.length > 0 && `IDLE, not part of this sound\n${take(idle, LIST_CHARS.idle, fitList)}`,
    wheel &&
      wheel.blocks.length > 0 &&
      `Read with the mod wheel down. Pushed up, it reaches ${some(wheel.blocks.map(s.name), ROW_IDS)}.`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** A cable that reaches several blocks once only, heard if it is heard in any of them. */
function oncePerCable(cables: RoutingCableState[]): RoutingCableState[] {
  const byJacks = new Map<string, RoutingCableState>();
  for (const c of cables) {
    const key = `${c.from}>${c.to}`;
    if (!byJacks.has(key) || (c.live && !byJacks.get(key)?.live)) byJacks.set(key, c);
  }
  return [...byJacks.values()];
}

/** Short items on one line, up to `max` characters. */
function fitList(items: string[], max: number): string {
  let n = items.length;
  while (n > 0 && items.slice(0, n).join(', ').length > max) n--;
  return some(items, n);
}

/** Why a connection carries nothing, in the panel's terms. */
function whyOff(s: Signal, e: RoutingEdge): string {
  const { values, cables } = s.panel;
  const mute = cables.find((c) => c.some((jack) => e.mutedBy?.includes(jack)));
  if (mute) return `switched off by the cable ${mute.join(' > ')}`;
  const cable = cables.find(([from, to]) => to === e.breaks || from === e.breaks);
  if (cable && replaces(s, cable[1])?.id === e.id)
    return `replaced by the cable ${cable.join(' > ')}`;
  if (e.when && !holds(e.when, values))
    return `off at ${some([...new Set(whenIds(e.when))], ROW_IDS)}`;
  const controls = controlMap(s.panel.def);
  const down = amountIds(e).filter((id) => {
    const c = controls[id];
    return c?.kind === 'cont' && values[id] === c.min;
  });
  if (down.length) return `${some(down, ROW_IDS)} at its lowest`;
  if (!s.state.blocks[e.from]) return `${s.name(e.from)} is idle`;
  return s.state.blocks[e.to] ? 'nothing coming through' : `${s.name(e.to)} is idle`;
}

function connections(s: Signal, b: RoutingBlock, way: 'in' | 'out', max: number): string {
  const [mine, other] = way === 'in' ? (['to', 'from'] as const) : (['from', 'to'] as const);
  const [mineBlock, otherBlock] =
    way === 'in' ? (['toBlock', 'fromBlock'] as const) : (['fromBlock', 'toBlock'] as const);
  const rows = [
    ...s.state.cables
      .filter((c) => c[mineBlock] === b.id)
      .map(
        (c) => `${s.name(c[otherBlock])}, cable ${c.from} > ${c.to}${c.live ? '' : ' (not heard)'}`
      ),
    ...s.routing.edges
      .filter((e) => e[mine] === b.id)
      // what carries something first, for a list cut short
      .sort((x, y) => Number(s.state.edges[y.id]) - Number(s.state.edges[x.id]))
      .map((e) => {
        const by = amountIds(e);
        return `${s.name(e[other])}${e.label ? `: ${e.label}` : ''}${by.length ? `, amount ${some(by, ROW_IDS)}` : ''}${s.state.edges[e.id] ? '' : ` (${whyOff(s, e)})`}`;
      }),
  ];
  return rows.length ? fit(rows, max) : 'nothing';
}

/** One part by itself: what it is, how it is set, what feeds it and where it goes, live or not and why. */
function stageText(s: Signal, b: RoutingBlock, max: number): string {
  const { def, values } = s.panel;
  const own = shownControls(s.panel, b);
  const set = own
    .slice(0, STAGE_IDS)
    .map(
      (c) =>
        `${c.id} (${displayName(def, c)}) = ${formatValue(c, values[c.id], values)}${maxAtBottom(c) ? ' (down is more)' : ''}`
    );
  const sections = [...new Set(own.flatMap((c) => areaOf(def, c)?.id ?? []))];
  const jacks = jacksOf(s.routing, b);
  return [
    `${tag(b)}: ${s.state.blocks[b.id] ? 'in use' : 'idle'}. ${b.description}`,
    ...(b.specs?.length ? [b.specs.map((x) => `${x.label}: ${x.value}`).join('. ')] : []),
    `Controls: ${set.length ? set.join('; ') : 'none'}${own.length > STAGE_IDS ? `; and ${own.length - STAGE_IDS} more, for describe_synth` : ''}`,
    ...(sections.length ? [`Sections: ${some(sections, 8)}`] : []),
    ...(jacks.length ? [`Jacks: ${some(jacks, STAGE_IDS)}`] : []),
    `Fed by:\n${connections(s, b, 'in', max)}`,
    `Goes to:\n${connections(s, b, 'out', max)}`,
  ].join('\n');
}

/** The parts a `stage` names: an id, a name, or a kind (`filter`), those in use first. */
function partsNamed({ routing, state }: Signal, stage: string): RoutingBlock[] {
  const wanted = stage.toLowerCase();
  const exact = routing.blocks.find((b) => b.id === stage || b.name.toLowerCase() === wanted);
  if (exact) return [exact];
  return routing.blocks
    .filter((b) => kindOf(b) === wanted || b.module === wanted)
    .sort((a, b) => Number(state.blocks[b.id]) - Number(state.blocks[a.id]));
}

/** What the tool says of a panel, or null when `stage` names no part of it. */
export function signalText(
  panel: TutorPanel,
  routing: SynthRouting,
  stage?: string
): string | null {
  const s = readSignal(panel, routing);
  if (stage === undefined) return wholeText(s);
  const parts = partsNamed(s, stage);
  if (!parts.length) return null;
  const shown = parts.slice(0, STAGE_PARTS);
  const lines = story(s, shown);
  return [
    // several parts share what one would have to itself
    ...shown.map((b) => stageText(s, b, 900 / shown.length)),
    ...(parts.length > shown.length
      ? [`Others like it: ${fitList(parts.slice(STAGE_PARTS).map(tag), LIST_CHARS.idle)}`]
      : []),
    ...(lines.length ? [`WHAT IT IS DOING NOW\n${fit(lines, LIST_CHARS.story)}`] : []),
  ].join('\n\n');
}

/**
 * `explain_signal` (t-439): the way the sound takes through the panel as it is patched, for teaching from. What is live
 * is the signal diagram's answer (`routingState`), and the words for each stage are the scope panel's (`waveWords`), so
 * the tutor, the diagram and the scope say the same of one patch. Every id in it is one `show_on_panel` takes.
 *
 * With a library patch open it also names the lesson's steps, so the tutor can send the learner to the one that
 * teaches the point.
 */
export class ExplainSignalCapability extends BaseCapability<Args, SignalData> {
  readonly slug = 'explain_signal';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'explain_signal',
    description:
      "How the sound travels through the learner's panel as it is set and patched now: the parts in use in signal order, what each stage is doing, what modulates what, the cables and the wiring they replace, and the parts sitting idle, with the ids to light. Call it to explain the patch, or to teach signal flow, envelopes, filters, LFOs or modulation on this synth. Name a stage for one part in detail: its settings, what feeds it, where it goes, and why a connection is off. Read-only.",
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        stage: {
          type: 'string',
          description:
            'One part: a stage id from an earlier result, or a kind: osc, noise, mixer, filter, env, amp, lfo, fx.',
        },
      },
    },
  };

  async execute(
    { stage }: Args,
    context: CapabilityContext
  ): Promise<CapabilityResult<SignalData>> {
    const read = readPanel(context);
    if (!read.ok) return this.error(read.message, read.code);
    const { def } = read.panel;
    const routing = getSynthRouting(def);
    if (!routing)
      return this.error(
        `The ${def.name} has no signal diagram. Use describe_synth instead.`,
        'no_routing'
      );
    const text = signalText(read.panel, routing, stage);
    if (text === null)
      return this.error(
        `The ${def.name} has no "${stage}". Its parts are: ${fitList(routing.blocks.map(tag), LIST_CHARS.idle)}.`,
        'unknown_stage'
      );
    const lesson =
      stage === undefined ? await this.lesson(def.id, context, SIGNAL_MAX_CHARS - text.length) : '';
    return this.success({ synthId: def.id, text: [text, lesson].filter(Boolean).join('\n\n') });
  }

  /** The open library patch's steps by name. A help, not the answer, so the tool answers without it if it cannot be read. */
  private async lesson(synthId: string, context: CapabilityContext, room: number): Promise<string> {
    const page = readPage(context);
    // less the heading, and the line that says how many were left out
    const max = Math.min(LIST_CHARS.lesson, room - 150);
    if (page?.patch.from !== 'library' || !page.lesson || max <= 0) return '';
    try {
      const steps = await getLessonSteps(synthId, page.patch.id);
      if (!steps.length) return '';
      return `STEPS OF THE OPEN PATCH'S LESSON, for use_page go_to_step\n${fit(
        steps.map((title, i) => `${i + 1} ${title}`),
        max
      )}`;
    } catch (error) {
      logger.warn('tutor: the lesson steps could not be read', { synthId, error: String(error) });
      return '';
    }
  }
}
