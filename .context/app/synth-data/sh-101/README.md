# Roland SH-101

In the app as `sh-101` (`/synths/sh-101`).

## Committed

| File                | What                            | Copied from                                                                    |
| ------------------- | ------------------------------- | ------------------------------------------------------------------------------ |
| `sh-101.synth.json` | spec, schema 0.13.0             | `~/Documents/Synth Models and raw data/Roland SH-101 and Behringer MS-1/`      |
| `build_sh101.py`    | the script that writes the spec | the same folder; it writes to the path of the machine it was run on (line 387) |

The Behringer MS-1 recreates it: [`../ms-1`](../ms-1/README.md).

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from the same folder. Never pushed: the repo is public, and the manual and photo are the maker’s copyright.

| File                              | Size   |
| --------------------------------- | ------ |
| `Roland SH-101 Owners Manual.pdf` | 1.3 MB |
| `Roland SH-101.jpg`               | 0.3 MB |

The manual is a scan with an OCR layer, in Japanese and English. Its specifications (p. 56) give the ranges the spec cites: LFO 0.1 to 30 Hz, attack 1.5 ms to 4 s, decay and release 2 ms to 10 s, portamento 0 to 5 s, filter 10 Hz to 20 kHz. It does not give the filter’s slope.
