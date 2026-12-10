'use client';

/**
 * The phone player (`f-phone-player`, `.context/app/phone-player.md`): the synth page drawn for a phone. The patch
 * picker and Play, a few of the synth's main controls drawn large, the keys, and the lesson; the full panel one tap
 * away. A view of the synth page, not a page of its own: `SynthPage` holds the state either way (the patch, the
 * lesson step, Undo, the engine) and hands this view what it draws and the calls that change it, so switching to the
 * full panel and back changes nothing on the synth.
 */

import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Undo2 } from 'lucide-react';
import { SynthPanel } from '@/components/app/panel/synth-panel';
import type { ControlChange } from '@/components/app/panel/parts';
import { Chapters } from '@/components/app/synth/player';
import { StepText, stepIds, type StepHow } from '@/components/app/synth/lesson';
import { Tray, type TrayCell } from '@/components/app/phone-player/tray';
import type {
  ControlValues,
  PatchCable,
  PresetStep,
  PresetTweak,
  SynthDef,
} from '@/lib/app/synths/contract';
import { controlMap, controlReach, displayName, faceView } from '@/lib/app/synths/lib/patch';
import { START_STEP } from '@/lib/app/sounds/preference-data';

/** The panel picture's height at most, in CSS pixels: a tall panel is drawn narrower, centred. */
export const PICTURE_MAX_H = 118;

const noop = () => undefined;

/**
 * The controls the tray shows: a step's own (the controls it sets, in its order, numbered, less a panel mode, which
 * changes what the panel shows and not the sound), else the main controls,
 * with a Make it yours chip's control at the end while it is chosen, when it is not one of them.
 */
export function trayCells({
  def,
  main,
  step,
  chosen,
}: {
  def: SynthDef;
  main: readonly string[];
  /** The lesson step the tray follows, or `null` for the main controls. */
  step: PresetStep | null;
  chosen: string | null;
}): TrayCell[] {
  const byId = controlMap(def);
  if (step)
    return stepIds(step)
      .filter((id, i, all) => byId[id] && !byId[id].ui && all.indexOf(id) === i)
      .map((id, i) => ({ id, n: i + 1 }));
  const cells: TrayCell[] = main.filter((id) => byId[id]).map((id) => ({ id }));
  if (chosen && byId[chosen] && !main.includes(chosen)) cells.push({ id: chosen, own: true });
  return cells;
}

/** How many cables a step patches: the full panel shows them, the phone player says so. */
export const stepCables = (s: PresetStep): number => s.cables?.length ?? 0;

