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
- **Part B holds its notes as long as they are written** (`heldThrough` in `riff-songs.ts`) where the riff mixes short
  notes and long: left to itself, part B takes the riff's usual length, and its long notes are cut to silence.
- **The synth's own effects come first.** Where it has a chorus or a spring, use that, and add from the outboard rack only
  what it lacks. Such a synth wants far fewer patches on the rack than the target below: 15–45% (owner's ruling,
  2026-12-31), set in its brief. The scorecard counts both, and says how many patches have either.

## Starting targets

The shares of the first four libraries brought up to it, as ranges (`TARGETS` in `scripts/app/sounds/brief-kit.ts`). A
brief changes any that do not suit its synth, and says why.

| Share of the library      | Model D | TB-303 | TD-3 | Jupiter-8 | Target  |
| ------------------------- | ------- | ------ | ---- | --------- | ------- |
| With effects              | 82%     | 80%    | 76%  | 84%       | 70–85%  |
| Playing a library pattern | 75%     | 76%    | 76%  | 80%       | 75–100% |
| Two-part song             | 33%     | 56%    | 59%  | 57%       | 25–60%  |
| Mod lanes, wheel included | 21%     | 39%    | 31%  | 30%       | 15–40%  |
| Beginner                  | 24%     | 25%    | 20%  | 21%       | 20–35%  |
| Advanced                  | 22%     | 15%    | 17%  | 16%       | 15–30%  |
| Plain chords              | 0%      | 0%     | 0%   | 15%       | 0–15%   |

Two-part songs and lanes started at the Model D's 25–40% and 15–30%. All three synths after it went past the first, with
short riffs that wanted a part B, and two went past the second.

**Every synth is brought up to these, with at least 150 patches** (`LIBRARY_SIZE`; owner's ruling, 2026-12-28), unless its brief gives another `size`: the D MINI's is 100 (owner's ruling, 2026-12-29). A library
that already has more keeps them. Decide a small library's new patches from its brief, abilities first, and hold its
shares to the finished 150 and not to what it has today.

## Not boring

The Jupiter-8 met every target the first time and the owner still found some of it "a bit boring and not very
imaginative" (t-487). 29% of it was one thing: slow block chords, nothing else moving. The big
libraries of the other chord synths have between 10% and 23%. Rewrite those riffs before voicing or writing songs: a
song's part A is the riff.

**The scorecard counts these as plain chords, and lists them**: three notes or more struck together every time, two beats
or more apart, in every part, with no arpeggiator running. Keep a few, where the lesson is the sound of one held chord.
For the rest, choose what suits the sound, and not the same one each time:

- a tune over the chords, or a bass that moves under them;
- voices that enter one at a time, or lines that move against each other;
- chords off the beat, or in a rhythm;
- gaps, so a release, an echo or a dead stop is heard;
- a split, with an arpeggio under a held line.

Rewriting twenty-four patches brought the Jupiter-8 down to 15%. The count reads notes and cannot hear a dull tune. That is the owner's listen.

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
2. Rewrite the plain riffs, and check each lesson against `toEngine()`: on the Jupiter-8 seven patches did not do what
   their lesson said, among them "slow" attacks set low on a knob whose curve is not even.
3. Voice the effects for what is there. It changes most for least work.
4. Put about ten in front of the owner **now**, plain ones included. On the Jupiter-8 the listen came last, and
   twenty-five patches were done twice.
5. Write songs for the abilities that are short, on patches already in the library where they fit. They go in
   `scripts/app/sounds/<id>/songs.ts`: part A is the patch's own riff, part B is written to answer it, and a lane rides a
   control the patch's lesson names (`riff-songs.ts`). On a synth that plays chords, write part B by the beat with
   `chords` (`A2+E3+C4*4`, a line for each hand) or `rhythm`, the riff's own rhythm on other chords
   (`jupiter-8/songs.ts`). Add the synth to `TASKS` in `write-songs.ts`, then run
   `npx tsx scripts/app/sounds/write-songs.ts <id>`.
6. Write new patches only for what is still short, and up to 150.

## What goes wrong

- **An arpeggiator keeps its own time.** Set its rate to the tempo of the pattern the patch opens with, to a hundredth of
  the knob: over held chords it never starts again, so a small error adds up. Where the rate can't be set that close, set
  the pattern's tempo. Move any echo timed to the old one. Give it chords: over a sequence of single notes it breaks up
  what is already broken up. `tests/unit/scripts/app/sounds/arpeggio-tempo.test.ts` checks every synth with an
  arpeggiator, and lists the few patches meant to run free or to be given one key, each with its reason.
- **A patch named after a record has to play that record's part**, with the drums it would have. Listen to all of it
  together: each piece can be right and the whole not hang together.
- **A riff ends on the beat its last note reaches.** A last chord cut short makes an odd-length loop. Thirteen of the Poly
  D's did, at 5, 7 or 14 beats: check the lengths before writing songs, since part B has to match.
- **A patch whose modulation waits on the wheel is silent about it in the render**, which keeps the wheel down. Render it
  with the wheel up before believing its lesson.
- **A chord patch's notes may ring over each other.** Do not cut them short as if they were slides.

## Every synth, in this order

All 76 other libraries are brought up to the blueprint, each with its own brief. The TB-303 and TD-3 (t-486) and the
Jupiter-8 (t-487) are done, and this page is corrected from them (t-488). The Minimoog Model D (t-489), the D MINI (t-510), the
Poly D (t-507), the Jupiter-4 (t-490), the Jupiter-6 (t-511), the Pro-800 and Take 5 (t-517), the Donner B1 (t-519),
Poly D (t-507), the Jupiter-4 (t-490), the Jupiter-6 (t-511), the Pro-800 and Take 5 (t-517), the Donner B1 (t-519),
the Pro-1 (t-495), the SH-101 (t-520), the SH-09 (t-522), the MS-1 (t-521) and the SH-5 (t-523) are done since. The rest
follow in groups of like synths, on the Hub under §73.

**One synth is one PR**, sized L, so the owner can listen to each as it lands. Two share a PR, sized XL, only where
one's patches carry over to the other, as the TB-303's did to the TD-3. A group is split into those tasks when it is
reached. Measure a synth by how many patches it lacks: at 150 already, the work is effects, eighty to ninety-five songs
and about fourteen new patches. Thirty-seven libraries have fewer than thirty, and there the patches are most of the work.
