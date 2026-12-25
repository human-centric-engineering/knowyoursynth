'use client';

/**
 * The routing view (`f-routing-view` t-142, drawn as a manual's flow diagram in t-146): the back of the panel, a
 * diagram of how the synth's parts are wired. The page flips the panel over to it from Signal, one of the
 * views on the panel's head strip.
 *
 * It is drawn on the faceplate in its silkscreen ink, as the rails are (`--rail-face` / `--rail-print`, from the
 * page), so it is the panel's colours in Hardware and ink on paper in Outline. Blocks are laid out by
 * `layoutRouting()` for the room there is and drawn at their own size, so the print is always the size it says it is;
 * what does not fit scrolls. A block is the part's symbol, its name, what it is set to (`blockReading`), and a lamp in
 * its module's colour, the shared one (`moduleOf`), as it stands off the face (`face`, from `faceRoles()`). Lines differ
 * by how they are drawn as well as by colour (`f-player-drawers` t-462, the `Signal` board): audio thick and in the
 * colour of what makes the sound, control thin and in ink, gate dotted, and what the patch does not use faint and
 * dashed. The player's cables are drawn over them as cables, in their colours, with a jack at each end.
 *
 * Two layers of "in use". What `routingState()` says the patch routes is drawn solid, the rest faint: structural,
 * so a filter closed to nothing is still solid. Over that, what is going through it now (`routingActivity()`, from
 * the engine's meters and output level) lights the lamps and runs along the lines, and fades as the sound does; the
 * LFO, and an oscillator slow enough to see, pulse with their waves, or
 * glow steady for a visitor who asks for less motion. The meters are read as the panel's live glow reads them
 * (`createMeterReader()`), and the glow is written straight to a CSS variable (`--a`) once a frame, never through React
 * state.
 *
 * Each block is a button for its card (`RoutingCard`, t-143): hovering it, or reaching it with the keyboard, shows the
 * card beside it while the pointer or focus stays; a click, a tap, Enter or Space keeps it open and moves focus into
 * it, so its controls and jacks can be chosen. Escape puts it away and returns focus to the block.
 */

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { z } from 'zod';
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode, RefObject } from 'react';
import { moduleOf } from '@/lib/app/synths/lib/modules';
import { blockReading, soundOf } from '@/lib/app/synths/lib/routing-reading';
import { ROUTING_FLOOR, routingState, wheelReach } from '@/lib/app/synths/lib/routing';
import { routingActivity, settle } from '@/lib/app/synths/lib/routing-activity';
import { layoutRouting } from '@/lib/app/synths/lib/routing-layout';
import { createMeterReader, type LiveSource } from '@/components/app/synth/live-meters';
import { useLessMovement } from '@/components/app/ui/less-movement';
import { MODULE_MARKS } from '@/components/app/synth/module-mark';
import { RoutingCard, type RoutingShowTarget } from '@/components/app/synth/routing-card';
import type { CableLike } from '@/lib/app/synths/lib/patch';
import type {
  ControlValues,
  RoutingBlock,
  RoutingSymbol,
  SynthDef,
  SynthRouting,
} from '@/lib/app/synths/contract';

/** What the view reads the output's level from: the engine's analyser, as the scope does. */
export type RoutingSource = LiveSource;

/** The diagram's parts by id (a cable by its index in the patch), found once per render for the frame loop. */
interface Parts {
  blocks: Map<string | null, SVGGElement>;
  edges: Map<string | null, SVGGElement>;
  cables: Map<string | null, SVGGElement>;
}

/** How long a card shown on hover waits after the pointer leaves, so it can cross the gap into the card. */
const LEAVE_MS = 160;

/** The symbol cell at a block's left, and the symbol's size in it. */
const CELL = 34;
const GLYPH = 20;
/** What a letter of a block's name and of its setting takes, about, and what the lamp takes of the name's line. */
const NAME_CH = 6.9;
const VALUE_CH = 7.2;
const LAMP_ROOM = 12;

/** The symbol for a module, where a block does not name its own. */
const SYMBOL_OF: Record<string, RoutingSymbol> = {
  osc: 'osc',
  mixer: 'mixer',
  filter: 'filter',
  env: 'env',
  amp: 'amp',
  lfo: 'lfo',
  mod: 'mod',
  glide: 'pitch',
  fx: 'fx',
  out: 'out',
};

