# Behringer MS-1

In the app as `ms-1` (`/synths/ms-1`).

## Committed

| File              | What                            | Copied from                                                                    |
| ----------------- | ------------------------------- | ------------------------------------------------------------------------------ |
| `ms-1.synth.json` | spec, schema 0.13.0             | `~/Documents/Synth Models and raw data/Roland SH-101 and Behringer MS-1/`      |
| `build_ms1.py`    | the script that writes the spec | the same folder; it writes to the path of the machine it was run on (line 488) |

It recreates the Roland SH-101: [`../sh-101`](../sh-101/README.md).

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from the same folder. Never pushed: the repo is public, and the manual and photo are the maker’s copyright.

| File                             | Size   |
| -------------------------------- | ------ |
| `Behringer MS-1 User Manual.pdf` | 0.6 MB |
| `Behringer MS-1.jpg`             | 0.1 MB |

The manual is a web copy of the user guide, as text with few of its pictures. It does not say how large the accent is or how long it lasts.

The photo is of the later MK II, whose GLIDE switch has three positions (OFF, AUTO, ON). The spec and the app are the original MS-1, whose switch is OFF or ON as its manual says. The panel’s layout is taken from the photo.
