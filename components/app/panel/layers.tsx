'use client';

// Layers drawn over the faceplate: the Areas view, the search spotlight and the magnifier.
//
// Transliterated from the prototype file `prototype/src/panel/layers.jsx` (decision D3): same layers, same order, same drawing.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent, FocusEvent, MouseEvent, RefObject } from 'react';
import {
  badgeStore,
  moveStore,
  focusStore,
  guideStore,
  laneStore,
  offerStore,
  lensStore,
  lessonAreaStore,
  litStore,
  mapStore,
  spotStore,
  tutorMarksStore,
  useStore,
} from '@/components/app/synth/stores';
import { scrollMotion } from '@/components/app/ui/less-movement';
import type { ItemFocus, MapCellState } from '@/components/app/synth/stores';
import { panelCells } from '@/lib/app/synths/lib/cells';
import { moduleOf } from '@/lib/app/synths/lib/modules';
import { LAMP_INK, MARK, MARK_INK } from '@/lib/app/synths/lib/palette';
import { areaMap, areaPath, rectsPath } from '@/lib/app/synths/lib/areas';
import {
  controlMap,
  controlReach,
  faceView,
  formatValue,
  isShown,
  jackMap,
  jackReach,
} from '@/lib/app/synths/lib/patch';
import { WHEEL } from '@/lib/app/synths/lib/soundmap';
import {
  PAPER_VEIL,
  VEIL,
  markBox,
  panelPrint,
  placeBadges,
  printBoxes,
  veilDepth,
} from '@/components/app/panel/lesson-focus';
import { INK, MarkCircle, PAPER, knobRim, polar, valueAngle } from '@/components/app/panel/parts';
import type {
  Area,
  Control,
  ControlValue,
  ControlValues,
  Jack,
  PatchCable,
  SynthDef,
  ViewRect,
} from '@/lib/app/synths/contract';
import { movesUp } from '@/lib/app/synths/contract';

const DIM = '#05060a';

/**
 * The union outline of a set of rects: stroke every one, then mask the insides away so only the outer edge is
 * left. `id` keeps the Areas view and the spotlight from sharing a mask when both are on screen.
 */