/** The designator a manual prints under each symbol. */
const TAG: Record<RoutingSymbol, string> = {
  osc: 'VCO',
  noise: 'NOISE',
  input: 'EXT',
  mixer: 'MIX',
  filter: 'VCF',
  env: 'EG',
  amp: 'VCA',
  lfo: 'LFO',
  mod: 'MOD',
  pitch: 'CV',
  midi: 'MIDI',
  fx: 'FX',
  out: 'OUT',
  util: 'UTIL',
};

/** Each symbol on a 24-unit square, in strokes: the marks the page uses for a module (`ModuleMark`), and more like them. */
const GLYPHS: Record<RoutingSymbol, ReactNode> = {
  osc: MODULE_MARKS.osc,
  noise: <path d="M2.5,12 L5,8 L7,17 L9.5,5 L12,19 L14.5,7 L17,16 L19,10 L21.5,12" />,
  input: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  mixer: MODULE_MARKS.mixer,
  filter: MODULE_MARKS.filter,
  env: MODULE_MARKS.env,
  amp: MODULE_MARKS.amp,
  lfo: MODULE_MARKS.lfo,
  mod: (
    <>
      <path d="M3,6 L11,12 M3,18 L11,12 M14.5,12 H21" />
      <circle cx="12.5" cy="12" r="2.2" />
    </>
  ),
  pitch: <path d="M3,19.5 H7 V15.5 H11 V11.5 H15 V7.5 H21" />,
  midi: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="M9,12 V19 M15,12 V19" />
      <path d="M9,5 V12 M15,5 V12" className="is-heavy" />
    </>
  ),
  fx: MODULE_MARKS.fx,
  out: (
    <path d="M3.5,9 H7.5 L12.5,4.5 V19.5 L7.5,15 H3.5 Z M15.5,8.5 C17.5,10.5 17.5,13.5 15.5,15.5 M18,6 C21.5,9.5 21.5,14.5 18,18" />
  ),
  util: <path d="M4,12 H20 M15,7 L20,12 L15,17" />,
};

/** The key: the four ways a line is drawn, with what each carries. */
const KEY = [
  { is: 'audio', name: 'Audio', says: 'The sound itself, in its source’s colour' },
  { is: 'cv', name: 'Control', says: 'A voltage moving something' },
  { is: 'gate', name: 'Gate', says: 'A key going down or up' },
  { is: 'cv is-spare', name: 'Not used', says: 'Wired, but silent in this patch' },
] as const;

const symbolOf = (b: RoutingBlock): RoutingSymbol => b.symbol ?? SYMBOL_OF[b.module] ?? 'util';

const clip = (t: string, max: number) =>
  t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;

/** A block's name in one line of `max` letters, or in two. The whole of it is the block's label, for a longer one. */
function nameLines(name: string, max: number): string[] {
  if (name.length <= max) return [name];
  const words = name.replace(/ and /g, ' + ').split(' ');
  let first = words.shift() ?? '';
  while (words.length && `${first} ${words[0]}`.length <= max) first += ` ${words.shift() ?? ''}`;
  return words.length ? [clip(first, max), clip(words.join(' '), max + 1)] : [clip(first, max)];
}

