# The synth check baseline

One JSON file per synth: a fingerprint of every sound in the prototype's library, rendered
through the prototype's own DSP. It is the safety net for the port (D3). While an engine,
library or synth file is transliterated, the ported code must reproduce these numbers.

## What a fingerprint is

Each sound plays its phrase for 3 s at 48 kHz. `Math.random` is reset to the same seed before
every sound, so a sound's numbers depend only on its own settings, not on run order or on
which sounds were selected.

The engine draws from that one sequence for everything random: each voice's LFO phases, noise,
sample and hold. So an engine change that adds a draw moves every draw after it and changes
sounds that never use the new feature. A draw for a new feature belongs behind the params that
turn it on (t-138: a third LFO's phase, drawn for every poly voice, moved twelve synths). After
any engine change, run `--compare` on every synth, not just the one the change was for.

| Field    | What it is                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------ |
| `peak`   | largest absolute sample                                                                          |
| `rms`    | loudness over the whole 3 s                                                                      |
| `win`    | loudness of each 0.5 s window, which shows the envelope and the phrase                           |
| `bright` | zero crossings as Hz at 0.05 s and at 1 s, a rough brightness                                    |
| `bands`  | share of energy in nine octave bands (below 63 Hz up to above 8 kHz), in dB, over four frames    |
| `hash`   | FNV-1a over the raw samples. It separates an exact match from one that only agrees when rounded. |

`--compare` fails on any difference in the rounded fields. A different `hash` with equal
fields is reported but does not fail: the samples moved below the fingerprint's precision.

## Commands

Run these from `prototype/`:

```bash
node check.mjs --compare                 # every synth against its baseline, one process per synth
node check.mjs model-d --compare         # one synth
node check.mjs model-d funk --compare    # only sounds whose id contains "funk"
node check.mjs --write-baseline          # re-record every file (only when a sound is meant to change)
```

`--seed=N` changes the seed, and a baseline recorded with another seed refuses to compare.
`--jobs=N` caps the number of processes.

A full run renders 1,086 sounds (at the time of recording). On one core that takes about half
an hour, so the check runs one process per synth, as many at a time as there are cores: 621 s
on eight. It is not part of CI.

## Checking the ported engine

`npm run check:synths` is the same check run through the app's ported engine
(`lib/app/synths/audio/`) and libraries, from the repo root:

```bash
npm run check:synths -- --compare              # every synth
npm run check:synths -- model-d --compare      # one synth
npm run check:synths -- model-d funk --compare # only sounds whose id contains "funk"
```

A run of every synth renders half as many synths at once as the machine has cores, and never more than four, so it
leaves the machine usable; `--jobs=N` changes that.

For a ported synth it reads these files and never writes them, and under
`--compare` a different `hash` is an error, not a note: the port has to be exact. Until the
definitions are ported (m1) it takes them from the prototype's source, bundled when it runs.
It skips the limits (m2) and databank (b1) checks. A full `--compare` run: 1,086 sounds, every
one identical, 260 s on eight processes.

## Family maps

Before it renders anything, `check:synths` checks the maps that carry a panel between the members
of a synth family (`lib/app/synths/families/`, t-319), once, in the process that starts the
others. It runs on a one-synth run too. A problem fails the run, printed as `ERR family: …`:

- **Every id a map names exists on its side**: a control or jack it renames on the member it
  comes from, what it renames it to on the member it goes to, every option it renames, and every
  `lacks` pattern, which must name something the one member has and the other lacks.
- **Every family the seed data holds has a link each way** between each pair of its modelled
  members.
- **A round trip keeps what carried.** Each control at its ends, its default and each option, the
  member's init, its Default patch and every library sound go across and back. Each value that
  carried unchanged (not dropped, not clamped, not a lossy option) must come back as it was, and
  so must each cable. And every rename is undone the other way, whether or not a sound uses it.
- **A library sound lands as a sound.** Each one, translated onto another member, passes
  `validateSound` there.

## A synth with no prototype

A synth written straight into the app (listed in `scripts/native-synths.ts`, the Donner B1
first) has no prototype rendering to reproduce. Its first baseline is recorded from its own
definition and seed sounds, once:

```bash
npm run check:synths -- donner-b1 --write-baseline
```

It records one native synth at a time, never a ported one, and never over an existing file.
From then on the native synth is held to its baseline exactly as a ported one is.

**Re-record only on purpose.** A baseline rewritten to make a port pass loses the only thing
that would have shown that the port changed a sound.

## Adding sounds to a synth

A synth whose library gains sounds, ported or native, keeps its baseline and adds to it:

```bash
npm run check:synths -- model-d --add-sounds
```

This is `--compare` for one synth, except that a sound missing from the baseline is recorded
instead of failing. Every sound already recorded must still match, or nothing is written, and no
recorded entry is ever rewritten, so the diff is additions only. A ported synth's added entries
are the app's own rendering: the prototype never had those sounds. That also means
`node check.mjs <synth> --compare` in `prototype/` reports them as "in the baseline but no
longer in the library". The prototype is frozen and the app's check is the one that counts.

## Sounds that play an arpeggio (t-448)

The prototype let every arpeggio note run on to the next step, whatever its gate said. The app
lets each go at its gate, so the entries of the library sounds with the arpeggiator on were
re-recorded from the app's engine. `node check.mjs --compare` in `prototype/` reports them as
different, as it should. 78 were recorded again in t-506, when their rates and tempos were made to
match.

## Sounds re-recorded after an engine change (t-514)

Two December 2026 engine changes moved sounds on purpose without re-recording them. Only the entries
that had moved were rewritten, from the app's engine:

- **t-388**: a poly voice made on its first note now gets its unison detune. Before, it played
  undetuned until a setting changed, in the prototype too, so `node check.mjs --compare` in
  `prototype/` reports the DeepMind 12D's 14 sounds as different, as it should. Also three on the
  minilogue xd and two on the Nymphes.
- **t-392**: a layer turned right down is not run, so it no longer draws from the random sequence
  the others share. Fifteen of the MOTOR Synth's sounds take different draws; nothing else in them
  changed.