function AreaOutline({
  rects,
  color,
  view,
  id = 'kysAreaEdge',
  rim = false,
}: {
  rects: ViewRect[];
  color: string;
  /** With the dark rim a mark of the app's own has, so it reads on every face. */
  rim?: boolean;
  view: SynthDef['view'];
  id?: string;
}) {
  return (
    <g pointerEvents="none">
      {(rim ? [true, false] : [false]).map((under) => {
        const edge = under ? `${id}-rim` : id;
        return (
          <g key={edge}>
            <mask id={edge} maskUnits="userSpaceOnUse" x="0" y="0" width={view.w} height={view.h}>
              {rects.map((r, i) => (
                <rect
                  key={i}
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={under ? 13 : 8}
                  strokeLinejoin="round"
                />
              ))}
              {rects.map((r, i) => (
                <rect key={`f${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill="#000" />
              ))}
            </mask>
            <rect
              x="0"
              y="0"
              width={view.w}
              height={view.h}
              fill={under ? MARK_INK : color}
              mask={`url(#${edge})`}
            />
          </g>
        );
      })}
    </g>
  );
}

/** Areas view: every region is tinted; the one under the pointer stays lit while the rest of the panel dims. */
export function AreaLayer({ def }: { def: SynthDef }) {
  const focusId = useStore(focusStore, (f) => (f && f.kind === 'area' ? f.id : null));
  const areas = def.areas || [];
  const active = (focusId != null && areaMap(def)[focusId]) || null;
  const { view } = def;
  const at = (
    e: PointerEvent<SVGElement> | MouseEvent<SVGElement> | FocusEvent<SVGElement>,
    a: Area,
    extra?: Partial<ItemFocus>
  ): ItemFocus => {
    const pointer = 'clientX' in e ? e : null;
    const r =
      pointer && (pointer.clientX || pointer.clientY)
        ? null
        : e.currentTarget.getBoundingClientRect();
    return {
      kind: 'area',
      id: a.id,
      x: r ? r.left + r.width / 2 : pointer ? pointer.clientX : 0,
      y: r ? r.bottom : pointer ? pointer.clientY : 0,
      tip: true,
      ...extra,
    };
  };
  return (
    <g>
      {active && (
        <path
          d={`M0 0H${view.w}V${view.h}H0Z${areaPath(active)}`}
          fillRule="evenodd"
          fill={DIM}
          opacity="0.62"
          pointerEvents="none"
        />
      )}
      {areas.map((a) => {
        const color = moduleOf(a.module).color;
        const on = active === a;
        return (
          <g key={a.id}>
            {a.rects.map((r, i) => (
              <rect
                key={i}
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                rx={a.rects.length > 1 ? 0 : 8}
                fill={color}
                fillOpacity={on ? 0.12 : active ? 0 : 0.2}
                className="kys-hit"
                style={{ cursor: 'help' }}
                tabIndex={i === 0 ? 0 : undefined}
                role={i === 0 ? 'button' : undefined}
                aria-label={i === 0 ? `${a.label}: ${a.help}` : undefined}
                onPointerEnter={(e) => focusStore.set(at(e, a, { tip: e.pointerType === 'mouse' }))}
                onPointerMove={(e) => {
                  if (e.pointerType === 'mouse') focusStore.set(at(e, a));
                }}
                onPointerLeave={() =>
                  focusStore.set((s) =>
                    s && s.id === a.id && !s.sticky ? { ...s, tip: false } : s
                  )
                }
                onClick={(e) => {
                  e.stopPropagation();
                  focusStore.set(at(e, a, { sticky: true }));
                }}
                onFocus={(e) => focusStore.set(at(e, a))}
              />
            ))}
          </g>
        );
      })}
      {active && (
        <AreaOutline rects={active.rects} color={moduleOf(active.module).color} view={view} />
      )}
    </g>
  );
}

/** The sections the open lesson step is about, as the panel has them. */
function useLessonAreas(def: SynthDef): Area[] {
  const ids = useStore(lessonAreaStore, (a) => a.join('|'));
  const amap = areaMap(def);
  return ids ? ids.split('|').flatMap((id) => amap[id] ?? []) : [];
}

/**
 * Whether the open lesson step dims the panel round its sections (`f-lesson-beside` t-458): it has some, so it moves
 * something, and nothing else is marking the panel, the tutor or the search. `on` is false while a view
 * marks the panel for a reason of its own.
 */
export function useLessonDims(on: boolean): boolean {
  const some = useStore(lessonAreaStore, (a) => a.length > 0);
  const tutored = useStore(tutorMarksStore);
  const found = useStore(spotStore, (t) => !!t);
  return on && some && !tutored && !found;
}

/**
 * The sections the open lesson step is about, washed with the app's blue-green and outlined in it, under the controls
 * so they stay crisp. Nothing here takes the pointer. Nothing shows while the rest of the panel is dimmed round them
 * (`LessonDim`), while Explain sections tints every section, or while the tutor is marking the panel.
 */
export function LessonAreaLayer({ def, quiet: asked = false }: { def: SynthDef; quiet?: boolean }) {
  const areas = useLessonAreas(def);
  const quiet = useStore(tutorMarksStore) || asked;
  if (!areas.length) return null;
  return (
    <g pointerEvents="none" data-testid="lesson-areas">
      {areas.map((a) => (
        <g key={a.id}>
          {a.rects.map((r, i) => (
            <rect
              key={i}
              data-lesson-area={a.id}
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx={a.rects.length > 1 ? 0 : 8}
              fill={MARK}
              fillOpacity={quiet ? 0 : 0.1}
            />
          ))}
          {!quiet && (
            <AreaOutline
              rects={a.rects}
              color={MARK}
              rim
              view={def.view}
              id={`kysLessonEdge-${a.id}`}
            />
          )}
        </g>
      ))}
    </g>
  );
}

const veilDepths = new WeakMap<SynthDef, number>();
/** How deep a panel's veil is (`veilDepth`), kept: it is the same for as long as the panel is. */
function depthOf(def: SynthDef): number {
  const kept = veilDepths.get(def);
  if (kept !== undefined) return kept;
  const depth = veilDepth(panelPrint(def));
  veilDepths.set(def, depth);
  return depth;
}
const OUTLINE_DEPTH = veilDepth([[INK, PAPER]], PAPER_VEIL);

/**
 * The open lesson step's sections left bright and outlined, and the rest of the panel dimmed (t-458): over the controls,
 * under the cables. A marked part that reaches past its section's edge is left bright too. The veil is as deep as the
 * print on this panel can take and still be read. Kept while a knob is turned: nothing in it follows the values.
 */
export const LessonDim = memo(function LessonDim({
  def,
  outline,
}: {
  def: SynthDef;
  outline: boolean;
}) {
  const areas = useLessonAreas(def);
  const marked = useStore(badgeStore);
  const { view } = def;
  const cm = controlMap(def);
  const jm = jackMap(def);
  const boxes = marked.flatMap((id) => {
    const at = cm[id] ?? jm[id];
    return at ? [markBox(at)] : [];
  });
  return (
    <g pointerEvents="none" className="kys-fade" data-testid="lesson-dim">
      <mask
        id="kysLessonHoles"
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width={view.w}
        height={view.h}
      >
        <rect x="0" y="0" width={view.w} height={view.h} fill="#fff" />
        {areas.flatMap((a) =>
          a.rects.map((r, i) => (
            <rect key={`${a.id}${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill="#000" />
          ))
        )}
        {boxes.map((b, i) => (
          <rect
            key={i}
            x={b.x - b.hw - 5}
            y={b.y - b.hh - 5}
            width={2 * b.hw + 10}
            height={2 * b.hh + 10}
            rx={b.round ? b.hw + 5 : 12}
            fill="#000"
          />
        ))}
      </mask>
      <rect
        x="0"
        y="0"
        width={view.w}
        height={view.h}
        fill={outline ? PAPER_VEIL : VEIL}
        fillOpacity={outline ? OUTLINE_DEPTH : depthOf(def)}
        mask="url(#kysLessonHoles)"
      />
      {areas.map((a) => (
        <AreaOutline
          key={a.id}
          rects={a.rects}
          color={MARK}
          rim
          view={view}
          id={`kysLessonLit-${a.id}`}
        />
      ))}
    </g>
  );
});

/**
 * Spotlight: dims the panel except for the thing the search — or the orientation tour — is pointing at, and
 * scrolls it into view. `{ kind: 'areas', ids }` lights several sections at once, which is what a tour stop
 * that covers all three of a 2600's oscillators needs.
 */
export function Locator({ def }: { def: SynthDef }) {
  const t = useStore(spotStore);
  const guided = useStore(guideStore, (g) => !!g);
  const ref = useRef<SVGRectElement & SVGCircleElement>(null);
  const key = t ? `${t.kind}:${t.kind === 'areas' ? t.ids.join(',') : t.id}` : '';
  useEffect(() => {
    // The page brings a walkthrough's stop into view itself, clear of the tutor.
    if (key && !guided && ref.current && ref.current.scrollIntoView)
      ref.current.scrollIntoView({ block: 'nearest', inline: 'center', behavior: scrollMotion() });
  }, [key, guided]);
  if (!t) return null;
  const { view } = def;
  const frame = `M0 0H${view.w}V${view.h}H0Z`;
  if (t.kind === 'area' || t.kind === 'areas') {
    const am = areaMap(def);
    const list = (t.kind === 'areas' ? t.ids : [t.id])
      .map((id) => am[id])
      .filter((a): a is Area => !!a);
    if (!list.length) return null;
    const rects = list.flatMap((a) => a.rects);
    // Scroll the whole lit group into view, not just its first rect: two sections of one module can sit at
    // opposite ends of the faceplate (the Neutron's two patch bays).
    const x0 = Math.min(...rects.map((r) => r.x));
    const y0 = Math.min(...rects.map((r) => r.y));
    const box = {
      x: x0,
      y: y0,
      w: Math.max(...rects.map((r) => r.x + r.w)) - x0,
      h: Math.max(...rects.map((r) => r.y + r.h)) - y0,
    };
    return (
      <g pointerEvents="none">
        <path d={frame + rectsPath(rects)} fillRule="evenodd" fill={DIM} opacity="0.62" />
        <rect ref={ref} x={box.x} y={box.y} width={box.w} height={box.h} fill="none" />
        <g className="kys-pulse">
          <AreaOutline rects={rects} color={MARK} rim view={view} id="kysFindEdge" />
        </g>
      </g>
    );
  }
  let r: number;
  let p: { x: number; y: number } | undefined;
  if (t.kind === 'jack') {
    const j = jackMap(def)[t.id];
    p = j;
    r = j ? Math.max(40, jackReach(j)) : 0;
  } else {
    const c = controlMap(def)[t.id];
    p = c;
    r = c ? Math.max(40, controlReach(c)) : 0;
  }
  if (!p) return null;
  return (
    <g pointerEvents="none">
      <path
        d={`${frame}M${p.x - r} ${p.y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`}
        fillRule="evenodd"
        fill={DIM}
        opacity="0.62"
      />
      <circle ref={ref} cx={p.x} cy={p.y} r={r} fill="none" />
      <MarkCircle cx={p.x} cy={p.y} r={r} w={5} />
    </g>
  );
}

/** Magnifier: a second, enlarged drawing of the faceplate, clipped to a circle centred on the pointer. */
export function Lens({
  view,
  zoom,
  source,
}: {
  view: SynthDef['view'];
  zoom: number;
  source: string;
}) {
  const p = useStore(lensStore);
  if (!p) return null;
  const R = view.w * 0.085;
  return (
    <g pointerEvents="none">
      <clipPath id="kysLensClip">
        <circle cx={p.x} cy={p.y} r={R} />
      </clipPath>
      <circle cx={p.x + 4} cy={p.y + 9} r={R + 4} fill="#000" opacity="0.45" />
      <circle cx={p.x} cy={p.y} r={R} fill="#0a0b0e" />
      <g clipPath="url(#kysLensClip)">
        <use
          href={`#${source}`}
          transform={`translate(${p.x} ${p.y}) scale(${zoom}) translate(${-p.x} ${-p.y})`}
        />
      </g>
      <circle cx={p.x} cy={p.y} r={R} fill="none" stroke="#f4f1e8" strokeWidth="5" />
      <circle
        cx={p.x}
        cy={p.y}
        r={R + 3.5}
        fill="none"
        stroke="#000"
        strokeOpacity="0.6"
        strokeWidth="2"
      />
    </g>
  );
}

// ── sound map ───────────────────────────────────────────────────────────────
/** A jack is in the sound when a cable that is in the sound is plugged into it. */
const jackStates = (cables: PatchCable[], state: Record<string, MapCellState>) => {
  const js: Record<string, MapCellState> = {};
  cables.forEach((cb) => {
    if (state[`${cb.from}>${cb.to}`] !== 'dead') {
      js[cb.from] = 'on';
      js[cb.to] = 'on';
    }
  });
  return js;
};

/**
 * "Dim unused parts". Everything that adds nothing to the sound as it stands gets a light wash; what does nothing at
 * all gets a second, heavy one on top. A control that is at zero or switched off (the way in to a dark section) keeps
 * only the light wash and is striped as well, because on a black faceplate two depths of darkness are hard to tell
 * apart. Whatever the lesson is pointing at is never dimmed.
 */
export function DimLayer({
  def,
  cables,
  values,
  outline,
}: {
  def: SynthDef;
  cables: PatchCable[];
  values: ControlValues;
  outline: boolean;
}) {
  const state = useStore(mapStore, (m) => m.state);
  const pointed = useStore(litStore);
  if (!state) return null;
  const { frame, cells } = panelCells(
    def,
    cables.flatMap((cb) => [cb.from, cb.to]),
    values
  );
  const cm = controlMap(def);
  const js = jackStates(cables, state);
  let unused = frame;
  let dead = frame;
  let zero = '';
  for (const id of Object.keys(cells)) {
    const st = pointed.includes(id) || cm[id]?.ui ? 'on' : state[id] || js[id] || 'dead';
    if (st !== 'on') unused += cells[id];
    if (st === 'dead') dead += cells[id];
    else if (st === 'zero') zero += cells[id];
  }
  // On the paper worksheet, unused parts fade towards the paper instead of going dark, and the stripes are ink.
  const fill = outline ? '#eef0ec' : DIM;
  return (
    <g pointerEvents="none" className="kys-fade">
      <pattern
        id="kysStripes"
        patternUnits="userSpaceOnUse"
        width="13"
        height="13"
        patternTransform="rotate(45)"
      >
        <rect x="0" y="0" width="4" height="13" fill={outline ? INK_STRIPE : '#ffffff'} />
      </pattern>
      <path d={unused} fill={fill} opacity={outline ? 0.55 : 0.4} />
      <path d={dead} fill={fill} opacity={outline ? 0.7 : 0.64} />
      {zero && <path d={zero} fill="url(#kysStripes)" opacity={outline ? 0.3 : 0.2} />}
    </g>
  );
}
const INK_STRIPE = '#1c2530';

const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
type Rgb = [number, number, number];
const WARM: [Rgb, Rgb] = [
  [255, 214, 92],
  [255, 56, 40],
]; // yellow for a little → red for the most
const PALE: [Rgb, Rgb] = [
  [255, 196, 70],
  [255, 255, 255],
]; // on a red faceplate a red glow cannot be seen: amber → white-hot
const isRed = (hex: string | undefined) => {
  const n = parseInt(String(hex || '').replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return r > 130 && g < r * 0.6 && b < r * 0.6;
};
/** Colour of a sensitivity 0..1 on this faceplate. The paper outline always takes the yellow-to-red ramp. */
export const heatColor = (h: number, def: SynthDef, outline: boolean) => {
  const [a, b] = !outline && isRed(def.theme.panel) ? PALE : WARM;
  return `rgb(${lerp(a[0], b[0], h)} ${lerp(a[1], b[1], h)} ${lerp(a[2], b[2], h)})`;
};

/** "Show sensitive knobs": a glow behind each knob or slider, bigger and redder the more a small move changes the sound. */
export function HeatLayer({
  def,
  values,
  outline,
}: {
  def: SynthDef;
  values: ControlValues;
  outline: boolean;
}) {
  const heat = useStore(mapStore, (m) => m.heat);
  if (!heat) return null;
  const hot = def.controls.filter((c) => heat[c.id] > 0 && isShown(c, values));
  return (
    <g pointerEvents="none" className="kys-fade">
      {hot.map((c, i) => {
        const h = heat[c.id];
        const col = heatColor(h, def, outline);
        const gid = `kysHeat${i}`;
        const peak = 0.12 + 0.8 * h;
        if (c.type === 'fader') {
          const v = c.orient !== 'h';
          const long = (c.len || 200) + 2 * (c.pad == null ? 12 : c.pad) + 24;
          const wide = 40 + 46 * h;
          return (
            <g key={c.id}>
              <linearGradient id={gid} x1="0" y1="0" x2={v ? 1 : 0} y2={v ? 0 : 1}>
                <stop offset="0" stopColor={col} stopOpacity="0" />
                <stop offset="0.5" stopColor={col} stopOpacity={peak} />
                <stop offset="1" stopColor={col} stopOpacity="0" />
              </linearGradient>
              <rect
                x={c.x - (v ? wide : long) / 2}
                y={c.y - (v ? long : wide) / 2}
                width={v ? wide : long}
                height={v ? long : wide}
                rx="12"
                fill={`url(#${gid})`}
              />
            </g>
          );
        }
        const body = c.type === 'knob' ? c.r * 1.25 : Math.max(sizeOf(c).w, sizeOf(c).h) * 0.6;
        const R = body * (1.3 + 0.6 * h);
        return (
          <g key={c.id}>
            <radialGradient id={gid}>
              <stop offset={(body / R) * 0.8} stopColor={col} stopOpacity={peak} />
              <stop offset="1" stopColor={col} stopOpacity="0" />
            </radialGradient>
            <circle cx={c.x} cy={c.y} r={R} fill={`url(#${gid})`} />
          </g>
        );
      })}
    </g>
  );
}

/** A control's `w` and `h`, defaulting each to 30 as the prototype's `c.w || 30` does for controls without one. */
const sizeOf = (c: Control) => ({
  w: ('w' in c && c.w) || 30,
  h: ('h' in c && c.h) || 30,
});

/** Numbers 1–3 on the three most sensitive knobs, matching the list under the panel. */
export function HeatRanks({
  def,
  values,
  outline,
}: {
  def: SynthDef;
  values: ControlValues;
  outline: boolean;
}) {
  const ranked = useStore(mapStore, (m) => m.ranked);
  const heat = useStore(mapStore, (m) => m.heat);
  if (!heat || !ranked.length) return null;
  const cm = controlMap(def);
  return (
    <g pointerEvents="none" className="kys-fade">
      {ranked.slice(0, 3).map((id, i) => {
        const c = cm[id];
        if (!c || !isShown(c, values)) return null;
        const off = c.type === 'knob' ? c.r * 1.05 : 20;
        const x = c.x + off;
        const y = c.type === 'fader' && c.orient !== 'h' ? c.y - (c.len || 200) / 2 - 6 : c.y - off;
        return (
          <g key={id}>
            <circle
              cx={x}
              cy={y}
              r="13"
              fill={heatColor(heat[id], def, outline)}
              stroke={LAMP_INK}
              strokeWidth="2"
            />
            <text
              x={x}
              y={y + 5.5}
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              fontFamily="'JetBrains Mono', ui-monospace, monospace"
              fill={LAMP_INK}
            >
              {i + 1}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** A number's size on the panel, on the screen in px: its radius and its digits; smaller where a step has many. */
const BADGE = { r: 11.5, text: 13 };
const SMALL_BADGE = { r: 9, text: 11.5 };
const MANY = 8;

/**
 * How many panel units a px of the screen is, from how wide the panel is drawn, so a number is as big on a large panel
 * as on a small one. `null` until it is drawn (and in a test's page, which lays nothing out).
 */
function useUnitsPerPx(ref: RefObject<SVGGElement | null>, face: number): number | null {
  const [units, setUnits] = useState<number | null>(null);
  useLayoutEffect(() => {
    const svg = ref.current?.ownerSVGElement;
    if (!svg || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const { width } = svg.getBoundingClientRect();
      if (width) setUnits(face / width);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [ref, face]);
  return units;
}

/**
 * The open lesson card's numbers on the panel: ① on the first control or jack it lists, ② on the second, so the card
 * and the panel can be read together. A cable is numbered at its input. Controls the panel is not showing are skipped,
 * as the heat ranks skip them, but keep their number so the card and the panel still agree. Each stands on the edge of
 * its part's ring, clear of the others (`placeBadges`), and is the same size on the screen on every panel.
 */
export function LessonBadges({ def, values }: { def: SynthDef; values: ControlValues }) {
  const ids = useStore(badgeStore);
  // The rings they stand on are gone while the tutor marks the panel.
  const tutored = useStore(tutorMarksStore);
  return ids.length && !tutored ? <Badges def={def} values={values} ids={ids} /> : null;
}

function Badges({ def, values, ids }: { def: SynthDef; values: ControlValues; ids: string[] }) {
  // The move being made (`f-step-moves`): its badge is ringed while it is lit and turned.
  const moving = useStore(moveStore, (m) => m?.id ?? null);
  const ref = useRef<SVGGElement>(null);
  const face = useMemo(() => faceView(def), [def]);
  const units = useUnitsPerPx(ref, face.w) ?? 1.2;
  const { r, text } = ids.length > MANY ? SMALL_BADGE : BADGE;
  // Placed again only when what is on the panel changes, not for each value a turning knob passes.
  const hidden = def.controls
    .filter((c) => !isShown(c, values))
    .map((c) => c.id)
    .join('|');
  const print = useMemo(() => printBoxes(def), [def]);
  const { shown, spots } = useMemo(() => {
    const away = new Set(hidden.split('|'));
    const cm = controlMap(def);
    const jm = jackMap(def);
    const marked = ids.flatMap((id, i) => {
      const at = cm[id] ?? jm[id];
      return at && !away.has(id) ? [{ id, n: i + 1, box: markBox(at) }] : [];
    });
    const others = def.controls.flatMap((c) =>
      ids.includes(c.id) || away.has(c.id) ? [] : [markBox(c)]
    );
    const boxes = marked.map((m) => m.box);
    return { shown: marked, spots: placeBadges(boxes, r * units, face, others, print) };
  }, [def, ids, hidden, face, r, units, print]);
  return (
    <g ref={ref} pointerEvents="none" className="kys-fade" data-testid="lesson-badges">
      {shown.map(({ id, n }, i) => {
        const { x, y } = spots[i];
        return (
          <g key={id} data-badge={id} data-now={moving === id || undefined}>
            {moving === id && (
              <circle
                cx={x}
                cy={y}
                r={(r + 5) * units}
                fill="none"
                stroke={MARK}
                strokeWidth={2.5 * units}
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={r * units}
              fill={MARK}
              stroke={MARK_INK}
              strokeWidth={2 * units}
            />
            <text
              x={x}
              y={y + text * 0.36 * units}
              textAnchor="middle"
              fontSize={text * units}
              fontWeight="700"
              fontFamily="'JetBrains Mono', ui-monospace, monospace"
              fill={MARK_INK}
            >
              {n}
            </text>
          </g>
        );
      })}
    </g>
  );
}

const doorReach = (p: Control) =>
  Math.max(
    34,
    p.type === 'knob'
      ? p.r * 1.7
      : p.type === 'fader'
        ? (p.len || 200) * 0.6
        : Math.max(sizeOf(p).w, sizeOf(p).h) * 0.95
  );

/** What to do to a door, as the two or three words printed next to its ring. */
function doorTag(c: Control, door: { v?: ControlValue }, values: ControlValues) {
  if (c.kind === 'bool') return door.v ? 'Switch on' : 'Switch off';
  if (c.kind === 'enum') return `Set to ${formatValue(c, door.v)}`;
  const up = movesUp(c, Number(values[c.id]), Number(door.v));
  return `${c.type === 'fader' ? 'Move' : 'Turn'} ${up ? 'up' : 'down'}`;
}

/**
 * "Why is it dark?" on the panel. While a dark control is the one being pointed at (it stays so after the pointer
 * leaves, like the inspector), it gets a plain ring, and every control that would bring it into the sound gets a
 * pulsing dashed ring, a line back to the dark control and a tag saying what to do. Where there are two ways in,
 * the second way's tags start with "or". The mod wheel is not on the faceplate: the keyboard strip rings it instead.
 */
export function DoorRings({ def, values }: { def: SynthDef; values: ControlValues }) {
  const id = useStore(focusStore, (f) => (f && f.kind === 'control' ? f.id : null));
  const dark = useStore(mapStore, (m) => !!id && !!m.state && m.state[id] === 'dead');
  const ways = useStore(mapStore, (m) => (id ? m.why[id] : null));
  const cm = controlMap(def);
  const from = dark && id != null ? cm[id] : undefined;
  if (!from) return null;
  const doors: { c: Control; tag: string }[] = [];
  (Array.isArray(ways) ? ways : []).forEach((combo, way) =>
    combo.forEach((d) => {
      const dc = cm[d.id];
      if (d.id !== WHEEL && dc && !doors.some((x) => x.c.id === d.id))
        doors.push({ c: dc, tag: `${way > 0 ? 'or ' : ''}${doorTag(dc, d, values)}` });
    })
  );
  const r0 = doorReach(from) * 0.85;
  const face = faceView(def);
  return (
    <g pointerEvents="none">
      <circle
        cx={from.x}
        cy={from.y}
        r={r0}
        fill="none"
        stroke="#000"
        strokeOpacity="0.5"
        strokeWidth="7"
      />
      <circle cx={from.x} cy={from.y} r={r0} fill="none" stroke="#fff" strokeWidth="3" />
      {doors.map(({ c, tag }) => {
        const r = doorReach(c);
        const dist = Math.hypot(c.x - from.x, c.y - from.y) || 1;
        const [ux, uy] = [(c.x - from.x) / dist, (c.y - from.y) / dist];
        const w = tag.length * 9.6 + 22;
        const tx = Math.max(face.x + w / 2 + 6, Math.min(face.x + face.w - w / 2 - 6, c.x));
        const ty = c.y + r + 34 > def.view.h ? c.y - r - 22 : c.y + r + 22;
        return (
          <g key={c.id}>
            {dist > r + r0 + 8 &&
              ['#000', '#fff'].map((col) => (
                <line
                  key={col}
                  x1={from.x + ux * r0}
                  y1={from.y + uy * r0}
                  x2={c.x - ux * r}
                  y2={c.y - uy * r}
                  stroke={col}
                  strokeOpacity={col === '#000' ? 0.5 : 0.9}
                  strokeWidth={col === '#000' ? 6 : 2.5}
                  strokeDasharray={col === '#000' ? undefined : '4 8'}
                  strokeLinecap="round"
                />
              ))}
            <g className="kys-pulse">
              <circle
                cx={c.x}
                cy={c.y}
                r={r}
                fill="none"
                stroke="#000"
                strokeOpacity="0.55"
                strokeWidth="8"
              />
              <circle
                cx={c.x}
                cy={c.y}
                r={r}
                fill="none"
                stroke="#fff"
                strokeWidth="4"
                strokeDasharray="14 9"
              />
            </g>
            <rect
              x={tx - w / 2}
              y={ty - 14}
              width={w}
              height="28"
              rx="14"
              fill="#fff"
              stroke="#000"
              strokeOpacity="0.6"
              strokeWidth="1.5"
            />
            <text
              x={tx}
              y={ty + 6}
              textAnchor="middle"
              fontSize="18"
              fontWeight="600"
              letterSpacing="0.4"
              fontFamily="'Barlow Semi Condensed', 'Arial Narrow', Arial, sans-serif"
              fill="#10131a"
            >
              {tag.toUpperCase()}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** A steady ring round one part of the panel and, on a knob, a tick at a value it is not at. */
function SteadyRing({ at, value, px }: { at: Control | Jack; value?: ControlValue; px: number }) {
  const b = markBox(at);
  const a =
    'type' in at && at.type === 'knob' && at.kind === 'cont' && value !== undefined
      ? valueAngle(at, value)
      : null;
  const [x1, y1] = a === null ? [0, 0] : polar(b.x, b.y, b.hw - 5 * px, a);
  const [x2, y2] = a === null ? [0, 0] : polar(b.x, b.y, b.hw + 5 * px, a);
  const draw = (stroke: string, w: number) =>
    b.round ? (
      <circle cx={b.x} cy={b.y} r={b.hw} fill="none" stroke={stroke} strokeWidth={w * px} />
    ) : (
      <rect
        x={b.x - b.hw}
        y={b.y - b.hh}
        width={b.hw * 2}
        height={b.hh * 2}
        rx={8}
        fill="none"
        stroke={stroke}
        strokeWidth={w * px}
      />
    );
  return (
    <>
      {draw(MARK_INK, 5)}
      {draw(MARK, 2.5)}
      {a !== null && (
        <g strokeLinecap="round" data-mark-value={String(value)}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK_INK} strokeWidth={7 * px} />
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth={4 * px} />
        </g>
      )}
    </>
  );
}

/**
 * What the tutor's open offer would change (`f-player-drawers` t-463): each control and jack ringed, and on a knob a
 * tick at the value it would be set to, so the offer in the drawer can be read off the panel before it is applied. A
 * control on a menu page that is not showing is left out, as its place holds another. Nothing here takes the pointer.
 */
export function OfferLayer({ def, values }: { def: SynthDef; values: ControlValues }) {
  const marks = useStore(offerStore);
  const ref = useRef<SVGGElement>(null);
  const face = useMemo(() => faceView(def), [def]);
  const px = useUnitsPerPx(ref, face.w) ?? 1.2;
  if (!marks.length) return null;
  const cm = controlMap(def);
  const jm = jackMap(def);
  return (
    <g ref={ref} pointerEvents="none" data-testid="offer-marks">
      {marks.map(({ id, value }) => {
        const c = cm[id];
        const at = c ? isShown(c, values) && c : jm[id];
        return at ? (
          <g key={id} data-offer={id}>
            <SteadyRing at={at} value={value} px={px} />
          </g>
        ) : null;
      })}
    </g>
  );
}

/**
 * The control the sequencer's open mod lane moves (`f-sequencer-tray`): a steady ring round it, so the lane and the knob
 * read as one, with a tag naming the step being read or drawn and, on a knob, a tick at what that step sets.
 */
export function LaneLayer({ def, values }: { def: SynthDef; values: ControlValues }) {
  const lane = useStore(laneStore);
  const ref = useRef<SVGGElement>(null);
  const face = useMemo(() => faceView(def), [def]);
  const px = useUnitsPerPx(ref, face.w) ?? 1.2;
  const c = lane ? controlMap(def)[lane.id] : undefined;
  if (!lane || !c || !isShown(c, values)) return null;
  const b = markBox(c);
  const tag = `STEP ${lane.step + 1}`;
  const [tw, th] = [(tag.length * 7.3 + 10) * px, 17 * px];
  // Under the ring, or over it at the foot of the face; never off its sides.
  const under = b.y + b.hh + th + 4 * px <= face.h;
  const ty = under ? b.y + b.hh + 2 * px : b.y - b.hh - th - 2 * px;
  const tx = Math.min(face.x + face.w - tw, Math.max(face.x, b.x - tw / 2));
  return (
    <g ref={ref} pointerEvents="none" data-testid="lane-mark" data-lane={lane.id}>
      <SteadyRing at={c} value={lane.value} px={px} />
      <rect
        x={tx}
        y={ty}
        width={tw}
        height={th}
        rx={4 * px}
        fill={MARK}
        stroke={MARK_INK}
        strokeWidth={1.5 * px}
      />
      <text
        x={tx + tw / 2}
        y={ty + th / 2 + 4.3 * px}
        textAnchor="middle"
        fontSize={12 * px}
        fontWeight="700"
        fontFamily="'JetBrains Mono', ui-monospace, monospace"
        fill={MARK_INK}
      >
        {tag}
      </text>
    </g>
  );
}

/** What the panel shows while the mod wheel is up (`wheelReach`): the knobs it adds to, and the switches carrying it. */
export interface WheelUp {
  /** Each knob the wheel adds to, and where it would have to be to give that depth on its own. */
  depth: { id: string; value: number }[];
  switches: string[];
}

/** The wheel's colour on the panel: the modulation section's. */
const WHEEL_INK = moduleOf('mod').color;

/**
 * The mod wheel's link on the panel while it is up: an arc round each knob it adds to (Model D: MOD DEPTH), from the
 * knob to the depth the two give together, with a tick where that is, and a ring round each switch carrying it.
 * `values` are the panel's as drawn.
 */
export function WheelLayer({
  def,
  up,
  values,
}: {
  def: SynthDef;
  up: WheelUp;
  values: ControlValues;
}) {
  const cm = controlMap(def);
  return (
    <g pointerEvents="none" data-testid="wheel-layer">
      {up.depth.map(({ id, value }) => {
        const c = cm[id];
        if (!c || c.type !== 'knob' || c.kind !== 'cont' || !isShown(c, values)) return null;
        const r = knobRim(c) + 6;
        const a0 = valueAngle(c, values[id]);
        const a1 = valueAngle(c, value);
        if (a1 - a0 < 1) return null;
        const [x0, y0] = polar(c.x, c.y, r, a0);
        const [x1, y1] = polar(c.x, c.y, r, a1);
        const [tx, ty] = polar(c.x, c.y, r + 8, a1);
        const [ix, iy] = polar(c.x, c.y, r - 8, a1);
        const d = `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
        return (
          <g key={id} data-wheel-depth={id}>
            <path
              d={d}
              fill="none"
              stroke="#000"
              strokeOpacity="0.5"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path d={d} fill="none" stroke={WHEEL_INK} strokeWidth="5" strokeLinecap="round" />
            <line
              x1={ix}
              y1={iy}
              x2={tx}
              y2={ty}
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {up.switches.map((id) => {
        const c = cm[id];
        if (!c || !isShown(c, values)) return null;
        const r = doorReach(c);
        return (
          <g key={id} data-wheel-switch={id}>
            <circle
              cx={c.x}
              cy={c.y}
              r={r}
              fill="none"
              stroke="#000"
              strokeOpacity="0.5"
              strokeWidth="7"
            />
            <circle cx={c.x} cy={c.y} r={r} fill="none" stroke={WHEEL_INK} strokeWidth="3" />
          </g>
        );
      })}
    </g>
  );
}
