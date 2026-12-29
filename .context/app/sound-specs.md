# Sound specs

A synth's library sounds (`prisma/seeds/app-knowyoursynth/data/sounds/<id>.json`) are written from
specs, not by hand: `scripts/app/sounds/<id>/sounds.ts` holds them, and
`scripts/app/sounds/lesson-writer.ts` turns them into the lessons the app shows (`f-sound-specs`).
The JSON is an output. Edit the specs and write it again; never edit it by hand.

```bash
npx tsx scripts/app/sounds/write.ts <id>      # write one library (or name none: every one)
#                                             a new synth's first one is made on its definition's version
npm run check:synths -- <id> --compare        # then its audio check, as after any sound change
```

`tests/unit/scripts/app/sounds/generated.test.ts` fails when a library is not what its specs
write: a hand edit, a spec edited without writing again, or a definition change that moves a
readout (a renamed control, a new `fmt`). Writing again is the fix in all three.

## Which synths are written from specs

`scripts/app/sounds/generated.ts` lists them: the Crema (t-347); the CS-80, Deckard's Dream,
MicroFreak, Nymphes, Odyssey, Protein, Sub 37 and TEO-5 (t-348); the SH-09 (t-356); the SH-5 and MS-5, first written as specs (t-358, t-359); the DFAM, EDGE and
Subharmonicon, whose specs are built with kits of their own (t-349); the Model D, Grandmother, Model
15, Poly D and Systems 15, 35 and 55 (t-350); the Jupiter-4, -6 and -8, JP-8080, TB-303 and TD-3 (t-351); the PRO-800, UB-Xa D, DeepMind 12D, Take 5, e7, Super Gemini and minilogue xd (t-352); the 2600, K-2, 2-XM, Neutron, VCS3, Music Easel, 0-COAST and Kobol (t-353); the CAT, PRO-1, WASP Deluxe, Polivoks and Donner B1 (t-354); the Malevolent, Mantis, SYNTRX II, SOLAR 42N and both
Syncussions (t-355); the Minimoog Model D, ported from the Model D's (t-386, below); the D MINI, first written as specs (t-387); the MOTOR Synth MKII, also first written as specs (t-102); the OSCar, likewise (t-273); the Labyrinth, whose specs are built with a kit of its own (`labyrinth/kit.ts`, t-271); and the SE-02 (t-430), Mono Lancet ’15 (t-432), PERfourMER MKII (t-433), PROTON (t-429), Mother-32 (t-418), CRAVE (t-419), the three Dark Energys (t-423, t-424, t-425), the Prophet-5 (t-114), the Sub Phatty (t-427), the Behringer WAVE (t-98), the Matriarch (t-105), the SH-101 (t-274), the MS-1 (t-275), the Transcendent 2000 (t-428), the East Beast (t-421) and the West Pest (t-422), first written as specs. That is every library: the guard also fails for a JSON library in
`prisma/seeds/app-knowyoursynth/data/sounds/` that is not listed, so a new synth's sounds start as specs.

A spec module may also export `PRESETS`: sounds a kit of its own writes, which follow the specs in the
library. The Model D's lane and wheel sounds are these, built by `model-d/lane-library.ts`; its lane
and livelier writers (`model-d/write-*.ts`) write their patterns into the pattern batches, the livelier
writer its composed songs' riffs into the Model D's specs, and both write the library with `write.ts`.
The effects a patch comes with are kept apart from its spec, in `effects.ts`: [`patch-effects.md`](./patch-effects.md).

A synth's specs are its `scripts/app/sounds/<id>/sounds.ts`, which exports `SOUNDS`: written out in
full, as a converted library's are, or put together from a kit, as the DFAM's
(`dfam/manual.ts`, `dfam/designed.ts`) and the Subharmonicon's (`subharmonicon/families.ts`,
`subharmonicon/manual.ts`) are.

A library can also be another's ported: the Minimoog Model D's `SOUNDS` are the Behringer Model D's specs that fit its
panel, mapped by `minimoog-model-d/port.ts` (t-386). The port leaves out a sound that needs MOD DEPTH up (the Minimoog's
depth is its mod wheel), the high-pass mode, cables or the two decay switches set apart, or whose words name any of
them; it maps the ids the two panels name differently and the panel names in the prose. A ported sound plays the
researched pattern its Model D original does: the research batches name both, and `pattern-defaults.json` gives both
the default. A song composed for one Model D sound (t-304) stays that sound's alone, so its Minimoog copy keeps its own
riff, which is that song's first loop. Edit the Model D's specs, then write both libraries.

A sound left out only because its modulation is always on can come over with it on the mod wheel:
`minimoog-model-d/wheel-ports.ts` (t-489) gives 45 of them a rewritten explanation and modulation step, a new riff, and a
song whose lane is the wheel, and puts the rest of the panel through the same port. Its own sounds are in `left-hand.ts`
and `two-hands.ts`.

Where two panels have too little in common for a port, a patch can be carried over by hand. The D MINI's `carried.ts`
(t-510) does that for 51 of the Model D's: each keeps its id, credit and tempo, and all but a few their name and riff,
while the explanation, steps and tweaks are written for the D MINI (one waveform, one contour, no glide). They share the
researched patterns on the same terms as a port. An edit to a Model D sound's name, credit, tempo or riff reaches the
D MINI's copy, so write both libraries; its panel does not. The D MINI's own sounds are in `sounds.ts` (the first
fourteen), `own.ts`, `lines.ts` and `textures.ts`.

