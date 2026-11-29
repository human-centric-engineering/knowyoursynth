# Waldorf Crema

In the app as `crema` (`/synths/crema`).

## Committed

| File               | What                | Copied from                                                                    |
| ------------------ | ------------------- | ------------------------------------------------------------------------------ |
| `crema.synth.json` | spec, schema 0.13.0 | `~/Documents/Synth Models and raw data/Waldorf Crema/Waldorf Crema Synth.json` |
| `build_waldorf.py` | build script        | `~/Documents/Synth Models and raw data/Waldorf Crema/Waldorf Protein Crema.py` |

The build script writes both Waldorfs' specs, the Protein's and the Crema's, which share one hardware platform. It is
the same file as [`../protein/build_waldorf.py`](../protein/README.md).

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/Waldorf Crema/`. Never pushed: the repo is
public, and the manual and image are the maker’s copyright.

| File                            | Size   | Copied from                     |
| ------------------------------- | ------ | ------------------------------- |
| `WaldorfCrema.jpg`              | 47 KB  | `WaldorfCrema.jpg`              |
| `Waldorf Crema User Manual.pdf` | 7.2 MB | `Waldorf Crema User Manual.pdf` |

The image is a square-on render of the panel from above, 1500 × 844, on an orange ground, with the beige base along the
front. The definition measures positions on it one pixel to a view unit, and draws the display larger than the
hardware's so its pages can be read. The PDF is the Crema Manual 1.00 (Rev. 1, October 2026, 61 pages), which the spec
cites. Of the 17 wavetables it names only the first and last (Poly Saw and Vibes); reviews name eight more (Square, Organ
1–3, Resonant, Mallet, Bellish, Add Harm), so seven are numbered in the app. It gives no envelope times or effect ranges.
