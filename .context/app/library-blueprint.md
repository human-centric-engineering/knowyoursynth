# The library blueprint

`f-library-blueprint` (§73). What a synth's library of patches and songs should hold, with the Model D as the model.
**Copy the Model D's standard, not its mix.** Copy the mix too and every synth ends up sounding like a Model D. What
makes a library its own is the synth's **brief**, decided before a patch is written.

## The same for every synth

- **Every patch is a lesson**: steps, what each control is doing, and two or more things to try
  ([`sound-specs.md`](./sound-specs.md)).
- **Every patch has something worth playing**, and names no person who did not make that sound
  ([`pattern-library.md`](./pattern-library.md)).
- **Every patch has effects, or a written reason to be dry**, in time and at the same loudness
  ([`patch-effects.md`](./patch-effects.md)).
- **Lanes are playable by hand**, two at most ([`lane-sounds.md`](./lane-sounds.md)).
- **The synth's own effects come first.** Where it has a chorus or a spring, use that, and add from the outboard rack only
  what it lacks.

## Starting targets

The Model D's own shares, as ranges (`TARGETS` in `scripts/app/sounds/brief-kit.ts`). A brief changes any that do not suit
its synth, and says why.

| Share of the library      | Model D, 2026-12-28 | Target  |
| ------------------------- | ------------------- | ------- |
| With effects              | 82%                 | 70–85%  |
| Playing a library pattern | 75%                 | 75–100% |
| Two-part song             | 33%                 | 25–40%  |
| Mod lanes, wheel included | 21%                 | 15–30%  |
| Beginner                  | 24%                 | 20–35%  |
| Advanced                  | 22%                 | 15–30%  |

**Every synth is brought up to these, with at least 150 patches** (`LIBRARY_SIZE`; owner's ruling, 2026-12-28). A library
that already has more keeps them. Decide a small library's new patches from its brief, abilities first, and hold its
shares to the finished 150 and not to what it has today.

## A synth's brief

`scripts/app/sounds/<id>/brief.ts`, typed `Brief`. The owner agrees it before the patches are written. It holds:

1. **Signature abilities**, four to eight: what only this synth does, or does best. Each has at least **three patches and
   one song that would not work on a Model D**. A song is a pattern with two parts or a lane. Each ability has a test
   (`used`) that reads the finished panel and the notes the patch plays (its pattern's, or its riff's where it has none), so
   it is counted and not claimed. Test for the whole ability: oscillator 3 off the keyboard is only a drone until it
   reaches the mod bus.
2. **The mix of sounds** it leans to. The Model D has 54 leads and 4 pads because it plays one note at a time. A
   polysynth is the other way round.
3. **Its own effects**, and **what a player rides on it**, where its lanes belong.
4. **What to leave out**: what it does badly, or what another synth here does better.

**Check each ability against the app, not the brochure.** Read the synth's `toEngine()` and its controls' help. The
Jupiter-8's two halves may hold two sounds on the hardware, but here both play the one panel, so its brief asks for an
arpeggio under a line and not for a bass under a pad.

**A synth with its own sequencer** (the Subharmonicon, the DFAM) is played by that, so its songs are its own sequences
and the pattern, two-part and lane shares do not apply ([`sequencer-synths.md`](./sequencer-synths.md)). **On a modular**
the cables are an ability: a patch whose normal connections would do the same does not count.

## The scorecard

```bash
npx tsx scripts/app/sounds/scorecard.ts tb-303   # one synth against its targets and its brief
npx tsx scripts/app/sounds/scorecard.ts          # a line for every synth
```

It says what is low, high or short. **It is never a gate**: patches written to reach a number are filler. A gap may
be right, and then the brief says why. It cannot hear, so the owner listens to about ten patches of a synth before the
rest of its set is written.

## Bringing a library up to it

1. Write the brief, run the scorecard, and agree both with the owner.
2. Voice the effects for what is there. It changes most for least work.
3. Write songs for the abilities that are short, on patches already in the library where they fit. They go in
   `scripts/app/sounds/<id>/songs.ts`: part A is the patch's own riff, part B is written to answer it, and a lane rides a
   control the patch's lesson names (`riff-songs.ts`). On a synth that plays chords, write part B by the beat with
   `chords` (`A2+E3+C4*4`, a line for each hand) or `rhythm`, the riff's own rhythm on other chords (`jupiter-8/songs.ts`). Add the synth to `TASKS` in `write-songs.ts`, then run
   `npx tsx scripts/app/sounds/write-songs.ts <id>`.
4. Write new patches only for what is still short.
5. Put about ten in front of the owner, then finish the set.

## Every synth, in this order

All 76 other libraries are brought up to the blueprint, each with its own brief. On 2026-12-28 the Model D's was the only
one with effects, two-part songs or lanes. The TB-303 (t-486) and the Jupiter-8 (t-487) go first because they are the two
least like the Model D (the TD-3 goes with the TB-303, and leans on the distortion that one lacks): what they teach corrects this page (t-488) before it is used on the rest, which follow in groups of
like synths. The groups and their tasks are on the Hub, under §73.
