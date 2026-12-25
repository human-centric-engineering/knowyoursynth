'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Checklist } from '@/components/app/learn/checklist';
import {
  envelopeTimes,
  FilterFigure,
  NoteFigure,
  OscillatorFigure,
  SoundEnvelopes,
  WaveGlyph,
} from '@/components/app/learn/figures';
import {
  LiveEnvelope,
  Missing,
  Slider,
  Toggle,
  vars,
} from '@/components/app/learn/lesson-controls';
import { Button } from '@/components/ui/button';
import type { LessonKit } from '@/components/app/learn/lesson-page';
import { partHref } from '@/components/app/learn/lesson-parts';
import { formatHz, RANGES, WAVE_SHAPES } from '@/lib/app/learn/illustrate';
import {
  filterEnvelope,
  lessonCutoffHz,
  loudEnvelope,
  noteHz,
  SOUNDS,
  WAVE_NAMES,
} from '@/lib/app/learn/lesson';
import {
  absentWhy,
  envelopeTitle,
  fromPanel,
  optionOn,
  soundPanel,
} from '@/lib/app/learn/lesson-map';

/**
 * Part 1 of "How to approach sound design" (`f-learn` t-375): the maker's words for the basics, one chapter each for
 * the oscillator, filter, envelopes and amplifier, the first-look checklist and five sounds, then the way on to Part 2.
 * The page around it (the head, the signal path, the live panel) is `LessonPage`'s. What is the picked synth's own, its
 * notes, its names for the controls and what it lacks, is its lesson map's (`map.copy`, `map.absent`; t-378).
 */
