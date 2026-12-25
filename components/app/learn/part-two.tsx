'use client';

import Link from 'next/link';

import { LfoFigure, MixFigure } from '@/components/app/learn/figures';
import { Missing, Slider, Toggle, vars } from '@/components/app/learn/lesson-controls';
import { Button } from '@/components/ui/button';
import type { LessonKit } from '@/components/app/learn/lesson-page';
import { lfoHz } from '@/lib/app/learn/illustrate';
import { BACK_TO_START, SING, WIND } from '@/lib/app/learn/lesson';
import { absentWhy, canSilenceOsc } from '@/lib/app/learn/lesson-map';

/**
 * Part 2 of "How to approach sound design" (`f-learn` t-377): the mixer, movement (the LFO and glide), the filter's
 * own voice, the rest of the maker's words, and why to start on a simple synth. The copy is the approved mock-up's.
 * Every control here turns the live panel through the synth's lesson map, as Part 1's do.
 *
 * Filter drive is described, not drawn: the mixer's drawing shows each source's level, and the engine does not model
 * the overdrive (the mock-up's ruling).
 *
 * What is the picked synth's own, its notes, its names for the controls, the filter's voice step by step and what it
 * lacks, is its lesson map's (`map.copy`, `map.absent`; t-378). A synth with no noise source of its own has no wind
 * to make, so that button is not offered; nor are it and "Try it" on a synth whose oscillator the lesson cannot take
 * out (`canSilenceOsc`: the Neutron, t-381), where its own steps say how.
 */
