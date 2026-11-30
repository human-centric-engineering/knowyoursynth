# Behringer MS-5

In the app as `ms-5` (`/synths/ms-5`).

## Committed

| File              | What                | Copied from                                                                                  |
| ----------------- | ------------------- | -------------------------------------------------------------------------------------------- |
| `ms-5.synth.json` | spec, schema 0.13.0 | `~/Documents/Synth Models and raw data/Behringer MS-5 Roland SH-5/Behringer MS-5 Synth.json` |

The build script is committed once, with the Roland SH-5's spec (`../sh-5/build_sh5_ms5.py`): it writes both specs,
the SH-5's and this one, since the MS-5 reproduces the SH-5's circuit and the two share their ids. `validate_synth.py`
reports four referential errors here: the stereo and phones jacks attached to the panning stage's input node, as the
spec's `modelling_gaps` says it models the outputs, and MIDI THRU attached to MIDI IN's node. The spec is committed as
written.

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/Behringer MS-5 Roland SH-5/`. Never pushed:
the repo is public, and the guides and photo are the maker’s copyright.

| File                        | Size   | Copied from                 |
| --------------------------- | ------ | --------------------------- |
| `Behringer MS-5.jpg`        | 151 KB | `Behringer MS-5.jpg`        |
| `Behringer MS-5 Manual.pdf` | 3.6 MB | `Behringer MS-5 Manual.pdf` |
| `MS-5 behringer.pdf`        | 350 KB | `MS-5 behringer.pdf`        |

The photo is the instrument from above, 1500 × 863, on white. The definition measures the faceplate on it one photo pixel to a
view unit and draws the controllers, which sit beside the keys, to the left of the faceplate. `Behringer MS-5 Manual.pdf`
is the multilingual Quick Start Guide (V 0.0, 2023), which the spec cites: its English controls list is on pages 16 and
17, its specifications on page 40. `MS-5 behringer.pdf` is a six-page summary from manuals.plus, which the spec lists
and finds adds nothing technical.