export function PartOne({ kit }: { kit: LessonKit }) {
  const { map, name, synthName, words, s, values, ready, set, crop, show, load, loaded } = kit;
  const [envTab, setEnvTab] = useState<'filter' | 'loud'>('filter');
  const fe = filterEnvelope(s);
  const ae = loudEnvelope(s);
  const envFilter = envTab === 'filter';
  const { copy } = map;
  const missing = (k: Parameters<typeof absentWhy>[1]) => absentWhy(map, k);
  const loudRelease = missing('loudRelease');

  return (
    <>
      {words && (
        <section className="band ch" id="words" style={vars({ '--c': 'var(--kys-guide-text)' })}>
          <div className="wrap chgrid">
            <div>
              <div className="step">
                <span className="n small">Aa</span>
                <h2 className="kys-section-title">Speak {words.brand}</h2>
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
                More in Part 2. Elsewhere:{' '}
                {words.elsewhere.map(([who, said], i) => (
                  <span key={who}>
                    {i > 0 && '; '}
                    {who}{' '}
                    {said.map((w, j) => (
                      <span key={w}>
                        {j > 0 && (j === said.length - 1 ? ' and ' : ', ')}
                        <b>{w}</b>
                      </span>
                    ))}
                  </span>
                ))}
                .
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
              <h2 className="kys-section-title">The oscillator makes the raw sound</h2>
            </div>
            <p className="say">
              Start here, and only care about two things: how high it plays, and what shape its wave
              is.
            </p>
            <ul className="pts">
              <li>
                <b>Octave.</b> {copy.octave}
              </li>
              <li>
                <b>Waveform.</b> Each shape has its own set of harmonics, the quiet higher tones
                that ride on top of the note. More harmonics, brighter sound.
              </li>
            </ul>
            <div className="note">
              <span className="kys-label">On the {name}</span>
              {copy.osc}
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
                  {WAVE_SHAPES.filter((w) => map.wave.options[w]).map((w) => (
                    <button
                      key={w}
                      type="button"
                      aria-pressed={optionOn(map.wave, values, w)}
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
                  {RANGES.filter((r) => map.range.options[r]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={optionOn(map.range, values, r)}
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
              <h2 className="kys-section-title">The filter takes brightness away</h2>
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
                missing={missing('cutoff')}
                min={-5}
                max={5}
                s={s}
                set={set}
              />
              <Slider
                id="lesson-emphasis"
                label={copy.labels.emphasis}
                k="emphasis"
                missing={missing('emphasis')}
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
              <h2 className="kys-section-title">Envelopes move things over time</h2>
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
              <span className="kys-label">On the {name}</span>
              {copy.env}
            </div>
          </div>
          <div className="card">
            <div className="seg tabs" role="group" aria-label="Which envelope">
              <button type="button" aria-pressed={envFilter} onClick={() => setEnvTab('filter')}>
                {envelopeTitle(map, 'filter')}
              </button>
              <button type="button" aria-pressed={!envFilter} onClick={() => setEnvTab('loud')}>
                {envelopeTitle(map, 'loud')}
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
                      label={copy.labels.amount}
                      k="amount"
                      missing={missing('amount')}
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
                    missing={missing('filterAttack')}
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <Slider
                    id="lesson-fd"
                    label="Decay"
                    k="filterDecay"
                    missing={missing('filterDecay')}
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <Slider
                    id="lesson-fs"
                    label="Sustain"
                    k="filterSustain"
                    missing={missing('filterSustain')}
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <div>
                    {missing('filterRelease') ? (
                      <Missing label="Release" why={missing('filterRelease') ?? ''} />
                    ) : (
                      <Toggle
                        on={s.filterRelease}
                        onClick={() => set({ filterRelease: !s.filterRelease })}
                      >
                        {copy.release}
                      </Toggle>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Slider
                    id="lesson-la"
                    label="Attack"
                    k="loudAttack"
                    missing={missing('loudAttack')}
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <Slider
                    id="lesson-ld"
                    label="Decay"
                    k="loudDecay"
                    missing={missing('loudDecay')}
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <Slider
                    id="lesson-ls"
                    label="Sustain"
                    k="loudSustain"
                    missing={missing('loudSustain')}
                    min={0}
                    max={10}
                    s={s}
                    set={set}
                  />
                  <div>
                    {loudRelease ? (
                      <Missing label="Release" why={loudRelease} />
                    ) : (
                      <Toggle
                        on={s.loudRelease}
                        onClick={() => set({ loudRelease: !s.loudRelease })}
                      >
                        {copy.release}
                      </Toggle>
                    )}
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
              <h2 className="kys-section-title">The amplifier shapes the volume</h2>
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
              Its outline is the {copy.envelopes.loud}; its colour is the {copy.envelopes.filter},
              bright where the filter is open.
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

      <section
        className="band ch"
        id="ch-first-look"
        style={vars({ '--c': 'var(--kys-guide-text)' })}
      >
        <div className="wrap">
          <div className="step">
            <span className="n">✓</span>
            <h2 className="kys-section-title">A first look at any new synth</h2>
          </div>
          <p className="say wide">
            Six small jobs, one stage at a time. Tick them off as you go; &ldquo;Show me&rdquo;
            lights the controls on the panel.
          </p>
          <Checklist onShow={show} where={map.where} />
        </div>
      </section>

      <section className="band ch" id="ch-sounds" style={vars({ '--c': 'var(--kys-guide-text)' })}>
        <div className="wrap">
          <div className="step">
            <span className="n">5</span>
            <h2 className="kys-section-title">Five sounds to make</h2>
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
                  <h3 className="kys-title">{sound.name}</h3>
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
                      <span>Cutoff / {copy.labels.emphasis.toLowerCase()}</span>
                      <b>
                        {p.cutoff} / {p.emphasis}
                      </b>
                    </li>
                    <li>
                      <span>{copy.labels.envAmount}</span>
                      <b>{p.amount}</b>
                    </li>
                    {!loudRelease && (
                      <li>
                        <span>Release</span>
                        <b>{p.loudRelease ? 'on' : 'off'}</b>
                      </li>
                    )}
                  </ul>
                  <div className="acts">
                    <button
                      type="button"
                      className="play"
                      disabled={!ready}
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
        <div className="wrap nextpart">
          <div>
            <h2 className="kys-section-title">The three stages, together</h2>
            <p className="say">
              Oscillator, filter, amplifier, and an envelope on each of the last two. Most sounds on
              most synths start there.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href={partHref(2)}>Part 2: going further</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
