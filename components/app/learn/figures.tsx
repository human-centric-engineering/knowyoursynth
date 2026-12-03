'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import {
  barHeight,
  envelopeAt,
  envelopeDotTime,
  formatHz,
  formatSeconds,
  lfoHz,
  lowPassGain,
  relativeHarmonics,
  triangleAt,
  waveAt,
  waveCoefficients,
  type Adsr,
  type EnvelopeStage,
  type WaveCoefficients,
  type WaveShape,
} from '@/lib/app/learn/illustrate';
import {
  filterEnvelope,
  lessonCutoffHz,
  loudEnvelope,
  noteHz,
  type LessonSettings,
} from '@/lib/app/learn/lesson';

/**
 * The lesson's live drawings (`f-learn` t-375): each is an SVG drawn at its box's own pixel size, so text stays
 * upright and sharp at any width, and redrawn whenever the lesson's settings change.
 */

/** A drawing box that measures itself, and draws `children(width, height)` once it has a size. */
function Figure({
  label,
  short,
  children,
}: {
  label: string;
  short?: boolean;
  children: (w: number, h: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="fig" style={short ? { height: 150 } : undefined}>
      <svg role="img" aria-label={label}>
        {size && size.w > 0 ? children(size.w, size.h) : null}
      </svg>
    </div>
  );
}

/**
 * `cycles` of the wave as a path in the box, scaled to its own unfiltered peak so filtering visibly shrinks it. When
 * Emphasis lifts the filtered wave above that peak, it is scaled to its own peak instead, so it stays in the box.
 */
function wavePath(
  c: WaveCoefficients,
  box: { x: number; y: number; w: number; h: number },
  gain?: (n: number) => number,
  cycles = 1
): string {
  const n = Math.max(60, Math.round(box.w));
  let ref = 0;
  const ys: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * cycles;
    ref = Math.max(ref, Math.abs(waveAt(c, t)));
    ys.push(waveAt(c, t, gain));
  }
  for (const y of ys) ref = Math.max(ref, Math.abs(y));
  return (
    'M' +
    ys
      .map(
        (y, i) =>
          `${(box.x + (i / n) * box.w).toFixed(1)},${(box.y + box.h / 2 - (y / (ref || 1)) * box.h * 0.44).toFixed(1)}`
      )
      .join('L')
  );
}

/** A small glyph of a wave shape, for its button. */
export function WaveGlyph({ shape }: { shape: WaveShape }) {
  return (
    <svg viewBox="0 0 26 16" aria-hidden="true">
      <path
        d={wavePath(waveCoefficients(shape), { x: 1, y: 1, w: 24, h: 14 })}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
      />
    </svg>
  );
}

const F_MIN = 40;
const F_MAX = 16000;
const SPAN = Math.log(F_MAX / F_MIN);

/**
 * The harmonics as bars on a log frequency axis; with `filter`, faint bars for the raw sound and solid ones for what
 * gets through. `level` (0–1) is how loud the oscillator is in the mix: at 0 there are no bars.
 */
