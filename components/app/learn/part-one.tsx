'use client';

import Link from 'next/link';
import { useMemo, useState, type CSSProperties } from 'react';

import { Checklist } from '@/components/app/learn/checklist';
import { LivePanel } from '@/components/app/learn/live-panel';
import { useLessonEngine } from '@/components/app/learn/use-lesson-engine';
import { useLessonSynth } from '@/components/app/learn/use-lesson-synth';
import { highlightStore, meterStore, useStore } from '@/components/app/synth/stores';
import {
  EnvelopeFigure,
  envelopeTimes,
  FilterFigure,
  NoteFigure,
  OscillatorFigure,
  SoundEnvelopes,
  WaveGlyph,
} from '@/components/app/learn/figures';
import { PanelCrop } from '@/components/app/learn/panel-crop';
import { formatHz, RANGES, WAVE_SHAPES, type Adsr } from '@/lib/app/learn/illustrate';
import {
  filterEnvelope,
  lessonCutoffHz,
  loudEnvelope,
  noteHz,
  SOUNDS,
  WAVE_NAMES,
  type ChecklistStep,
  type LessonSettings,
  type LessonSound,
  type SettingKey,
} from '@/lib/app/learn/lesson';
import {
  controlsFor,
  CROP_IDS,
  fromPanel,
  soundPanel,
  toPanel,
  type CropId,
  type LessonMap,
} from '@/lib/app/learn/lesson-map';
import { wordsFor } from '@/lib/app/learn/maker-words';
import { useTimeout } from '@/lib/hooks/use-timeout';
import type { SynthDesign } from '@/lib/app/catalogue/designs';
import type { ControlValue, ControlValues, PatchCable } from '@/lib/app/synths/contract';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { CABLE_COLORS } from '@/lib/app/synths/lib/modules';
import { presetState } from '@/lib/app/synths/lib/patch';

/**
 * Part 1 of "How to approach sound design" (`f-learn` t-375): the signal path, the maker's words for the basics, one
 * chapter each for the oscillator, filter, envelopes and amplifier, the first-look checklist and five sounds. The copy
 * and layout are the approved mock-up's (Hub document `learn-approaching-sound-design-mock-up`).
 *
 * The lesson's state is the picked synth's panel (t-376): the live panel, its inspector and keyboard play it, and
 * every drawing reads the lesson's settings off it through the synth's lesson map (`lib/app/learn/lesson-map.ts`). So a
 * slider in one chapter turns the knob on the panel, and a knob turned on the panel moves the slider and the drawings.
 */

/** A synth the lesson can be shown on, as the server lists it for the picker. */
export interface LessonSynth {
  id: string;
  /** Maker and name, as the picker and the copy say it. */
  name: string;
  maker: string;
  design: SynthDesign;
}

export interface PartOneProps {
  synth: LessonSynth;
  /** Every synth the picker lists. */
  synths: LessonSynth[];
  onPick: (id: string) => void;
  map: LessonMap;
}

/** How long "Show me" keeps its controls lit on the panel, in ms. */
const SHOW_MS = 6000;

/** An envelope drawing whose dot follows the engine's envelope while a note plays. */
function LiveEnvelope({ env, color, meter }: { env: Adsr; color: string; meter: 'env1' | 'env2' }) {
  const stage = useStore(
    meterStore,
    (m) => (m.power ? (meter === 'env1' ? m.env1Stage : m.env2Stage) : undefined) ?? 'idle'
  );
  const level = useStore(meterStore, (m) => (meter === 'env1' ? m.env1 : m.env2) ?? 0);
  return (
    <EnvelopeFigure env={env} color={color} live={stage === 'idle' ? null : { stage, level }} />
  );
}

const vars = (v: Record<string, string>) => v as CSSProperties;

