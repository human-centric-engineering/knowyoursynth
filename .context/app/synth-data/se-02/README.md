# Roland SE-02

In the app as `se-02` (`/synths/se-02`, t-430). The spec's device id is `roland-se-02`.

## Committed

| File               | What                | Copied from                                                            |
| ------------------ | ------------------- | ---------------------------------------------------------------------- |
| `se-02.synth.json` | spec, schema 0.13.0 | `~/Documents/Synth Models and raw data/Roland SE-02/Roland SE-02.json` |
| `build_se-02.py`   | build script        | `~/Documents/Synth Models and raw data/Roland SE-02/Roland SE-02.py`   |

The spec as copied failed `validate_synth.py`: the `out` module had no outputs, and ports `jack.output` and
`jack.phones` pointed at its input `out.in`. The build script here gives the module outputs `out.main` and
`out.phones` and points the two ports at them; `se-02.synth.json` is that script's output, and differs from the
original only in that module and those two ports. The script still writes to `/mnt/user-data/outputs/`, as the
others here do.

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/Roland SE-02/`. Never pushed: the repo is
public, and the manuals and photo are the maker’s copyright.

| File                          | Size   | Copied from                   |
| ----------------------------- | ------ | ----------------------------- |
| `Roland se-02.jpg`            | 0.2 MB | `Roland se-02.jpg`            |
| `SE-02 Eng 02.pdf`            | 1.0 MB | `SE-02 Eng 02.pdf`            |
| `Roland SE-02 User Guide.pdf` | 2.5 MB | `Roland SE-02 User Guide.pdf` |

The photo is the panel straight on, 1680 × 709: CONTROL, OSCILLATORS, XMOD, MIXER, FILTER / ENVELOPES, LFO and DELAY
across the top, and the mode switch, function and bank buttons, the sixteen step buttons and the display along the
bottom. The rear sockets are not in it. `SE-02 Eng 02.pdf` is the owner's manual (the spec's primary source, a
two-sheet fold-out with no page numbers); the User Guide is Sunshine Jones's unofficial guide, which the spec uses for
the MIDI chart and CC list.