/** The room the drawing has, in px: its own box, which the page or the panel's frame sizes and the drawing does not. */
function useRoom(ref: RefObject<HTMLElement | null>): { w: number; h: number } | null {
  const [room, setRoom] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const { offsetWidth: w, offsetHeight: h } = el;
      // Nothing is laid out (a test, or the page hidden): the drawing keeps its own size.
      if (w > 0) setRoom((was) => (was && was.w === w && was.h === h ? was : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [ref]);
  return room;
}

export function RoutingView({
  def,
  routing,
  values,
  cables,
  wheel,
  source = null,
  onShow,
  panel,
  face,
}: {
  def: SynthDef;
  routing: SynthRouting;
  values: ControlValues;
  cables: (CableLike & { color?: string })[];
  /** Mod wheel position, 0..1. */
  wheel: number;
  /** Where the output's level comes from. Absent: the audio path never lights, but the keyboard and contours do. */
  source?: RoutingSource | null;
  /** Turns the panel face up with a control or jack found, from a block's card. */
  onShow?: (target: RoutingShowTarget) => void;
  /** The definition as the panel under the view draws it, for the cards' crops of it. Absent: no crops. */
  panel?: SynthDef;
  /** The colour roles in the faceplate's colours (`faceRoles()`), so a module's colour stands off the face. */
  face?: CSSProperties;
}) {
  const titleId = useId();
  const descId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const room = useRoom(scrollRef);
  // The open card: which block, and whether it was asked for (a click, a tap, Enter) and so stays, or is only shown
  // while the pointer or focus is on the block.
  const [card, setCard] = useState<{ id: string; kept: boolean } | null>(null);
  const anchorRef = useRef<Element | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const leaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stay = () => {
    if (leaveRef.current) clearTimeout(leaveRef.current);
    leaveRef.current = null;
  };
  useEffect(() => stay, []);
  const blockEl = (id: string) =>
    svgRef.current?.querySelector(`[data-block="${CSS.escape(id)}"]`) ?? null;
  // The block keyboard focus is on, if any: its card is the one to come back to when the pointer leaves.
  const focusedBlock = () => {
    const el = document.activeElement;
    return el instanceof Element && svgRef.current?.contains(el) && el.matches(':focus-visible')
      ? el.getAttribute('data-block')
      : null;
  };
  const show = (id: string, kept: boolean, byFocus = false) => {
    stay();
    // A kept card stays put while the pointer passes over other blocks; focus moving to another block takes it there.
    if (card?.kept && !kept && (!byFocus || card.id === id)) return;
    anchorRef.current = blockEl(id);
    setCard({ id, kept });
  };
  // A press or focus on a block is the block's to handle, not a reason to put the card away: it opens its own.
  const onBlock = (t: EventTarget | null) =>
    t instanceof Element && !!svgRef.current?.contains(t) && !!t.closest('[data-block]');
  const leave = () => {
    stay();
    leaveRef.current = setTimeout(() => {
      const focused = focusedBlock();
      if (focused) anchorRef.current = blockEl(focused);
      setCard((was) => (was?.kept ? was : focused ? { id: focused, kept: false } : null));
    }, LEAVE_MS);
  };
  const close = (refocus: boolean) => {
    stay();
    const el = card && blockEl(card.id);
    setCard(null);
    if (refocus && el instanceof SVGElement) el.focus();
  };
  // A press keeps the block's card open, or puts it away if it already is.
  const press = (id: string) => (card?.kept && card.id === id ? close(true) : show(id, true));
  // A kept card takes focus, so its controls are next for the keyboard and a screen reader reads it.
  const keptId = card?.kept ? card.id : null;
  useEffect(() => {
    if (keptId) cardRef.current?.focus({ preventScroll: true });
  }, [keptId]);
  const state = useMemo(
    () => routingState(def, routing, { values, cables, wheel }),
    [def, routing, values, cables, wheel]
  );
  // The mod wheel's way through, while it is up: drawn lit, as thick as it is pushed (`wheelReach`).
  const wheelUp = wheel > ROUTING_FLOOR;
  const wheelWay = useMemo(
    () =>
      new Set(wheelUp ? (wheelReach(def, routing, { values, cables, wheel })?.edges ?? []) : []),
    [def, routing, values, cables, wheel, wheelUp]
  );
  // Laid out again only when a cable goes in or comes out, not on every turn of a knob: `state.cables` is a new array
  // each time, so the memo is keyed on the blocks each cable joins and what it carries (as JSON, which no id can
  // break). On a modular or a pin matrix the cables are what place the blocks, so the drawing changes shape.
  const cableEnds = JSON.stringify(state.cables.map((c) => [c.fromBlock, c.toBlock, c.signal]));
  const { layout, cablePath } = useMemo(() => {
    const ends = z
      .array(z.tuple([z.string(), z.string(), z.enum(['audio', 'cv'])]))
      .parse(JSON.parse(cableEnds));
    const l = layoutRouting(
      routing,
      ends.map(([from, to, signal], i) => ({ id: `cable:${i}`, from, to, signal })),
      room
    );
    // A cable's path by its id: the layout leaves out one whose ends are not both blocks.
    return { layout: l, cablePath: new Map(l.cables.map((p) => [p.id, p])) };
  }, [routing, cableEnds, room]);
  const byId = useMemo(() => new Map(routing.blocks.map((b) => [b.id, b])), [routing]);
  const toneOf = (block: string) => moduleOf(byId.get(block)?.module).tone;
  // A line of sound is the colour of what makes the sound, however far along it is.
  const sound = useMemo(() => soundOf(routing, state), [routing, state]);
  // A cable's colour, from the patch: `state.cables` keeps the patch's order but drops a cable it cannot place.
  const cableColour = (from: string, to: string) =>
    cables.find((c) => c.from === from && c.to === to)?.color ?? moduleOf('patch').color;

  // The glow, once a frame: the meters and the output's level in, each part's `--a` eased towards its target. The
  // latest state and source, and the parts' elements, are read through refs, so the loop runs for as long as the
  // view is up rather than restarting (and dropping every glow to dark) with every knob turned. They are set as each
  // render commits, before the next frame can pair the old state with the new elements.
  const stateRef = useRef(state);
  const sourceRef = useRef(source);
  const partsRef = useRef<Parts | null>(null);
  const routingRef = useRef(routing);
  useLayoutEffect(() => {
    stateRef.current = state;
    sourceRef.current = source;
    routingRef.current = routing;
  });
  // The elements change only when the drawing's parts do: another routing, or a cable in or out.
  const cableKeys = JSON.stringify(state.cables.map((c) => [c.from, c.to]));
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const byAttr = (attr: string) =>
      new Map(
        [...svg.querySelectorAll<SVGGElement>(`[${attr}]`)].map((el) => [el.getAttribute(attr), el])
      );
    partsRef.current = {
      blocks: byAttr('data-block'),
      edges: byAttr('data-edge'),
      cables: byAttr('data-cable-index'),
    };
  }, [routing, layout, cableKeys]);
  const steady = useLessMovement();
  useEffect(() => {
    // Each part's eased level, and what was last written to it: a write is skipped when it would not show, but the
    // easing carries on from the exact level, or a slow fade on a fast screen would stall in steps too small to write.
    // Kept by element, weakly, so a cable's glow stays with its cable and an unplugged one is let go.
    const shown = new WeakMap<Element, number>();
    const written = new WeakMap<Element, number>();
    const read = createMeterReader();
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const meters = read(sourceRef.current, steady);
      const routing = routingRef.current;
      const a = routingActivity(routing, stateRef.current, meters);
      const dt = now - last;
      last = now;
      const parts = partsRef.current;
      const ease = (el: SVGGElement | undefined, target: number, pulsing: boolean) => {
        if (!el) return;
        const v = settle(shown.get(el) ?? 0, target, dt, pulsing);
        shown.set(el, v);
        const was = written.get(el) ?? -1;
        // Small steps wait until they add up, but landing on the target is always written.
        if (v === was || (v !== target && Math.abs(v - was) < 0.004)) return;
        written.set(el, v);
        el.style.setProperty('--a', v.toFixed(3));
      };
      for (const [id, v] of Object.entries(a.blocks)) ease(parts?.blocks.get(id), v, a.pulsing[id]);
      for (const e of routing.edges) ease(parts?.edges.get(e.id), a.edges[e.id], a.pulsing[e.from]);
      stateRef.current.cables.forEach((c, i) =>
        ease(parts?.cables.get(String(i)), a.cables[i], a.pulsing[c.fromBlock])
      );
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [steady]);

  const cardId = `${titleId}-card`;
  const open = card ? byId.get(card.id) : undefined;
  const lit = routing.blocks.filter((b) => state.blocks[b.id]).map((b) => b.name);
  const dark = routing.blocks.filter((b) => !state.blocks[b.id]).map((b) => b.name);

  const { blockW, blockH } = layout;
  const nameMax = Math.floor((blockW - CELL - 7 - LAMP_ROOM) / NAME_CH);
  const valueMax = Math.floor((blockW - CELL - 12) / VALUE_CH);
  const patched = state.cables.length > 0 || Object.keys(routing.jacks).length > 0;

  return (
    <div className="kys-routing">
      <div ref={scrollRef} className="kys-routing-scroll kys-scroll">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          width={layout.width}
          height={layout.height}
          role="group"
          aria-labelledby={titleId}
          aria-describedby={descId}
          className="kys-routing-svg"
          style={face}
        >
          <title id={titleId}>{`${def.name} signal routing`}</title>
          <desc id={descId}>
            {`In use now: ${lit.join(', ') || 'nothing'}. Not in use: ${dark.join(', ') || 'nothing'}.`}
          </desc>
          {/* What the patch uses is drawn over what it does not. */}
          {[...routing.edges.entries()]
            .sort(([, a], [, b]) => Number(state.edges[a.id]) - Number(state.edges[b.id]))
            .map(([i, e]) => {
              const p = layout.edges[i];
              const live = state.edges[e.id];
              const byWheel = live && wheelWay.has(e.id);
              const edgeStyle: CSSProperties & { '--wheel'?: string } = {
                color: e.signal === 'audio' ? toneOf(sound.get(e.id) ?? e.from) : toneOf(e.from),
              };
              if (byWheel) edgeStyle['--wheel'] = wheel.toFixed(2);
              return (
                <g
                  key={e.id}
                  data-edge={e.id}
                  data-live={live ? 'true' : 'false'}
                  data-wheel={byWheel ? 'true' : undefined}
                  className={`kys-route-edge is-${e.signal} ${live ? 'is-live' : ''} ${byWheel ? 'is-wheel' : ''}`}
                  style={edgeStyle}
                >
                  <title>{`${byId.get(e.from)?.name} → ${byId.get(e.to)?.name}${e.label ? ` (${e.label})` : ''}`}</title>
                  <path d={p.d} className="kys-route-line" />
                  <path
                    d="M0,0 L-9,-4.5 L-9,4.5 Z"
                    transform={`translate(${p.end[0]} ${p.end[1]}) rotate(${p.turn})`}
                    className="kys-route-arrow"
                  />
                  {live && <path d={p.d} className="kys-route-flow" />}
                </g>
              );
            })}
          {routing.blocks.map((b) => {
            const at = layout.blocks[b.id];
            const live = state.blocks[b.id];
            const sym = symbolOf(b);
            const lines = nameLines(b.name, nameMax);
            const top = blockH / 2 - (lines.length > 1 ? 10 : 4);
            const reading = blockReading(def, b, values, valueMax);
            return (
              <g
                key={b.id}
                data-block={b.id}
                data-live={live ? 'true' : 'false'}
                data-symbol={sym}
                className={`kys-route-block ${live ? 'is-live' : ''}`}
                style={{ color: moduleOf(b.module).tone }}
                transform={`translate(${at.x} ${at.y})`}
                role="button"
                tabIndex={0}
                aria-label={`${b.name}, ${live ? 'in use' : 'not in use'}`}
                aria-haspopup="dialog"
                aria-expanded={card?.id === b.id}
                aria-controls={card?.id === b.id ? cardId : undefined}
                onPointerEnter={(e: PointerEvent) => e.pointerType === 'mouse' && show(b.id, false)}
                onPointerLeave={(e: PointerEvent) => e.pointerType === 'mouse' && leave()}
                onFocus={(e) =>
                  e.currentTarget.matches(':focus-visible') && show(b.id, false, true)
                }
                onBlur={(e) => !cardRef.current?.contains(e.relatedTarget) && leave()}
                onClick={() => press(b.id)}
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key !== 'Enter' && e.key !== ' ') return;
                  e.preventDefault();
                  press(b.id);
                }}
              >
                <rect
                  x={-3.5}
                  y={-3.5}
                  width={blockW + 7}
                  height={blockH + 7}
                  rx={5}
                  className="kys-route-halo"
                />
                <rect width={blockW} height={blockH} rx={3} className="kys-route-box" />
                <path d={`M${CELL},0 V${blockH}`} className="kys-route-rule" />
                <g
                  className="kys-route-glyph"
                  transform={`translate(${(CELL - GLYPH) / 2} ${(blockH - GLYPH) / 2}) scale(${GLYPH / 24})`}
                >
                  {GLYPHS[sym]}
                </g>
                <text className="kys-route-name">
                  {lines.map((line, k) => (
                    <tspan key={k} x={CELL + 8} y={top + k * 13.5}>
                      {line}
                    </tspan>
                  ))}
                </text>
                <text
                  x={CELL + 8}
                  y={top + (lines.length - 1) * 13.5 + (lines.length > 1 ? 14 : 16)}
                  className="kys-route-value"
                >
                  {live ? (reading ?? TAG[sym]) : 'Not used'}
                </text>
                {live && (
                  <circle
                    cx={blockW - 6}
                    cy={6}
                    r={4.6}
                    fill={moduleOf(b.module).color}
                    className="kys-route-lamp"
                  />
                )}
              </g>
            );
          })}
          {state.cables.map((c, i) => {
            const p = cablePath.get(`cable:${i}`);
            if (!p) return null;
            // Keyed by its jacks, not its place, so its element (and the glow kept by it) stays with it when an
            // earlier cable comes out. A second cable between the same jacks is told apart by its count.
            const pair = `${c.from}>${c.to}`;
            const twin = state.cables
              .slice(0, i)
              .filter((d) => `${d.from}>${d.to}` === pair).length;
            return (
              <g
                key={`${pair}#${twin}`}
                data-cable={pair}
                data-cable-index={i}
                data-live={c.live ? 'true' : 'false'}
                className={`kys-route-edge is-cable ${c.live ? 'is-live' : ''}`}
                style={{ color: cableColour(c.from, c.to) }}
              >
                <title>{`Cable: ${byId.get(c.fromBlock)?.name} → ${byId.get(c.toBlock)?.name}`}</title>
                <path d={p.d} className="kys-route-casing" />
                <path d={p.d} className="kys-route-line" />
                {c.live && <path d={p.d} className="kys-route-flow" />}
                {[p.start, p.end].map(([x, y], k) => (
                  <circle key={k} cx={x} cy={y} r={4.5} className="kys-route-jack" />
                ))}
              </g>
            );
          })}
        </svg>
        {/* The card, by its block. Not portalled, so it comes with the panel into full screen. */}
        <Popover.Root open={!!open} onOpenChange={(o) => !o && close(false)} modal={false}>
          <Popover.Anchor virtualRef={anchorRef} />
          {open && (
            <Popover.Content
              ref={cardRef}
              id={cardId}
              aria-label={open.name}
              tabIndex={-1}
              side="bottom"
              align="center"
              sideOffset={8}
              collisionPadding={12}
              className="kys-routing-card"
              onOpenAutoFocus={(e) => e.preventDefault()}
              onCloseAutoFocus={(e) => e.preventDefault()}
              onEscapeKeyDown={(e) => {
                e.preventDefault();
                close(true);
              }}
              onPointerDownOutside={(e) => onBlock(e.target) && e.preventDefault()}
              onFocusOutside={(e) => onBlock(e.target) && e.preventDefault()}
              onPointerEnter={(e) => e.pointerType === 'mouse' && stay()}
              onPointerLeave={(e) => e.pointerType === 'mouse' && leave()}
            >
              <RoutingCard
                def={def}
                routing={routing}
                block={open}
                tag={TAG[symbolOf(open)]}
                live={state.blocks[open.id]}
                onShow={onShow}
                panel={panel}
                values={values}
              />
              <Popover.Arrow className="kys-routing-card-arrow" width={12} height={6} />
            </Popover.Content>
          )}
        </Popover.Root>
      </div>
      <ul aria-label="Key" className="kys-routing-key" style={face}>
        {KEY.map(({ is, name, says }) => (
          <li key={is} title={says}>
            <svg
              width="30"
              height="10"
              aria-hidden="true"
              className={`kys-route-edge is-${is} ${is === 'cv is-spare' ? '' : 'is-live'}`}
              style={{ color: moduleOf('osc').tone }}
            >
              <path d="M2,5 H28" className="kys-route-line" />
            </svg>
            {name}
          </li>
        ))}
        {patched && (
          <li title="A cable you plugged in, in its colour">
            <svg
              width="30"
              height="10"
              aria-hidden="true"
              className="kys-route-edge is-cable is-live"
              style={{ color: moduleOf('patch').tone }}
            >
              <path d="M5,5 H25" className="kys-route-casing" />
              <path d="M5,5 H25" className="kys-route-line" />
              <circle cx="5" cy="5" r="3.5" className="kys-route-jack" />
              <circle cx="25" cy="5" r="3.5" className="kys-route-jack" />
            </svg>
            Patch cable
          </li>
        )}
      </ul>
    </div>
  );
}
