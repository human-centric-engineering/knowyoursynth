# Synth definitions

How a synth is described to the app: one **`SynthDef`** per instrument, plain data plus one
pure `toEngine()` function. The panel renderer, the sound engine, the cable explainer, the
sound map and the lessons know nothing synth-specific; everything they draw, play or say comes
from the definition.

| What                                                   | Where                                                   |
| ------------------------------------------------------ | ------------------------------------------------------- |
| The shapes (source of truth)                           | `lib/app/synths/contract.ts`                            |
| The definitions                                        | `lib/app/synths/defs/<id>.ts` (ported in m1 and p1–p5)  |
| Sound validator (unknown controls, ranges, bad cables) | `lib/app/synths/validate.ts`                            |
| Signal routing (the routing view's diagram)            | `lib/app/synths/routing/<id>.ts`, `lib/routing.ts`      |
| The sound engine, worklet and probe worker             | `lib/app/synths/audio/`, built to `public/worklets/`    |
| Shared library (layout, explainers, sound map, tour)   | `lib/app/synths/lib/`                                   |
| The check: every sound against the baseline            | `npm run check:synths` (`.context/app/check/README.md`) |
| Reference implementation                               | `prototype/src/synths/model-d.js` → `defs/model-d.ts`   |
| Prototype prose this replaces                          | `prototype/CONTRACT.md`                                 |

This page is the guidance the types cannot carry. For the fields themselves, read
`contract.ts`: every type and field is doc-commented. Where `CONTRACT.md` and the prototype
code disagreed, the types follow the code (see [Where the code won](#where-the-code-won)).

The worklet and probe worker are bundled by `scripts/build-audio-workers.ts`, not by Next.
`npm run dev` runs it in watch mode around the dev server, so an engine change rebuilds them while
the server runs; reload the page to hear it. `npm run build:audio-workers` builds them once.

## Rules that break things when ignored

- **`toEngine()` is pure.** Same values and context in, same params out. No randomness, no
  module state. The sound map renders hundreds of variants through it.
- **"Nothing" is a real `0` / `false` / absent.** A level knob at 0 gives `level: 0`, not
  `0.0001`. Otherwise the sound map cannot tell a control that is off (`zero`) from one that is
  on, and "Dim unused parts" lies.
- **Cables are not `toEngine()`'s job.** The app turns cables into engine routes from the jack
  definitions (`signal` / `dest` / `amt` / `add` / `gain`). `toEngine()` may read
  `ctx.patched[jackId]` to change panel routing when a jack is in use (an insert jack, a
  normalled source).
- **`ui: true` controls change what the panel shows, never the sound.** `toEngine()` must
  ignore them.
- **Every control and every jack sits inside exactly one area**, and areas do not overlap (the
  rects of one area may touch). The search, the cards, the cell map and the tour depend on it.
  With a `modular` or `compact` layout this must still hold after the cut (`check:synths` checks it).
- **A layout of its own is `modular` or `compact`, never both.** `modular` stacks cuts of the panel as modules in a
  case (the Jupiters); `compact` puts cuts down on one faceplate and leaves out what no cut takes (a keybed, a band
  with no controls). The synth opens in it, and the Layout setting's Long / Full is the faceplate as defined. Draw a
  panel through `layoutDef()` (`lib/layout.ts`), never by choosing a layout yourself; see
  [`synth-page.md`](./synth-page.md) (Layout).
- **Ids are stable.** Sounds, lessons, unusual notes and the databank refer to control and jack
  ids; renaming one orphans them. `annotate()` throws on an unusual note whose id matches
  nothing; `validate.ts` refuses a sound that names a control or jack the synth does not have
  (`validateSound` / `validatePreset` return every problem with its path; the lenient
  `sanitize*` helpers in `lib/patch.ts`, used on AI output, drop them instead).
- **No per-synth data for the sound map.** "Dim unused parts" and "Show sensitive controls" are
  worked out from the definition alone.

## Authoring a definition

Follow `defs/model-d.ts`: small local helpers (`knob()`, `text()`, `jackIn()`, `jackOut()`)
push into `controls`, `decor` and `jacks`; `init` is built from each control's `def`;
`toEngine()` comes last. Then register it twice, one line each:

- **`defs/index.ts` (`SYNTH_DEFS`)**, every definition at once, for server code: the read
  layer, the seed and `check:synths` look a synth up with `getSynthDef(id)`.
- **`defs/load.ts` (`LOADERS`)**, as `'<id>': () => import('@/lib/app/synths/defs/<id>')`. The
  synth page is a client component and loads only the definition it shows, with
  `loadSynthDef(id)`. Each literal `import()` becomes its own chunk, so the page's bundle carries
  no definition, however many are registered. A client component must not import
  `defs/index.ts`: that bundles all of them.

A registered synth is seen once the catalogue lists it: it is then in the player's list and has a card on the page at
`/synths`, with a picture drawn from its definition ([`synth-picker.md`](./synth-picker.md#the-page)). Neither needs
anything of its own.

`registry.test.ts` fails when the two lists disagree, and `load-chunks.test.ts` fails when a
definition reaches the page's up-front bundle.

- **The instrument only.** A definition holds no sounds, lineage, unusual notes or limits:
  those are content, kept in the catalogue tables (D13). `registry.test.ts` refuses them on any
  registered definition and in any module under `defs/`.
- **A `version`**, a whole number from 1. Every stored sound records the version it was made on.
  Raise it when a control or jack id is renamed or removed, and ship a mapping from the old ids.
- **A Default patch** (`defaultPatch`, `f-default-patch`): the plain sawtooth every patch on the synth is explained
  from, which someone following along on hardware sets their own synth to and checks by ear. Control values over
  `init`, and its cables, as a sound's step is. It is what every sound's steps apply on top of (`f-default-base`
  t-176); `init` stays each control's `def`, and is what the Default patch is written over. A synth without one has
  `init` with no cables as its Default patch, which is right
  only where `init` is already a plain saw that sounds (not on a synth flagged `silentInit`). It is code, not
  catalogue content: lessons and patch loading build on it, so nobody edits it. `validateDefaultPatch` (`validate.ts`)
  checks it against the synth, `default-patch.test.ts` runs that over every registered definition and plays each
  one's Default patch through the real DSP, failing on a silent one, and `check:synths` renders it as `(default)`
  playing its scale (and refuses a `silentInit` synth that has none). `lib/app/synths/default-patch.ts` turns it into
  the sound the page lists (`defaultPatchSound`), under the reserved id `default-patch`, with its sequencer pattern: C
  major from C3 up to C4 and back, at 70 bpm, played with the drums off (t-295). A synth may instead have a **groove**
  (`lib/app/synths/default-grooves.ts`, `f-livelier-patterns` t-303): a chained A/B song that is then its Default Saw's
  default, played whole with the drums on Match and no effects, its riff the groove's first loop, with the scale second
  in the patterns the sequencer offers (`defaultPatchPatterns`). The Model D has one (owner ruling, 2026-11-22: the
  Default Saw is the first sound most visitors hear); every other synth plays the scale.

  What goes in one: one oscillator on its sawtooth, the filter open with no resonance and no envelope on it, the
  loudness a plain gate (full sustain, short attack and release), no modulation and no effects. Where the synth has no
  saw it is the nearest wave (the Easel's square); where it has no sustain (the TB-303, TD-3 and B1) the loudness dies
  away as it must, and where the envelope cannot be taken off the filter (the TB-303 and TD-3, whose ENV MOD fully
  down still moves it a little) it is as far down as it goes. On a synth that needs cables it is the fewest cables that
  get that tone to the output, leaving the filter out where it can be; on a poly whose oscillators are its voices (the
  Poly D) every note's oscillator stays on. A drum synth has its plainest tone (the Syncussions' one oscillator with no
  pitch sweep) and lists under `category: 'perc'` rather than as a lead. A patch that is not a sawtooth says what to
  listen for in `listen`, which the page shows in place of the sawtooth's description; a blank one is refused. Synths
  built from one kit share one (`MOOG900_DEFAULT_PATCH`, `SYNCUSSION_DEFAULT_PATCH`). The comment above each one says
  what it changes from `init`.

  **It is the Default Saw where it is a sawtooth** (t-295, owner 2026-11-21). `defaultPatchName(def)` gives "Default
  Saw" unless the patch has `listen`, and "Default patch" there. The library, the player, step 0 and the Lesson's
  start button all read it from there. A patch that is not a sawtooth also has `notSaw`: one or two sentences on what
  the synth has instead and why this is its plainest start. `validateDefaultPatch` refuses `listen` without it. It
  opens the sound's `how` and its first step.

  **Its lesson is a starter checklist** (`checklist`, every registered synth has one). It lets a newcomer set the
  Default patch on their hardware wherever its knobs were left. Each step is a part of the panel: a `title`, a
  `module`, a `why` for a newcomer, the `controls` it covers, and an optional `listen` at its end. A step that plugs
  the patch's cables in has `cables: true`. Controls are ids or patterns, where `*` is any run of characters
  (`osc1.*`). A control goes to the first step that names it, so a broad pattern after a narrow one picks up the rest.
  A `*` pattern leaves out a control behind a menu (`deep`); only its own id brings one in.
  `lib/app/synths/lib/checklist.ts` writes one line per control from the definition, saying where to put it: "fully
  anticlockwise", "about 2 o'clock", "all the way up", "on (lit)", "set to Sawtooth". A matrix connection reads as a
  Pin (VCS3) or a Point (SYNTRX II) instead of a Cable. Each step sets its controls to the Default patch's own values,
  so the panel stays on the Default patch at every step.

  `validateDefaultPatch` holds it to its synth. Every control that is not `ui` and not `deep` must be covered
  exactly once. Every pattern must match something, no step may be left empty, and where the patch has cables they
  go in at exactly one step. A programmable synth (DeepMind, Take 5, e7, JP-8080 and others) says in its first step to
  start from an initialised program if the hardware can, because its menus hold settings that no step can name. Kits
  narrow a shared checklist to the modules a system has (`moog900DefaultPatch(controls)`,
  `syncussionDefaultPatch(behringer)`). A synth whose `init` is already the Default patch carries
  `defaultPatch: { values: {}, checklist }`. Step 0 of every other lesson stays one compact step (`startStep`) that
  sets the whole patch and points to the checklist in the library.

- **Panel values are `number | string | boolean`.** Read a continuous control as a number with a
  local `num(v, id)`, and narrow an enum to the engine's type explicitly
  (`v['filter.mode'] === 'hp' ? 'hp' : 'lp'`). For the values a valid sound holds, the result
  must be the prototype's: the check renders every sound against the baseline, and compares the
  definition with the prototype's as data.

- **Coordinates** are view units: the pixel space of the cropped panel photo. `view.h` is the
  faceplate height only; cheeks sit inside `view.w`. Angles are degrees, 0 = 12 o'clock,
  clockwise. Knob sweep is always −150°…+150°.
- **Control ids** are `module.param` (`filter.cutoff`). `module` is one of `SYNTH_MODULES`
  (`patch` is for areas and sound steps only).
- **`cont` values are panel units**: what the hardware prints, usually 0–10. Convert to Hz,
  seconds and gains inside `toEngine()` with the helpers in the ported `maps` library
  (`expMap`, `pwl`, `level10`, `fmtTime`, `fmtHz`, `fmtSemi`).
- **Labels** are drawn upper-case as supplied, in the theme font. `\n` breaks a line; a `\n`
  label at `labelPos: 'left' | 'right'` is stacked and centred. Switch position names are not
  drawn for you: add `text` decor. When several controls share a printed label, give each a
  `name` for search and cards.
- **Help copy**: one or two plain sentences on what the control does to the sound. British
  spelling, concrete, no hype. Areas get two to four sentences and `keywords` for synonyms not
  already in the text.
- **Unusual notes** (one to three sentences) only where this synth names, lays out or wires
  something differently from most synths, tied to something a synth user already knows
  ("EMPHASIS is Moog's word for resonance"). Facts, not opinions; never a repeat of `help`.

### Controls: which `type` takes which `kind`

`Control` is a union on `type`, each member allowing only the kinds below. Narrow on `kind`
for values (`cont` → `min/max/def: number`, `enum` → `options/def`, `bool` → `def: boolean`).

| `type`     | kinds      | Notes                                                                                 |
| ---------- | ---------- | ------------------------------------------------------------------------------------- |
| `knob`     | cont, enum | `style` picks the cap; `scale` prints numbers or labels; enum options carry angle `a` |
| `slide`    | enum, bool | 2–6 positions, order top→bottom / left→right; bool `true` is top/left unless `onAt`   |
| `rocker`   | bool, enum | First option = left/top pressed; three options draw as one three-segment paddle       |
| `button`   | bool, enum | bool toggles, enum cycles; `lamp`, `capLamp` or `led` decor lights it; `round` cap    |
| `fader`    | cont       | (x, y) is mid-travel; max at top / right, or bottom with `maxAt`; `face: 'block'` cap |
| `select`   | enum       | One backlit button per option, at its own x, y; `caption` prints on the cap           |
| `menu`     | enum, cont | One row of a display page; pair with `lcd` decor and `show`                           |
| `toggle`   | bool, enum | Bat handle seen from above; enum of three = up–centre–down                            |
| `joystick` | cont       | Two cont −1..1 controls; the drawn one names the other in `pair`, which has `pairOf`  |

**Panel modes** (DeepMind): `show: { id, eq }` or `{ id, in: [...] }` (a list must all hold)
draws a control only while another control has that value, so several controls can share one
position. A hidden control keeps its value and stays in the sound. A lesson step that sets a
hidden control should also set the mode that shows it. `deep: true` lists a menu parameter on
a card only while it is on screen; `find: false` keeps a duplicate out of search.

**A modulation matrix of lamps** (MicroFreak): a `select` with `matrix: { on }` and `ui: true`
draws no buttons, only a click target on each option and a blinking ring round the chosen one.
Each option names the `cont` control holding its amount in `point`, and its lamp is `led` decor
lit while that control is not 0. A click on a point at 0 sets it to `on` and chooses it, a click
on a lit point chooses it, and a click on the chosen lit point sets it to 0 (`matrixClick` in
`lib/app/synths/lib/matrix-points.ts`). The amount knobs share the encoder's position, each
shown while its point is chosen, so lesson steps set the select along with the amount.

### Jacks

`Jack` is a union on `dir`. An input names an engine **destination** (`dest`), an output an
engine **signal**; `null` means the engine cannot model it, and `help` must say so (cables still
draw, they just do nothing audible).

- `amt` (inputs): how far a full-scale source moves the destination, in the destination's unit.
  A function of the panel when a depth knob scales the jack. `gain` (outputs) scales whatever
  the jack sends. `silent` (outputs) gives the reason the jack carries nothing with the panel as it is (its level is
  down before it): the explainer warns with it, and the signal map draws the cable dark.
- `add: true` (inputs): the cable sums with the normalled source instead of breaking it (most
  CV inputs). Audio inputs and gates break the normal.
- The **cable explainer** writes its text from `signal` / `dest` / `amt` / `add`, the live
  `toEngine()` result and the engine's routing rules. A definition supplies only what it cannot
  know: `name` (when labels repeat), `check(v)` (why the cable is inaudible right now, naming
  the control to move), `hear(v, x)` (replaces the "what you will hear" sentence when panel
  routing decides it; return `null` to fall back), `does` (replaces the depth sentence), and the
  synth-level `signalNames` / `destNames` for running text.
- The **wave story** (`waveStory()`, the scope's and the tutor's words about a patch) follows the sound back from the
  output through the wiring, the routes and the cables, so an oscillator sent round the mixer is still heard. A synth
  with two voices names them in `voiceParts`, in the engine's order. One whose filter slope is not published, or is not
  the engine's, sets `slopeUnstated`, and no figure is given. A synth whose filter and amplifier are one low-pass gate sets
  `lowPassGate`, and one that plays its single oscillator as two engine oscillators says so in `sameOscillator` (both the
  0-COAST).
- `part: 0 | 1` assigns a jack to one voice of a `dual` synth.

### Decor

Silkscreen and hardware that is not a control: `Decor` is a union on `t` (`frame`, `text`,
`line`, `path`, `rect`, `circle`, `wave`, `screw`, `din`, `usb`, `led`, `logo`, `arrow`,
`tab`, `arc`, `lcd`, `motor`). Colours default to `theme.ink`; a coloured `stroke` / `fill` is print
colour, and the outline view draws it in ink. `hw: true` prints an item in the hardware view
only. `rect` and `path` fills may use the renderer's print patterns (`url(#kysPatMesh)` and
friends, listed on `DecorFill`). `led` lights by `litWhen` (see `LitWhen`; `{ chan, on }` is a lamp of one channel of a `channels` synth). `motor` is a MOTOR Synth disc seen
through its window: it turns with motor `motor` of the meter's `motorHz` (on a log scale a screen can follow), its
print blurring as it speeds up, glows with `motorLv`, and coasts to a stop (`components/app/panel/motor-disc.tsx`).

**Tag every maker's mark `brand: true`**: logos, wordmarks, model badges. The neutral design
(D11) leaves `brand` items out, so an untagged logo shows on a panel that must not carry it.
`registry.test.ts` fails on any `logo` without the tag; a wordmark drawn as `text` has to be
tagged by hand.

**Tag what the app adds to a ported panel `appOnly: true`**, on the control and on each item of its print: a
control the hardware does not have, such as the System 55's 960 CLOCK switch (`.context/app/sequencer-synths.md`).
The prototype parity check in `check:synths`, the goldens grid and the Default patch checklist leave `appOnly`
controls out (and the control's `init` value), so an untagged one fails all three against a prototype that never had
it.

**A panel printed in another language keeps its own lettering** and carries a `translation`:
the language (`'Russian'`) and an `english` table keyed by whole printed strings (a control's
`label`, an option or scale label, a `text`, `frame` or `tab` string, `\n` included). The foot
rail's Labels setting appears only on such a synth and reprints every string the table has in
English; anything it lacks prints as it is. Because keys are whole strings, a word printed in
two places reads the same in both: print a caption as one word per `text` rather than one
string with `\n` if a word in it also stands alone elsewhere. Names, help and search are
English already and never change. The share card prints a translated panel in English, since
its fonts are Latin only. The Polivoks (`defs/polivoks.ts`) is the worked example, and its test
checks every Cyrillic string it prints has an entry and no entry is stale.

## `toEngine()` and `EngineParams`

The required core is one subtractive voice: `osc[]` (up to four), `noise`, `ext`, `filter`,
`env1`, `env2`, `vca`, `lfo`, `glide`, `trig`, `volume`. Everything else is **opt-in and off
when absent**, added synth by synth:

| Feature                                 | Fields                                                                                                                                                                                                                                                                                                     | Added for                   |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Panel modulation and normals            | `routes`, `normals`, `att`, `sh`, `slew`, `od`, `delay`                                                                                                                                                                                                                                                    | Model D, Neutron            |
| Separate waves, duophony, utilities     | `oscOuts`, `pwSplit`, `duo`, `trig.src`, `ring`, `preamp`, `envf`, `rev`                                                                                                                                                                                                                                   | 2600                        |
| Series high-pass                        | `hpf`                                                                                                                                                                                                                                                                                                      | K-2, Jupiters               |
| Polyphony, arpeggiator, effects         | `poly`, `arp`, `post`, `env3`, `lfo2`, `drift`, `fx`                                                                                                                                                                                                                                                       | DeepMind 12D                |
| Two voices                              | `dual` (stereo)                                                                                                                                                                                                                                                                                            | 2-XM                        |
| Morphing oscillators, sub, paraphony    | osc `morph`, `syncGate`, `mix.sub`, `note2Osc`, `oscAssign`, `chorus`                                                                                                                                                                                                                                      | Kobol, CAT, Poly D          |
| Wave CV over a crossfade                | osc `waveScan` (`shapes`, `pos`): dests `wave1` / `wave2` move oscillator 1 / 2's `mix` crossfade, redrawn per sample only while one is fed                                                                                                                                                                | Neutron                     |
| Accent                                  | `acid`                                                                                                                                                                                                                                                                                                     | TB-303, TD-3                |
| VCS3                                    | osc `skew` / `sineShape`, `trap`, `joy`, `outAmps`, `rev.unit`                                                                                                                                                                                                                                             | EMS VCS3                    |
| West Coast voice                        | `easel` (replaces the fixed voice)                                                                                                                                                                                                                                                                         | Music Easel                 |
| Moog 900 modular, in volts              | `moog` (replaces the fixed voice)                                                                                                                                                                                                                                                                          | System 15/35/55             |
| Sub out, pink noise, utility high-pass  | osc `subLevel`, `subOut`, `hp6`                                                                                                                                                                                                                                                                            | Model 15                    |
| Two voices per note and their effects   | `layer`, `pulse`, `keyEnds`, `ringMod`, `tremolo`, `glide.steps`                                                                                                                                                                                                                                           | Yamaha CS-80                |
| Split layers                            | `layer.split`                                                                                                                                                                                                                                                                                              | UDO Super Gemini            |
| Third LFO, LFOs shared by the voices    | `lfo3`, `common` on `lfo` / `lfo2` / `lfo3`                                                                                                                                                                                                                                                                | GS Music e7                 |
| Eight-voice drone machine, in stereo    | `solar` (replaces the fixed voice)                                                                                                                                                                                                                                                                         | Elta SOLAR 42N              |
| Band-pass and high-pass filter inputs   | dests `vcfBpIn`, `vcfHpIn` (SVF only, one core, summed into `vcf1`)                                                                                                                                                                                                                                        | PWM Malevolent              |
| Top- or low-note priority               | `keyPriority: 'high'` or `'low'` (default `'last'`; ignored with `duo`, `oscAssign`, `dualAssign`)                                                                                                                                                                                                         | Selmer Clavioline           |
| Overtone and folder, rise/fall function | osc `mix.ovt`, dest `ovtIn`; signals `eoc` / `eon`, dests `env2Rate` / `env1DecRate`, env `free`, a curved `loop`                                                                                                                                                                                          | Make Noise 0-COAST          |
| Chord stack, one-shot LFO, saw folder   | `poly.chord`, `lfo.oneShot`, osc `mix.sfold` (with `fold`)                                                                                                                                                                                                                                                 | Korg minilogue xd           |
| Filtered noise, VPM oscillator          | osc `mix.mnoise` / `mix.vpm`, with osc `mnoise` / `vpm` settings; SHAPE rides the pulse-width dest                                                                                                                                                                                                         | Korg minilogue xd           |
| Macro oscillator models                 | osc `mix.macro`, with osc `macro` (`wavetable`, `harmo`, `pluck`, `formant`, `speech`, `modal`; WAVE, TIMBRE, SHAPE); dests `mWave` / `mTimbre` / `mShape`                                                                                                                                                 | Arturia MicroFreak          |
| Wave bank                               | osc `macro.model` `bank` with `table` 0–66 (`audio/wavebank.ts`: the Protein's 64 tables, reasoned from their names, then triangle, square, saw); TIMBRE is the position; dests `wave1` / `wave2` move oscillator 1 / 2's TIMBRE alone                                                                     | Waldorf Protein             |
| String machine, four-operator FM        | osc `macro.model` `strings` (WAVE morphs Violin → Viola → Cello → Brass → Organ → Choir, TIMBRE the EQ, SHAPE the octave above) and `fm` with `algo` 0–5 (bells, keys, brass, bass, woodwind, organ; TIMBRE the FM amount, SHAPE the feedback)                                                             | Waldorf Crema               |
| Ensemble, shimmer                       | `fx` slot algorithms `ensemble` (AMT, TYP `Strings` / `Str+Ch` / `Chorus`: three swept delay lines) and `shimmer` (a reverb, MIX DCY COL MOD, with pitch shifters in its loop: SHM, P1, P2, MODE `Single` / `Mirror` / `Double`)                                                                           | Waldorf Crema               |
| Filter slopes, full-stage envelope loop | filter `poles`, env `loopAll`; dests `lfo2Rate`, `noiseLvl`, `env1Rate`                                                                                                                                                                                                                                    | Moog Sub 37                 |
| Subharmonics, polyrhythmic sequencers   | `subharm` (replaces the oscillators; the voice's filter, envelopes and VCA follow)                                                                                                                                                                                                                         | Moog Subharmonicon          |
| Parallel band-pass, weak sync, triggers | `bpf` (dest `bpfIn` → signal `bpf`), osc `syncWeak`, filter `hpPoles`; `trig.src` sources `lfo` and `none`, and a third entry for Envelope 3                                                                                                                                                               | Roland SH-5                 |
| Diode ladder filter                     | filter `type: 'diode'` (four coupled stages: rolls off earlier, peaks softer and loses more bass than the ladder; low-pass only; self-oscillates on the cutoff from `res` ≈ 0.98)                                                                                                                          | Roland TB-303               |
| Envelope-amount input                   | dest `envAmt`: adds to the filter's `envAmt`, in octaves (a jack's `amt` 7 moves it as far as the knob's end)                                                                                                                                                                                              | Moog Grandmother, Model 15  |
| Linear FM and level inputs, awake voice | dests `linFm2` (Oscillator 2's frequency times one plus what arrives, DC coupled) and `ampMul` (multiplies the VCA's `bias` and envelope, 0 when negative); `poly.awake` (the voice exists before the first key, and runs on while `gateIn` has a cable; a panic rests it until its next note or settings) | Moog Grandmother, Model 15  |
| Split sides: voices, hold, arpeggio     | `layer.voices` (the keys below `layer.split` get that many of `poly.voices`), `poly.hold` / `layer.hold` (notes held after release, a side each when split), `arp.below` (only keys below the split are arpeggiated)                                                                                       | Roland Jupiter-6, Jupiter-8 |
| Motor oscillators, a third layer        | osc `motor` (`audio/motor-osc.ts`: speed with inertia, ACCEL / BRAKE as TARGET or GLIDE, the M and optical readouts with each motor's unevenness, `noise`, `ring`); `layer2`; meters `motorHz` / `motorLv`                                                                                                 | Gamechanger MOTOR Synth     |
| Dual filter, additive waves, INTRO      | filter `sep` (SVF: two 12 dB sections in series, `sep` octaves apart around the cutoff; `bp` is high-pass into low-pass); osc `macro.model` `additive` with `partials`; `lfo.vibSrc` (the `vib` signal carries another signal, faded in)                                                                   | Oxford OSCar                |
| Folder and filter, bit sequencers       | `labyrinth` (replaces the fixed voice; presses `LabyrinthPress`; meter `lab`)                                                                                                                                                                                                                              | Moog Labyrinth              |
| Four different channels, chained        | `channels` (`rest`, `assign`, `pairs`, `memory`, `pan`), and `chain` on each channel after the first (`sync`, `phase`, `fm`, `cut`); meter `chans` (stereo)                                                                                                                                                | Vermona PERfourMER MKII     |
| Folder, two filters, looping ASRs       | `proton` (after the fixed oscillators, in place of the mixer, filter and VCA); osc `waveScan.step` / `gain`; `scan` on `lfo` / `lfo2` with dests `lfoShape` / `lfo2Shape`; dest `lfo2Trig`                                                                                                                 | Behringer PROTON            |
| Two ladders, stereo delay, note pairs   | `matriarch` (after the fixed oscillators, in place of the mixer, filter, VCA and delay; stereo, alone or as a one-voice `poly`); `oscAssign.pairs` / `reset`; `pwSplit: 'all'` with dest `pw4`; `lfo.stepHz`; signal `lfo2Sq`                                                                              | Moog Matriarch              |
| Random beside the LFO's other waves     | signal `lfoSh`, LFO 1's sample and hold whatever its `mix`; `sh.follow`, a hold that carries on from its input                                                                                                                                                                                             | Powertran Transcendent 2000 |

`channels` runs up to four whole voices, each with its own settings: the top-level params are the first and
`channels.rest` the others. Each one's level is its `vca.gain`, `pan` places it, and `volume` is the master. A channel's
`chain` takes from the channel before it, on the same sample: `sync` hard-syncs Oscillator 1 or locks LFO 1 to its phase
(`phase` cycles ahead, so a lag is the rest of the cycle), and `fm` and `cut` send its whole voice, before its level, to Oscillator 1's frequency
(linear) and to the cutoff. `assign` deals out the keys: `unison`, `rotate` (one note, the next channel each time) or
`poly`, over the channels or, with `pairs`, over 1+2 and 3+4. A key let go in `rotate`, or in `poly` with `memory`,
hands its channel to the newest key still held and not sounding, which starts afresh. An oscillator's `pwMute` lets its
pulse go silent at the ends of its width, as the PERfourMER's LFO INT takes it. A jack names its channel in
`part` (0 to 3), and a cable may run between any two; the `out` signal is the mix of them all, in mono. Noise with
`asOsc1` stands in Oscillator 1's place on the `osc1` signal. On the signal map, `ch2:env1` and the like are a later
channel's own `meter`.

A synth whose sound path is `easel`, `moog` or `solar` still returns the core stubs (`osc: []` etc.).
`solar` runs eight voices of three kinds (`drone`, `srapa`, `vco`), each with its own gate and envelope, into
a stereo mixer, a dual filter (with the 42N's distortion after it, `vcf.dist`) and two `dm-fx` cartridges; its signals and destinations are numbered by the
voice's place in `solar.voices` (`sol3`, `solG3`), and `audio/solar-core.ts` documents them.
`subharm` takes the oscillators' place only: two VCOs with two dividing subs each, mixed into the voice's own ladder
filter, envelopes and VCA, and a clock divided by four rhythm generators into two 4-step sequencers. It writes the
envelopes' gates as signals `sbhEg1` / `sbhEg2`, so a definition normals `gate1` / `gate2` to them, gives both
envelopes `free` and leaves `osc` empty; its `sbh*` signals and destinations are documented in `audio/subharm-core.ts`.
`labyrinth` replaces the whole fixed voice, as `solar` does, and writes its output to `out`: a sine VCO and a triangle
MOD VCO (thru-zero FM, ring modulator), a mixer, a wavefolder and a 2-pole state-variable filter in parallel or in series
(`order`), each with its own VCA on EG2, crossfaded by `blend`; two decay-only envelopes; two generative 8-bit
sequencers with CORRUPT, a 16-mode quantiser, CHAIN SEQ and its own clock (or the app's, divided by `clockDiv`, when it
follows). A unit is 5 V on its `lb*` signals and destinations. The patch's `seq` bits and voltages are its BUFFER: the
core plays and mutates its own copy, taken again when the patch's pattern changes or `buffer` is pressed, so a knob
moved or a lane playing never undoes a mutation. Its buttons are `LabyrinthPress` presses, the hardware's two-button
moves (BIT SHIFT + RESET and the rest) each a press of its own.
The definition (t-271) draws the BUFFER only while its app-only EDIT switch (`seq.edit`, `ui`) is lit, as `show`
conditions: a bit button over each lamp, a voltage knob beside it, LENGTH and QTZ SCALE knobs. Unlit, each bit lamp is an
`led` with `litWhen: { lab, bit }`, read from the meter's `lab`: green under a play head, red on an on bit; `chained` tells it a head counts along SEQ1's length then SEQ2's, as the core stores them.
`proton` keeps the fixed voice's oscillators, noise, LFOs, `env1` / `env2` and utilities, and puts its own path after
them: a wavefolder, two parallel 12 dB filters crossfaded by `mix` into VCA 1, a VCA 2 only its jack hears, two ASR
envelopes that loop, bounce, reverse and invert, and a CV crossfader. It writes the voice's `vcf1`, `vcf2`, `vca` and
`out`, and reads its `res` (VCF 1), `amp` and `vcaIn` (VCA 1), `extIn` and `delayIn` (the output), so those jacks need
no new names. Its own `ptn*` destinations have no built-in normals: a definition names every one, including
`ptnWfIn` ← `oscMix`, `ptnVcf1In` / `ptnVcf2In` ← `ptnWf`, `vcaIn` ← `ptnMix` and `ptnGate1` / `ptnGate2` ← `gate`.
`filter`, `noise.level`, `ext.level` and `vca` do nothing to its sound; `proton.noise` and `proton.ext` go straight into
both filters. `ptnMod1` / `ptnMod2` take a source at full scale, since `vcf[n].mod` is the depth and `link` is worked
out in the core. `audio/proton-core.ts` lists what the spec leaves open and the app chose.
`fold.floor` keeps FOLDS and its voltage from falling below a level, for a folder that passes the plain wave at zero
rather than going silent: the West Pest's, which also uses VCF 1 and VCA 1 on one envelope as a low-pass gate.
`matriarch` keeps the fixed voice's oscillators, noise, LFOs, `env1` / `env2` and utilities too, and puts after them a
mixer whose channels drive, two 24 dB ladders (`mode`: high-pass into low-pass, a low-pass a side, or high-pass plus
low-pass), two VCAs (`vca`: Envelope 2, one envelope a side, or a drone), two delays (`pingPong` crosses their feedback)
and three attenuators that invert. It writes the voice's `mixer`, `vcf1` and `vcf2`, and the middle of its two sides to
`vca` and `out`; it reads `envAmt` and `cutoff`, which move both filters. A definition's `normals` name every audio
input's and attenuator's source, and follow the filter mode: in series `mtVcf2In` ← `vcf1` and both VCAs ← `vcf2`, in
stereo `mtVca1In` ← `vcf1`, in parallel both VCAs ← `mtSum`. The chained jacks (`mtPitch1`–`4`, `mtCut1` / `2`, `mtFb1` / `2`)
take none: a cable reaches the later ones up to the next cable. A cable at `gate1` / `gate2` takes the keyboard off that
envelope and lets its attack finish, so `mtEnd1` / `mtEnd2` (high once an envelope is done) can loop it. The voice
exists from the first params, so a drone sounds before a key. `audio/matriarch-core.ts` lists what the app chose.
RESET, NEXT and TRIGGER are not settings: a `button` with `press` (and `ui: true`) holds no value, and each click sends
the engine a `{ type: 'press', name }` message. A press carried in the settings would fire again whenever a sound
loads, an undo lands or a lane moves the panel.
`layer`, `ringMod` and `tremolo` are poly only: `layer` gives every note a second voice with
its own settings, so `poly.voices` counts notes; with `layer.split` a key below the split plays
only the layer and one at or above it only the top-level settings. `layer2` adds a third voice per note (ignored with
a split). A poly voice's motors are numbered by the voice (the first setting's notes, then the layer's), so each has
its own disc and the meter reports it under that number. A `common` LFO keeps one phase
for every voice of a poly synth (the wrapper hands it to a voice on each note), and its sample and hold
gives every voice the same value; `keySync` and `lfoTrig` are ignored on it, and nothing should route to `lfoRate`. `lfo.maxHz` caps how fast a cable at `lfoRate` drives the LFO, `slew.range` stops a voltage where the knob it joins stops, `att1Add` makes `att1CV` add to attenuator 1's knob, and `kbdBend` bends signal `kbd` with the pitch wheel (the Mother-32 uses all four). A `lfo.trigPhase` puts the wave at that phase on a rise at `lfoTrig` (LFO 2 has its own), dest `cutoffLin` multiplies the cutoff by one plus what arrives, `filter.morph` goes on from high-pass at 1 to band-pass at 2, `trig.gateDip` drops signal `gate` for a sample when a key retriggers over a held one, and `vca.law` holds the amplifier’s sum at fully open and gives it a `linear`, `exp` or `toe` curve (the Dark Energys use all five). `pulse` makes signal `velp` (each note's
velocity, dying away from its key) and `keyEnds` makes `kbdLo` / `kbdHi` (0 mid-keyboard,
rising to 1 at each end). `fx`, `dual`, `chorus`, `tremolo`, `matriarch` and `outAmps` make the synth
stereo, and the sound-map probe renders it in stereo. A one-voice synth that needs the arpeggiator or chorus uses
`poly: { voices: 1, stack: 1, mono: true }`. The app adds `cables` and `wheel` to the params
after `toEngine()`; a definition never returns them.

**Engine vocabulary.** Signals and destinations are the engine's `SIGNALS` / `DESTS` lists
(typed as strings, because the Moog 900 names are generated per slot). Units at a destination:
pitch in semitones, `cutoff` / `cutoffHp` / `lfoRate` / `lfo2Rate` / `delayTime` in octaves, `env2Rate` /
`env1Rate` / `env1DecRate` in octaves of rate, `noiseLvl` added to the noise level, `pw*` ± duty,
`amp` linear gain, gates above 0.5, audio and utility inputs at unit gain. Bipolar signals run
−1..1, envelopes and gates 0..1, `kbd` is (note − 60) / 12 octaves. On the Moog systems every
signal is in volts and jack `amt` is 1 (0.2 into the app's OUTPUT jacks).

**Normals** are what feeds a destination with no cable in its jack: a signal, `[signal, gain]`,
or `null` to remove one of the engine's built-ins (`vcfIn←mixer`, `odIn←vcf1`, `vcaIn←od`,
`delayIn←vca`, `gate1/gate2←gate`, `shIn←noise`, `dryIn←out`). Normal gains and jack `amt`
functions are how a panel depth knob scales whatever is patched into (or normalled to) its
jack. **Routes** are panel routings: they sum and never break a normal; `by` multiplies a
route's depth by a second signal.

**What a voice costs** (t-392). Every engine voice runs the whole subtractive chain each sample, so a synth's cost is
mostly its number of running voices: about 4% of a core each, on the reference machine. Two things are not run, and a
definition can rely on both. A `layer` or `layer2` whose `vca.gain` is 0 adds nothing, so its voices are skipped (the
MOTOR Synth's Voice 2 and DCO, down in most of its sounds), and its motors show at rest: unless something could still
be heard round its VCA, which is a `delay`, `rev`, `cables`, `normals`, `outAmps`, a route into a dest after the VCA
(`POST_VCA_DESTS`) or an engine of its own. Turned down or up, its voices are made afresh, so nothing of a note from before, or of
one sent while it was down, sounds when it is turned up: it plays from the next note. While down it keeps no note
group busy. And the utilities (sample and hold, slew, attenuators, sums, inverters, ring, preamp, envelope follower) run
only when a normal, cable or route reads one of their outputs, or the voice has an engine of its own or is a dual
module; read again after a time unread (a patch change), they start from rest rather than where they would have been,
the one change in sound this skipping makes outside a silent layer. Turning a layer down to 0 is the cheap way to leave it out; a level just above 0 runs it in full.
Before changing the voice loop, render every synth's init patch and sounds with a seeded `Math.random` and compare
the samples, before and after: a change that moves one sample anywhere shows up there and in no test. The baseline
must come from an engine that already skips silent layers: a skipped voice draws no random numbers, so every voice
after it hears a different sequence.

**A fault in the voice** never silences the app until a reload (t-391). The worklet and the ScriptProcessor fallback
both run the synth inside `createGuardedSynth()` (`lib/app/synths/audio/guard.ts`). A block holding a sample that is
not a finite number goes out silent: the rack after the voice is the browser's own nodes, with a delay feedback loop,
and one NaN reaching them stays there for good. After such a block, or an exception in the DSP, the guard makes the
synth again and gives it the latest params, then the tempo, phrase and pattern still in effect in the order the page
sent them. A pattern plays again from the start of the loop playing, with its edits, mute, backing and the loop queued
after it (and its count-in, if the first loop had not started). It keeps only what the player accepted, one of each
kind of message, so nothing it holds grows. A fresh synth that fails again within a second stays silent until new
params arrive: at once with no new params since, and after `BURST` resets in a row whatever arrives, so a knob dragged
through a bad range cannot remake it every block. Stopped, it tries again at most every `RETRY_SECONDS` when new params
arrive or a pattern or phrase starts or stops. A message the synth threw on is never kept. A reset lets go of held keys
and tells the page (`allOff`); a phrase starts again from its start. Each reset reaches the page as a `reset` event, which `Engine` logs (at once when the voice falls silent or plays again, otherwise once per `RESET_LOG_MS` with a count), and a worklet processor that
dies anyway (`processorerror`) is logged too. The guard hides a DSP bug from the user, so a reset in the log is a
bug to find: render the patch offline and look for the first NaN.

## Signal routing

How the parts are wired behind the panel, for the routing view: one **`SynthRouting`** per synth in
`lib/app/synths/routing/<id>.ts`, registered in `routing/index.ts` (`SYNTH_ROUTINGS`). It sits beside the
definition, not on it. A synth with no routing has no routing view. `getSynthRouting(def)` takes the definition,
because the System 15, 35 and 55 build theirs from it (`DERIVED_ROUTINGS`, below); importing a definition into the
registry would put it in every synth page's bundle (`defs/load.ts`).

- **Blocks** are the parts (`osc1`, `mixer`, `filter`), each with a `module` for its colour, a `description`,
  the `specs` its card lists, and the `controls` that set it (the definition's ids, in the card's order; the
  card takes its jacks from `jacks`). Every control but a `ui` one is on some block; one may be on two. `passes: true` marks one that makes no signal of its own (a mixer, the
  mod bus). `symbol` names its schematic symbol where the module does not say (`noise`, `input`, `midi`), and
  `meter` the engine meter that shows it working (`gate`, `env1`, `env2`, `lfo`, `osc1`–`osc4`), for the view's
  glow; check which envelope the definition's `toEngine()` gives each contour (Model D: `env1` filter, `env2`
  loudness), and that `oscN` is the engine's Nth oscillator. The DSP meter carries what these read (`lfoHz`,
  and each oscillator's `oscV`, `oscHz`, `oscLv`). On a contour (`meter` `env1` or `env2`), `stages` maps the
  envelope's stages to the block's own knobs for the live panel's stage lights (`{ attack, decay, sustain,
release }`, and `delay`, `hold` where a synth has them); a stage takes `{ id, when }` where its knob counts
  only with a switch set (the Model D's release is its Decay knob with DECAY on, and nothing with it off). The
  meter reports the stage as `env1Stage` / `env2Stage`. Every contour metered `env1` or `env2` with a knob of its own
  has one (the routing test holds each to it, and each knob to a cell on the panel page that shows it); a stage with
  no knob is left out (the TB-303's fixed attack, the 2600's AR sustain). The Easel reports no stage, so its contour
  has none; the 900 series and the VCS3 and Syntrx trapezoids meter no `env1`/`env2` contour. A `when` can also
  turn a whole envelope's lights off: the Wasp's HOLD freezes the VCA envelope, which the engine still reports
  moving, so each of its stages takes `{ id, when: { id: 'vca.hold', eq: false } }`.
  **Edges** join them, each with its `signal` (`audio`, `cv`, `gate`) and
  the rule for when it carries signal: `when` (switches, in the definition's control ids), `levels` (controls
  that scale it) and `breaks` (the input jack whose cable breaks this normal). An edge with none is fixed.
  `jacks` puts every jack of the definition in a block, so any cable can be drawn. A matrix pin is a cable from a
  row jack to a column jack. `audioJacks` lists the jacks that carry audio: a cable between two of them is an
  audio cable, which the layout puts on the main line. Only the patched synths list them (below).
- **Projected by hand from the spec.** Block and edge ids are the spec's module and connection ids
  (`.context/app/synth-data/<id>/<id>.synth.json`); everything they depend on is in the definition's ids. Where the
  definition wires something the spec has no id for (Take 5's destination selectors in place of the spec's matrix,
  the Behringer Syncussion's output) or the spec reuses an id (DeepMind's envelope routes), the routing gives it a
  derived id and its docblock says so. Hand-written
  rather than generated: the spec and the definition share no ids, and each edge takes judgement (which control
  is the spec's `mixer.osc1_on`, whether a jack sums or breaks its normal, a crossfade the spec only describes),
  so a generated module would be edited afterwards and could never be regenerated. The test below gives the
  drift check a script would have.
- **`routingState(def, routing, { values, cables, wheel })`** (`lib/routing.ts`) says which blocks, edges and
  cables are live. Pure, like `toEngine()`. An edge is enabled while its `when` holds, its levels multiply to
  more than `ROUTING_FLOOR` (0.0005, the floor below which `toEngine()` drops a mod route) and no cable has
  broken it; a block has signal if it makes its own, or if it `passes` and an enabled edge or cable from a block
  with signal feeds it; a block is live while it has signal and an enabled edge or cable leads from it to `out`
  through blocks with signal; an edge or cable is live while it is enabled, its source has signal and its
  target is live. So Model D's mod bus goes dark, lines out and all, when MOD MIX leaves each source under the
  floor, and the mixer does with every channel off. A cable into a jack that breaks a normal takes the
  normal's place, and needs the normal's `when` and `levels` to be heard (MOD SOURCE is ignored with the switch
  on LFO), unless the edge has `ownLevels`: they then come before the jack (the PERfourMER's VOLUME, before INSERT). `breaksWhen` names the
  switch positions in which a jack is heard at all (the PROTON's WF IN, ignored with the folder bypassed). An edge
  that `follows` a jack is replaced by a cable there too, and the cable is drawn to its target as well (the PROTON's
  LINK, which sends VCF1 FREQ on to VCF 2). The routing's own `chains` lists the further blocks an input's cable
  reaches, each up to the next input with a cable in it (the Matriarch's PITCH IN 1, which moves every later oscillator). `ownWhen` puts only the switch before the jack (the Model 15's mixer
  channel 3, sub or noise, with MIX 3 taking the place of either). `mutedBy` lists jacks whose cable silences the edge
  without taking its place: an `add` jack that switches its own normal off (the 2600's VCF AUDIO row), or an output
  that works as an insert (the Kobol's VCO 2 OUT). `raisedBy` names an input whose cable opens the edge with its levels
  at zero (the Kobol's VOLUME jacks). A `passes` block with `makes` has a signal of its own from that setting up (the
  VCS3 and Syntrx filters, once they ring by themselves). A
  cable from an output jack whose `gain` is at zero (a VCS3 row with its LEVEL down), or that is `silent`, carries
  nothing.
  `@wheel` (`WHEEL`, from `lib/patch.ts`) in a level is the mod wheel.
- **Levels are amounts, 0 to 1.** A continuous control's id runs from its `min` to its `max`; `{ id, off }` is 0
  at `off` and rises away from it (a switch is 0 at `off`, 1 elsewhere); `{ id, pow }` curves it as the engine
  does (MOD DEPTH squared); `{ id, off, side }` counts on one side of `off` only, for a knob that sends to one
  place each way (the PERfourMER's LFO INT); `{ sum }` adds. A missing value is 0, as `toEngine()` hears it. Give a level the
  engine's whole product where it drops a route below a floor: Model D's source edges carry their MOD MIX share
  times the depth, as the engine's `(1 - m) * depth > 0.0005` does.
- **Structural, not heard.** A level at zero is judged from the panel, not from the voice. The sound map answers a different question by probing the voice, asynchronously and
  only in the browser, so the routing cannot use it and stay pure. The two can disagree: a filter closed to
  nothing is still on the path. Where the definition says more than the spec (Model D's MOD MIX crossfade), the
  routing follows the definition.
- **`tests/unit/lib/app/synths/routing.test.ts`** holds every registered routing to its definition
  (`routingProblems`: every control, value and jack exists, a normal is broken only by a jack that is not
  `add` and by one edge at most, every jack has a block, every block has a way to the output through edges or
  some cable, unless it only measures (no edges, and only inputs whose `dest` is `null`: the VCS3's meter), every
  `passes` block has an edge or input jack into it, every heard control sets some block and no block names a
  `ui` one, every `audioJacks` entry is a placed jack, once, and every `stages` knob is the block's own, on a
  block metered by `env1` or `env2`) and to its spec (every module and connection is
  drawn, or listed in `omitted` with the reason). It also requires a routing on every registered synth.

Model D's is the worked example. Synths that share a voice share a builder (`routing/acid-voice.ts`,
`routing/syncussion-voice.ts`).

**Synths routed by their patch.** The System 15, 35 and 55 have nothing wired between their modules, and the VCS3
and Syntrx II route through a pin matrix, so their diagrams are drawn from the cables and pins
(`layoutRouting()`, `lib/routing-layout.ts`): a block no edge joins is placed by the cables that join it, an audio
cable puts both its ends on the main line, and a block nothing joins sits in a spare grid beneath. On a synth whose
path is wired (no `audioJacks`), a block an edge places never moves for a cable. The three modulars' routing is
built from their definitions by `moog900Routing()` (`routing/moog900.ts`): one block per module area, its controls
and jacks the ones under its id, no edges. That is the one place a routing is generated rather than hand-written:
with no edges there is no judgement to lose, and what each kind of module is and carries is written once there.
The VCS3 and Syntrx II are hand-written like the rest, their edges being what is wired behind the matrix.

## Sounds

A `Preset` is built step by step: each step's `set` and `cables` apply cumulatively on top of
the synth's Default patch, its values and its cables (`presetState`, `f-default-base` t-176), with a `why` that
says what to listen for. That is the panel a lesson's step 0 sets, so each step changes only what it names, and
someone following on hardware from step 0 ends each step where the panel does. A sound therefore states every value
it relies on that the Default patch changed from `init` (keyboard tracking off, the filter open, a full sustain…), and
takes out every Default-patch cable it does not keep: `default-base.test.ts` fails on a sound whose finished panel
differs built on `init`, or on a step that changes anything it does not name. The tempo knob (`tempo`) is the
exception: it takes the riff's BPM (through `tempoMap` where its value is not the BPM itself, the Subharmonicon's TEMPO;
see [`sequencer-synths.md`](./sequencer-synths.md)). A step's `unplug` takes cables out (t-175): each must be in at that step, from
the Default patch or an earlier step, and they come out before the step's `cables` go in, so one step can move a
cable to another input. A patch synth's sound unplugs a Default-patch cable in the step that patches something else
into the same input, else from the same output, else in step 1. The validator refuses one that is not in, or one named twice in a step
(`not-plugged-in`), reading the cables in from `presetState`; `check:synths` gets it through
`validatePreset`. The lesson lists it as a numbered move under **Unplug**, lit on both its jacks. A cable's colour counts every cable plugged in before it,
so taking one out does not give the next the colour of one still in. The first tag is the category
(`PRESET_CATEGORIES`); `phrase` is a short riff that shows the sound off, not a copy of the song
(TB-303-style riffs carry a velocity as a fourth item). Every control a step touches that
matters to the sound gets a `context` line.

- In the app, sounds are rows in the catalogue tables, not part of the definition (the prototype
  kept them on it; `SynthDef.presets` is optional for that reason). Every stored sound passes
  `validate.ts` against its definition.
- Copy: plain English, British spelling, concrete actions, no hype. A `ref` says what the sound
  is like, never "In the style of…", and never claims to be the exact patch. It credits a
  person or work only when the patch's sound is the one they made: a synth or electronic part
  (drum machine, sampler preset, vocoder, Mellotron, string machine, tape studio), or a named
  sound effect that was itself synthesised. A synth imitation of an acoustic or electric
  instrument credits neither its player nor its composer: it describes the instrument, and
  `artist` names the genre, era or tradition (owner ruling, 2026-11-20, f-honest-attributions).
- Run the synth check after adding or changing one (see `.context/app/check/README.md`): it
  validates every id, value and cable, checks each cable can be explained, and renders the riff
  through the real DSP.

## Lineage and the databank

A synth's history (`Lineage`: title, intro, timeline, relatives, optional users and note) is
shown under the lesson. Its "Heard on" list is **never written per synth**: it is joined from
the databank (`BankSong` parts whose instruments are modelled by the synth via
`BankInstrument.app`, or that name it in `synths`). List a record only where the instrument is
well documented, and name the real instrument in `on`. Artist `story` is three to five
sentences of fact; `innovations` are one sentence each and only where a matter of record.

## Where the code won

`contract.ts` was checked against every key the 25 prototype definitions, their `toEngine()`
output for every sound, and the databank actually use. Where the prose was silent or wrong:

- Decor `circle` exists (nuts, holes, rings) though the prose only mentions it in passing; frame
  takes `labelX` and `sw`; logo takes `sub`; text `spacing` may be a number; `lcd` takes `titleH`.
- An `led`'s `litWhen: { id, … }` may combine `eq` with `in`.
- Controls: knobs take `cap` (VCS3 colours); menus take `size` and `vw` and may be `cont`;
  enum controls may carry `fmt`; select options take `text`, `x`, `y`, `lamp`.
- Jacks: `labelSize`, `module` and `banana` appear; `hear` may be `null`; Kobol's unmodelled
  inputs carry `signal: null` beside `dest: null`.
- Areas use module `patch`, which the control module list leaves out.
- `EngineParams`: the 2-XM's second voice (`dual.b`) has no `volume`; `chorus.mode` may be `0`;
  `noise.tilt`, `sh.clock`, `trig.auto`, `vca.gain`, `env*.kf/loop/freeze`, Moog `ctl`, `s960`,
  `s962`, `d911a`, `q995` are all in use; `easel.cosc.note` is the complex oscillator's pitch.
  Many fields the prose lists as required have engine defaults and are optional in the type
  (`osc[].pw`, `kbd`, `syncTo`, `noise.color`).
