# Sound Design Intro

The learning area (`f-learn`): `/sound-design-intro` lists the lessons, and
`/sound-design-intro/approaching-sound-design` is the first, "How to approach sound design". It
teaches how any synth works by its three stages (oscillator, filter, amplifier) and their
envelopes, on the live panel of a real synth the reader picks. Its Part 2, "Going further"
(`…/approaching-sound-design/going-further`), adds the mixer, movement (the LFO and glide) and the
filter's own voice. Every page is public. The copy is
the approved mock-up's (Hub document `learn-approaching-sound-design-mock-up`).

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
| Its styles, scoped to `.kys-learn`       | `components/app/learn/learn.css`                                  |

## Two parts, one page around them

Each part is its own page. `LessonPage` draws what both share: the head with the picker, the
Part 1 / Part 2 switch (`LESSON_PARTS`), the signal path and the live panel. Under it go the part's
chapters, which get the lesson's settings and the ways to change them as one `LessonKit`. A part's
page starts from the lesson's start, and from the first synth: the pick is not carried from one
part to the other (one synth has a map today; t-378 brings the second).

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

- **`wave`, `range`**: the selector and its option for each lesson value the synth has. A value
  it lacks is left out: the lesson button does nothing on the panel, and a panel option the
  lesson does not draw (the Model D's LO) keeps the drawings on the lesson's start.
- **`knobs`**: each knob setting's control and the control's values at the lesson's two ends
  (`at`). A knob running the other way gives them reversed.
- **`release`**: a `switch` whose `on` makes the release copy the decay (the Model D's DECAY
  switches), or a `knob` with its on and off positions.
- **`more`**: Part 2's ideas: the oscillator's and the noise's levels (with the switches that let
  them into the mixer, where there are any), LFO rate and depth, glide, the switch that sends the
  modulation to the filter and `lfoRoute`, what else makes that modulation the LFO (the Model D's
  MOD MIX right with the LFO as its source; `base` sets it too, so the panel's own switch does
  what the lesson says, and the lesson reads the LFO as sent only while the route holds), and the switches that together make the cutoff follow the keys.
  Part 2's buttons (`WIND`, `SING`, `BACK_TO_START` in `lesson.ts`) are lesson settings too, set
  over the lesson's start or over the panel as it is.
- **`base`**: the panel the lesson starts from: one oscillator heard, nothing moving, the lesson's
  start. **`sounds`**: each of the five sounds as panel values over `base`.
- **`crops`**: each chapter's close-up (`PART_ONE_CROPS`, then `PART_TWO_CROPS`), as the panel areas it shows (`areas`) and, when it shows
  only part of them, the `rect`, with the settings it rings and its caption.
- **`where`**: where each checklist step's controls are, in the synth's own words.
- **`meters`**: which engine envelope meter is the filter's and which the loudness's.

## The guard

`mapProblems(map, def, maker)` (`lib/app/learn/map-guard.ts`) lists what is wrong with a map
against its synth, and `tests/unit/lib/app/learn/maps.test.ts` runs it over every map in
`LESSON_MAPS`. It checks:

- every control exists, with the right kind;
- every option exists, and each knob's `at` is inside the control's range;
- Part 2's ideas are all there: every knob, at least one key tracking switch, a route the synth
  can hold;
- `base` and every sound pass `validateSound`;
- every area a close-up names exists, and its `rect` lies inside them;
- every checklist step has a `where`, and one of Part 1's close-ups shows its first control
  ("Show me" is on Part 1's page);
- the lesson has the maker's words;
- the synth has a browser loader.

The same file holds the guard's own tests, which break a map on purpose, and the check that the
Model D's sounds read back as the mock-up's settings.

## Adding a synth to the picker

1. Write `lib/app/learn/maps/<synth>.ts`, using the synth's definition
   (`lib/app/synths/defs/<synth>.ts`) for control ids, ranges, options and areas. Start from
   `model-d.ts`.
2. Add it to `LESSON_MAPS` in `lib/app/learn/maps/index.ts`. The picker lists the maps in that
   order.
3. If the maker has no words yet, add them to `lib/app/learn/maker-words.ts`, keyed by brand
   (`makerGroup`). A synth that copies another maker's panel maps to that maker in `PANEL_WORDS`,
   as the Model D maps to Moog.
4. Run `npx vitest run tests/unit/lib/app/learn/maps.test.ts` and fix what it lists.
5. Load the lesson on the synth and play the five sounds. The map gets the settings right, but
   only listening tells you a sound works on that synth.

Both parts' chapter copy still names the Model D in places ("On the Model D: …", the filter's
own voice's steps). Moving that copy into the maps comes with the first synth after it (t-378).

Filter drive is described, not drawn or modelled: the Model D's engine has no mixer overdrive, so
the mixer chapter says "past about 6 the filter starts to overdrive" and its drawing shows only
the levels.