function Harmonics({
  c,
  x0,
  y0,
  w,
  h,
  fundamental,
  filter,
  level = 1,
}: {
  c: WaveCoefficients;
  x0: number;
  y0: number;
  w: number;
  h: number;
  fundamental: number;
  filter?: { cutoff: number; resonance: number };
  level?: number;
}) {
  const xOf = (f: number) => x0 + (Math.log(f / F_MIN) / SPAN) * w;
  const bw = Math.max(2, Math.min(9, w / 90));
  const rel = relativeHarmonics(c).map((a) => a * level);
  const bars: ReactNode[] = [];
  rel.forEach((a, i) => {
    const f = fundamental * (i + 1);
    if (f < F_MIN || f > F_MAX || a < 1e-4) return;
    const x = xOf(f) - bw / 2;
    const raw = Math.min(h, barHeight(a) * h);
    bars.push(
      <rect
        key={`r${i}`}
        x={x}
        y={y0 + h - raw}
        width={bw}
        height={raw}
        fill="var(--osc)"
        opacity={filter ? 0.22 : 0.9}
      />
    );
    if (filter) {
      const v = Math.min(h, barHeight(a * lowPassGain(f, filter.cutoff, filter.resonance)) * h);
      bars.push(
        <rect key={`f${i}`} x={x} y={y0 + h - v} width={bw} height={v} fill="var(--filter)" />
      );
    }
  });
  let curve = '';
  if (filter) {
    for (let i = 0; i <= 120; i++) {
      const f = F_MIN * Math.exp((i / 120) * SPAN);
      const v = Math.min(h, barHeight(lowPassGain(f, filter.cutoff, filter.resonance)) * h * 0.98);
      curve += `${i ? 'L' : 'M'}${xOf(f).toFixed(1)},${(y0 + h - v).toFixed(1)}`;
    }
  }
  // A cutoff or a note below the plot's lowest frequency is marked at its left edge.
  const inPlot = (x: number) => Math.min(x0 + w, Math.max(x0, x));
  const xc = filter ? inPlot(xOf(filter.cutoff)) : 0;
  return (
    <g>
      {[100, 1000, 10000].map((f) => (
        <g key={f}>
          <line x1={xOf(f)} x2={xOf(f)} y1={y0} y2={y0 + h} stroke="var(--kys-line)" />
          <text x={xOf(f)} y={y0 + h + 16} textAnchor="middle" style={{ fontSize: 12 }}>
            {formatHz(f)}
          </text>
        </g>
      ))}
      <line x1={x0} x2={x0 + w} y1={y0 + h} y2={y0 + h} stroke="var(--kys-line)" />
      {bars}
      {filter && (
        <>
          <path
            d={curve}
            fill="none"
            stroke="var(--filter)"
            strokeWidth={2}
            strokeDasharray="5 4"
            opacity={0.8}
          />
          <line x1={xc} x2={xc} y1={y0} y2={y0 + h} stroke="var(--filter)" strokeWidth={2} />
          <text
            x={Math.min(xc + 6, x0 + w - 4)}
            y={y0 + 12}
            textAnchor={xc > x0 + w - 70 ? 'end' : 'start'}
            style={{ fill: 'var(--filter)' }}
          >
            cutoff
          </text>
        </>
      )}
      <text
        x={inPlot(xOf(fundamental))}
        y={y0 - 6}
        textAnchor="middle"
        style={{ fill: 'var(--kys-text)' }}
      >
        note
      </text>
    </g>
  );
}

/** The oscillator: one cycle of the wave, and its harmonics. */
export function OscillatorFigure({ s }: { s: LessonSettings }) {
  const c = waveCoefficients(s.wave);
  return (
    <Figure label="One cycle of the wave, and its harmonics">
      {(W, H) => {
        const split = W < 480 ? 0 : Math.round(W * 0.34);
        return (
          <>
            {split > 0 && (
              <>
                <rect
                  x={0}
                  y={10}
                  width={split - 16}
                  height={H - 40}
                  rx={8}
                  fill="var(--kys-raised)"
                />
                <path
                  d={wavePath(c, { x: 10, y: 18, w: split - 36, h: H - 56 })}
                  fill="none"
                  stroke="var(--osc)"
                  strokeWidth={2.5}
                />
              </>
            )}
            <Harmonics
              c={c}
              x0={split + 8}
              y0={28}
              w={W - split - 16}
              h={H - 58}
              fundamental={noteHz(s)}
            />
          </>
        );
      }}
    </Figure>
  );
}

