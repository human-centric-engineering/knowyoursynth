# Sound Design Intro

The learning area (`f-learn`): `/sound-design-intro` lists the lessons, and
`/sound-design-intro/approaching-sound-design` is the first, "How to approach sound design". It
teaches how any synth works by its three stages (oscillator, filter, amplifier) and their
envelopes, on the live panel of a real synth the reader picks. Its Part 2, "Going further"
(`…/approaching-sound-design/going-further`), adds the mixer, movement (the LFO and glide) and the
filter's own voice. Every page is public. The copy is
the approved mock-up's (Hub document `learn-approaching-sound-design-mock-up`). The look is the site's (`f-site-look`
t-470): the live panel is on the stage, one of a few is chosen in a well as `Choices` is, a switch has a lamp, and only
what plays is green. The colour of a stage of the voice (`--c`) marks its chapter, its drawings and its controls.

## Where things are

| Piece                                    | File                                                              |
| ---------------------------------------- | ----------------------------------------------------------------- |
| The routes (thin: `jsx-no-literals`)     | `app/(public)/sound-design-intro/**`                              |
| The area's index                         | `components/app/learn/area-index.tsx`                             |
| The synths the picker lists (server)     | `components/app/learn/lesson-synths.ts`                           |
| The picker, and a lesson per synth       | `components/app/learn/sound-design-lesson.tsx`                    |
| The page around both parts, its state    | `components/app/learn/lesson-page.tsx`                            |
| The two parts' pages, in order           | `components/app/learn/lesson-parts.ts`                            |
| Part 1's chapters                        | `components/app/learn/part-one.tsx`                               |
| Part 2's chapters                        | `components/app/learn/part-two.tsx`                               |
| Their sliders and switches               | `components/app/learn/lesson-controls.tsx`                        |
| The live panel, inspector and keyboard   | `components/app/learn/live-panel.tsx`                             |
| The sound                                | `components/app/learn/use-lesson-engine.ts`                       |
| The close-ups                            | `components/app/learn/panel-crop.tsx`                             |
| The drawings, and their maths            | `components/app/learn/figures.tsx`, `lib/app/learn/illustrate.ts` |
| The lesson's settings, checklist, sounds | `lib/app/learn/lesson.ts`                                         |
| The lesson map, and the guard            | `lib/app/learn/lesson-map.ts`, `lib/app/learn/map-guard.ts`       |
| One map per synth                        | `lib/app/learn/maps/`                                             |
| Each maker's words                       | `lib/app/learn/maker-words.ts`                                    |
| The lesson on the other synths, tested   | `tests/unit/components/app/learn/other-synths.test.tsx`           |
| Its styles, scoped to `.kys-learn`       | `components/app/learn/learn.css`                                  |

