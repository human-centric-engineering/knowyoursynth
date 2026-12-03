'use client';

import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';

import { LivePanel } from '@/components/app/learn/live-panel';
import { vars } from '@/components/app/learn/lesson-controls';
import { LESSON_PARTS, partHref } from '@/components/app/learn/lesson-parts';
import { PanelCrop } from '@/components/app/learn/panel-crop';
import { PartOne } from '@/components/app/learn/part-one';
import { PartTwo } from '@/components/app/learn/part-two';
import { useLessonEngine } from '@/components/app/learn/use-lesson-engine';
import { useLessonSynth } from '@/components/app/learn/use-lesson-synth';
import { highlightStore } from '@/components/app/synth/stores';
import type {
  ChecklistStep,
  LessonPreset,
  LessonSettings,
  LessonSound,
} from '@/lib/app/learn/lesson';
import {
  controlsFor,
  envelopeTitle,
  fromPanel,
  PART_ONE_CROPS,
  soundPanel,
  toPanel,
  type CropId,
  type LessonMap,
} from '@/lib/app/learn/lesson-map';
import { wordsFor, type MakerWords } from '@/lib/app/learn/maker-words';
import { useTimeout } from '@/lib/hooks/use-timeout';
import type { SynthDesign } from '@/lib/app/catalogue/designs';
import type { ControlValue, ControlValues, PatchCable } from '@/lib/app/synths/contract';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { CABLE_COLORS } from '@/lib/app/synths/lib/modules';
import { presetState } from '@/lib/app/synths/lib/patch';

/**
 * A page of "How to approach sound design" (`f-learn` t-375, t-376, t-377): the head with the synth picker and the
 * switch between the two parts, the signal path, the live panel, then the part's chapters. The copy and layout are the
 * approved mock-up's (Hub document `learn-approaching-sound-design-mock-up`).
 *
 * The lesson's state is the picked synth's panel (t-376): the live panel, its inspector and keyboard play it, and
 * every drawing reads the lesson's settings off it through the synth's lesson map (`lib/app/learn/lesson-map.ts`). So a
 * slider in one chapter turns the knob on the panel, and a knob turned on the panel moves the slider and the drawings.
 * Each part is its own page, so each starts from the lesson's start.
 */

/** A synth the lesson can be shown on, as the server lists it for the picker. */
export interface LessonSynth {
  id: string;
  /** Maker and name, as the picker and the copy say it. */
  name: string;
  maker: string;
  design: SynthDesign;
}

/** What a part's chapters draw from and act on: the lesson's settings off the panel, and the ways to change them. */
export interface LessonKit {
  map: LessonMap;
  /** The synth's name alone, as its notes say "On the Model D". */
  name: string;
  synthName: string;
  words: MakerWords | null;
  /** The lesson's settings, read off the panel. */
  s: LessonSettings;
  values: ControlValues;
  /** Whether the synth's definition is here, so the panel can be played. */
  ready: boolean;
  /** A change by hand. */
  set: (p: Partial<LessonSettings>) => void;
  crop: (id: CropId) => ReactNode;
  /** "Show me": light a checklist step's controls. */
  show: (step: ChecklistStep) => void;
  /** "Load and play" one of the five sounds. */
  load: (sound: LessonSound) => void;
  /** The sound loaded last, until something is changed by hand. */
  loaded: string | null;
  /** A Part 2 button: set its settings on the panel, and play its phrase. */
  apply: (preset: LessonPreset) => void;
}

export interface LessonPageProps {
  part: 1 | 2;
  synth: LessonSynth;
  /** Every synth the picker lists. */
  synths: LessonSynth[];
  onPick: (id: string) => void;
  map: LessonMap;
}

/** How long "Show me" keeps its controls lit on the panel, in ms. */
const SHOW_MS = 6000;

