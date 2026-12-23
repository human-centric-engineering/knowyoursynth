# Moog Sub Phatty

In the app as `sub-phatty` (`/synths/sub-phatty`).

## Committed

| File                    | What                            | Copied from                                                                |
| ----------------------- | ------------------------------- | -------------------------------------------------------------------------- |
| `sub-phatty.synth.json` | spec, schema 0.13.0             | written by the script here                                                 |
| `build_sub-phatty.py`   | the script that writes the spec | `~/Documents/Synth Models and raw data/Moog Sub Phatty/Moog Sub Phatty.py` |

The script differs from the owner’s copy in one place. There the two output sockets sat on `out.in`, an input, which `validate_synth.py` refuses. Here the output module has two outputs, `out.main` and `out.phones`, and each socket sits on its own, as in the Sub 37’s and Minimoog’s specs.

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/Moog Sub Phatty/`. Never pushed: the repo is public, and the manual and photo are the maker’s copyright.

| File                    | Size   | Copied from             |
| ----------------------- | ------ | ----------------------- |
| `Sub Phatty Manual.pdf` | 3.8 MB | `Sub Phatty Manual.pdf` |
| `Moog Sub Phatty.jpg`   | 0.5 MB | `Moog Sub Phatty.jpg`   |

The PDF is the User’s Manual (2013), 44 pages. The photo is the keyboard from above, 1200 × 781; the definition measures the panel on it, squares up its slight lean and triples its pixels into view units.
