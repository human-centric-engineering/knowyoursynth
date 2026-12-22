# Vermona PERfourMER MKII

In the app as `perfourmer-mk2` (`/synths/perfourmer-mk2`, t-433), on the engine's `channels` (t-435). The spec's device
id is `vermona-perfourmer-mk2`.

## Committed

| File                        | What                | Copied from                                                                                         |
| --------------------------- | ------------------- | --------------------------------------------------------------------------------------------------- |
| `perfourmer-mk2.synth.json` | spec, schema 0.13.0 | `~/Documents/Synth Models and raw data/Veroma Perfourmer KMii/Vermona Perfourmer MK2 Synth.json`    |
| `build_perfourmer-mk2.py`   | build script        | `~/Documents/Synth Models and raw data/Veroma Perfourmer KMii/Veroma Perfourma MkII Synth Model.py` |

Both are as copied. The script still writes to `/mnt/user-data/outputs/`, as the others here do.

## Where the app departs from the spec

- **LFO INT (VCO).** The spec has pitch (FRQ) to the right of centre and pulse width (PWM) to the left, from the
  guide's text (page 33). The panel prints them the other way round, FRQ left and PWM right, in the photo and in the
  guide's own Figure 2, and the same paragraph puts the muting “above the 3-o'clock-position”, which is on the right.
  The app follows the panel. The spec's `pwm_breakup` patch has `ch1.vco_lfo_int` at −4 for this: it is +4 here.
- **WAVE.** The spec's `off` position is printed OFF in the guide's figure and EXT on the panel in the photo; the app
  prints EXT.

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/Veroma Perfourmer KMii/`. Never pushed: the repo is public, and the manual and photo are the
maker’s copyright.

| File                     | Size   | Copied from              |
| ------------------------ | ------ | ------------------------ |
| `Perfourmer mkii.jpg`    | 0.6 MB | `Perfourmer mkii.jpg`    |
| `Vermona Perfourmer.pdf` | 1.0 MB | `Vermona Perfourmer.pdf` |

The photo is the panel straight on, the four channels in rows with the programmer section at the right. The PDF is the
User Guide's English section, the spec's primary source.