/** The filter: the wave before and after, and the harmonics against the filter's curve. */
export function FilterFigure({ s }: { s: LessonSettings }) {
  const c = waveCoefficients(s.wave);
  const cutoff = lessonCutoffHz(s);
  const fundamental = noteHz(s);
  return (
    <Figure label="The harmonics against the filter's curve">
      {(W, H) => {
        const split = W < 480 ? 0 : Math.round(W * 0.3);
        const box = { x: 10, y: 18, w: split - 36, h: H - 56 };
        return (
          <>
            {split > 0 && (
              <>
                <rect
                  x={0}
                  y={10}
                  width={split - 16}
                  height={H - 40}
                  rx={8}
                  fill="var(--kys-raised)"
                />
                <path
                  d={wavePath(c, box)}
                  fill="none"
                  stroke="var(--osc)"
                  strokeWidth={1.5}
                  opacity={0.35}
                />
                <path
                  d={wavePath(c, box, (n) => lowPassGain(fundamental * n, cutoff, s.emphasis))}
                  fill="none"
                  stroke="var(--filter)"
                  strokeWidth={2.5}
                />
              </>
            )}
            <Harmonics
              c={c}
              x0={split + 8}
              y0={28}
              w={W - split - 16}
              h={H - 58}
              fundamental={fundamental}
              filter={{ cutoff, resonance: s.emphasis }}
            />
          </>
        );
      }}
    </Figure>
  );
}

/** How long the key is held in a drawing: long enough to see the sustain after the attack and decay. */
function holdFor(env: Adsr): number {
  return Math.max(0.35, (env.attack + env.decay) * 0.6);
}

/**
 * One envelope: its shape over a held note, with the four stages marked. `live` is where the engine's envelope is
 * while a note plays: a dot follows it along the shape.
 */
export function EnvelopeFigure({
  env,
  color,
  live = null,
}: {
  env: Adsr;
  color: string;
  live?: { stage: EnvelopeStage; level: number } | null;
}) {
  const hold = holdFor(env);
  const gate = env.attack + env.decay + hold;
  const T = gate + Math.max(env.release, 0.05);
  const dotAt = live ? envelopeDotTime(env, gate, live.stage, live.level) : null;
  return (
    <Figure label="The envelope's shape over one held note">
      {(W, H) => {
        const L = 12;
        const top = 32;
        const bot = H - 34;
        const w = W - L - 12;
        const h = bot - top;
        const X = (t: number) => L + (t / T) * w;
        const Y = (v: number) => bot - v * h;
        let p = '';
        for (let i = 0; i <= 240; i++) {
          const t = (i / 240) * T;
          p += `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(envelopeAt(t, env, gate)).toFixed(1)}`;
        }
        const stages: [number, number, string][] = [
          [0, env.attack, 'A'],
          [env.attack, env.attack + env.decay, 'D'],
          [env.attack + env.decay, gate, 'S'],
          [gate, T, 'R'],
        ];
        return (
          <>
            {stages.map(([a, b, k], i) => (
              <g key={k}>
                <rect
                  x={X(a)}
                  y={top}
                  width={Math.max(0, X(b) - X(a))}
                  height={h}
                  fill={i % 2 ? 'var(--kys-raised)' : 'transparent'}
                  opacity={0.7}
                />
                <text
                  x={(X(a) + X(b)) / 2}
                  y={bot + 20}
                  textAnchor="middle"
                  style={{ fill: 'var(--kys-text)', fontWeight: 600 }}
                >
                  {k}
                </text>
              </g>
            ))}
            <rect
              x={X(0)}
              y={top - 14}
              width={X(gate) - X(0)}
              height={5}
              rx={2}
              fill="var(--kys-accent)"
              opacity={0.7}
            />
            <text x={X(0)} y={top - 18} style={{ fontSize: 12 }}>
              key held
            </text>
            <line
              x1={L}
              x2={W - 12}
              y1={Y(env.sustain)}
              y2={Y(env.sustain)}
              stroke="var(--env)"
              strokeDasharray="3 4"
            />
            <text x={W - 12} y={Y(env.sustain) - 6} textAnchor="end" style={{ fill: 'var(--env)' }}>
              sustain level
            </text>
            <path d={`${p}L${X(T)},${bot}L${X(0)},${bot}Z`} fill={color} opacity={0.14} />
            <path d={p} fill="none" stroke={color} strokeWidth={3} />
            {dotAt !== null && live && (
              <circle
                className="dot"
                cx={X(Math.min(T, dotAt))}
                cy={Y(Math.min(1, Math.max(0, live.level)))}
                r={7}
                fill={color}
                stroke="var(--kys-surface)"
                strokeWidth={2}
              />
            )}
          </>
        );
      }}
    </Figure>
  );
}

