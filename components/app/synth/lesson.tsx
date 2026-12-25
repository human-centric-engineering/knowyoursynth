'use client';

/**
 * The lesson for the loaded sound: how it works, how to build it a step at a time, and ways to make it yours.
 *
 * Transliterated from the prototype file `src/ui/Lesson.jsx` (decision D3). The sound is the catalogue's, read from
 * the API by the page (D13). The lesson only points at the panel (through `highlightStore` and `focusStore`); the page
 * owns the panel and moves it to a step through `onStep`.
 */

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { moduleOf } from '@/lib/app/synths/lib/modules';
import {
  controlMap,
  displayName,
  formatValue,
  jackMap,
  presetState,
} from '@/lib/app/synths/lib/patch';
import type {
  CablePair,
  ControlValue,
  ControlValues,
  Preset,
  PresetStep,
  SynthDef,
} from '@/lib/app/synths/contract';
import {
  START_STEP,
  defaultPatchName,
  hasStartStep,
  isDefaultPatch,
  startStep,
} from '@/lib/app/synths/default-patch';
import { focusStore, highlightStore, moveStore, useStore } from '@/components/app/synth/stores';
import { LevelDots, markText, reachedStep } from '@/components/app/synth/library';
import type { LessonMark } from '@/components/app/synth/progress';
import { LinksToggle } from '@/components/app/links/links-toggle';
import type { SuggestTarget } from '@/components/app/links/suggest-link';
import type { LinkSummary } from '@/lib/app/links/read';

/**
 * How a step was asked for, where it matters (`f-step-moves` t-178): Next step shows the step's moves being made, and
 * Replay changes shows them again. Any other way to a step sets it at once.
 */
export type StepHow = 'next' | 'replay';

/** The controls and jacks a step touches, for the panel highlight: a cable it takes out is lit as one it plugs in. */
export const stepIds = (s: PresetStep): string[] => [
  ...Object.keys(s.set || {}),
  ...(s.unplug || []).flat(),
  ...(s.cables || []).flat(),
];

// A step's `why`: lines starting "- " are bullets, other lines are paragraphs. A short lead-in before a colon
// ("CUTOFF 3:", "Listen for:") is set in bold so the eye can find each control.
type Block = { list: true; items: string[] } | { list: false; text: string };

/** A step's `why`, set as the lesson sets it. The player's captions show the step on the panel with it. */
export function StepText({
  text,
  className = 'mt-2 max-w-[68ch] pl-9 text-[14.5px]',
}: {
  text: string;
  className?: string;
}) {
  const blocks: Block[] = [];
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('- ')) {
      const last = blocks[blocks.length - 1];
      if (last && last.list) last.items.push(line.slice(2));
      else blocks.push({ list: true, items: [line.slice(2)] });
    } else blocks.push({ list: false, text: line });
  }
  const lead = (t: string) => {
    const m = /^([^:]{1,44}):\s(.*)$/.exec(t);
    return m ? (
      <>
        <span className="font-semibold text-(--kys-text)">{m[1]}:</span> {m[2]}
      </>
    ) : (
      t
    );
  };
  return (
    <div className={`space-y-1.5 leading-relaxed text-(--kys-text)/90 ${className}`}>
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i} className="list-disc space-y-1 pl-4 marker:text-(--kys-muted)">
            {b.items.map((t, k) => (
              <li key={k}>{lead(t)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.text}</p>
        )
      )}
    </div>
  );
}

const chipClass =
  'inline-flex items-center gap-1.5 rounded-md border border-(--kys-line) bg-(--kys-ground) px-2 py-1 text-left text-[12.5px] hover:border-(--kys-muted) data-now:border-(--kys-guide-rim) data-now:bg-(--kys-raised)';

// A chip lights what it names, and back to the step's controls as it is left; not while a move is being made on the
// panel (`f-step-moves`), which keeps the move lit.
const light = (ids: string[]) => {
  if (!moveStore.get()) highlightStore.set(ids);
};

