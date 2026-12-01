# Roland SH-5

In the app as `sh-5` (`/synths/sh-5`).

## Committed

| File               | What                                       | Copied from                                                                                   |
| ------------------ | ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `sh-5.synth.json`  | spec, schema 0.13.0                        | `~/Documents/Synth Models and raw data/Behringer MS-5 Roland SH-5/Roland SH-5 Synth.json`     |
| `build_sh5_ms5.py` | build script, for this spec and the MS-5's | `~/Documents/Synth Models and raw data/Behringer MS-5 Roland SH-5/Roland SH-5 Synth Model.py` |

The build script writes both specs, this one and the Behringer MS-5's (`../ms-5/`), from one build that switches on
`kind`, since the MS-5 reproduces the SH-5's circuit: the two share their ids. `validate_synth.py` reports four
referential errors here, the stereo, mono and phones jacks attached to the panning stage's input node. The spec's own
`modelling_gaps` says that is how it models the outputs (panning is a parameter), so the spec is committed as written.

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/Behringer MS-5 Roland SH-5/`. Never pushed:
the repo is public, and the manual and photo are the maker’s and the photographer’s copyright.

| File                       | Size   | Copied from                |
| -------------------------- | ------ | -------------------------- |
| `Roland SH5 Top Angle.jpg` | 307 KB | `Roland SH5 Top Angle.jpg` |
| `SH-5 Owner's Manual.pdf`  | 7.6 MB | `SH-5 Owner's Manual.pdf`  |

The photo is the instrument from the front and a little above, 2048 × 1365, on white. The definition measures the
faceplate on it one photo pixel to a view unit, its perspective taken as square, and draws the controllers, which sit
beside the keys, to the left of the faceplate. The PDF is the English owner’s guide (January 1976, 18 pages, scanned
pictures with no text layer), which the spec cites. Page 3 draws the back panel, which gives the sockets’ order; its 15
application examples and 9 sample sounds are panel drawings, whose settings the app’s sounds follow where they can be
read.
