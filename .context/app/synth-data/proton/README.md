# Behringer PROTON

In the app as `proton` (`/synths/proton`, t-429), on the engine's `proton` path (`lib/app/synths/audio/proton-core.ts`,
t-436). The spec's device id is `behringer-proton`.

## Committed

| File                | What                | Copied from                                                                          |
| ------------------- | ------------------- | ------------------------------------------------------------------------------------ |
| `proton.synth.json` | spec, schema 0.13.0 | `~/Documents/Synth Models and raw data/Behringer Proton/Behringer Proton Synth.json` |
| `build_proton.py`   | build script        | `~/Documents/Synth Models and raw data/Behringer Proton/Build Proton.py`             |

Both are as copied: the script's output is the spec, byte for byte. It still writes to `/mnt/user-data/outputs/`, as
the others here do.

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/Behringer Proton/`. Never pushed: the repo
is public, and the manual and photo are the maker’s copyright.

| File                                      | Size   | Copied from                               |
| ----------------------------------------- | ------ | ----------------------------------------- |
| `BehringerProton.jpg`                     | 0.2 MB | `BehringerProton.jpg`                     |
| `Behringer Proton Synthesizer Manual.pdf` | 1.3 MB | `Behringer Proton Synthesizer Manual.pdf` |

The photo is the panel straight on, 1500 pixels wide, with its 64 jacks at the right. The PDF is the Manuals+
transcription of Behringer's manual, the spec's primary source: it has no page numbers of its own, so the spec cites
section names.