function Chip({
  def,
  id,
  value,
  values,
  base,
  now = false,
}: {
  def: SynthDef;
  id: string;
  value: ControlValue;
  /** The panel as this step leaves it, for a readout another control changes (`ContinuousValue.fmt`). */
  values: ControlValues;
  base: string[];
  /** The move being made on the panel (`f-step-moves`). */
  now?: boolean;
}) {
  const c = controlMap(def)[id];
  if (!c) return null;
  return (
    <button
      type="button"
      onPointerEnter={() => light([id])}
      onPointerLeave={() => light(base)}
      onFocus={() => light([id])}
      onBlur={() => light(base)}
      onClick={() => focusStore.set({ kind: 'control', id, x: 0, y: 0, tip: false })}
      data-now={now || undefined}
      className={chipClass}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ background: moduleOf(c.module).tone }}
      />
      <span className="kys-label text-(--kys-muted)">{displayName(def, c)}</span>
      <span className="font-mono text-(--kys-text)">{formatValue(c, value, values)}</span>
    </button>
  );
}

function CableChip({
  def,
  pair,
  base,
  now = false,
}: {
  def: SynthDef;
  pair: CablePair;
  base: string[];
  now?: boolean;
}) {
  const jm = jackMap(def);
  const [a, b] = pair;
  const from = jm[a];
  const to = jm[b];
  if (!from || !to) return null;
  return (
    <button
      type="button"
      onPointerEnter={() => light(pair)}
      onPointerLeave={() => light(base)}
      onFocus={() => light(pair)}
      onBlur={() => light(base)}
      onClick={() =>
        focusStore.set({
          kind: 'cable',
          id: pair.join('>'),
          from: a,
          to: b,
          x: 0,
          y: 0,
          tip: false,
        })
      }
      title="Explain this cable in the inspector"
      data-now={now || undefined}
      className={chipClass}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ background: moduleOf('patch').tone }}
      />
      <span className="kys-label text-(--kys-muted)">Cable</span>
      <span className="font-mono text-(--kys-text)">
        {from.label} out → {to.label} in
      </span>
    </button>
  );
}

/**
 * A cable the step takes out (`f-default-base` t-175). Lit on its jacks as a cable that is plugged in is, but with
 * nothing to open in the inspector: once the step is on the panel the cable is not there.
 */
function UnplugChip({
  def,
  pair,
  base,
  now = false,
}: {
  def: SynthDef;
  pair: CablePair;
  base: string[];
  now?: boolean;
}) {
  const jm = jackMap(def);
  const [a, b] = pair;
  const from = jm[a];
  const to = jm[b];
  if (!from || !to) return null;
  return (
    <span
      onPointerEnter={() => light(pair)}
      onPointerLeave={() => light(base)}
      data-now={now || undefined}
      className={chipClass}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full border"
        style={{ borderColor: moduleOf('patch').tone }}
      />
      <span className="kys-label text-(--kys-muted)">Unplug</span>
      <span className="font-mono text-(--kys-text)">
        {from.label} out → {to.label} in
      </span>
    </span>
  );
}

interface Tab {
  id: TabId;
  label: string;
  badge?: string;
}
type TabId = 'how' | 'build' | 'tweaks';