/** The envelope's times, as the figure's caption reads them. */
export function envelopeTimes(env: Adsr, releaseOn: boolean): string {
  return `A ${formatSeconds(env.attack)} · D ${formatSeconds(env.decay)} · R ${releaseOn ? formatSeconds(env.release) : 'off'}`;
}

/** A whole note: its outline is the loudness contour, its colour the filter contour (bright where the filter is open). */
export function NoteFigure({ s }: { s: LessonSettings }) {
  const fe = filterEnvelope(s);
  const ae = loudEnvelope(s);
  // Held past the loudness attack and decay, so the sustain shows.
  const hold = Math.max(0.6, ae.attack + ae.decay + 0.3, (fe.attack + fe.decay) * 0.6);
  const T = hold + Math.max(ae.release, 0.08) * 1.1;
  return (
    <Figure label="One held note: loudness as its outline, the filter as its colour">
      {(W, H) => {
        const mid = H / 2 - 8;
        const L = 8;
        const w = W - 16;
        const n = Math.round(w / 4);
        const bars: ReactNode[] = [];
        for (let i = 0; i < n; i++) {
          const t = ((i + 0.5) / n) * T;
          const a = envelopeAt(t, ae, hold);
          const fc = lessonCutoffHz(s, envelopeAt(t, fe, hold));
          const bright = Math.max(0, Math.min(1, Math.log2(fc / 90) / Math.log2(9000 / 90))) ** 1.4;
          const hh = a * (mid - 12);
          if (hh < 0.3) continue;
          bars.push(
            <rect
              key={i}
              x={L + (i / n) * w}
              y={mid - hh}
              width={Math.max(1.5, w / n - 1.2)}
              height={hh * 2}
              rx={1}
              fill={`color-mix(in oklab, var(--filter) ${Math.round(15 + bright * 85)}%, var(--kys-raised))`}
            />
          );
        }
        return (
          <>
            <rect
              x={L}
              y={H - 22}
              width={(hold / T) * w}
              height={5}
              rx={2}
              fill="var(--kys-accent)"
              opacity={0.7}
            />
            <text x={L} y={H - 4} style={{ fontSize: 12 }}>
              key held {formatSeconds(hold)}
            </text>
            {bars}
            <text x={W - 8} y={16} textAnchor="end">
              brighter = filter more open
            </text>
          </>
        );
      }}
    </Figure>
  );
}

/** Both envelopes of a sound, filter above loudness, for its card. */
export function SoundEnvelopes({ s }: { s: LessonSettings }) {
  const W = 200;
  const draw = (env: Adsr, color: string, yo: number) => {
    const hold = Math.max(0.3, (env.attack + env.decay) * 0.5);
    const gate = env.attack + env.decay + hold;
    const T = gate + env.release + 0.05;
    let d = '';
    for (let i = 0; i <= 80; i++) {
      const t = (i / 80) * T;
      d += `${i ? 'L' : 'M'}${((i / 80) * W).toFixed(1)},${(yo + 30 - envelopeAt(t, env, gate) * 28).toFixed(1)}`;
    }
    return <path d={d} fill="none" stroke={color} strokeWidth={2.2} />;
  };
  return (
    <svg viewBox={`0 0 ${W} 70`} preserveAspectRatio="none" aria-hidden="true">
      {draw(filterEnvelope(s), 'var(--filter)', 2)}
      {draw(loudEnvelope(s), 'var(--amp)', 36)}
    </svg>
  );
}