export function PartTwo({ kit }: { kit: LessonKit }) {
  const { map, name, synthName, words, s, ready, set, crop, apply } = kit;
  const { copy } = map;
  const rate = lfoHz(s.lfoRate);
  const noNoise = absentWhy(map, 'noise');
  const noSwitch = absentWhy(map, 'lfoToFilter');
  const oscOut = canSilenceOsc(map);
  const missing = (k: Parameters<typeof absentWhy>[1]) => absentWhy(map, k);

  return (
    <>
      <section className="band ch" style={vars({ '--c': 'var(--kys-guide-text)' })}>
        <div className="wrap">
          <div className="step">
            <span className="n">2</span>
            <h2 className="kys-section-title">Going further</h2>
          </div>
          <p className="say wide">
            Once the oscillator, filter and amplifier feel natural, three more tools open up a lot
            of sounds: the mixer, movement, and the filter&apos;s own voice.
          </p>
        </div>
      </section>

      <section className="band ch" id="ch-mix" style={vars({ '--c': 'var(--mix)' })}>
        <div className="wrap chgrid">
          <div>
            <div className="step">
              <span className="n small">MIX</span>
              <h2 className="kys-section-title">The mixer</h2>
            </div>
            <p className="say">
              Before the filter, everything meets in the mixer. Many guides skip it, but it holds
              two of the most useful tools on the panel.
            </p>
            <ul className="pts">
              <li>
                <b>Noise</b> has no pitch at all: every frequency at once. Through a resonant filter
                it becomes wind, surf, breath or the hiss on a snare.
              </li>
              <li>
                <b>Level is tone too.</b> Push the mixer past about 6 and the filter starts to
                overdrive: thicker, rounder, a little growl.
              </li>
            </ul>
            <div className="note">
              <span className="kys-label">On the {name}</span>
              {copy.mixer}
            </div>
          </div>
          <div className="card">
            <MixFigure s={s} />
            <p className="figcap">
              <span>
                <b>Bars:</b> the oscillator&apos;s harmonics. <b>Shaded:</b> noise, after the
                filter.
              </span>
              {/* A synth with no level for the oscillator (the CAT) has no level to read out. */}
              {!missing('oscLevel') && (
                <span className="mono">
                  {copy.labels.osc} {s.oscLevel.toFixed(1)}
                  {s.oscLevel > 6 ? ': driving the filter' : ''}
                </span>
              )}
            </p>
            <div className="ctl">
              <Slider
                id="lesson-osc-level"
                label={copy.labels.osc}
                k="oscLevel"
                missing={missing('oscLevel')}
                min={0}
                max={10}
                s={s}
                set={set}
              />
              <Slider
                id="lesson-noise"
                label="Noise"
                k="noise"
                min={0}
                max={10}
                s={s}
                set={set}
                missing={noNoise}
              />
              {!noNoise && oscOut && (
                <div>
                  <Button variant="secondary" disabled={!ready} onClick={() => apply(WIND)}>
                    Make wind from noise
                  </Button>
                </div>
              )}
            </div>
            {crop('mixer')}
          </div>
        </div>
      </section>

      <section className="band ch" id="ch-lfo" style={vars({ '--c': 'var(--lfo)' })}>
        <div className="wrap chgrid">
          <div>
            <div className="step">
              <span className="n small">LFO</span>
              <h2 className="kys-section-title">Add movement</h2>
            </div>
            <p className="say">
              An LFO is an oscillator too slow to hear. Instead of making sound, it moves a knob for
              you, up and down, forever.
            </p>
            <ul className="pts">
              <li>Send it to the filter cutoff for a wah that breathes on its own.</li>
              <li>Slow rate: a gentle sweep. Fast: a wobble, then a growl.</li>
              <li>
                <b>Glide</b> is the other kind of movement: notes slide into each other instead of
                jumping.
              </li>
            </ul>
            <div className="note">
              <span className="kys-label">On the {name}</span>
              {copy.lfo}
            </div>
          </div>
          <div className="card">
            <LfoFigure s={s} />
            <p className="figcap">
              <span>Where the filter line sits over two seconds.</span>
              <span className="mono">{rate.toFixed(rate < 10 ? 1 : 0)} Hz</span>
            </p>
            <div className="ctl">
              {noSwitch ? (
                <Missing label="Filter modulation switch" why={noSwitch} />
              ) : (
                <div>
                  <Toggle on={s.lfoToFilter} onClick={() => set({ lfoToFilter: !s.lfoToFilter })}>
                    {copy.labels.toFilter}
                  </Toggle>
                </div>
              )}
              <Slider
                id="lesson-lfo-rate"
                label="LFO rate"
                k="lfoRate"
                missing={missing('lfoRate')}
                min={0}
                max={10}
                s={s}
                set={set}
              />
              <Slider
                id="lesson-lfo-depth"
                label={copy.labels.depth}
                k="lfoDepth"
                missing={missing('lfoDepth')}
                min={0}
                max={10}
                s={s}
                set={set}
              />
              <div style={vars({ '--c': 'var(--glide)' })}>
                <Slider
                  id="lesson-glide"
                  label="Glide"
                  k="glide"
                  missing={missing('glide')}
                  min={0}
                  max={10}
                  s={s}
                  set={set}
                />
              </div>
            </div>
            {crop('controllers')}
          </div>
        </div>
      </section>

      <section className="band ch" id="ch-voice" style={vars({ '--c': 'var(--filter)' })}>
        <div className="wrap chgrid">
          <div>
            <div className="step">
              <span className="n">+</span>
              <h2 className="kys-section-title">The filter&apos;s own voice</h2>
            </div>
            <p className="say">
              Turn {copy.labels.emphasis} right up and the filter rings at its cutoff, with a pitch
              of its own. It&apos;s been riding on top of the oscillator all along.
              {oscOut && ' Take the oscillator away and that ring is all that’s left.'}
            </p>
            <div className="warn">
              <b>Start quiet.</b> A ringing filter can be far louder than the sound you came from,
              and it changes level as you sweep it.
            </div>
          </div>
          <div className="card">
            <ol className="ol">
              {copy.voice.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="acts">
              {oscOut && (
                <button
                  type="button"
                  className="play"
                  disabled={!ready}
                  onClick={() => apply(SING)}
                >
                  Try it
                </button>
              )}
              <Button variant="secondary" onClick={() => apply(BACK_TO_START)}>
                Back to normal
              </Button>
            </div>
            {crop('voice')}
          </div>
        </div>
      </section>

      {words && (
        <section
          className="band ch"
          id="more-words"
          style={vars({ '--c': 'var(--kys-guide-text)' })}
        >
          <div className="wrap chgrid">
            <div>
              <div className="step">
                <span className="n small">Aa</span>
                <h2 className="kys-section-title">More {words.brand} words</h2>
              </div>
              <p className="say">
                The rest of the {synthName}&apos;s own names, for the parts covered here.
              </p>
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
                  {words.more.map(([idea, says, meaning]) => (
                    <tr key={idea}>
                      <td data-l="The idea">{idea}</td>
                      <td data-l={`${words.brand} says`}>{says}</td>
                      <td>{meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <section className="band" id="why-simple">
        <div className="wrap chgrid">
          <div>
            <h2 className="kys-section-title">Why start on a simple synth</h2>
            <p className="say">
              A synth with one path and no menus hides nothing. Every sound you hear is a knob you
              can see. Once these stages are second nature, bigger synths are the same ideas with
              more of them: more oscillators to detune, more voices for chords, more places to send
              an LFO.
            </p>
          </div>
          <div>
            <span className="kys-label" style={{ color: 'var(--kys-muted)' }}>
              More in Sound Design Intro
            </span>
            <div className="more">
              <div className="cur">
                <b>Approaching sound design</b>
                <span>You&apos;re here</span>
              </div>
              <Link href="/sound-design-intro">
                <b>All lessons</b>
                <span>Sound Design Intro</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