/** Accessible tab bar: arrow keys, Home and End move between tabs. */
function Tabs({
  tabs,
  current,
  onPick,
}: {
  tabs: Tab[];
  current: TabId;
  onPick: (id: TabId) => void;
}) {
  const refs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const move = (e: KeyboardEvent, i: number) => {
    const keys: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: tabs.length - 1,
    };
    const k = keys[e.key];
    if (k === undefined) return;
    e.preventDefault();
    const t = tabs[(k + tabs.length) % tabs.length];
    onPick(t.id);
    refs.current[t.id]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label="Lesson"
      className="flex flex-wrap gap-1 border-b border-(--kys-line)"
    >
      {tabs.map((t, i) => {
        const on = t.id === current;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`lesson-tab-${t.id}`}
            aria-selected={on}
            aria-controls="lesson-panel"
            tabIndex={on ? 0 : -1}
            onClick={() => onPick(t.id)}
            onKeyDown={(e) => move(e, i)}
            className={`-mb-px flex items-baseline gap-1.5 rounded-t-md border px-3 py-2 text-sm font-semibold ${on ? 'border-(--kys-line) border-b-(--kys-ground) bg-(--kys-ground) text-(--kys-text)' : 'border-transparent text-(--kys-muted) hover:text-(--kys-text)'}`}
          >
            {t.label}
            {t.badge && (
              <span
                className={`font-mono text-xs ${on ? 'text-(--kys-guide-text)' : 'text-(--kys-faint)'}`}
              >
                {t.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

const reduced = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One step at a time in a sideways scroll-snap track, with a step bar (arrows and numbered dots) to move between
 * them. While walking through, the step in view is the step the panel is at; otherwise browsing only changes what you
 * read. At step 0 the first step is in view, still to do.
 */
function StepCarousel({
  def,
  steps,
  phrase,
  step,
  onStep,
  base,
  resetKey,
  replayFrom,
}: {
  def: SynthDef;
  steps: PresetStep[];
  /** The sound's riff, whose BPM the panel starts at (`presetState`). */
  phrase: Preset['phrase'];
  step: number | null;
  onStep: (k: number | null, how?: StepHow) => void;
  base: string[];
  resetKey: string;
  /** The first step Replay changes is offered at: the first that has a step before it. */
  replayFrom: number;
}) {
  const n = steps.length;
  const walking = step != null;
  // The panel as each step leaves it: the Default patch and every step up to it, folded forward once.
  const stepValues = useMemo(() => {
    const out: ControlValues[] = [];
    let prev = presetState(def, { steps, phrase }, -1).values;
    for (const s of steps) {
      prev = { ...prev, ...s.set };
      out.push(prev);
    }
    return out;
  }, [def, steps, phrase]);
  // The step in view for the panel's: step 0 is no card of the track's, so its first.
  const starting = step === START_STEP;
  const at = step == null || starting ? 0 : step;
  const [view, setView] = useState(at);
  const track = useRef<HTMLOListElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const scrollTo = (i: number, smooth = true) => {
    const t = track.current;
    // `scrollTo` is missing where there is no layout (tests); the step still changes.
    if (t && typeof t.scrollTo === 'function')
      t.scrollTo({ left: i * t.clientWidth, behavior: smooth && !reduced() ? 'smooth' : 'auto' });
  };
  const go = (i: number, how?: StepHow) => {
    const k = Math.max(0, Math.min(n - 1, i));
    setView(k);
    scrollTo(k);
    if (walking && k !== step) {
      if (how) onStep(k, how);
      else onStep(k);
    }
  };
  // The move being made on the panel, while Next step or Replay changes shows the step's moves.
  const moving = useStore(moveStore, (m) => m?.id ?? null);

  // Next / Back / Finish in the header move the walkthrough; bring that step into view.
  useEffect(() => {
    if (step != null && at !== view) {
      setView(at);
      scrollTo(at);
    }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps -- follows the walkthrough, not the reader
  // A new sound starts at its first step.
  useEffect(() => {
    setView(at);
    scrollTo(at, false);
  }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the sound changes

  // Swiping or scrolling the track: once it comes to rest, the step in view becomes current.
  const onScroll = () => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const t = track.current;
      if (!t || !t.clientWidth) return;
      const k = Math.round(t.scrollLeft / t.clientWidth);
      if (k !== view) {
        setView(k);
        if (walking && k !== step) onStep(k);
      }
    }, 140);
  };
  useEffect(() => () => clearTimeout(settle.current), []);

  const cur = steps[view] || steps[0];
  const curModule = moduleOf(cur.module);
  return (
    <div>
      <nav aria-label="Steps" className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <div className="flex max-w-full items-center rounded-md border border-(--kys-line) p-0.5">
          <button
            type="button"
            onClick={() => go(view - 1)}
            disabled={view === 0}
            aria-label="Previous step"
            className="h-7 w-7 shrink-0 rounded text-(--kys-muted) enabled:hover:text-(--kys-text) disabled:opacity-40"
          >
            ‹
          </button>
          <ol className="flex min-w-0 items-center gap-0.5 overflow-x-auto">
            {steps.map((st, i) => {
              const m = moduleOf(st.module);
              const on = i === view && !starting;
              const todo = walking && i > step;
              return (
                <li key={i} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={on ? 'step' : undefined}
                    aria-label={`Step ${i + 1}: ${st.title}`}
                    title={st.title}
                    className={`relative flex h-7 w-7 items-center justify-center rounded font-mono text-xs font-semibold ${on ? '' : todo ? 'text-(--kys-faint) hover:text-(--kys-muted)' : 'text-(--kys-muted) hover:text-(--kys-text)'}`}
                    style={on ? { background: m.tone, color: m.ink } : undefined}
                  >
                    {i + 1}
                    {!on && (
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-2 bottom-0.5 h-0.5 rounded-full ${todo ? 'opacity-40' : ''}`}
                        style={{ background: m.tone }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            // From step 0 the next step is the first, already in view.
            onClick={() => go(starting ? view : view + 1, 'next')}
            disabled={view === n - 1 && !starting}
            aria-label="Next step"
            className="h-7 w-7 shrink-0 rounded text-(--kys-muted) enabled:hover:text-(--kys-text) disabled:opacity-40"
          >
            ›
          </button>
        </div>
        <span className="text-xs text-(--kys-muted)">
          <span className="kys-label" style={{ color: curModule.text }}>
            {curModule.label}
          </span>{' '}
          · step {view + 1} of {n}
        </span>
      </nav>
      <ol
        ref={track}
        onScroll={onScroll}
        className="kys-scroll flex snap-x snap-mandatory items-start overflow-x-auto"
        style={{ scrollbarWidth: 'none' }}
      >
        {steps.map((s, i) => {
          const m = moduleOf(s.module);
          const state = !walking ? 'done' : i < step ? 'done' : i === step ? 'now' : 'todo';
          const ids = stepIds(s);
          const values = stepValues[i];
          return (
            <li
              key={i}
              aria-hidden={i !== view}
              inert={i !== view}
              className="w-full shrink-0 snap-start snap-always px-0.5"
            >
              <div
                className={`rounded-xl border p-3.5 transition-colors ${state === 'now' ? 'border-(--kys-guide-rim) bg-(--kys-raised)' : 'border-(--kys-line) bg-(--kys-surface)'} ${state === 'todo' ? 'opacity-55' : ''}`}
                onPointerEnter={() => !walking && highlightStore.set(ids)}
                onPointerLeave={() => !walking && highlightStore.set([])}
              >
                <button
                  type="button"
                  onClick={() => onStep(i)}
                  title={walking ? undefined : 'Set the panel to this step'}
                  className="flex w-full items-start gap-3 text-left"
                >
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold"
                    style={{ background: m.tone, color: m.ink }}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block leading-snug font-semibold">{s.title}</span>
                    <span className="kys-label" style={{ color: m.text }}>
                      {m.label}
                    </span>
                  </span>
                </button>
                <StepText text={s.why} />
                <div className="mt-2.5 flex flex-wrap gap-1.5 pl-9">
                  {Object.entries(s.set || {}).map(([id, v]) => (
                    <Chip
                      key={id}
                      def={def}
                      id={id}
                      value={v}
                      values={values}
                      base={base}
                      now={state === 'now' && moving === id}
                    />
                  ))}
                  {(s.unplug || []).map((p) => (
                    <UnplugChip
                      key={`-${p.join('>')}`}
                      def={def}
                      pair={p}
                      base={base}
                      now={state === 'now' && moving === p[1]}
                    />
                  ))}
                  {(s.cables || []).map((p) => (
                    <CableChip
                      key={p.join('>')}
                      def={def}
                      pair={p}
                      base={base}
                      now={state === 'now' && moving === p[1]}
                    />
                  ))}
                </div>
                {state === 'now' && i >= replayFrom && ids.length > 0 && (
                  <div className="mt-2 pl-9">
                    <button
                      type="button"
                      onClick={() => onStep(i, 'replay')}
                      className="text-[12.5px] text-(--kys-guide-text) underline underline-offset-2"
                    >
                      Replay changes
                    </button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export interface LessonProps {
  def: SynthDef;
  preset: Preset;
  /** The step the panel is at, or `null` for the finished sound. */
  step: number | null;
  /** Move the panel to a step, or `null` to finish; how it was asked for, where that matters. */
  onStep: (k: number | null, how?: StepHow) => void;
  /** The panel is not what the lesson builds: a patch the tutor designed, changed since (`f-tutor-guide` t-442). */
  moved?: boolean;
  /** How far the signed-in user has got through this lesson, if they have started it. */
  mark?: LessonMark | null;
  /** A library sound's videos and links, counted: its own and its inspiration's (`f-videos-and-links` t-183). */
  links?: LinkSummary;
  /** What a link suggested for it is about: a library sound, never one of a user's own (`f-link-suggestions` t-186). */
  suggestLink?: readonly SuggestTarget[];
}

/** Said over a designed patch's lesson once the panel has moved on from it. The lesson stays as it was designed. */
export function LessonMoved() {
  return (
    <p className="text-sm text-(--kys-warn)">
      The patch has changed since this lesson was written. The steps still build it as it was
      designed.
    </p>
  );
}

/**
 * Step 0 (`f-default-patch` t-173): one line before the step cards asking for the Default patch on the user's own synth,
 * with what to listen for. Choosing it sets the panel to the Default patch, to copy a control at a time.
 */
function StartLine({
  def,
  now,
  onStep,
  base,
}: {
  def: SynthDef;
  now: boolean;
  onStep: (k: number | null) => void;
  /** What the panel has lit, put back when the line is left. */
  base: string[];
}) {
  const s = startStep(def);
  const ids = stepIds(s);
  return (
    <button
      type="button"
      onClick={() => onStep(START_STEP)}
      onPointerEnter={() => light(ids)}
      onPointerLeave={() => light(base)}
      aria-current={now ? 'step' : undefined}
      title={now ? undefined : `Set the panel to the ${s.title}`}
      className={`mb-3 flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm ${now ? 'border-(--kys-guide-rim) bg-(--kys-raised)' : 'border-(--kys-line) bg-(--kys-surface) hover:border-(--kys-muted)'}`}
    >
      <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-(--kys-muted) font-mono text-[11px] font-semibold text-(--kys-muted)">
        0
      </span>
      <span className="min-w-0 leading-snug">
        <span className="font-semibold">Set your synth to the {s.title}.</span>{' '}
        <span className="text-(--kys-muted)">{s.why}</span>
      </span>
    </button>
  );
}

export function Lesson({
  def,
  preset,
  step,
  onStep,
  moved = false,
  mark = null,
  links,
  suggestLink,
}: LessonProps) {
  const n = preset.steps.length;
  const walking = step != null;
  // Where the walkthrough starts: step 0, the Default patch, where the lesson has it.
  const hasStart = hasStartStep(preset);
  const begin = hasStart ? START_STEP : 0;
  const [picked, setPicked] = useState<TabId>('how');
  const hasTweaks = preset.tweaks.length > 0;
  // Starting a walkthrough jumps to the steps; a sound with no tweaks falls back to the overview.
  useEffect(() => {
    if (walking) setPicked('build');
  }, [walking]);
  const tab = picked === 'tweaks' && !hasTweaks ? 'how' : picked;
  const tabs: Tab[] = [
    { id: 'how', label: 'How it works' },
    { id: 'build', label: 'Build it', badge: walking ? `${step + 1}/${n}` : `${n} steps` },
    ...(hasTweaks
      ? [{ id: 'tweaks' as const, label: 'Make it yours', badge: String(preset.tweaks.length) }]
      : []),
  ];
  const current = step === START_STEP ? startStep(def) : walking ? preset.steps[step] : undefined;
  const base = current ? stepIds(current) : [];
  const baseKey = base.join('|');
  useEffect(() => {
    highlightStore.set(baseKey ? baseKey.split('|') : []);
    return () => highlightStore.set([]);
  }, [baseKey]);

  const chain: PresetStep['module'][] = [];
  preset.steps.forEach((s) => {
    if (!chain.includes(s.module)) chain.push(s.module);
  });

  const primary =
    'rounded-md bg-(--kys-guide) px-3 py-1.5 text-sm font-semibold text-(--kys-guide-ink)';
  const secondary =
    'rounded-md border border-(--kys-line) px-3 py-1.5 text-sm text-(--kys-muted) enabled:hover:text-(--kys-text) disabled:opacity-40';

  return (
    <article aria-labelledby="lesson-h" className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="kys-label text-(--kys-guide-text)">{preset.tags[0]}</span>
          <LevelDots level={preset.level} />
          {preset.ai && (
            <span className="kys-label rounded bg-(--kys-raised) px-1.5 py-0.5 text-(--kys-muted)">
              AI designed · check by ear
            </span>
          )}
        </div>
        <h2 id="lesson-h" className="kys-display text-[22px] leading-tight text-balance">
          {preset.name}
        </h2>
        <p className="text-(--kys-muted)">{preset.ref}</p>
        <p className="max-w-[66ch] text-[15.5px]">{preset.blurb}</p>
        {moved && <LessonMoved />}
        {mark && n > 0 && (
          <p className="flex flex-wrap items-center gap-x-3 text-sm text-(--kys-muted)">
            <span className={mark.completed ? 'text-(--kys-good)' : undefined}>
              {mark.completed
                ? '✓ You finished this lesson'
                : `You ${markText(mark, n).toLowerCase()}`}
            </span>
            {!mark.completed && !walking && (
              <button
                type="button"
                onClick={() => onStep(reachedStep(mark, n))}
                className="text-(--kys-guide-text) underline underline-offset-2"
              >
                Continue from step {reachedStep(mark, n) + 1}
              </button>
            )}
          </p>
        )}
      </header>

      <div>
        <Tabs tabs={tabs} current={tab} onPick={setPicked} />
        <div
          role="tabpanel"
          id="lesson-panel"
          aria-labelledby={`lesson-tab-${tab}`}
          className="pt-4"
        >
          {tab === 'how' && (
            <section className="rounded-xl border border-(--kys-line) bg-(--kys-surface) p-4">
              <h3 className="kys-label mb-2 text-(--kys-muted)">How this patch works</h3>
              <p className="max-w-[68ch] leading-relaxed">{preset.how}</p>
              <div
                className="mt-3 flex flex-wrap items-center gap-1.5"
                aria-label="Parts of the synth this patch uses, in order"
              >
                {chain.map((m, i) => (
                  <span key={m} className="flex items-center gap-1.5">
                    {i > 0 && <span className="text-(--kys-faint)">→</span>}
                    <span
                      className="rounded-full border px-2 py-0.5 text-xs font-semibold"
                      style={{ borderColor: moduleOf(m).text, color: moduleOf(m).text }}
                    >
                      {moduleOf(m).label}
                    </span>
                  </span>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                {n > 0 && (
                  <button type="button" onClick={() => onStep(begin)} className={primary}>
                    Build it step by step
                  </button>
                )}
                {hasTweaks && (
                  <button type="button" onClick={() => setPicked('tweaks')} className={secondary}>
                    Ways to make it yours
                  </button>
                )}
              </div>
              <LinksToggle
                key={preset.id}
                target="sound"
                id={`${def.id}/${preset.id}`}
                summary={links}
                suggest={suggestLink}
                label="Videos and links"
                className="mt-4"
              />
            </section>
          )}

          {tab === 'build' && (
            <section>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="kys-label text-(--kys-muted)">Build it yourself · {n} steps</h3>
                {n > 0 && (
                  <div className="flex gap-1.5">
                    {walking ? (
                      <>
                        <button
                          type="button"
                          disabled={step <= begin}
                          onClick={() => onStep(step - 1)}
                          className={secondary}
                        >
                          Back
                        </button>
                        {step < n - 1 ? (
                          <button
                            type="button"
                            onClick={() => onStep(step + 1, 'next')}
                            className={primary}
                          >
                            Next step
                          </button>
                        ) : (
                          <button type="button" onClick={() => onStep(null)} className={primary}>
                            Finish
                          </button>
                        )}
                      </>
                    ) : (
                      <button type="button" onClick={() => onStep(begin)} className={primary}>
                        {hasStart
                          ? `Start from the ${defaultPatchName(def)}`
                          : def.defaultPatch?.checklist?.length
                            ? 'Start the checklist'
                            : 'Start the lesson'}
                      </button>
                    )}
                  </div>
                )}
              </div>
              <p className="mb-3 max-w-[68ch] text-sm text-(--kys-muted)">
                {walking
                  ? isDefaultPatch(preset.id)
                    ? `The panel shows the whole ${defaultPatchName(def)}. Set your synth to match it one part at a time, as this step says.`
                    : 'The panel now shows the patch only as far as this step. Play the keys or the riff after each step and listen to what changed.'
                  : moved
                    ? 'Step through to hear the patch as it was designed come together from a plain tone, one module at a time.'
                    : isDefaultPatch(preset.id)
                      ? `The panel is set to the ${defaultPatchName(def)}. Step through to set your own synth to match it, one part at a time.`
                      : 'The panel is set to the finished patch. Step through to hear it come together from a plain tone, one module at a time.'}
              </p>
              {n > 0 && hasStart && (
                <StartLine def={def} now={step === START_STEP} onStep={onStep} base={base} />
              )}
              {n > 0 && (
                <StepCarousel
                  def={def}
                  steps={preset.steps}
                  phrase={preset.phrase}
                  step={step}
                  onStep={onStep}
                  base={base}
                  resetKey={preset.id}
                  replayFrom={hasStart ? 0 : 1}
                />
              )}
            </section>
          )}

          {tab === 'tweaks' && (
            <section>
              <h3 className="kys-label mb-2 text-(--kys-muted)">Now make it yours</h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {preset.tweaks.map((t, i) => {
                  const c = controlMap(def)[t.id];
                  if (!c) return null;
                  const mod = moduleOf(c.module);
                  return (
                    <li
                      key={i}
                      className="rounded-xl border border-(--kys-line) bg-(--kys-surface) p-3.5"
                      onPointerEnter={() => light([t.id])}
                      onPointerLeave={() => light(base)}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          focusStore.set({ kind: 'control', id: t.id, x: 0, y: 0, tip: false })
                        }
                        className="kys-label flex items-center gap-1.5"
                        style={{ color: mod.text }}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ background: mod.tone }} />
                        {displayName(def, c)}
                      </button>
                      <p className="mt-1 leading-snug font-semibold">{t.try}</p>
                      <p className="mt-0.5 text-[14px] text-(--kys-muted)">{t.hear}</p>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-sm text-(--kys-faint)">
                Moved a control and lost your place? The amber marker on each control shows where
                this patch had it. Double-click a knob to send it back.
              </p>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