/**
 * The mixer (Part 2, t-377): the oscillator's harmonics through the filter at its level in the mix, and noise, which is
 * every frequency at once, shaded as it comes out of the filter.
 */
export function MixFigure({ s }: { s: LessonSettings }) {
  const c = waveCoefficients(s.wave);
  const cutoff = lessonCutoffHz(s);
  return (
    <Figure label="The oscillator's harmonics and the noise, after the filter">
      {(W, H) => {
        const x0 = 8;
        const y0 = 28;
        const w = W - 16;
        const h = H - 58;
        let noise = '';
        if (s.noise > 0.05) {
          noise = `M${x0},${y0 + h}`;
          for (let i = 0; i <= 160; i++) {
            const f = F_MIN * Math.exp((i / 160) * SPAN);
            const v = Math.min(
              h,
              barHeight((s.noise / 10) * 0.35 * lowPassGain(f, cutoff, s.emphasis)) * h
            );
            noise += `L${(x0 + (i / 160) * w).toFixed(1)},${(y0 + h - v).toFixed(1)}`;
          }
          noise += `L${x0 + w},${y0 + h}Z`;
        }
        return (
          <>
            <Harmonics
              c={c}
              x0={x0}
              y0={y0}
              w={w}
              h={h}
              fundamental={noteHz(s)}
              filter={{ cutoff, resonance: s.emphasis }}
              level={s.oscLevel / 10}
            />
            {noise && <path d={noise} fill="var(--mix)" opacity={0.45} />}
          </>
        );
      }}
    </Figure>
  );
}

/** How far the LFO moves the filter line at full depth, in the drawing's octaves. */
const LFO_OCTAVES = 2;

/**
 * Movement (Part 2, t-377): where the filter line sits over two seconds, swept up and down by the LFO when it is sent
 * to the filter, and flat when it is not.
 */
export function LfoFigure({ s }: { s: LessonSettings }) {
  const rate = lfoHz(s.lfoRate);
  const depth = s.lfoToFilter ? (s.lfoDepth / 10) * LFO_OCTAVES : 0;
  return (
    <Figure label="Where the filter line sits over two seconds" short>
      {(W, H) => {
        const seconds = 2;
        const left = 8;
        const w = W - 16;
        const top = 14;
        const bottom = H - 26;
        const y = (o: number) =>
          (top + bottom) / 2 - (o / (LFO_OCTAVES * 1.1)) * ((bottom - top) / 2);
        let path = '';
        for (let i = 0; i <= 300; i++) {
          const t = (i / 300) * seconds;
          path += `${i ? 'L' : 'M'}${(left + (i / 300) * w).toFixed(1)},${y(depth * triangleAt(t * rate + 0.25)).toFixed(1)}`;
        }
        return (
          <>
            <line
              x1={left}
              x2={W - 8}
              y1={y(0)}
              y2={y(0)}
              stroke="var(--kys-line)"
              strokeDasharray="4 4"
            />
            <text x={left} y={y(0) - 6} style={{ fontSize: 12 }}>
              cutoff knob
            </text>
            <path d={path} fill="none" stroke="var(--lfo)" strokeWidth={2.5} />
            {[0, 1, 2].map((t) => (
              <text
                key={t}
                x={left + (t / seconds) * w}
                y={H - 6}
                textAnchor={t === 0 ? 'start' : t === seconds ? 'end' : 'middle'}
                style={{ fontSize: 12 }}
              >
                {t} s
              </text>
            ))}
            {!s.lfoToFilter && (
              <text x={W / 2} y={top + 12} textAnchor="middle" style={{ fill: 'var(--kys-text)' }}>
                Filter modulation is off: the line stays put
              </text>
            )}
          </>
        );
      }}
    </Figure>
  );
}
