# Waldorf Protein

In the app as `protein` (`/synths/protein`).

## Committed

| File                 | What                | Copied from                                                                        |
| -------------------- | ------------------- | ---------------------------------------------------------------------------------- |
| `protein.synth.json` | spec, schema 0.13.0 | `~/Documents/Synth Models and raw data/Waldorf Protein/Waldorf Protein Synth.json` |
| `build_waldorf.py`   | build script        | `~/Documents/Synth Models and raw data/Waldorf Crema/Waldorf Protein Crema.py`     |

The build script writes both Waldorfs' specs, the Protein's and the Crema's, which share one hardware platform.

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/Waldorf Protein/`. Never pushed: the repo
is public, and the manual and photo are the maker’s copyright.

| File                              | Size   | Copied from                       |
| --------------------------------- | ------ | --------------------------------- |
| `WaldorfProtein.jpg`              | 1.3 MB | `WaldorfProtein.jpg`              |
| `Waldorf Protein User Manual.pdf` | 4.5 MB | `Waldorf Protein User Manual.pdf` |

The photo is the panel from above, 1920 × 1080, held in a hand over a wooden table, with the blue base along the front.
The definition measures positions on it one pixel to a view unit, and draws the display larger than the hardware's so
its menu pages can be read. The PDF is the User Manual v1.0 (Rev. 1, November 2025, 69 pages), which the spec cites. It
predates firmware 1.0.1 and 1.0.2, so the 12 dB filter slope, Dirt's Ring and the fixed-pitch oscillators are taken from
the release notes the spec lists.