What the lesson's sound shares with a patch played from its card is in `components/app/play/voice.ts`
([`sharing.md`](./sharing.md#hearing-a-patch-from-its-card)).

## Two parts, one page around them

Each part is its own page. `LessonPage` draws what both share: the head with the picker, the
Part 1 / Part 2 switch (`LESSON_PARTS`), the signal path and the live panel. Under it go the part's
chapters, which get the lesson's settings and the ways to change them as one `LessonKit`. A part's
page starts from the lesson's start, and from the first synth: the pick is not carried from one
part to the other.

The picker lists thirteen synths (`LESSON_MAPS`): the Model D, then the Pro-1, SH-09, SH-5, MS-5 and
ODYSSEY (t-378), then the CAT, WASP Deluxe and Polivoks (t-379), then the Neutron and K-2 (t-381), then the Sub 37
and PRO-800 (t-382). The PRO-800 is an eight-voice polysynth, played as one voice: its `base` keeps UNISON TRACK and
the arpeggiator off, so a held key plays one voice of its own. Everything on the page that is a synth's own comes from its map: the notes headed
"On the …", the names on the sliders and tabs, the signal path's stations, the filter's own voice
step by step, and what it lacks.

## The lesson's state is the panel

The lesson has its own settings: knobs 0–10, the cutoff −5…5, a wave shape, an octave in feet,
a release on or off per envelope, and Part 2's oscillator and noise levels, LFO rate and depth,
the LFO sent to the filter or not, glide and key tracking (`LessonSettings`). The drawings read only these, and they
are idealised maths, not the synth's engine. That is the feature's ruling: the concept pictures
stay the same whichever synth is picked.

The settings are not stored, though. What the lesson holds is the picked synth's panel values:
its Default patch (`presetState`), the map's `base` over that, then every change. The settings
are read off those values through the synth's **lesson map** (`fromPanel`), and a lesson slider
writes back through it (`toPanel`). So a lesson slider turns the panel's knob, a knob turned on
the panel or in the inspector moves the slider and every drawing, and there is one state to
keep in step.

The panel is the app's own: `SynthPanel` with its Explain sections, the `Inspector` and the
`Keyboard`, driving `getEngine()` with the synth's `toEngine()`, as the synth page does without
its sequencer, library or effects. Playing signed out works as it does on the synth page.

- **Close-ups** are views of the live panel: an `<svg>` framed on one section that `<use>`s the
  panel's whole drawing (`PANEL_ALL_ID`), so their knobs turn with it. Only one `SynthPanel` may
  be on the page, or the id is no longer unique.
- **Show me** lights the step's controls through `highlightStore` for six seconds, scrolls to the
  first close-up holding them, and flashes them there.
- **Load and play** sets the sound's panel values, sends them to the engine at once rather than
  on the next render, then plays the sound's phrase (`LessonSound.phrase`).
- **The envelope's dot** follows the engine's envelope meter (`meterStore`, `env1` or `env2` as
  the map's `meters` says), placed on the drawn shape by `envelopeDotTime`.

The definition is fetched in the browser (`loadSynthDef`): it holds functions, so the server
cannot pass it. Until it arrives, the drawings show the map's `base` and the panel says it is
loading. If it cannot be fetched, the panel says so and the drawings still work.

## A lesson map

`LessonMap` in `lib/app/learn/lesson-map.ts`. Everything in it is data, and the conversions need
no definition, so the drawings render on the server.

- **`wave`, `range`**: for each lesson value the synth has, the panel values that make it, and
  the control "Show me" lights first. On the Model D that is one selector's option (`selector()`
  builds it); on the Pro-1 a wave is three switches and a pulse width, on the ODYSSEY an octave
  is a place on the FREQUENCY COARSE slider. A button reads as pressed only while every one of
  its values is on the panel (`optionOn`); a turning control counts within the link's `near`,
  so a slider moved by hand reads as the nearest octave or pulse (`near` may be given per control where they are
  spaced differently: the Neutron's SHAPE and WIDTH). Where several options are near enough, the nearest wins, so one
  button is pressed at a time: the Neutron's WIDTH has a `near` as wide as its travel, and any width on the pulse reads
  as the nearest pulse. `mirror` names a knob that sounds the same either side of a middle value, read above it as its
  mirror below (WIDTH: 7.2 is 2.8). A value the synth lacks is left out, and so is its
  button: the SH-09 offers no triangle, the Pro-1 no 2'. A panel setting the lesson does not draw (the Model D's LO, a
  slider moved off an octave's place) keeps the drawings where they were.
- **`knobs`**: each knob setting's control and the control's values at the lesson's two ends
  (`at`). A knob running the other way gives them reversed.
- **`release`**: a `switch` whose `on` makes the release copy the decay (the Model D's DECAY
  switches), or a `knob` with its on and off positions.
- Two of the lesson's envelope settings may stand for the same control: the SH-09 has one
  envelope, so both of the lesson's turn its four sliders.
- **`more`**: Part 2's ideas: the oscillator's and the noise's levels (with the switches that let
  them into the mixer, where there are any), LFO rate and depth, glide, the switch that sends the
  modulation to the filter and `lfoRoute`, what else makes that modulation the LFO (the Model D's
  MOD MIX right with the LFO as its source; `base` sets it too, so the panel's own switch does
  what the lesson says), and the switches that together make the cutoff follow the keys (a knob
  at its top counts as one: the Pro-1's KEYBOARD AMOUNT; a knob whose 1:1 is mid-travel gives a `near`, so a
  hand-set knob about there reads as on: the Sub 37's KB TRACK at 5).
  Part 2's buttons (`WIND`, `SING`, `BACK_TO_START` in `lesson.ts`) are lesson settings too, set
  over the lesson's start or over the panel as it is.
- **`absent`**: the ideas the synth does not have, each with `why`, what the lesson shows in
  place of the control (the slider or switch is not drawn), and `reads`, what the lesson reads
  for it (the AR's sustain is always 10, the SH-09's filter always tracks). Its link is left
  out. A synth with no filter modulation switch, whose filter MOD control is both route and depth
  (SH-09, SH-5, MS-5, ODYSSEY, CAT, WASP Deluxe, Polivoks, Neutron, K-2, Sub 37), marks `lfoToFilter` absent: the lesson reads it as on while the
  depth is up and `lfoRoute` is set (the Neutron's and K-2's is empty: their LFO reaches the filter whatever its
  wave, so `base` sets the wave and the depth alone reads), and turning it off turns the depth to its lowest (on, with no depth given, sets
  "Make wind from noise"'s 4.5). A synth
  with no noise source offers no "Make wind from noise".
  A synth with no level for its oscillator (the CAT, a slider per wave) marks `oscLevel`
  absent and keeps `oscOn`, its switch into the filter: the lesson writes the switch for the
  level, reads the level as 0 while it is off, and Part 2 reads out no level.
  A synth with neither (the Neutron: OSC MIX only crossfades its two oscillators) marks `oscLevel`
  absent with no `oscOn`. The lesson cannot take its oscillator out (`canSilenceOsc`), so Part 2
  offers neither "Make wind from noise" nor "Try it", and its voice steps say what to do instead.
- **`base`**: the panel the lesson starts from: one oscillator heard, nothing moving, the lesson's
  start. The new maps build it with `lessonStart(links, quiet)`, so it reads back as the
  lesson's start but for what `absent` fixes and settings that share a control (the SH-09's
  one envelope reads as the loudness's start). **`sounds`**: each of the five sounds as panel
  values over `base`.
- **`crops`**: each chapter's close-up (`PART_ONE_CROPS`, then `PART_TWO_CROPS`), as the panel areas it shows (`areas`) and, when it shows
  only part of them, the `rect`, with the settings it rings and its caption.
- **`where`**: where each checklist step's controls are, in the synth's own words.
- **`meters`**: which engine envelope meter is the filter's and which the loudness's.
- **`copy`**: the lesson's copy that is the synth's own: the signal path's stations, the two
  envelopes' names (written mid-sentence; `envelopeTitle` capitalises them for a tab), the
  notes on octaves, oscillators, envelopes, the mixer and the LFO, the release switch's label,
  the filter's own voice as steps, and the panel's names for the sliders.

### What each synth lacks

| Synth       | Plays | Envelopes                                    | Absent                                                                                                                               |
| ----------- | ----- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Model D     | Osc 1 | filter and loudness contours, DECAY switch   | nothing                                                                                                                              |
| Pro-1       | Osc B | filter and amp ADSRs, RELEASE knobs          | nothing (it plays Osc B: only B has a triangle)                                                                                      |
| SH-09       | VCO   | one ADSR, standing for both of the lesson's  | noise (a VCO waveform), key tracking (always on), filter modulation switch                                                           |
| SH-5, MS-5  | VCO-1 | ADSR on the VCF, AR on the VCA               | loudness sustain and release switch (the AR), filter modulation switch                                                               |
| ODYSSEY     | VCO-1 | ADSR on the VCF, AR on the VCA               | as the SH-5; its octaves are places on FREQUENCY COARSE                                                                              |
| CAT         | VCO 1 | ADSR on the VCF, AR on the VCA               | as the SH-5; VCO 1's level (a slider per wave; VCO 1 AUDIO switches it in)                                                           |
| WASP Deluxe | OSC 1 | control env on the filter, VCA env           | filter sustain and release (attack and decay only), loudness release (DECAY sets it), key tracking (fixed), filter modulation switch |
| Polivoks    | Gen I | filter and amplifier ADSRs, knobs 0 to 6     | key tracking (none), filter modulation switch                                                                                        |
| Neutron     | OSC 1 | ENVELOPE 2 on the VCF, ENVELOPE 1 on the VCA | the oscillator's level (OSC MIX crossfades), filter modulation switch; its waves are places on SHAPE, its octaves stop at 8'         |
| K-2         | VCO 1 | EG2, standing for both of the lesson's       | noise (a VCO 1 waveform), key tracking (none), filter modulation switch; the high-pass sits open                                     |
| Sub 37      | OSC 1 | FILTER and AMP envelope generators           | filter modulation switch (MOD 2's FILTER AMT, on LFO 2); its waves are places on WAVE, no 32', KB TRACK at 5 is 1:1                  |
| PRO-800     | OSC A | filter and amplifier ADSRs, RELEASE knobs    | nothing; its octaves are places on FREQUENCY, KEYBOARD's FULL is key tracking                                                        |

On an AR the lesson's loudness Decay turns the AR's RELEASE: with no sustain to fall to, the
fade the lesson draws is the release.

## The guard

`mapProblems(map, def, maker)` (`lib/app/learn/map-guard.ts`) lists what is wrong with a map
against its synth, and `tests/unit/lib/app/learn/maps.test.ts` runs it over every map in
`LESSON_MAPS`. It checks:

- every control exists, with the right kind;
- every option exists, and each knob's `at` is inside the control's range;
- every idea is on the panel or marked absent with something to say, never both, and an absent
  idea's `reads` is its setting's type;
- every wave and octave option sets its `control`, and names only controls the synth has, and
  the lesson's start (sawtooth, 8') is among them;
- Part 2's ideas are all there, or absent: every knob, at least one key tracking switch, a route
  the synth can hold;
- a tolerance (`near`) only on key tracking, on a knob, short of its off;
- `base` and every sound pass `validateSound`;
- every area a close-up names exists, and its `rect` lies inside them;
- every control a close-up rings sits inside its frame;
- every checklist step has a `where`, a setting the synth has, and one of Part 1's close-ups
  shows its first control ("Show me" is on Part 1's page);
- the lesson has the maker's words;
- the synth has a browser loader.

The same file holds the guard's own tests, which break a map on purpose, and the check that the
Model D's sounds read back as the mock-up's settings.

## Adding a synth to the picker

1. Write `lib/app/learn/maps/<synth>.ts`, using the synth's definition
   (`lib/app/synths/defs/<synth>.ts`) for control ids, ranges, options and areas. Start from
   `pro-1.ts`, or `sh-09.ts` for a synth that lacks some of the lesson's ideas. Write its `copy`
   in the panel's own words, and check every name against its legends. For the sounds, carry
   the Model D's over through the two engines' curves (the same cutoff in Hz, the same envelope
   times in seconds, resonance and envelope amount scaled for each filter), then tune by ear;
   each map's docblock says what it changed and why.
2. Add it to `LESSON_MAPS` in `lib/app/learn/maps/index.ts`. The picker lists the maps in that
   order.
3. If the maker has no words yet, add them to `lib/app/learn/maker-words.ts`, keyed by brand
   (`makerGroup`), with other makers' words for the line under the table (`elsewhere`). A synth
   that copies another maker's panel maps to that maker in `PANEL_WORDS`, as the Pro-1 and PRO-800 map to Sequential. A key can be
   one panel's words rather than a brand's, where the brand's later synths do not speak them: the Model D
   maps to `Minimoog`. Where two of a brand's synths print different
   names for one idea, the row gives both; where a synth shares little with its brand's words, it
   gets a row of its own (the Sub 37's `Sub 37`, not the Model D's `Minimoog`). Every name must be one the brand's panels print: check it
   against the synths' legends and `.context/app/synth-data/<id>/`.
4. Run `npx vitest run tests/unit/lib/app/learn/maps.test.ts` and fix what it lists.
5. Load the lesson on the synth and play the five sounds. The map gets the settings right, but
   only listening tells you a sound works on that synth.

Filter drive is described, not drawn or modelled: the Model D's engine has no mixer overdrive, so
the mixer chapter says "past about 6 the filter starts to overdrive" and its drawing shows only
the levels.