/** The faceplate drawn whole, still, at the patch's values, with the main controls ringed: a tap opens the full panel. */
function PanelPicture({
  def,
  values,
  cables,
  ringed,
  onOpen,
}: {
  def: SynthDef;
  values: ControlValues;
  cables: PatchCable[];
  ringed: readonly string[];
  onOpen: () => void;
}) {
  const face = faceView(def);
  const byId = controlMap(def);
  const width = `min(100%, ${String(Math.round((PICTURE_MAX_H * face.w) / face.h))}px)`;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open the full panel of the ${def.name}`}
      className="kys-phone-picture"
    >
      <div className="relative mx-auto" style={{ width }} inert>
        <SynthPanel
          def={def}
          values={values}
          cables={cables}
          onChange={noop}
          onConnect={noop}
          onRemoveCable={noop}
        />
        <svg
          viewBox={`${String(face.x)} 0 ${String(face.w)} ${String(face.h)}`}
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {ringed.map((id) => {
            const c = byId[id];
            return c ? (
              <circle
                key={id}
                cx={c.x}
                cy={c.y}
                r={Math.max(30, controlReach(c))}
                className="kys-phone-ring"
              />
            ) : null;
          })}
        </svg>
      </div>
    </button>
  );
}

/** A library patch's own moves (Make it yours): the first with its words, the rest by name. */
function MakeItYours({
  def,
  tweaks,
  chosen,
  onChoose,
}: {
  def: SynthDef;
  tweaks: readonly PresetTweak[];
  chosen: string | null;
  onChoose: (id: string | null) => void;
}) {
  const byId = controlMap(def);
  const shown = tweaks.filter((t) => byId[t.id]);
  if (!shown.length) return null;
  const first = shown[0];
  const name = (id: string) => {
    const c = byId[id];
    return c ? displayName(def, c) : id;
  };
  return (
    <section aria-label="Make it yours" className="kys-phone-yours">
      <p className="kys-label text-(--kys-faint)">Make it yours</p>
      <p className="mt-1 text-sm leading-snug">
        <span className="font-semibold">{name(first.id)}:</span> {first.try}. {first.hear}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {shown.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={chosen === t.id}
            onClick={() => onChoose(chosen === t.id ? null : t.id)}
            className="kys-phone-chip"
          >
            {name(t.id)}
          </button>
        ))}
      </div>
    </section>
  );
}

export interface PhoneLesson {
  steps: readonly PresetStep[];
  /** Step 0, where the lesson has one (the Default patch, set before step 1). */
  start: PresetStep | null;
  /** The step on the panel, or `null` with none chosen. */
  step: number | null;
  onStep: (k: number | null, how?: StepHow) => void;
}

export interface PhonePlayerProps {
  /** The definition as the panel draws it (its layout), for the picture and the controls. */
  def: SynthDef;
  values: ControlValues;
  target: ControlValues | null;
  cables: PatchCable[];
  onChange: ControlChange;
  /** The synth's name as the synth picker. */
  picker: ReactNode;
  onAbout: () => void;
  onFullPanel: () => void;
  /** The patch picker and Play. */
  transport: ReactNode;
  keyboard: ReactNode;
  undo: () => void;
  canUndo: boolean;
  /** A tap on a control's name: the Inspector on it. */
  onInspect: (id: string) => void;
  /** The lesson on the panel, where there is one. */
  lesson: PhoneLesson | null;
  /** The patch on the panel's Make it yours moves: none for the Default patch, or a sound of the user's own. */
  tweaks: readonly PresetTweak[];
  /** The faceplate's colours, for the tray. */
  face?: CSSProperties;
}

export function PhonePlayer({
  def,
  values,
  target,
  cables,
  onChange,
  picker,
  onAbout,
  onFullPanel,
  transport,
  keyboard,
  undo,
  canUndo,
  onInspect,
  lesson,
  tweaks,
  face,
}: PhonePlayerProps) {
  const main = useMemo(() => def.mainControls ?? [], [def]);
  const k = lesson?.step ?? null;
  const step =
    lesson && k != null ? (k === START_STEP ? lesson.start : (lesson.steps[k] ?? null)) : null;
  // Main controls, while a step is chosen: the tray goes back to them, the step stays. Kept for that step of that
  // lesson only, so a step chosen from the Lesson sheet or the tutor, or another sound's at the same number, is
  // followed. By number and the lesson's steps, not the step: step 0 is built afresh on each render.
  const [mainAt, setMainAt] = useState<{ k: number; of: readonly PresetStep[] } | null>(null);
  const following = step != null && !(mainAt?.k === k && mainAt.of === lesson?.steps);
  // A Make it yours chip chosen, kept for the moves it was chosen from: another patch clears it.
  const [chosen, setChosen] = useState<{ id: string; of: readonly PresetTweak[] } | null>(null);
  const chosenId = chosen && chosen.of === tweaks ? chosen.id : null;
  const cells = trayCells({ def, main, step: following ? step : null, chosen: chosenId });

  // The step's card in place of the panel picture.
  const stepCard = step != null && lesson != null && k != null;

  const go = (to: number | null, how?: StepHow) => {
    setMainAt(null);
    lesson?.onStep(to, how);
  };
  const last = lesson ? lesson.steps.length - 1 : -1;
  const previous =
    k == null || !lesson ? null : k > 0 ? k - 1 : k === 0 && lesson.start ? START_STEP : null;

  const head = (
    <>
      <p className="kys-label min-w-0 truncate text-(--kys-muted)">
        {following && step
          ? `${k === START_STEP ? 'Step 0' : `Step ${String((k ?? 0) + 1)}`} · what it sets`
          : 'Main controls'}
      </p>
      <span className="flex shrink-0 items-center gap-1.5">
        {step &&
          (following ? (
            <button
              type="button"
              className="kys-phone-btn"
              onClick={() => k != null && lesson && setMainAt({ k, of: lesson.steps })}
            >
              Main controls
            </button>
          ) : (
            <button type="button" className="kys-phone-btn" onClick={() => setMainAt(null)}>
              Step controls
            </button>
          ))}
        <button
          type="button"
          className="kys-phone-btn"
          aria-label="Undo"
          disabled={!canUndo}
          onClick={undo}
        >
          <Undo2 size={16} aria-hidden="true" />
        </button>
      </span>
    </>
  );

  return (
    <div className="kys-phone" data-testid="phone-player">
      {/* One grid, laid out by `synth.css`: in portrait from the top, header, picture, patch and Play, the tray, Make it
      yours and the keys; in landscape the patch and Play join the header's row and the tray has Make it yours (or the
      step card) beside it. */}
      <header className="kys-phone-header">{picker}</header>
      <span className="kys-phone-tools">
        <button type="button" className="kys-phone-link" onClick={onAbout}>
          About
        </button>
        <button type="button" className="kys-phone-btn" onClick={onFullPanel}>
          Full panel
        </button>
      </span>

      {stepCard ? (
        <section aria-label="Lesson step" className="kys-phone-step">
          <Chapters steps={lesson.steps} start={lesson.start} step={k} onStep={(to) => go(to)} />
          <h2 className="mt-2 text-[15px] font-semibold">{step.title}</h2>
          <StepText text={step.why} className="mt-1 text-[13.5px]" />
          {stepCables(step) > 0 && (
            <p className="mt-2 text-sm text-(--kys-muted)">
              This step patches {stepCables(step)} cable{stepCables(step) === 1 ? '' : 's'}.{' '}
              <button type="button" className="kys-phone-link" onClick={onFullPanel}>
                See it on the full panel
              </button>
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="kys-phone-btn"
              disabled={previous == null}
              onClick={() => previous != null && go(previous)}
            >
              Previous
            </button>
            <button type="button" className="kys-phone-btn" onClick={() => go(k, 'replay')}>
              Replay changes
            </button>
            {k < last ? (
              <button
                type="button"
                className="kys-phone-btn is-main"
                onClick={() => go(k + 1, 'next')}
              >
                Next step
              </button>
            ) : (
              <button type="button" className="kys-phone-btn is-main" onClick={() => go(null)}>
                Finish
              </button>
            )}
          </div>
        </section>
      ) : (
        <PanelPicture
          def={def}
          values={values}
          cables={cables}
          ringed={main}
          onOpen={onFullPanel}
        />
      )}

      <div className="kys-phone-transport">{transport}</div>

      <Tray
        def={def}
        values={values}
        target={target}
        cells={cells}
        lit={chosenId}
        onChange={onChange}
        onInspect={onInspect}
        head={head}
        face={face}
        defs={stepCard}
      />

      {!step && (
        <MakeItYours
          def={def}
          tweaks={tweaks}
          chosen={chosenId}
          onChoose={(id) => setChosen(id ? { id, of: tweaks } : null)}
        />
      )}

      <div className="kys-phone-keys">{keyboard}</div>
    </div>
  );
}

/**
 * What a phone paints first, before the page has read the window and the stored choice: the phone player's frame
 * (its header, an empty tray, the keys' strip), shown by `synth.css` under the phone query and hidden above it. A
 * desktop's first paint is the full panel, unchanged.
 */
export function PhonePlayerSkeleton({ name }: { name: string }) {
  return (
    <div className="kys-view-skeleton" aria-hidden="true">
      <div className="kys-phone">
        <div className="kys-phone-header">
          <span className="kys-sound-title truncate">{name}</span>
        </div>
        <div className="kys-phone-skel-block h-[118px]" />
        <div className="kys-phone-skel-block h-11" />
        <div className="kys-phone-skel-block h-64" />
        <div className="kys-phone-keys">
          <div className="kys-phone-skel-block h-36" />
        </div>
      </div>
    </div>
  );
}