## What a spec says, and what the writer adds

A `SoundSpec` is a sound with its `phrase` as `bpm`, `riff` and `loop` (left out: it loops), and
each step a `StepSpec`. The step says why and what to listen for. The writer adds every readout
from the definition, at that step's panel, so the lesson and the panel cannot disagree:

| Spec field  | In the step's text                                                       |
| ----------- | ------------------------------------------------------------------------ |
| `why`       | The first line, the intro. Left out when empty.                          |
| `unplug`    | `- Unplug <jack> from <jack>`, by the jacks' names.                      |
| `set`       | `- <name> <position> · <what fmt shows>`, one per control, in its order. |
| `notes[id]` | After that control's readout: `- CUTOFF 3.5 · 224 Hz: dark at rest`.     |
| `cables`    | `- Patch <jack> to <jack>`.                                              |
| `listen`    | `- Listen for: …`, last. No line when left out.                          |

The rules of the readout:

- A panel-mode control (`ui: true`, such as the Crema's envelope page) is printed too: it changes
  what the panel shows, not the sound, but the hand must press it to set the step (`Texture envelope
edited Amp Env`).
- A readout whose `fmt` only ever repeats the position, across the knob's range (`8.0`, `+5.0`),
  is printed once (`Volume 8`). One that shows another unit prints it every time.
- A note is for a control the step sets. One for any other control is refused.
- The position is printed as the panel prints it: to two places, a negative one with a true minus
  (`−35`). What follows it is the control's `fmt` as the panel shows it, its signs included. An on/off control (`bool`) is `on` or `off` when it is a switch (slide, rocker,
  toggle) and `lit` or `off` when it is a button, which lights; a switch with named positions (`enum`)
  prints its position's label (`CHORUS On`). A knob either side of zero whose readout is only its
  position keeps its plus (`EG AMT +3.5`); beside a `fmt` the `fmt` carries the sign
  (`DETUNE 0.5 · +0.1 st`), as on the panel.
- A control whose name does not say how to find it on the panel can give a `panelHint`, printed in the
  name's brackets: what the panel prints for it (the Polivoks's Russian, `Amplifier after-sound
(release, ПОСЛЕЗВУЧ.)`) or where it sits (the CAT's `Filter mod source (envelope, right switch)`).
  Only the readout and the converter read it; the app's names stay as they are.

New sounds can be written straight into a synth's `sounds.ts`, or in a kit of helpers beside it, as
DFAM's and Subharmonicon's are (`.context/app/sequencer-synths.md`).

The specs are type-checked as their own project: `scripts/app/sounds/` and
`tests/unit/scripts/app/sounds/` each have a `tsconfig.json`, the root one leaves them out, and
`npm run type-check` runs all three. Together they were too big for one `tsc` under the heap cap
(divergence ledger row 18).

## Converting a library written as JSON

Every library is converted (t-355). For a library that arrives as JSON (from an upstream or an older branch), once:

```bash
npx tsx scripts/app/sounds/convert-synth.ts <id> <task>   # writes scripts/app/sounds/<id>/sounds.ts
```

Then add the synth to `generated.ts`, write its library, and read the diff. The converter
(`scripts/app/sounds/convert.ts`) splits each step's text into what the writer keeps and what it
writes again:

- The intro is the lines before the first `- ` line; the last line, if it is `- Listen for: …`,
  is `listen`.
- Each readout line's note is what follows its first `: ` that ends a word (`MIX I 50 : II 50: both`
  splits after `II 50`). The line is pinned to a control in order: each control the step sets takes
  the next line that names it (by its name, label or id as whole words, the longest first), else an earlier line
  that does (the hand text's order is not always the step's), or else the line the control before
  it took. A line's note goes on the last control the line names, never on one
  only carried onto it. A `: ` followed by a number is a readout's own (`Ratio: 3/2`), not a note.
- Cable lines (`- Patch`, `- Unplug`, or a line naming both ends of one of the step's cables) are
  written again. Their note is kept, except the cable list after `- Unplug (Default patch):`,
  which the writer prints again.

Nothing written by hand is dropped. Text it cannot pin to a control (prose between readouts, a
readout of a control the step does not set, a position a set switch does not end on, such as the
Mantis's `CONTROL Osc1 Pitch` before its `CONTROL Osc2 Pitch`, a cable's note) goes into the intro, and the command
prints each piece so the conversion can be read. So does any line, readout or cable, holding words
the writer will not print again: words that are none of its controls' or jacks' names, their
options, or the writer's own readout for them (`- CUTOFF 3.5 (dark at rest)`, `- Patch A to B, so
the LFO opens it`). A line that is exactly a control's readout is that readout, even when it also
names a cable's ends. A label several controls share (both Syncussion channels' `SWEEP`) is told apart by the
section the line gives it (`CH 2 SWEEP`); a bracketed figure the readout replaces (`TUNE 6 (about
5 Hz)`) is not kept, so read the diff where it and the readout disagree. The readouts that change are the lessons coming
into line with their definitions; a PR that converts a library summarises them by kind. The
converter refuses to overwrite a spec file: after conversion the specs are the source.