function Slider({
  id,
  label,
  k,
  min,
  max,
  s,
  set,
}: {
  id: string;
  label: string;
  k: SettingKey;
  min: number;
  max: number;
  s: LessonSettings;
  set: (p: Partial<LessonSettings>) => void;
}) {
  const v = Number(s[k]);
  return (
    <div className="row">
      <label htmlFor={id}>{label}</label>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        step={0.1}
        value={v}
        style={vars({ '--p': `${((v - min) / (max - min)) * 100}%` })}
        onChange={(e) => set({ [k]: Number(e.target.value) })}
      />
      <output htmlFor={id}>{v.toFixed(1)}</output>
    </div>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" className="tog" aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

export function PartOne({ synth, synths, onPick, map }: PartOneProps) {
  const synthName = `${synth.maker} ${synth.name}`;
  const words = wordsFor(synth.id, synth.maker);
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

  const [envTab, setEnvTab] = useState<'filter' | 'loud'>('filter');
  const [loaded, setLoaded] = useState<string | null>(null);
  /** A change by hand: the drawings no longer show the sound that was loaded. */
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
    const target = CROP_IDS.find((c) => cropIds(c).includes(ids[0]));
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

  const fe = filterEnvelope(s);
  const ae = loudEnvelope(s);
  const envFilter = envTab === 'filter';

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

          <div className="chain" aria-label="The signal path">
            <div className="mod none" style={{ gridArea: 'm0' }} />
            <div className="mod" style={vars({ gridArea: 'm1', '--c': 'var(--env)' })}>
              <b>Filter contour</b>opens and closes it on each note
            </div>
            <div className="mod" style={vars({ gridArea: 'm2', '--c': 'var(--env)' })}>
              <b>Loudness contour</b>a slow on, a slow off
            </div>
            <div className="mod none" style={{ gridArea: 'm3' }} />
            <a className="st" href="#ch-osc" style={vars({ gridArea: 's0', '--c': 'var(--osc)' })}>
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
                On the Model D: <i>Oscillator bank</i>
              </span>
            </a>
            <a
              className="st"
              href="#ch-filter"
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
                On the Model D: <i>Filter</i>
              </span>
            </a>
            <a className="st" href="#ch-amp" style={vars({ gridArea: 's2', '--c': 'var(--amp)' })}>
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
                On the Model D: <i>Loudness contour</i>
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

      {words && (
        <section className="band ch" id="words" style={vars({ '--c': 'var(--kys-accent)' })}>
          <div className="wrap chgrid">
            <div>
              <div className="step">
                <span className="n small">Aa</span>
                <h2>Speak {words.brand}</h2>
              </div>
              <p className="say">
                Every maker has its own words for the same few ideas. Learn the idea once, then
                learn each maker&apos;s name for it. This page uses the {synthName}&apos;s words
                from here on.
              </p>
              <div className="note">
                <span className="kys-label">Why the odd names</span>
                {words.why}
              </div>
            </div>
            <div className="card scroll">
              <table className="gl stack">
                <thead>
                  <tr>
                    <th className="kys-label">The idea</th>
                    <th className="kys-label">{words.brand} says</th>
                    <th className="kys-label">What it means</th>
                  </tr>
                </thead>
                <tbody>
                  {words.basics.map(([idea, says, meaning]) => (
                    <tr key={idea}>
                      <td data-l="The idea">{idea}</td>
                      <td data-l={`${words.brand} says`}>{says}</td>
                      <td>{meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="crumb" style={{ margin: '10px 0 0' }}>
                More in Part 2. Elsewhere: Roland panels often say <b>Res</b> and <b>Portamento</b>;
                Korg&apos;s MS-20 says <b>Peak</b>.
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="band ch" id="ch-osc" style={vars({ '--c': 'var(--osc)' })}>
        <div className="wrap chgrid">
          <div>
            <div className="step">
              <span className="n">O</span>
              <h2>The oscillator makes the raw sound</h2>
            </div>
            <p className="say">
              Start here, and only care about two things: how high it plays, and what shape its wave
              is.
            </p>
            <ul className="pts">
              <li>
                <b>Octave.</b> The Model D counts in organ-pipe feet: 16&apos; is an octave below
                8&apos;, 4&apos; an octave above.
              </li>
              <li>
                <b>Waveform.</b> Each shape has its own set of harmonics, the quiet higher tones
                that ride on top of the note. More harmonics, brighter sound.
              </li>
            </ul>
            <div className="note">
              <span className="kys-label">On the Model D</span>There are three oscillators. Learn on
              one: Oscillator 1 on in the mixer, 2 and 3 switched off.
            </div>
          </div>
          <div className="card">
            <OscillatorFigure s={s} />
            <p className="figcap">
              <span>
                <b>Left:</b> one cycle of the wave. <b>Right:</b> its harmonics, note on the left.
              </span>
              <span className="mono">
                C at {s.range}&apos; = {formatHz(noteHz(s))}
              </span>
            </p>
            <div className="ctl">
              <div>
                <span className="kys-label">Waveform</span>
                <div className="seg">
                  {WAVE_SHAPES.map((w) => (
                    <button
                      key={w}
                      type="button"
                      aria-pressed={values[map.wave.control] === map.wave.options[w]}
                      onClick={() => set({ wave: w })}
                    >
                      <WaveGlyph shape={w} />
                      {WAVE_NAMES[w]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="kys-label">Range</span>
                <div className="seg">
                  {RANGES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={values[map.range.control] === map.range.options[r]}
                      onClick={() => set({ range: r })}
                    >
                      {r}&apos;
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {crop('oscbank')}
          </div>
        </div>
      </section>

      <section className="band ch" id="ch-filter" style={vars({ '--c': 'var(--filter)' })}>
        <div className="wrap chgrid">
          <div>
            <div className="step">
              <span className="n">F</span>
              <h2>The filter takes brightness away</h2>
            </div>
            <p className="say">
              This is subtractive synthesis: start too bright, then carve. A low-pass filter lets
              the harmonics below a line through and turns down the ones above it.
            </p>
            <ul className="pts">
              <li>
                <b>Cutoff</b> moves the line. Down is darker and rounder, up is brighter and
                buzzier.
              </li>
              <li>
                <b>Resonance</b> boosts the harmonics right at the line, so the sound turns nasal
                and vocal. Moog calls it <b>Emphasis</b>.
              </li>
              <li>Watch the wave on the left go smooth as the high harmonics disappear.</li>
            </ul>
            <div className="note">
              <span className="kys-label">Why harmonics matter here</span>A filter can only remove
              what the oscillator made. A sawtooth has every harmonic to carve; a triangle has very
              few, so the filter has less to do.
            </div>
          </div>
          <div className="card">
            <FilterFigure s={s} />
            <p className="figcap">
              <span>
                Faint bars: what the oscillator made. <b>Solid:</b> what gets through.
              </span>
              <span className="mono">cutoff {formatHz(lessonCutoffHz(s))}</span>
            </p>
            <div className="ctl">
              <Slider
                id="lesson-cutoff"
                label="Cutoff"
                k="cutoff"
                min={-5}
                max={5}
                s={s}
                set={set}
              />
              <Slider
                id="lesson-emphasis"
                label="Emphasis"
                k="emphasis"
                min={0}
                max={10}
                s={s}
                set={set}
              />
            </div>
            {crop('filter')}
          </div>
        </div>
      </section>

      <section
        className="band ch"
        id="ch-env"
        style={vars({ '--c': envFilter ? 'var(--env)' : 'var(--amp)' })}
      >
        <div className="wrap chgrid">
          <div>
            <div className="step">
              <span className="n small">ADSR</span>
              <h2>Envelopes move things over time</h2>
            </div>
            <p className="say">
              An envelope is a slow on-and-off switch that fires every time you press a key. Four
              words describe every one.
            </p>
            <ul className="pts">
              <li>
                <b>Attack:</b> how long it takes to rise when you press the key.
              </li>
              <li>
                <b>Decay:</b> how long it takes to fall back down to the sustain level.
              </li>
              <li>
                <b>Sustain:</b> the level it holds while you keep the key down. A level, not a time.
              </li>
              <li>
                <b>Release:</b> how long it takes to fade after you let go.
              </li>
            </ul>
            <div className="note">
              <span className="kys-label">On the Model D</span>Moog calls envelopes <b>contours</b>,
              and there&apos;s no Release knob. A DECAY switch makes the release copy the decay
              time; switch it off and the note stops dead when you let go.
            </div>
          </div>
          <div className="card">
            <div className="seg tabs" role="group" aria-label="Which contour">
              <button type="button" aria-pressed={envFilter} onClick={() => setEnvTab('filter')}>
                Filter contour
              </button>
              <button type="button" aria-pressed={!envFilter} onClick={() => setEnvTab('loud')}>
                Loudness contour
              </button>
            </div>
            <LiveEnvelope
              key={envTab}
              env={envFilter ? fe : ae}
              color={envFilter ? 'var(--filter)' : 'var(--amp)'}
              meter={envFilter ? map.meters.filter : map.meters.loud}
            />
            <p className="figcap">
              <span>Hold a key on the keyboard and watch the dot.</span>
              <span className="mono">
                {envelopeTimes(envFilter ? fe : ae, envFilter ? s.filterRelease : s.loudRelease)}
              </span>
            </p>
            <div className="ctl">
              {envFilter ? (
                <>
                  <div style={vars({ '--c': 'var(--filter)' })}>
                    <Slider
                      id="lesson-amount"
                      label="Amount"
                      k="amount"
                      min={0}
                      max={10}
                      s={s}
                      set={set}
                    />
                  </div>
                  <Slider
                    id="lesson-fa"
                    label="Attack"
                    k="filterAttack"
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <Slider
                    id="lesson-fd"
                    label="Decay"
                    k="filterDecay"
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <Slider
                    id="lesson-fs"
                    label="Sustain"
                    k="filterSustain"
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <div>
                    <Toggle
                      on={s.filterRelease}
                      onClick={() => set({ filterRelease: !s.filterRelease })}
                    >
                      DECAY switch (release = decay)
                    </Toggle>
                  </div>
                </>
              ) : (
                <>
                  <Slider
                    id="lesson-la"
                    label="Attack"
                    k="loudAttack"
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <Slider
                    id="lesson-ld"
                    label="Decay"
                    k="loudDecay"
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <Slider
                    id="lesson-ls"
                    label="Sustain"
                    k="loudSustain"
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <div>
                    <Toggle on={s.loudRelease} onClick={() => set({ loudRelease: !s.loudRelease })}>
                      DECAY switch (release = decay)
                    </Toggle>
                  </div>
                </>
              )}
            </div>
            {crop('contours')}
          </div>
        </div>
      </section>

      <section className="band ch" id="ch-amp" style={vars({ '--c': 'var(--amp)' })}>
        <div className="wrap chgrid">
          <div>
            <div className="step">
              <span className="n">A</span>
              <h2>The amplifier shapes the volume</h2>
            </div>
            <p className="say">
              The easiest stage. It&apos;s a volume control with its own envelope, and it&apos;s the
              last thing before your ears.
            </p>
            <ul className="pts">
              <li>
                Fast attack and full sustain: an organ, on the moment you press and off the moment
                you let go.
              </li>
              <li>Slow attack: a swell, like bowed strings.</li>
              <li>No sustain, short decay: a pluck or a hit.</li>
            </ul>
            <div className="note">
              <span className="kys-label">Both envelopes at once</span>The picture is a whole note.
              Its outline is the loudness contour; its colour is the filter contour, bright where
              the filter is open.
            </div>
          </div>
          <div className="card">
            <NoteFigure s={s} />
            <p className="figcap">
              <span>One held note, key down for the shaded stretch.</span>
              <span className="mono">
                filter {formatHz(lessonCutoffHz(s, 0))} → {formatHz(lessonCutoffHz(s, 1))}
              </span>
            </p>
            {crop('loudness')}
          </div>
        </div>
      </section>

      <section className="band ch" id="ch-first-look" style={vars({ '--c': 'var(--kys-accent)' })}>
        <div className="wrap">
          <div className="step">
            <span className="n">✓</span>
            <h2>A first look at any new synth</h2>
          </div>
          <p className="say wide">
            Six small jobs, one stage at a time. Tick them off as you go; &ldquo;Show me&rdquo;
            lights the controls on the panel.
          </p>
          <Checklist onShow={show} where={map.where} />
        </div>
      </section>

      <section className="band ch" id="ch-sounds" style={vars({ '--c': 'var(--kys-accent)' })}>
        <div className="wrap">
          <div className="step">
            <span className="n">5</span>
            <h2>Five sounds to make</h2>
          </div>
          <p className="say wide">
            Each leans on a different stage. Try it yourself first, then load ours to compare: it
            sets every drawing on this page and plays a phrase.
          </p>
          <div className="recipes">
            {SOUNDS.map((sound) => {
              const p = fromPanel(map, soundPanel(map, sound.id), fromPanel(map, map.base));
              return (
                <div key={sound.id} className={loaded === sound.id ? 'rc on' : 'rc'}>
                  <h3>{sound.name}</h3>
                  <p>{sound.about}</p>
                  <SoundEnvelopes s={p} />
                  <ul>
                    <li>
                      <span>Wave, range</span>
                      <b>
                        {WAVE_NAMES[p.wave]}, {p.range}&apos;
                      </b>
                    </li>
                    <li>
                      <span>Cutoff / emphasis</span>
                      <b>
                        {p.cutoff} / {p.emphasis}
                      </b>
                    </li>
                    <li>
                      <span>Contour amount</span>
                      <b>{p.amount}</b>
                    </li>
                    <li>
                      <span>Release</span>
                      <b>{p.loudRelease ? 'on' : 'off'}</b>
                    </li>
                  </ul>
                  <div className="acts">
                    <button
                      type="button"
                      className="play"
                      disabled={!def}
                      onClick={() => load(sound)}
                    >
                      Load and play
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>The three stages, together</h2>
          <p className="say">
            Oscillator, filter, amplifier, and an envelope on each of the last two. Most sounds on
            most synths start there.
          </p>
        </div>
      </section>
    </div>
  );
}
