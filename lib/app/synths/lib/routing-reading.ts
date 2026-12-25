// What the signal diagram writes and colours by (`f-player-drawers` t-462): a block's setting in a few letters, and
// which block a line of sound comes from.
import type {
  Control,
  ControlValues,
  RoutingBlock,
  SynthDef,
  SynthRouting,
} from '@/lib/app/synths/contract';
import { cleanLabel, controlMap, formatValue, isShown } from '@/lib/app/synths/lib/patch';
import type { RoutingState } from '@/lib/app/synths/lib/routing';

/** What separates a knob's position from what it comes to, as `formatValue` writes it: "3.5 · 460 ms". */
const OF = ' · ';

/** A control's setting as a block says it: what it comes to, or the choice made. Null for a bare number or a switch. */
function setting(c: Control, values: ControlValues): string | null {
  if (c.kind === 'bool') return null;
  const said = formatValue(c, values[c.id], values);
  if (c.kind === 'cont') {
    const at = said.indexOf(OF);
    if (at < 0) return null;
    // "0 st at full velocity" is "0 st"; "C3 · 131 Hz" is its pitch.
    return said.slice(at + OF.length).split(/ at | \(|: | · /)[0];
  }
  return said.split(' (')[0];
}

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** The control that says most about a part of its kind: how long a contour lasts, where a filter cuts. */
const TELLS: Partial<Record<string, RegExp>> = {
  env: /\bdecay\b|\bd$/i,
  filter: /cut|freq/i,
};

/**
 * What a block is set to now, in at most `max` letters: an oscillator's range and wave, a filter's cutoff, a contour's
 * decay, else the first of its controls that comes to something. Null where none does (an amplifier, a keyboard).
 */
export function blockReading(
  def: SynthDef,
  block: RoutingBlock,
  values: ControlValues,
  max: number
): string | null {
  const map = controlMap(def);
  const set = (block.controls ?? []).flatMap((id) => {
    const c = map[id];
    const says = c && isShown(c, values) ? setting(c, values) : null;
    return c && says ? [{ c, says }] : [];
  });
  const clip = (t: string) => (t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`);
  if (block.module === 'osc') {
    const [range, wave] = set.filter(({ c }) => c.kind === 'enum').map(({ says }) => says);
    if (range && wave) {
      const both = `${range} ${wave.toLowerCase()}`;
      return both.length <= max ? both : clip(capital(wave));
    }
    if (range) return clip(capital(range));
  }
  const tells = TELLS[block.module];
  const one =
    (tells && set.find(({ c }) => c.kind === 'cont' && tells.test(cleanLabel(c)))) ??
    set.find(({ c }) => c.kind === 'cont') ??
    set[0];
  return one ? clip(capital(one.says)) : null;
}

/**
 * The block each line of sound starts from, by the edge's id: back along the sound to what makes it, an oscillator where
 * there is one. The lines the patch uses are followed first, so with one oscillator turned up it is that one's.
 */
export function soundOf(routing: SynthRouting, state: RoutingState): Map<string, string> {
  const into = new Map<string, { from: string; live: boolean }[]>();
  const add = (from: string, to: string, live: boolean) =>
    into.set(to, [...(into.get(to) ?? []), { from, live }]);
  for (const e of routing.edges) if (e.signal === 'audio') add(e.from, e.to, state.edges[e.id]);
  for (const c of state.cables) if (c.signal === 'audio') add(c.fromBlock, c.toBlock, c.live);
  const moduleIs = new Map(routing.blocks.map((b) => [b.id, b.module]));
  const known = new Map<string, string>();
  const source = (id: string): string => {
    const was = known.get(id);
    if (was) return was;
    const seen = new Set([id]);
    const starts: string[] = [];
    for (let queue = [id]; queue.length;) {
      const next: string[] = [];
      for (const b of queue) {
        const all = into.get(b) ?? [];
        const live = all.filter((l) => l.live);
        const from = (live.length ? live : all).map((l) => l.from).filter((f) => !seen.has(f));
        if (!all.length) starts.push(b);
        for (const f of from) {
          seen.add(f);
          next.push(f);
        }
      }
      queue = next;
    }
    const found = starts.find((b) => moduleIs.get(b) === 'osc') ?? starts[0] ?? id;
    known.set(id, found);
    return found;
  };
  return new Map(
    routing.edges.flatMap((e): [string, string][] =>
      e.signal === 'audio' ? [[e.id, source(e.from)]] : []
    )
  );
}
