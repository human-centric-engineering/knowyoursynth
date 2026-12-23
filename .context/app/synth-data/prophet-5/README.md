# Sequential Circuits Prophet-5 (Model 1000), Revision 3.3

In the app as `prophet-5` (`/synths/prophet-5`).

## Committed

| File                   | What                | Copied from                                                          |
| ---------------------- | ------------------- | -------------------------------------------------------------------- |
| `prophet-5.synth.json` | spec, schema 0.12.0 | `synths-modeller-pack/sequential-circuits-prophet-5-rev3_synth.json` |
| `build_prophet5.py`    | build script        | `synths-modeller-pack/build_prophet5.py`                             |

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from `~/Documents/Synth Models and raw data/`. Never pushed: the
repo is public, and the manuals and photos are the makers’ copyright.

| File                           | Size   | Copied from                    |
| ------------------------------ | ------ | ------------------------------ |
| `Prophet-5 Owner's Manual.pdf` | 2.3 MB | `Prophet-5 Owner's Manual.pdf` |
| `Rev3.jpg`                     | 0.2 MB | `Prophet 5 Rev 3/Rev3.jpg`     |

## What the spec leaves out

The manual's factory programs (section 8, PDF pages 51 to 88) are drawings of the panel with a short note each, so the
spec does not have them. The app's sounds take their settings from those drawings.

Two of the manual's own statements about a dial do not match the panel or its drawings, and the definition follows the
latter (`lib/app/synths/defs/prophet-5.ts` says how):

- **FREQUENCY**: the text gives four octaves, and so does the spec. The program drawings run to five, at 10 (program 5-1).
- **SOURCE MIX**: the text gives 0 to 10. The panel prints 5 at either end and 0 in the middle.
