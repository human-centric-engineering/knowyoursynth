# Powertran Transcendent 2000

In the app as `transcendent-2000` (`/synths/transcendent-2000`).

## Committed

| File                           | What                            | Copied from                                                                    |
| ------------------------------ | ------------------------------- | ------------------------------------------------------------------------------ |
| `transcendent-2000.synth.json` | spec, schema 0.13.0             | `~/Documents/Synth Models and raw data/Powertran Transcendent 2000/`           |
| `build_transcendent_2000.py`   | the script that writes the spec | the same folder; it writes to the path of the machine it was run on (line 375) |

## Local only (`raw/`, git-ignored)

On the owner’s machine, copied from the same folder. Never pushed: the repo is public, and the article and photo are their publishers’ copyright.

| File                                | Size   |
| ----------------------------------- | ------ |
| `Transcendent 2000 Synthesizer.pdf` | 1.7 MB |
| `Transcendent 2000.jpg`             | 0.2 MB |

There is no owner’s manual. The PDF is the construction article from Electronics Today International, July and August 1978: a scan whose panel guide (July, p. 44) is printed sideways. It has the circuit diagrams, and these settle what the text does not:

- **Modulation depths.** The keyboard gives 0.83 V an octave through 46k (18 µA an octave). Against that, the pitch knobs at 10 reach: ADSR about 4.4 octaves (8 V, 100k), slow-oscillator sine ±3.6 semitones (±1.2 V, 220k), square ±0.76 semitone (±1.15 V, 1M), random steps about ±8 semitones (56k).
- **C44**, the random steps’ hold capacitor, is 3n3 in the parts list and 33n on the diagram.
- **AD SWEEP.** The text does not say which side sweeps up. The panel prints ⋀ at the anticlockwise end and ⋁ at the clockwise end, and the app follows them.
- **AD SWEEP’s second gang** offsets the filter as the knob turns. Its size and direction cannot be read off the diagram, so the app leaves it out.