export function LessonPage({ part, synth, synths, onPick, map }: LessonPageProps) {
  const synthName = `${synth.maker} ${synth.name}`;
  const { def, failed } = useLessonSynth(synth.id);
  // The synth's own panel before the lesson touches it: its Default patch, once the definition is here.
  const start = useMemo(() => (def ? presetState(def) : null), [def]);
  const face = useMemo(() => (def ? layoutDef(def) : null), [def]);
  // What the lesson has set, over that: its start (`map.base`), then every change by hand or by a loaded sound.
  const [own, setOwn] = useState<ControlValues>(map.base);
  const [ownCables, setOwnCables] = useState<PatchCable[] | null>(null);
  const values = useMemo(() => ({ ...start?.values, ...own }), [start, own]);
  const cables = ownCables ?? start?.cables ?? [];
  const [wheel, setWheel] = useState(0);
  const sound = useLessonEngine(def, values, cables, wheel);
  // The lesson's settings, read off the panel: a wave or octave the lesson does not draw keeps the lesson's start.
  const s = useMemo(() => fromPanel(map, values, fromPanel(map, map.base)), [map, values]);

  const [loaded, setLoaded] = useState<string | null>(null);
  const set = (p: Partial<LessonSettings>) => {
    setLoaded(null);
    setOwn((prev) => ({ ...prev, ...toPanel(map, p) }));
  };
  /** A control turned on the panel or in the inspector; `null` puts it back where the lesson started it. */
  const onPanelChange = (id: string, v: ControlValue | null) => {
    setLoaded(null);
    setOwn((prev) => ({ ...prev, [id]: v ?? map.base[id] ?? start?.values[id] ?? prev[id] }));
  };
  const onConnect = (from: string, to: string) =>
    setOwnCables((prev) => {
      const now = prev ?? start?.cables ?? [];
      if (now.some((c) => c.from === from && c.to === to)) return now;
      return [...now, { from, to, color: CABLE_COLORS[now.length % CABLE_COLORS.length] }];
    });
  const onRemoveCable = (i: number) =>
    setOwnCables((prev) => (prev ?? start?.cables ?? []).filter((_, k) => k !== i));
  const onUnplug = (from: string, to: string) =>
    setOwnCables((prev) =>
      (prev ?? start?.cables ?? []).filter((c) => !(c.from === from && c.to === to))
    );

  /** "Load and play": the sound's panel, then its phrase on it. */
  const load = (sd: LessonSound) => {
    const next = soundPanel(map, sd.id);
    setOwn(next);
    setOwnCables(null);
    setLoaded(sd.id);
    void sound.play(sd.phrase, {
      values: { ...start?.values, ...next },
      cables: start?.cables ?? [],
    });
  };

  /**
   * A Part 2 button: its settings over the lesson's start (and the start's cables), or over the panel as it is, then
   * its phrase on the result.
   */
  const apply = (preset: LessonPreset) => {
    const fresh = preset.over === 'start';
    const next = { ...(fresh ? map.base : own), ...toPanel(map, preset.settings) };
    setOwn(next);
    if (fresh) setOwnCables(null);
    setLoaded(null);
    if (preset.phrase)
      void sound.play(preset.phrase, {
        values: { ...start?.values, ...next },
        cables: fresh ? (start?.cables ?? []) : cables,
      });
  };

  const [flash, setFlash] = useState<{ ids: string[]; n: number }>({ ids: [], n: 0 });
  const schedule = useTimeout();
  const cropIds = (id: CropId) => controlsFor(map, map.crops[id].settings);
  const crop = (id: CropId) => (
    <PanelCrop
      id={id}
      failed={failed}
      synthName={synthName}
      def={face}
      spec={map.crops[id]}
      ids={cropIds(id)}
      flash={flash}
    />
  );

  /** "Show me": light the step's controls on the panel, and go to the first close-up holding them and flash them. */
  const show = (step: ChecklistStep) => {
    const ids = controlsFor(map, step.settings);
    const target = PART_ONE_CROPS.find((c) => cropIds(c).includes(ids[0]));
    if (target)
      document.getElementById(`crop-${target}`)?.scrollIntoView({
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
        block: 'center',
      });
    highlightStore.set(ids);
    schedule(() => highlightStore.set((lit) => (lit === ids ? [] : lit)), SHOW_MS);
    setFlash((f) => ({ ids, n: f.n + 1 }));
  };

  const kit: LessonKit = {
    map,
    name: synth.name,
    synthName,
    words: wordsFor(synth.id, synth.maker),
    s,
    values,
    ready: Boolean(def),
    set,
    crop,
    show,
    load,
    loaded,
    apply,
  };
  // The signal path's stations open their Part 1 chapter, on this page or from Part 2.
  const chapter = (id: string) => (part === 1 ? `#${id}` : `${partHref(1)}#${id}`);

  return (
    <div className="kys-learn">
      <section className="band">
        <div className="wrap">
          <p className="crumb">
            <Link href="/sound-design-intro">Sound Design Intro</Link> / Approaching sound design
          </p>
          <div className="head">
            <div>
              <h1 className="kys-display">How to approach sound design</h1>
              <p className="lede">
                Most synths are the same three stages in a different coat.{' '}
                <strong>
                  Something makes a sound, something shapes its tone, something shapes its volume.
                </strong>{' '}
                Learn to spot those three and any panel stops being a wall of knobs.
              </p>
            </div>
            <div className="pick">
              <label className="kys-label" htmlFor="lesson-synth">
                Show me on
              </label>
              <select id="lesson-synth" value={synth.id} onChange={(e) => onPick(e.target.value)}>
                {synths.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.maker} {o.name}
                  </option>
                ))}
              </select>
              <small>
                Every drawing and every maker&apos;s word on this page follows the synth you pick.
              </small>
            </div>
          </div>

          <nav className="parts" aria-label="Parts">
            {LESSON_PARTS.map((p) => (
              <Link key={p.n} href={p.href} aria-current={p.n === part ? 'page' : undefined}>
                <span className="kys-label">Part {p.n}</span>
                <b>{p.title}</b>
                <span>{p.covers}</span>
              </Link>
            ))}
          </nav>

          <div className="chain" aria-label="The signal path">
            <div className="mod none" style={{ gridArea: 'm0' }} />
            <div className="mod" style={vars({ gridArea: 'm1', '--c': 'var(--env)' })}>
              <b>{envelopeTitle(map, 'filter')}</b>opens and closes it on each note
            </div>
            <div className="mod" style={vars({ gridArea: 'm2', '--c': 'var(--env)' })}>
              <b>{envelopeTitle(map, 'loud')}</b>a slow on, a slow off
            </div>
            <div className="mod none" style={{ gridArea: 'm3' }} />
            <a
              className="st"
              href={chapter('ch-osc')}
              style={vars({ gridArea: 's0', '--c': 'var(--osc)' })}
            >
              <span className="kys-label" style={{ color: 'var(--osc)' }}>
                O
              </span>
              <span className="kys-display">Oscillator</span>
              <svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M2 34 L32 6 L32 34 L62 6 L62 34 L92 6 L92 34 L118 10"
                  fill="none"
                  stroke="var(--osc)"
                  strokeWidth={2.5}
                />
              </svg>
              <p>Makes a big, bright, raw sound.</p>
              <span className="here">
                On the {synth.name}: <i>{map.copy.stations.osc}</i>
              </span>
            </a>
            <a
              className="st"
              href={chapter('ch-filter')}
              style={vars({ gridArea: 's1', '--c': 'var(--filter)' })}
            >
              <span className="kys-label" style={{ color: 'var(--filter)' }}>
                F
              </span>
              <span className="kys-display">Filter</span>
              <svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M2 22 H62 Q74 22 78 10 Q82 4 86 18 Q96 40 118 38"
                  fill="none"
                  stroke="var(--filter)"
                  strokeWidth={2.5}
                />
              </svg>
              <p>Takes away brightness, shaping the tone.</p>
              <span className="here">
                On the {synth.name}: <i>{map.copy.stations.filter}</i>
              </span>
            </a>
            <a
              className="st"
              href={chapter('ch-amp')}
              style={vars({ gridArea: 's2', '--c': 'var(--amp)' })}
            >
              <span className="kys-label" style={{ color: 'var(--amp)' }}>
                A
              </span>
              <span className="kys-display">Amplifier</span>
              <svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M2 38 L14 4 Q26 16 42 16 H86 Q96 36 118 38"
                  fill="none"
                  stroke="var(--amp)"
                  strokeWidth={2.5}
                />
              </svg>
              <p>Decides how loud, and for how long.</p>
              <span className="here">
                On the {synth.name}: <i>{map.copy.stations.amp}</i>
              </span>
            </a>
            <div className="st last" style={vars({ gridArea: 's3', '--c': 'var(--kys-muted)' })}>
              <span className="kys-label" style={{ color: 'var(--kys-muted)' }}>
                Out
              </span>
              <span className="kys-display">Your ears</span>
              <svg viewBox="0 0 120 40" aria-hidden="true">
                <path d="M40 14 h10 l14 -10 v32 l-14 -10 h-10z" fill="var(--kys-muted)" />
                <path
                  d="M72 12 q8 8 0 16 M80 6 q14 14 0 28"
                  fill="none"
                  stroke="var(--kys-muted)"
                  strokeWidth={2.5}
                />
              </svg>
              <p>Effects like reverb and delay sit here.</p>
            </div>
          </div>
        </div>
      </section>

      <LivePanel
        synthName={synthName}
        def={face}
        failed={failed}
        design={synth.design}
        values={values}
        cables={cables}
        onChange={onPanelChange}
        onConnect={onConnect}
        onRemoveCable={onRemoveCable}
        onUnplug={onUnplug}
        wheel={wheel}
        onWheel={setWheel}
        noteOn={sound.noteOn}
        noteOff={sound.noteOff}
        error={sound.error}
        audio={sound.audio}
      />

      {part === 1 ? <PartOne kit={kit} /> : <PartTwo kit={kit} />}
    </div>
  );
}
