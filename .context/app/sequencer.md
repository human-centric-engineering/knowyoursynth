# The pattern sequencer

One sequencer works on every synth. You edit a riff step by step, starting from any riff in the library, and play it
on whichever synth is open (`f-step-sequencer`, §21). This page covers the pattern model under it
(`lib/app/sequencer/`, t-78), the engine's pattern player (t-79) and the module on the synth page
(`components/app/sequencer/`, t-80). Saving (t-81), mod lanes (t-82), sharing (t-83), playing into it (t-86) and the sequencer synths' own buttons (t-85)
each have their section here.
The tutor reading and writing patterns (t-84) is in [`tutor.md`](./tutor.md#patterns).

## Riffs and patterns

A library riff is a `Phrase` (`lib/app/synths/contract.ts`): a tempo, whether it loops, and a list of notes
`[beat, midiNote, lengthBeats, velocity?]`. The engine plays it as written. Its loop length is the last note's end,
rounded up to a whole beat (`phraseBeats`).

A `Pattern` (`pattern.ts`) is the same music on a grid of steps, plus what a modular sequencer adds. It is versioned
(`PATTERN_VERSION`). A change that an older pattern can't be read as ships a mapping, as sounds do (D1).

| Level   | Fields                                                                                                                                                           |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pattern | `bpm` 20–300, `stepSize` (`1/8`, `1/8t`, `1/16`, `1/16t`, `1/32`), `loop`, `direction`, `swing` 50–75, `transpose` ±48, `root`, `scale`, `parts` (A, B), `chain` |
| Part    | `steps`: 1–128, and every part has the same number                                                                                                               |
| Step    | `on`, `notes` (0–6: none is a rest, several a chord), `accent`, `slide`, `ratchet` 1–4, `probability` 0–1, `condition`, `mod` (mod lanes' values)                |
| Note    | `note` 0–127, `gate` in steps up to 256 (past 1 it ties over), `velocity` 0–1, `nudge` 0 to just under 1 step                                                    |

Gate, velocity and nudge belong to the note, not the step. The library's chords aren't always struck or let go
together, and a pattern has to hold them exactly.

`PatternSchema` is strict. An unknown field, a part of another length, a chain naming a missing part, or any value out
of range is refused, never clamped. A pattern that passes it always compiles.

## Importing a riff

`importPhrase` (`import.ts`) changes no note. Here is what the library holds, measured at t-78:

- 1,071 riffs, 214 with chords of 2 to 5 notes
- 2 to 32 beats long
- about 100 notes off the sixteenth grid: triplets at x.67, flams and pushes at x.1 or x.9
- lengths of any size

The import:

1. Picks the step size that puts the fewest starts off the grid and still fits in 128 steps. A tie goes to `1/16`,
   then `1/8t`, `1/16t`, `1/8`, `1/32`. A start within a millionth of a step of a boundary counts as on it. Riffs are
   decimals, so 0.67 beats is not exactly 2/3.
2. Makes the pattern `phraseBeats × steps per beat` long, so it loops where the engine looped the riff.
3. Puts each note on the step it starts in, with the remainder as its `nudge`, its length as `gate` in steps, and its
   velocity only if the riff gave one.

The result is one part, forward, straight, chromatic, at the riff's tempo. Two kinds of riff are refused
(`RangeError`) rather than changed:

- one too long for any step size
- one transposed by part of a semitone or by more than 48

None in the library are either, and no library sound sets a transpose at all. A note can be held for up to 256 steps,
so a note that runs past the riff's last beat still imports.

`tests/unit/lib/app/sequencer/import.test.ts` holds it to that. Every seeded riff, imported and compiled for loop 0,
gives back the riff's own notes (starts and lengths to a millionth of a beat) and its loop length.

## Compiling a loop

`compileLoop(pattern, { loop, rng, fill?, from? })` (`compile.ts`) returns one pass through the pattern:

- `notes`: as `PhraseNote`s in beats from the loop's start
- `beats`: every step's length, played or not
- `to`: where a Brownian walk stopped

A pattern with probability, conditions or a random direction differs from loop to loop. So the page compiles each loop
before it plays, and the engine swaps it in at the boundary (t-79). The page passes `Math.random` as `rng`; tests pass
`seededRng(seed)`, which repeats.

The rules, in the order they apply, for each slot of the loop:

1. **Part.** `chain[loop % chain.length]`, so `[0, 0, 0, 1]` plays AAAB.
2. **Direction picks the step for the slot.**
   - `forward`, and `reverse`.
   - `pendulum`: forward on even loops, back on odd ones. Each end plays twice in a row, once per pass.
   - `random`: any step, drawn per slot.
   - `brownian`: from the step before, half the time on, a quarter staying, a quarter back, wrapping round. It starts on
     step 1 and carries on from `from` the next loop.
3. **Whether it plays.** A step plays when it is on, has notes, and its `condition` holds. Loops count from 1 here:
   - `ab` plays on loop A of every B.
   - `first`, `notFirst`.
   - `fill` and `notFill` read `fill`.

   Then `probability`, which draws from `rng` only when it is below 1. A pattern with no probability below 1, and a
   direction other than `random` or `brownian`, never touches `rng`.

4. **Each note:**
   1. Transpose, then snap to the nearest note of `scale` from `root` (a tie goes down). A note past either end of
      MIDI takes the scale's last note inside it, not a clamped one that may be off the scale (`placeNote`).
   2. Ratchet: _r_ even hits inside the step, each `min(gate, 1) / r` long.
   3. Nudge, as a share of each hit.
   4. Swing moves odd slots later by `(swing / 50 − 1)` steps: half a step at 75.
   5. A slide holds the last hit until 0.05 steps past the start of the next slot, swung or not, so a mono voice
      glides.
   6. An accent sets the velocity to 1. Otherwise the note keeps its own velocity or none, and the engine's default
      0.85 applies.

Notes come out sorted by start, then by pitch.

## Tools

`tools.ts` holds the tools. Each takes steps (or a pattern) and returns new ones without changing its input, so the
page's Undo is a stack of what they return.

- `euclid` and `euclidFill`: Bjorklund's algorithm, starting on a hit. `euclidFill` turns steps on and off without
  dropping their notes.
  - Most rhythms come out as Toussaint's tables write them: 3 in 8 is `x..x..x.`.
  - A few come out as another rotation of the same rhythm: 4 in 7 is `x.x.x.x` where the tables write `x.xx.x.`.
    `rotate` reaches the tables' form.
- `rotateSteps` and `reverseSteps`.
- `shiftOctave` keeps a note pushed past either end of MIDI an octave inside it, so it stays on the scale.
  `shiftDegree` and `moveByDegree` put a note on the scale first, then move along it, and keep it in MIDI the same
  way.
- `randomise` makes a fresh line on the scale, in a range, at a density, with optional accents and slides.
- `mutate` moves each note one degree with chance _amount_, and mutes or unmutes each step with chance _amount_ / 2.
- `copySteps`, `pasteSteps` (cut off at the end), `clearSteps`.
- `resizePattern` changes every part's length, between 1 and 128.

## Playing a pattern

The engine plays a pattern with its pattern player (`lib/app/synths/audio/pattern-player.ts`, t-79). The player sits
around the synth `createSynth` makes, so a mono, poly or dual synth plays a pattern the same way: the player sends it
notes, and splits each block it renders at the samples where a note falls. With no pattern playing it passes everything
straight through, so riffs (`phrase`), the sound map and the goldens are unchanged.

The page sends it compiled loops:

| Message               | What the player does                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| `pattern` (loop, bpm) | Stops any riff or pattern and starts this loop from beat 0. `run` and `muted`: see below               |
| `patternNext` (loop)  | Queues the loop after this one, swapped in on the boundary sample. `loop: null` ends the pattern there |
| `patternEdit` (loop)  | Replaces what is still to play of this loop, from the playhead on, and drops any queued loop           |
| `tempo`               | Moves the playhead and the notes to come, as it moves a riff                                           |
| `patternMute`         | Mutes the synth's notes (letting go of what it holds) or unmutes them from the next note, mid-run      |
| `stopPattern`         | Lets go of every note it holds. A `phrase` or `panic` stops it too, and a `panic` reports `patternEnd` |

- **Nothing queued, the loop plays again.** A page that is late never leaves a gap.
- **A note held past the loop's end** (a slide, a tie) is let go at that point in the next loop. A note ending exactly
  on the boundary is let go on the boundary sample. A riff never lets go of such a note.
- **Two notes of one pitch that overlap** (a slide or a tie into the same note, here or over the boundary) hold the key
  until the later one ends: it is let go once, when the last note holding it ends.
- **An edit keeps the let-go of a note sounding now**, so a note the edit removed doesn't stay held. The edit's own notes
  come in only if they start at the playhead or after.
- **An edit drops the loop queued after this one.** That loop was compiled before the edit and would undo it. With
  nothing queued the edited loop plays again, so the page queues a fresh loop after each edit. A pattern told to end
  still ends.
- **A loop it can't play is ignored**: every note needs a start at or after beat 0, a key, a length above 0 and, if it
  has one, a numeric velocity.
- **A synth changing between mono, poly and dual** gets the pattern's notes let go first, and the next note plays on the
  new one.

The player reports `loop` events: when a loop starts (`start: true`, the page's cue to compile and queue the next) and
when the tempo or an edit moves the playhead. Each carries the loop's `index`, the `beat` and `bpm` from then on, and
the `frame` of the audio context's clock it applies from. The worklet moves its own count onto the context's clock
with `currentFrame`, and the ScriptProcessor fallback with each buffer's `playbackTime`, both worked out again for every
block so a skipped block doesn't shift the playhead.

When the voice's guard resets the synth after a fault (`.context/app/synths.md`, t-391), the fresh synth counts its
frames from zero from the next block, and the worklet and the fallback start their own count again with it. The
pattern plays again from the start of the loop playing then (its `index`), with its `run`, so the page's playhead
follows the new `loop` events.

An event is posted when its audio is rendered, which is before it is heard, so the newest event is not yet the one in
effect. The page pushes each `loop` event into a `createPlayhead()` and reads `at(engine.frame, sampleRate)`, which
uses each event only from its frame on. `engine.frame` is the frame being heard now: the context's time less its own
latency (`baseLatency`) and the output device's (`outputLatency`). `beatAt` reads the beat from one event.
`patternEnd` says the pattern stopped without the page stopping it: it was told to end and has played out, or a
`panic` (which the engine sends on suspend) stopped it.

**Runs.** Each `pattern` the page sends carries a `run` number of its own (`f-midi-out` t-88), and the player echoes it
in every `loop` and `patternEnd` of that run. `use-sequencer.ts` drops an event whose `run` is not the run playing now:
one already on its way from the audio thread when Stop and Play were pressed fast, even that run's loop 0. On the
browser synth that was a misdrawn playhead for a loop; on MIDI out it would be notes sent twice or held. An event with no
`run` (a worklet bundle older than the page) falls back on waiting for the run's first loop, as before.

**Muted.** `muted` on `pattern`, or `patternMute` while it plays, keeps the player's timing and its events but sends the
synth no notes: the pattern is heard on a MIDI output alone, or nowhere while a patch loads (below), and the clock MIDI
out is timed by still runs. Muted, the player also reports `patternTick` (with its `run`) every 25 ms of audio
(`TICK_SECONDS`): see MIDI out.

**While a patch loads** (`f-default-patch` t-172; the load is in `synth-page.md`) a running pattern carries on in time
but silent, so a hardware clock lock and the loop's phase are kept: the page passes `silent` to `useMidiOut`, whose
`out.muted` then mutes the player (`patternMute`, which lets go of what the synth holds), and the scheduler's
`setMuted` sends the output no notes, letting go of what it holds there at once. Clock and CCs go on. Both come back in
from the first note after the load. Play pressed meanwhile starts the pattern once the load ends.

## The module

The sequencer module sits under the panel on every synth page. The **Sequencer** button on the player bar opens it,
and closes it again.
From `lg` up it is one of the Play deck's trays (`f-player-frame` t-455;
[`synth-page.md`](./synth-page.md#the-player)): it takes the place of the keys over the bar, and closing it brings them
back. The keys stay on the page behind it, and the computer's keys and MIDI still play. It is a rack module there: a
19-inch unit (`SequencerRack`, `sequencer-rack.tsx`) with screwed ears, a brushed faceplate, the unit's name and a Run
lamp along its top, and a power switch that puts it away, as the bar's button does. Below `lg` it is a docked bottom
sheet at half height, with the panel live above it; there an open toggle on the bar shows a ×.

**In the rack it shares the screen with the panel** (`f-sequencer-tray` t-459). The point is to see the step and the knob
it moves together, so every row is as low as it can be worked at: 262 px in all, 299 with a lane open. At 1440 by 900
the Model D, the CRAVE and the Easel are whole over it; at 1280 by 720 a panel is at its 700 px least and scrolls in its
own space, 79% of the Model D and 56% of the CRAVE showing, and 30 px more where it has the foot of the stage
([`synth-page.md`](./synth-page.md#the-player)). A row made taller comes off the panel, and `rack-on-screen.test.ts`
adds them up. From the top:

1. **The faceplate** (`RackPlate`): Fill, Loop and Ride the wheel, the patterns' tools, what plays along, the help, the
   Run lamp and the power switch.
2. **The readouts**, the Pattern first, the pages last.
3. **The steps, the lanes' row and the tools**, beside **the step inspector**, which is three lines there (`compact`).
4. **The keys** (`Keyboard` with `deck="strip"`): Keys and its mode's controls, the octave, Hold, the wheels and three
   octaves of keys (two and a C in a window under 1440 px), so a pattern can be step-edited, recorded live and
   arpeggiated with a mouse alone. The wheels lie on their sides, up to the right. With the arp on, its Hold is the only
   one. MIDI is at the line's end, on a line of its own once an output is chosen.

- **Lists, menus and the pattern library stand over the rack**, not in it: the tray scrolls in a short window, and would
  clip them. `usePop` gives them their place, as CSS properties only `.kys-seq[data-rack]` reads, where they are
  `position: fixed`. So nothing round them there may be a containing block for fixed parts: no `transform` on the rack,
  and no size container (the steps' column is one in the sheet and the admin form, not here).
- **What a pattern tool opens** (the libraries, a name to type, Delete's question, what was done) is one box over the
  faceplate. Escape or a press elsewhere closes a list; a name or a question has its own ways out.
- **The open lane's control is ringed on the panel** (`laneStore`, `LaneLayer`), in the blue-green the app points with,
  tagged with the step being read, and on a knob with a tick at what that step sets. It is brought into view as the lane
  opens, unless a lesson is being followed, whose step keeps the panel where it is. The chosen step's column is marked
  in the lane. The step being read is the chosen one, or the cell under the pointer or with focus while it is. Pointing
  at a cell, or drawing on it, does not choose its step: that is where notes played go, so a lane drawn between two
  recorded notes would move them.
- **With a lesson.** Opening the sequencer puts the Learn sound design strip away and leaves the lesson's card beside
  the panel, so the lesson goes on by its Back and Next. Opening the strip again brings the keys back in the
  sequencer's place.
- Under 1440 px, with a mouse, the tools are their icons and the unit's name and vents go. A finger keeps the words and
  44 px targets, and the rows wrap.
- Every control of the module is held to a list, `rack-controls.test.tsx`.

What plays along is Count-in, Metronome and Drums, after the patterns' tools (t-281).

The page owns the pattern through `useSequencer` (`use-sequencer.ts`), so closing the module keeps every edit. The
hook is handed the riff of the sound on the panel and imports it whenever that riff's content changes. Choosing another sound replaces the pattern. If the pattern had been edited, one Undo brings it back. A sound read again with the same riff (a rename, a save)
keeps the edits. A panel tempo control (`SynthDef.tempo`, the TB-303's TEMPO) sets the pattern's tempo as it sets a
riff's. Undo does not count it, and what Undo goes back to takes the knob's tempo too.

**One transport.** With the sequencer open, the bar's Play plays the pattern. In the bottom sheet, which can cover the
bar, the module has a Play button of its own, the same
transport. The sound's riff plays through the sequencer too (t-234): Play with only the riff to play starts the
sequencer holding it, unedited, so another pattern starting takes the riff's place and Stop stops whichever plays.
Opening the sequencer while the riff plays leaves it playing, as the pattern. Closing it while the pattern plays leaves it playing, and the bar's Stop stays to stop it. The Sequencer button then
carries a step strip (`StepLamp`, `step-lamp.tsx`, t-225): a cell per step (sixteen at a time; a longer part shows the
run of sixteen the playhead is in), each beat's first cell taller, the cell of the step heard lit, brighter every fourth
step heard (by its place in the loop, so a reversed or random pattern keeps time), and the step out of its part's
length (05/16, or B5/8 on a pattern of two: the step padded to the length's digits, so the count does not shift
as it reaches double figures), hidden from a screen reader. A patch's riff shows it as any pattern does.
The engine's own phrase player (`setPhrase` in `dsp-core.ts`) is no longer sent a riff by the page; the offline renders
(`check-synths`, the Default patch's scale test) still play riffs through it. Both it and Play's pulse read `seq.position()` once a frame through
`useStepTick` and draw straight onto their elements, so a playing pattern does not render the page once a step.

**Playing.** Play compiles loop 0 and sends `pattern`. Each `loop` event with `start` set compiles the loop after it and
queues it (`patternNext`). A pattern with Loop off queues its end instead. Every loop is compiled from its own seed,
which buys two things:

- The step order the playhead is drawn with is the order the loop was compiled with, random and Brownian included.
- An edit recompiles the loop playing now with the same draws, so a step with a chance doesn't change its mind because
  a different step was edited.

After a start, the hook ignores the engine's events until the new run's loop 0 reports, so a `loop` or
`patternEnd` already on its way from the run before (Stop then Play, or a new sound restarting it) is not taken as this
run's. `compileLoop` hands back the step order it played (`order`), which the playhead is drawn from.

An edit while playing sends `patternEdit` for the loop playing, then queues a fresh next loop. A tempo change sends
`tempo` too. An edit that `PatternSchema` refuses is not made.

**The playhead.** The module reads `position()` once a frame while playing. That pushes the hook's `loop` events
through `createPlayhead` at `engine.frame`, and maps the beat to a slot and the slot to a step through the loop's
order. The keys redraw only when the step changes.

**What is on it:**

- **The readout** (the head). It is one strip of amber cells, as a hardware sequencer's display. First Fill and Loop
  (and Play/Stop in the sheet). Then tempo, swing, length and transpose (sliders), and step size, direction, root and
  scale (selects). Then the parts: **+ B** adds B as a copy of A and chains it `A B`, and once there is a B a select
  picks the chain.
- **Step keys**, sixteen to a page, with a page button for each sixteen past the first, over the keys (t-282). Each state of a step is
  a mark as well as a colour (`data-mark`, the `SeqParts` board, `f-sequencer-tray` t-460), and is in the key's name:
  **off** is a sunk key with its lamp a ring, a rest or a step that keeps its notes; **on** a raised key with its lamp lit;
  **playing now** the whole key in amber with a pointer over it; **accent** a bar at the foot; **slide** ›
  after the note; **repeats** ×3; a **chance** 60%; and a condition its short form (1:2, Fill). The last three share the
  key's last line, each whole or not there: `lineOfMarks` puts a + for what has no room, and the narrowest keys show the
  first and a +. The key's name and the step inspector have them all. (Repeats is `Step.ratchet` in the pattern.)
- **Following the playhead (t-87).** While the part on show plays, the keys and the mod lanes show the page the
  playhead is on. Only the page on show turns: the chosen step stays where it is, so notes played in (piano, computer
  keyboard, MIDI) and the step tools still land on the step the player picked, even while it is off the page. With it
  off the page, the key in its place is the Tab stop. A page chosen by hand (choosing a step, a page button, the
  arrows) holds until the playhead turns from one page to the next while the part is on show, not until Stop: holding
  to Stop would leave the keys on a page nothing is playing for the rest of a long pattern. Coming onto the part in a
  chain, or Play, is not a turn, so a page chosen before either holds too. A stroke on a mod lane holds the page until
  it ends, so it never runs on into the next page's steps. The keys are keyed by their place on the page, so a key with
  focus keeps it as the page turns. Stopped, the keys go back to the held page, else the chosen step's.
- **Choosing and toggling.** A press chooses a step, and a press on the chosen step turns it on or off. A rest turned on takes the
  note before it.
- **The keys from the keyboard.** The keys are one Tab stop. Left and Right move along the steps and across pages,
  Home and End go to either end, Up and Down move the step's notes a semitone, Enter or Space turns it on or off, and
  Delete makes it a rest.
- **The tool row.** Euclid (with a Hits encoder), rotate left and right, reverse, octave and scale-degree shifts,
  Randomise (on the scale, in the range the part already uses), Mutate, and Undo. Where the steps' column is under
  900px wide (a container query, not the screen's width) the tools' words give way to their icons. Copy step, Copy page, Paste and
  Clear are behind **Edit**, a menu that opens upward and closes on a choice, Escape or a press outside it. Each tool
  works on the part being edited.
- **The step inspector.** On, accent and slide, then repeats, chance and condition, then a chip per note of the
  chord and the chosen note's pitch, gate, velocity and nudge. It is the same height for every step, and beside the
  steps no taller than what it holds; its cells share out each line's width. A velocity the note does not set shows the default, dimmed.
  **Add note** / **Add to chord** adds up to six notes.
- **Encoders** (`encoder.tsx`) are cells of the readout: a name, the value in amber and a meter along the foot. They
  are sliders. A double press, Enter, or a digit typed makes one a text box: Enter (or leaving it) sets the value
  typed, kept on the cell's step and in its range, and Escape leaves it. A number is read from the text; the Note
  cell reads a name and octave too (`parseNote`: "C#3", "Db3", "E♭4").
- **Selects** (`select.tsx`) open a list drawn in the readout's amber, not the browser's menu. Each is a combobox
  with an active descendant. The list opens upward, or downward where there is no room above.
- **Notes played** on the piano, the computer keyboard or MIDI go on the chosen step while the sequencer is open (in
  **Edit step**, the Keys row's first mode: see [Playing into it](#playing-into-it)). A rest gets the note, and a
  step's first note becomes it. The page hands `noteOn` to `seq.noteIn`, and the module edits the step chosen. Arrows move a step, Page Up and Page Down a big step (an octave for a
  note), and Home and End go to either end. A vertical drag turns one, with a mouse or a finger. One encoder's turn
  is one Undo: edits in one group within 1.2 s are one entry. Undo holds 100.
- **Help.** Every control has the player's tooltip (name and what it does) on hover and focus. The **?** lists them all,
  in two columns, and the list scrolls inside the dialog on a short screen. In the rack the ? is on the faceplate by
  the Run lamp (the `rack` prop leaves it out of the tool row); in the sheet it ends the tool row (t-282).
- **Layout.** The rack's is above. In the admin pattern form, the head runs across the module, then two columns: the
  page tabs, keys and tools on the left, the step inspector on the right, and a footer on the same two columns for the
  Keys row and MIDI out (t-282). The head's controls wrap one by one. In the bottom sheet everything stacks. The keys go eight to a row when the module is narrower
  than 620px. Coarse pointers get 44px targets.

## Playing into it

The **Keys** row in the module's footer says what notes played on the piano, the computer keyboard or MIDI do while the
sequencer is open (t-86). The page hands every note to `seq.noteIn` (with a MIDI key's velocity) and every key let go
to `seq.noteOut`. A key let go reaches the sequencer even after it has closed, so an arp key held as it closes is let
go there.

| Keys            | What a note does                                                       | Its controls              |
| --------------- | ---------------------------------------------------------------------- | ------------------------- |
| **Edit step**   | Goes on the chosen step, as above. The default.                        |                           |
| **Step record** | Goes on the chosen step; the step after is chosen once every key is up | Rest, Tie                 |
| **Live record** | While the pattern plays, goes on the step it was played on             | Quantise, Overdub/Replace |
| **Arp**         | Plays through the pattern's steps, and is not sounded by the page      | Order, Octaves, Hold      |

**Velocity.** Step and live record write a MIDI key's velocity (`playedVelocity`, to three places). A note at the
default, 0.85 (the computer keyboard and the piano), is written with none, so it plays as a step does.

### Step record

`record.ts`. The keys down together are the step's chord (`writeChord`: up to six, one of each pitch). It replaces the
step's notes and keeps its other values (accent, slide, ratchet, lanes). It is written as each key goes down, so it
is heard while held, and one step's chord is one Undo. The step after is chosen when the last key comes up, round
from the last step to the first.

- **Rest** makes the chosen step a rest (its lanes kept, as Delete does) and moves on.
- **Tie** holds the notes of the nearest step before it with notes on to the end of the chosen step, and makes that
  step a rest, then moves on. Two ties hold them over two steps. A tie with only rests before it is a rest.

### Live record

The hook does this, because it knows where the playhead is (`createPlayhead` at `engine.frame`, as the playhead is
drawn). A key going down notes the loop, the steps from its start, and the loop's step order and part. Its key coming
up writes the note, with its length (`edit`, so a loop playing is sent again and the note is heard from the next time
round). The page still sounds the key as it is played.

- **Quantise on** (the default): the start goes on the nearest step, by `placeHit`. Past the middle of the last
  step, that is the first step of the part the next loop plays. The length is whole steps, at least one (`liveGate`).
- **Quantise off**: the start goes on the step it falls in, and how late it was is its `nudge` (kept below a whole
  step). The length is as played, at least 0.1 steps.
- Swing is read: a swung step starts late, so a note just before it falls in the step before.
- The step is the one the loop played in that slot (its direction's order), of the part playing.
- **Overdub** (the default) adds the note to the step's notes. A pitch played again takes its own place. A step
  playing six keeps them.
- **Replace** puts the note in place of the step's notes. Notes on the same step in the same loop are a chord, in
  either mode.
- Nothing is recorded while stopped, or for a key still down at Stop. A new run's loops count from 0 again, so a
  step struck in the run before is not part of this run's chord.
- Notes recorded within 1.2 s of each other are one Undo, as an encoder's turn is.
- **The wheels** (t-310). A performance wheel the synth declares, moved by hand (on screen, or a MIDI keyboard's CC 1
  and pitch bend), is written into its lane (`@wheel`, `@bend`) on the step being heard, quantised or not: the step it
  was moved in (`recordWheel`, to three places). The lane is added after the others if the pattern hasn't got one (none,
  with all eight taken). Only a move writes: a wheel left still writes nothing new, so its lane keeps what the steps
  had. A wheel ridden is written at most every 50 ms, its newest position on each step; a move just before Stop is
  written. Wheels and notes recorded within 1.2 s of each other are one Undo, so a take is one. While live record is
  on, a MIDI keyboard's wheels are taken as the hand's even while a lane sends them over MIDI out, except a value MIDI
  out has sent on CC 1 or pitch bend within the last 300 ms (`createEchoLog`): that is its echo (a DAW returning it),
  centre included. A hand that comes back to such a value within that time is not recorded there. A wheel move not
  yet written is dropped on Undo or another pattern, and written before a new run starts over one playing.

### Arp

`arp.ts`. The keys held play through the pattern's steps, one note a step. Every step that would play (on, with
notes, its condition and chance passing) plays the arp's next note in place of its own, with its first note's gate,
velocity and nudge, and its accent, slide and ratchet: a sequenced arp. A rest is a rest. `compileLoop` takes `arp`
(the notes in order, and where the loop before left off) and returns `arpTo`, so the arp carries on from loop to loop.
It goes through the pattern player like any loop, so nothing is added to the engine, whose own arpeggiator is
poly-only.

- **Order** (`arpSequence`): up, down, up-down (neither end twice in a row: C E G E, round to C), as played (the order
  the keys went down), or random (drawn from the up notes per step, from a stream of its own seeded from the loop's,
  so it moves no step's chance). **Octaves**, 1–4, repeat the notes an octave up each time, leaving out any past the
  top of MIDI.
- The notes go through the pattern's transpose and scale, as a step's do.
- A change to the keys held, the order or the octaves sends the loop playing again (`patternEdit`) from the same
  draws.
- **Starting and stopping.** A key pressed with the pattern stopped starts it, even with Hold keeping keys from before
  a Stop, and the last key let go stops what the press started. Let go before the sound is ready, the run is stopped
  as soon as it starts. A pattern started with Play keeps running, silent, with no keys held.
- **Hold** is the page's Hold, the same one as the keyboard's (`ArpKeys`). With it on, keys let go keep playing. A
  press with every key up starts a fresh set, and one while others are down joins it. Hold turned off keeps only the
  keys still down.
- **The page doesn't sound a key the arp takes.** `noteIn` says so, and the page sends the key no `noteOn`, and no
  `noteOff` when it comes up. The page counts presses per note, so a note held on two inputs (MIDI and the computer
  keyboard) stays in the arp until the last of them lets go.
- **Not saved.** The order and octaves are a way of playing the pattern, not part of it, so `PatternSchema` is
  unchanged. A saved pattern can't hold the keys, so an arp saved in one would play nothing when opened.
- Choosing another mode lets go of the arp's keys, and the steps play their own notes again.

### Tests

`tests/unit/lib/app/sequencer/record.test.ts` (chords, rests, ties, placing a note quantised and not, with swing, the
length, the velocity, overdub and replace); `arp.test.ts` (each order over 1 and 2 octaves, Hold on and off, a loop
compiled with the arp); `tests/unit/components/app/sequencer/play-in.test.tsx` (step record through the module, live
record against the engine's clock, the arp starting, stopping and holding); and the page test that an arp key isn't
sounded by the page.

## My patterns

A pattern is saved to the user's own library, **My patterns**, not to a synth (owner ruling, 2026-10-21). One made on
the TB-303 opens on the Model D as it was. The synth it was made on is kept beside it for the list, and limits nothing.

**Stored** in `user_pattern` (`prisma/schema/app.prisma`): the owner (a hand-written `ON DELETE CASCADE` FK to the user,
pinned by a drift probe), a name, the pattern JSON, its shape version (`PATTERN_VERSION`, beside the JSON so a mapping
can find the rows it owes), and the synth it was made on (not a foreign key). It is user-owned with no `orgId`,
as a user's sounds are, and is exported as its own section, `patterns`.

**The API** (`app/api/v1/patterns`, `lib/app/patterns/store.ts`) lists, creates, reads, renames or saves over, and
deletes. Every query is keyed on the caller, so another user's pattern is a 404. A pattern is checked with
`PatternSchema` on write and on read. A stored pattern of another shape version, or one that no longer passes, is listed
and kept but has no steps to open (`pattern: null`, with `problems`). No mapping exists yet; the first version change
ships one (D1).

**A sound's default pattern.** `user_sound.patternId` points one of the user's sounds at one of their patterns
(`ON DELETE SET NULL`, so deleting the pattern leaves the sound playing its riff). It is set and cleared with
`PATCH /api/v1/sounds/:id { patternId }`. Another user's pattern is refused (400 on `patternId`) exactly as one that does
not exist. A copy of a sound never carries it. When the sound opens, the page reads the pattern and loads it into the
sequencer after the sound's riff is imported, so it replaces the riff. A pattern the sequencer already holds is not read
again, so pointing the open sound at it keeps the edits.

**In the module**, the patterns strip (`pattern-library.tsx`) sits above the readout:

- The name of what the sequencer holds: the sound's riff, one of My patterns, or a library riff with its synth.
  **edited** marks a change since it was loaded or saved. `useSequencer` tracks it against the pattern as loaded
  (`load`, `markSaved`, `relabel`). The panel's tempo knob does not count as an edit, as it does not count for Undo.
  Undo past an opened pattern names what it brings back as it was named and saved, so Save never writes it over the
  opened one. A save, rename or delete that comes back after another pattern was opened names nothing: `held` says
  which pattern a request was sent for.
- **Save** saves over the pattern held when it is one of theirs. Otherwise it asks for a name and saves a new one.
  **Save as** always saves a new one. **Rename** and **Delete** act on the pattern held when they were pressed. Deleting keeps it in the
  sequencer, saved nowhere, until something else opens. Signed out, the strip has a link to sign in in their place.
- **My patterns** lists the user's patterns, read when it is first opened. One opens in place of what is held, and Undo
  brings that back.
- **Patterns** (with a library sound on the panel, as it came) is the pattern picker (`sound-pattern-picker.tsx`,
  `f-pattern-library` t-123): the sound's patterns, default first. See [the picker](./pattern-library.md#the-picker).
  The sequencer opens holding the default, which takes the riff's place with no Undo back to the riff (`load` with
  `quiet`). Any other opens as a library riff does, and Undo brings back what was held. `loaded.libraryId` marks the
  one held in the list while it is unedited. Picking that one again opens nothing, and adds no Undo.
- **Library** lists any synth's library riffs, one synth at a time. It starts on the synth on the panel and reads the
  catalogue's `GET /api/v1/synths/:id`. A riff is imported as `importPhrase` imports the sound's own (no note changes), as
  a starting point saved nowhere.
- **With sound** (with one of the user's sounds open, and a saved pattern held) points the sound at the pattern, or back
  at its riff.

## Mod lanes

A mod lane moves one panel control step by step, as a CV row of a modular sequencer does (Elektron calls them
parameter locks). t-82.

**In the pattern.** `lanes` lists the controls, by id, up to `MAX_LANES` (8). Each step keeps its own values in `mod`
(control id → value), so rotate, reverse, copy and paste carry them with their steps. Randomise, Clear and Delete on
a step make notes or rests, not lanes, and keep them (`keepMods`). A paste drops a clip's values for lanes the pattern
hasn't got (`onlyLanes`), which a clip copied before a lane was removed can carry. `PatternSchema` refuses a step value for a control with no lane, and a control with two lanes. Both
fields are optional, so a pattern saved before lanes reads as it was and `PATTERN_VERSION` stays 1. The pattern knows
no synth, so the schema checks only that a value is a number, a string or a boolean.

**Against the synth** (`lanes.ts`). Only the synth playing a lane knows what its control takes:

- A lane for a control the synth doesn't have is kept, and silent. So is one for its tempo knob, which is the
  pattern's own tempo. The module says so on the lane.
- A value the control can't take (a number for a switch, an option it doesn't have) is ignored on that step.
- A number past either end of the travel is kept inside it.

The pattern is never changed, so a pattern moved between synths loses nothing.

**Compiling.** `compileLoop` also returns `mods`: `[beat, set]` wherever the values change, `set` being the controls
the lanes set from then on, or `null` for none. The first slot always has one, which puts back what the loop before
left set. A lane moves on every slot, whether the step plays or not, and draws nothing from `rng`, so a pattern's
draws are the same with lanes or without. Each change falls on its slot's start, swung, in the step order the loop
plays.

**Playing.** The page turns each set into the voice's settings: `toEngine` of the panel's values with the set in their
place, and the cables, as a knob turned to that value would be (`LaneTarget.paramsFor`, from the same `engineParams` the
panel's own settings come from). A lane can't move the voice between mono, poly and dual (`voiceMode`), which would
let go of every held note on each step it did: a step that would plays the panel's settings. The loop carries them as
`params`, and the pattern player sends each to the synth on its sample, before a note on the same sample. No new DSP
is involved: it is the `params` message a knob turn sends.

- The page's own `params` are the panel's. The player keeps the last as the rest it goes back to: on a slot no lane
  sets, at Stop, when the pattern ends or a `panic` stops it, when an edit takes the lanes away, and at a loop's
  start when its lanes set nothing there (a part of the chain without lanes). A lane plays only once the page has sent
  the panel's settings, which it goes back to.
- A knob turned while a lane holds the synth is kept as the rest and not sent, so it doesn't undo the lane mid-step.
  The page sends the loop playing again (`patternEdit`) whenever the panel moves, so what the lanes leave alone
  follows the knob from the next change on. Only while a lane plays on this synth (or the engine still has a lane's
  settings to take back), and at most once every `LANE_RESEND_MS` (50 ms), since a knob dragged or the mod wheel
  ridden moves the panel every frame. The loop queued after it is compiled from the same seed, so a step with a
  chance doesn't change its mind because the wheel moved.
- An edit applies the settings the edited loop has at the playhead at once.
- No lane the synth can play: no `params`, and the loop plays exactly as one with no lanes.

**On the panel.** While the pattern plays, `seq.modShown` is what the lanes set on the step being heard (read from
the audio clock, as the playhead is). The panel draws those controls at the lanes' values (`SynthPanel`'s `moved`).
Nothing else reads them: which controls show, and what a turn starts from, are the panel's own values. A turn of a
control drawn at a lane's value changes the panel's by as much as it moved, a switch pressed flips the panel's, and a
choice picked is picked (`rebase`). The panel is drawn from its own values again at Stop.

**In the module** (`mod-lanes.tsx`). A lane is in the colour of the module its control belongs to (`moduleOf`, as
`--lane-tone`): the dot on its tab, and a line at each value's height over a faint fill (t-460). A lane for a control this
synth lacks is grey. The lanes are always under the step keys, on the same grid, for the page of keys
on show: with none yet, the row is **Add lane** alone, which is the way in (t-299; there is no button to show or
hide them). One lane shows at a time: a **Lanes** cell of
tabs (as the Part cell's keys) picks it, in one row with **Add lane**, **View all**, the lane's readout and **Clear
all** (every value off the lane in the part being edited). The tab opens by place, so removing the last lane opens
the one before. The open tab carries the lane's remove (×), and a second press on it lists the controls, to move the
lane to another: its values go to the same height on the new control's lane (`carryLaneValue`, through
`retargetLane`'s `carry`), so the shape drawn stays; a lane for a control this synth has not got loses them. **Add
lane** picks a control of the synth on the panel and opens its tab. **View all** (with more than one lane) opens every
lane in a dialog, each drawn as in the module, with its own select (which moves it the same way) and remove. A dashed line marks the panel's value, which a cell
with nothing set plays. In the light theme the module is a light unit with pale windows (the `--lcd-*`, `--key-*`,
`--lane-*` and `--cap` tokens on `.kys-seq`, and on `.kys-seq-skin` for the dialog).

- A press or a drag across the cells sets each to the height it is at, on the control's travel (a log knob by
  ratio, a choice by its drawn options). A stroke is one Undo. A double press clears a cell: its presses and the
  clear are one stroke, so one Undo puts back what the cell held.
- From the keyboard a lane is one Tab stop. Left and Right move along it, Up and Down change the value from the
  panel's (Page Up and Page Down by more; a switch or a choice by one option a press), Home and End go to either end, and Delete clears.
- Hovering or focusing a cell shows its value at the head of the lane.

**Performance wheels** (`f-performance-wheels` t-307, `lib/app/synths/lib/performance.ts`). A synth that declares a
wheel it natively has, or hears over MIDI (`SynthDef.performance`: the Model D's `{ wheel: { cc: 1 } }`), offers it as
the first lane in **Add lane**, by a reserved id (`@wheel`) no panel control can have (`LANE_ID` in the schema). It is a
lane like any other: drawn, resolved and held to the hand limits through a control the module makes for it (0 to 1,
on no panel). What differs is where it goes:

- **The voice** hears it as the wheel, not a panel value: `paramsFor` splits it out (`splitPerformance`) and hands it
  to `toEngine()` as `ctx.wheel`, which is how the synth already hears a hand on the wheel. So the wheel does what the
  hardware's does, with no voice code of its own. A step the lane leaves alone plays the wheel where the hand has it.
- **The keyboard strip's wheel** (and the routing view) draws the lane's value while it plays (`shownWheel`), with a
  mark in the lanes' amber down its edge.
- **Where the wheel reaches** (t-308) is read from the routing, never written by a synth: `wheelReach` in
  `lib/app/synths/lib/routing.ts` takes the edges whose levels read `@wheel`, live with the wheel all the way up, and
  follows them on through blocks that only pass signal on (`passes`) to the blocks the modulation lands on. It gives
  the sources it scales (Model D: what MOD MIX lets through), where it lands, the switches carrying it, the knobs it
  adds to (MOD DEPTH, as where the knob alone would give the depth the two give), and, landing nowhere, the switches
  that would open it. `wheelSays` (`performance.ts`) words it under the wheel ("LFO → Oscillators · Filter", or
  "Nowhere" and what to switch on). While the wheel is up the panel draws MOD DEPTH's depth as an arc and rings the
  switches (`WheelLayer`), and the routing view draws the wheel's way as thick as it is pushed. A routing that never
  reads the wheel gets `null`, and the wheel says "Mod".
- **MIDI out** sends it as the declared CC, with no CC to choose, while the pattern has the lane: a step it leaves alone
  sends the hand's wheel, and the run's end puts the hardware's wheel back there once the lane moved it
  (`CcLookup.rest`). Another lane can't be given that number; one given it before says it isn't sent. While a wheel
  lane plays over MIDI out, CC 1 coming in (a DAW echoing it) doesn't move the hand's wheel.
- A synth that declares no wheel offers no lane, and a pattern's wheel lane is kept and silent there, as a lane for any
  control it hasn't got. A reserved id nothing declares yet (a future input) is the same.

**The pitch wheel** (t-309) is the second input, by the same template: `{ bend: { range } }`, the range in semitones
(the Model D's is 2; its manual gives the fixed range no number). Its lane, `@bend`, runs -1 to 1, 0 at rest, read in
semitones, and is offered after the mod wheel. It reaches the voice as `ctx.bend`, which the Model D's `toEngine()`
scales by its range and adds where TUNE goes, so OSC 3 off the keyboard is left alone as TUNE leaves it. On screen it
sits left of the mod wheel, only on a synth that declares one, and springs back to the middle on release, on a pointer
taken away, or on the arrow key's key-up. MIDI in hears pitch bend as it (`bendFromMidi`, both data bytes); MIDI out
sends the lane as pitch bend: `ccLookup` carries it as `PITCH_BEND`, a number no CC can be, valued 0..16383, and the
scheduler's `ccMessage` turns it into the bytes. The rest of the mod wheel's rules hold for it: a step the lane leaves
alone sends the hand's bend, the run's end puts it back, and pitch bend echoed in while the lane plays out is not the
hand's, except the centre, which always is: a keyboard's wheel let go of during the run springs back once, and missing
it would leave the voice bent after Stop. A synth without a pitch wheel ignores pitch bend in, and an input unplugged
mid-bend centres the bend. For both wheels, changing MIDI out's port or channel mid-run, or the page going (`pagehide`), puts a wheel a lane moved back
to the hand's on the one being left (a bend left there detunes everything played on it after).
Wherever a wheel's lane gives way mid-run, MIDI out puts the wheel back to the hand's, as the voice plays it there
(t-316): at the start of a loop without the lane (a chained part whose steps set no lane value goes out as one), and
at once when an edit takes the lane off. The scheduler keeps the wheels a lane moved since they last went back
(`moved`), which neither an edit nor a new lookup clears, so Stop finds them too (t-315).

**Riding the wheel** (t-311, `lib/app/sequencer/play-along.ts`). On a pattern with a wheel lane the synth plays, the
transport's **Ride the wheel** turns the lanes off the wheels: loops are compiled without them (`alongPattern`), so the
voice plays the hand's wheels, and MIDI out puts a wheel a lane moved back to the hand's once, then leaves the
hardware's wheel to the player, as with no lane. The switch replays the loop playing so it is heard at once. What the
lanes set on the step being heard comes back as `ghost` rather than in `modShown`, drawn on each wheel as a dashed
outline. `usePlayAlong` compares the hand with the ghost every 100 ms (`closeness`, across the wheel's travel) into a
running score that leans to the last second (`follow`), and the line under the wheels says Right with it, Close or
Catch it up (`followSign`) once there are five samples. A step whose wheel lanes set nothing isn't counted. It is the
page's, not the pattern's: it isn't saved, and goes off on a pattern without a wheel lane. Another pattern opened
mid-run starts the score again. Live record writes no wheel moves while it is on: the hand follows the lane, it does
not write over it.

**Library sounds played by their lanes** (`f-lane-sounds`). A library sound's default may carry lanes and a part B
(t-300). Such a sound is loaded into the sequencer as it is picked, so Play plays its lanes at once
([`pattern-library.md`](./pattern-library.md#composed-batches-sounds-played-by-their-lanes)). The Model D has thirty
(t-301).

## Sharing and publishing patterns

A pattern can be private, shared by a link, or published, as a sound can (t-83, owner ruling: patterns too). The rules
are sounds' ([`sharing.md`](./sharing.md)), re-derived for a pattern in `lib/app/patterns/sharing.ts`, `public.ts`,
`reports.ts` and `moderation.ts`. Where a sound's reason didn't carry over, the rule changed, and this section says why.

### Anti-patterns first

- **Don't write `visibility: 'published'` outside `publishUserPattern`.** The PATCH takes `private` and `link` only.
- **Don't keep a copy's credit.** It is read through `sourceUserPatternId` on every read (`sharedPatternSourcesOf`),
  never stored, so it cannot outlive the erasure of the user it names.
- **Don't read a shared pattern for anyone else without `unlistedAt: null`.** An unlisted pattern keeps its
  visibility. Every public read, the credit, the copy source and the report route filter on it.
- **Don't put the owner's id, the row's id or the source's id in a public read.** `getSharedPattern` is the only one.
- **Don't save a shared pattern through the sequencer's own Save.** It would keep no credit. While the page's shared
  pattern is held and it isn't the visitor's own, Save and Save as give way to the strip's Save a copy (`sharedHeld`).
  Its owner keeps Save. A sound of the visitor's that plays a pattern by default doesn't replace it either.

### What carried over, and what didn't

| Rule                           | For a pattern                                                                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| The slug                       | The same: ten characters, minted the first time it leaves private, kept after (`visibilityData`, `withFreshSlug`).                            |
| The owner's lock               | The same lock as their sounds (`lockOwnersSounds`, their user row), around every change and publish.                                          |
| Publishing needs a username    | The same, `USERNAME_REQUIRED` (409): a published pattern is listed under it.                                                                  |
| The byline                     | The same: always on a published pattern, on a link share only when the owner's profile is public.                                             |
| The word check                 | The name only. A pattern has no notes and no lesson. At publish, and on a rename of a published pattern.                                      |
| "Plays the same" (`DUPLICATE`) | The pattern itself, key by key (`patternKey`), against the shared pattern it was copied from. Exact, because a pattern is discrete.           |
| Tags                           | None. A sound's tags are its synth's library's, and a pattern has no synth.                                                                   |
| The daily cap                  | Ten first publications a day, counted in a list of its own (`SynthProfile.recentPatternPublishes`), so patterns don't spend the day's sounds. |
| `NOT_PLAYABLE`                 | A pattern saved as a shape version the sequencer no longer reads, or one that no longer passes `PatternSchema`.                               |
| Reports and unlisting          | The same queue, reasons, statuses and actions, in a table of their own (`PatternReport`), on `/admin/synths/reports?kind=patterns`.           |

**Not caught:** a library riff opened in the sequencer and published unchanged. A pattern doesn't record the riff it was
opened from (t-81), and the riff is the app's own, credited to nobody here. If that changes, the riff needs recording
on the pattern first.

### Copies

`POST /api/v1/patterns` with `source: { shared: <slug> }`: a new private pattern for the caller, from any link or
published pattern. With no name or steps sent, it takes the shared pattern's. A source that is private, unlisted or
unknown is a 400 on `source.shared`. A copy of your own records no source. `basedOn` on the owner's reads and the
public read is `{ name, username, slug }` while the source is published, not unlisted, and its owner has a username.

### The public pattern page

A pattern belongs to no synth, so its page is the synth page of whichever synth the visitor plays it on:

- **`/patterns/<slug>`** is the address its owner copies. It sends the visitor to the pattern on the synth it was made
  on, or the catalogue's first synth when that one isn't served (`patternHomeSynth`).
- **`/synths/<id>/p/<slug>`** is the synth page with the pattern in the sequencer, which opens with it. It renders
  signed out, and Play plays it. The strip above the panel (`shared-pattern-strip.tsx`) has the name, byline and
  credit, **Play it on** (another synth's page for the same pattern), and Save a copy, Sign in to save a copy, Report,
  or Open it to edit, by who is looking. Who it belongs to comes from the visitor's own patterns list, as for a sound.
- **The sequencer is there for the pattern.** On this page the sound's riff isn't loaded into it (`riff: null`), so
  choosing a sound changes the panel and leaves the pattern. Load it again puts it back after anything else is opened.
- **Metadata:** a link share is `noindex`. A published pattern is canonical at its home synth's page, from every synth's
  page for it. The sitemap lists that address.
- No social card of its own yet: the site's default card is used.

### Explore, profiles and the sitemap

`/explore/patterns` (`GET /api/v1/public/patterns?sort=&page=`) lists published patterns, newest or most saved, 24 a
page. It has no synth filter: a pattern plays on any synth. Explore's two pages have tabs between them. A profile lists
the user's published patterns under its sounds. The sitemap adds `/explore/patterns` and every published pattern.

### In the module

**Share** in the patterns strip (`pattern-sharing.tsx`) acts on the saved pattern held, as last saved: Share with a
link, Copy link, Publish… (who it appears as, and the "I made this" tick), Unpublish and Stop sharing. With no username
the one step is Choose a username. An unlisted pattern says so and offers only Stop sharing. My patterns says each shared
pattern's state.

### Erasure and export

Erasing a user deletes their patterns and the reports about them. Other people's copies stay, with no credit. Reports
they filed or resolved stay, with the id nulled. The export's `patterns` section carries `visibility`, `slug`,
`publishedAt` and `unlistedAt`, never `sourceUserPatternId`. `patternReportsFiled` is the reports they filed, each
pattern named by its address. The profile section carries `recentPatternPublishes`.

### Tests

`tests/unit/app/api/v1/patterns/sharing.test.ts` (visibility and the slug, each publish refusal, copies and the live
credit, the public read, reports, unlist and restore across every public read);
`tests/unit/app/panel/shared-pattern-page.test.tsx` (both pages, their 404s and metadata);
`tests/unit/components/app/sequencer/synth-page-shared-pattern.test.tsx` (the page opens and plays the pattern signed
out, keeps it when a sound is chosen, Play it on, Save a copy and the owner's view); the sitemap, export and profile
tests.

## The tutor's patterns

The tutor reads the pattern the module holds and proposes a new one or an edit to it (t-84,
[`tutor.md`](./tutor.md#patterns)). The page sends the pattern with each turn. An edit the learner applies goes
through `edit`, as any edit in the module does, so the module's Undo takes it back and Save saves it as the pattern it
was loaded as. A new pattern goes through `load` as a library riff does, unsaved and named "Tutor’s pattern", at the
tempo knob's tempo. `edit` and `load` return the pattern now held (null when refused or, for `edit`, unchanged), and
the tutor's Undo is the module's `undo`. From `lg` up applying it opens the module.

It can write all a pattern holds: both parts, the chain, conditions, mod lanes and effects, with this module's own tools
as shortcuts (t-441). It writes an arpeggio as steps, since the arp needs held keys and is not saved. A pattern may come
with effects and a beat: Apply sets the rack and the drums, and the tutor's Undo puts them back. The module's Undo takes
back the pattern alone.

A patch put on from the chat (a design, a library card, the Default patch) brings its own riff. `keep()` holds what was
in the sequencer before, name and Undo steps included, and the chat's Undo hands it to `putBack()`, which does nothing
if the user has changed the pattern since.

## The sequencer synths' own buttons

A synth whose sequencer runs in its own engine (the Subharmonicon) is not mapped onto this one: the app's transport
clocks it instead, and its riff is a key line over the sequence ([`sequencer-synths.md`](./sequencer-synths.md)).

On the TB-303, TD-3, Donner B1 and Take 5 the panel's sequencer buttons drive this sequencer (t-85, t-116). A
definition maps its buttons with `SynthDef.seqButtons` (control id → what it does, `SeqButton` in `contract.ts`). The
page routes a press (`seqButtonFor`, `components/app/sequencer/panel-buttons.ts`) and draws the panel with `seqLamps`
over its values.

| Does               | TB-303 / TD-3                         | Donner B1                         | Take 5                     |
| ------------------ | ------------------------------------- | --------------------------------- | -------------------------- |
| Start and stop     | RUN/STOP (START/STOP)                 | PLAY/STOP                         | PLAY                       |
| Choose a step      | BACK, WRITE/NEXT                      | ▼, ▲, a white key                 |                            |
| Turn a step on/off | TIME MODE                             | a white key, again                |                            |
| A note on a step   | the 13 keys (then the next step)      |                                   |                            |
| Octave of a step   | TRANSPOSE DOWN, UP                    |                                   |                            |
| Mark a step        | ACCENT, SLIDE                         | ACCENT, SLIDE, RATCHET            |                            |
| Rest, clear        | PATTERN CLEAR (CLEAR) clears the part | CLEAR/REST: a rest, then the next |                            |
| How keys play in   |                                       | ARP, REC/EDIT (step record), HOLD | RECORD (step record), HOLD |

- **A press the sequencer takes leaves the button's own value alone.** Its lamp shows what it drives: RUN while the
  pattern or the riff plays, ARP, REC and HOLD while they are on, and with the module open the chosen step's marks, the
  303 key of its note and each B1 step key while its step plays. A C lights both of the 303's C keys: the step holds
  only the note, the top of one octave of keys as much as the bottom of the next. The page keeps the panel's values
  while no lamp changes, so editing the pattern does not redraw the panel.
- **RUN/STOP is the bar's Play and Stop**: it stops whatever is playing, riff or pattern, and otherwise runs the
  pattern, without opening the module. HOLD is the page's Hold. ARP and REC/EDIT set the key mode, and turned off hand
  back the mode each was turned on from. Every other button works in the module: pressed while it is closed, it only
  opens it (handing over from a riff playing, as opening it does), and edits no step the player cannot see.
- **The step buttons are the module's** (`seq.panelIn`). The module registers a handler once (`onPanelIn`) and tells
  the page its chosen step and page (`showChosen`) for the lamps. Presses land where notes do (`recAt`), which each
  move moves on at once, so two presses before a redraw go on two steps. A key held on a panel button is one press:
  its repeats are ignored. A 303 key past the top of MIDI folds down an octave, as TRANSPOSE does. The B1's step keys
  are the keys of the page on show.
- **A button that changes the sound is the sequencer's only while it is open.** The 303's and B1's ACCENT and SLIDE
  are not `ui`: with the module closed they accent or slide every note played, as before; open, they mark the chosen
  step. A live accent left lit stays in the sound while the module is open.
- **Not mapped**, with help that says so: MODE, TRACK, PITCH MODE and FUNCTION on the 303 and TD-3; TEMPO TAP, OCT,
  PATTERN, SAVE and GATE LENGTH on the B1, and its black keys. On the Take 5, ARPEGGIATOR ON plays the synth's own
  arpeggiator rather than the sequencer's, and the sixteen program buttons are not step keys.
- `scripts/check-synths.ts` leaves `help` and `seqButtons` out of its comparison with the prototype. The app rewrites
  what a control's help says about the app, and neither changes the sound. The goldens still hold each synth to the
  prototype's sound.

Tests: `tests/unit/components/app/sequencer/panel-buttons.test.ts` (the maps name real buttons, which presses are
taken, the lamps), and `synth-page-panel-buttons.test.tsx` (each synth's buttons through the page).

## MIDI out

The pattern can play on a hardware synth over MIDI (`f-midi-out` t-88): its notes, sent to a MIDI output in time with
the pattern player. The code is `lib/app/midi/scheduler.ts` (what to send, when), `lib/app/midi/clock.ts` (when a frame
is heard) and `components/app/sequencer/use-midi-out.ts` (the choice, the port, the timer).

**Outputs.** They come from the page's one MIDI grant (`useMidi`, which now lists `outputs` beside its inputs), so the
browser is asked once for keyboards and outputs alike. Before MIDI is connected the module's MIDI out row offers Connect
MIDI, which is the bar's Connect. Plugging and unplugging updates the list. The row chooses an output, its channel
(1–16) and where the pattern plays. The choice is a screen setting (D4) under `kys.midiOut`, kept in this browser only.
A browser without Web MIDI (Safari) says so where the output select would be, as the bar does for input.

**Where it plays.**

| Plays on     | MIDI output | Browser synth                       |
| ------------ | ----------- | ----------------------------------- |
| MIDI only    | sent        | muted (`patternMute`), still timing |
| MIDI + synth | sent        | plays                               |
| Synth only   | not sent    | plays, the output kept chosen       |

Choosing an output where there was none sets MIDI only, so the pattern isn't heard twice. A chosen output that is
unplugged stays chosen and listed as not connected, and the synth plays the pattern until it is back. Same single
transport: the module's Play, the bar's Play and the panel's RUN/STOP all play it.

**The clock.** The worklet has no Web MIDI, so notes are sent from the main thread, and timed by the pattern player's
`loop` events rather than a clock of their own. A `loop` event says which loop, at what beat and tempo, from which audio
frame. `AudioContext.getOutputTimestamp()` turns that frame into the `performance.now()` time it's heard at, which is
the timestamp `MIDIOutput.send` takes. Before the output has started, the context's `baseLatency` and `outputLatency`
stand in. So MIDI lands with what the browser synth is heard playing, and the playhead needs no second clock. Every
note is placed on one count of beats from the run's start, so a let-go owed by an earlier loop lands where the player
lands it, whatever the tempo does.

**Look-ahead.** Notes are handed to the output 100 ms ahead (`LOOKAHEAD_MS`), refilled every 25 ms (`PUMP_MS`) while a
run plays and after every message and event, never a whole loop at once. With MIDI only the tab is silent, and the
browser slows a silent hidden tab's timers to once a second, then once a minute. Messages from the audio thread are not
slowed, so the muted player's `patternTick` refills it then. A message sent with a timestamp can't be taken back
(`MIDIOutput.clear()` isn't universal), so an edit, a tempo move and Stop must be within reach:

- **`patternEdit`** replaces the loop the player is in from the end of what has been sent, keeping the let-go of every
  note already down, and drops the loop queued after it, as the player does.
- **`patternNext`** is the loop after the one the player is in. With none queued at the boundary the loop plays again;
  `null` ends the pattern there.
- **`tempo`** moves the clock at once, whether the sequencer's encoder or the panel's tempo knob set it, from when the
  change is heard (now plus the output delay, `heardIn`); the player's own `loop` event for the move then places it
  exactly.
- **A note due more than 20 ms ago** when its turn comes (a background tab held the timer up) isn't sent. It would land
  late, and a burst of late notes is worse than a gap.
- **A loop the player would refuse** (`playable`: no length, or a note it can't play) is refused here too, so the two
  never disagree about what is playing.

**Held notes**, as the player has them: two overlapping notes of one pitch are let go once, when the last ends, and a
note held over the loop's end is let go in the next loop, before that loop's own note on the same beat. A note-off is
never timestamped before its note-on, and a note-on never before a let-go of its pitch already handed to the port for
later, which would cut it. A note at velocity 0, which the synth plays silent, sends nothing (MIDI would play it at 1).

**What lets go of everything.** Note-offs for every note sent and not let go, then All Notes Off (CC 123) on the
channel, on: Stop, the pattern's end, a panic (through `patternEnd`), a change of output or channel, the output being
unplugged, the page being hidden (`pagehide`) and the page going. All of it goes now, never later, where it would cut
what the next run sends. A note-on already on its way is also let go at its own time, so it can't sound on, and a note
of that pitch sent afterwards waits for that let-go. Only after something was sent: choosing an output sends nothing by
itself. A change of port and `pagehide` keep the run (`silence`): notes start again from what is heard when next
pumped, the ones in the look-ahead that were let go before they began sent again, so a page shown again from the
back-forward cache plays on.

**MIDI clock** (t-89). **Send clock**, on the row once an output is chosen (not with Synth only, which sends the
output nothing), sends that output MIDI clock, so a
hardware arpeggiator, LFO sync or delay (or a drum machine beside it) follows the pattern's tempo. It is off until
turned on, and on for that output alone (the outputs it is on for are kept with the choice, `clock`), because some
synths start their own sequencer when they hear clock.

- **Start** (0xFA) goes at beat 0 of the run, before its first note, followed at once by the first of **24 pulses a
  beat** (0xF8, `PPQN`). Turned on mid-run, it starts at the next loop none of whose notes has been sent, so Start
  still goes before its first note. After a change of output or `pagehide`, at the next loop's start not yet heard
  (its notes are sent again after Start). No Song Position Pointer is sent, so a loop's start is the only place the
  hardware can join.
- The pulses are on the **straight grid**: swing, nudge and ratchet move notes, never the clock. They are placed on the
  same count of beats as the notes, in the same look-ahead and pump, so they follow every tempo move the notes do. A
  pulse already handed to the port can't be taken back, so after a tempo rise a pulse that would now fall before one
  already sent goes with it instead: the count is kept, and the hardware's beat stays on the pattern's. A pulse due
  more than 20 ms ago (a held-up timer) is not sent: a burst would jump the tempo, and skipping it would leave the
  hardware's count behind the pattern's for good. So the clock sends Stop and starts again at the next loop's start, in
  step. A Start whose beat has passed waits for the next loop the same way.
- **Stop** (0xFC) goes at the pattern's end, after the last let-go there. Everything that lets go of everything (Stop,
  a panic, a change of output, unplugging, `pagehide`, the page going) sends Stop now, after All Notes Off, as does
  turning Send clock off. Now, but never ahead of a Start already handed over for later, which would leave the hardware
  running. Pulses already handed over may land after a Stop: clock while stopped is ordinary MIDI and only sets the
  hardware's tempo. But a Start never goes with a Stop or pulses still to land after it on that port, which would
  start the hardware late or have it count the last run's pulses as this one's: Play straight after Stop (within the
  look-ahead) starts the clock at the next loop, the notes playing meanwhile. A change of channel alone keeps the clock
  running, as clock has no channel. Nothing is sent twice: the player's own `patternEnd` after the end sends no second Stop.

**Mod lanes as CCs** (t-90). A lane names one of the app's panel controls, which the hardware doesn't know, so a lane
is sent only once it is given a CC number. While an output is sent to (not Synth only), each lane's head has a **CC**
select, No CC or 1–119 (120–127 are the channel-mode messages, All Notes Off among them), less the CCs that aren't a
sound parameter: Bank Select (0, 32), Data Entry (6, 38), Data Increment and Decrement (96, 97) and the NRPN and RPN
numbers (98–101), which a lane moving every step would turn into bank changes or rewritten settings. A lane for a
control this synth hasn't got has none. One CC goes to one lane: giving it to another takes it from the first.

- **Where the numbers live.** Per synth, in this browser (`kys.midiCc`: synth id → lane control id → CC), not on the
  pattern: a CC map is the hardware's, not the music's, and a pattern stays synth-agnostic, as it is shared and moved
  between synths. A synth's map that doesn't read is dropped, not the others (`lib/app/midi/cc.ts`).
- **The value.** Across the control's travel as the lane draws it (`lanePos`), 0–127: a knob by its taper (a log knob
  by ratio), a choice by its place among the options the panel shows, a switch 0 or 127. Only values this synth plays
  are sent: the loop carries its lanes' values as `resolveMods` gives them (`PatternLoop.mods`, which the player
  doesn't read), beside the `params` the voice plays.
- **When.** At each change of a lane's value, on the output's channel, on the same count of beats as the notes and in
  the same look-ahead, so swing moves it as it moves the steps. At one beat: a let-go, then the clock, then the CC,
  then the note, so a note plays with the value its step sets. A CC is sent only when its value changes; a step with
  no value on the lane sends nothing. Changes whose time has gone (an edit, a CC given mid-run, a change of port, a
  held-up timer, across as many loops as it takes) aren't sent late one by one: each CC's value in effect goes once,
  now, as a CC is a setting, better late than left wrong. One a lane set on an earlier step and not since is among
  them. An edit's change still to come goes at its own time. An edit sends each CC's value in effect whatever was last
  sent. A value already handed to the port for later can't be taken back, so one sent for before it on that CC goes
  again at its time, after it, and the hardware ends on the edit's (as a note waits for a let-go already handed over).
- **An empty cell** sends nothing, so the hardware keeps the value before it, where the browser synth plays the
  panel's: the panel's value is the app's knob, not the hardware's.
- **On Stop** nothing is sent back: the hardware keeps the last value, as it has no panel value to return to.

**Program change** (`f-midi-hardware-lead` t-92). Notes alone play whatever patch the hardware was left on, so while
an output is sent to (not Synth only) the row offers a **Program**, None or 1–128 (sent as 0–127, as most synths
number their patches from 1), and once one is chosen a **Bank MSB** and **Bank LSB**, each None or 0–127. None is set
to begin with: many synths in the catalogue have no patch memory.

- **Where it lives.** Per synth, in this browser (`kys.midiProgram`: synth id → program, MSB, LSB), not on the
  pattern: which program holds which sound is the user's own hardware's business. A synth's that doesn't read is
  dropped, not the others'.
- **When.** On Play, a run from the top: after the release before it, Bank Select CC 0 (MSB), then CC 32 (LSB), each
  only if given, then the Program Change, on the output's channel, now. A synth needs a moment to load a patch, so
  nothing on the channel goes before `PROGRAM_LEAD_MS` (30 ms) after it: a first note due sooner waits that long, and
  a lane's CC with it (a patch loading sets its controls back), and the clock's Start, the hardware's downbeat. A note
  held back ends where it did, so the note after it is not overlapped (a slide on a mono synth), unless it would
  end before the hold does: then it keeps its length. Notes due later keep their time. The browser synth is not
  held back, so with Both its first note leads the hardware's by up to that much.
- **Not sent** with no program, with the output not sent to, for a run started part-way (a MIDI Continue: the patch
  went at its Start), or on a change of program, output or channel mid-run. The next Play calls it up.

Not in it (the feature's later tasks): riffs or keys played outside the sequencer, and CCs filled in from the synth
specs' MIDI charts.

Tests: `tests/unit/lib/app/midi/cc.test.ts` (the value for a linear knob, a log knob, a choice and a switch; which
lanes send); `tests/unit/lib/app/midi/scheduler.test.ts` (timing with swing, nudge, ratchet and slide against a fake clock,
the look-ahead, tempo, late notes, overlapping pitches, boundary-held notes, edits and Stop inside the window, the end,
a change of port; the clock's pulses at two tempos, a tempo move inside the look-ahead, Start before the first note and
Stop after the last let-go, turning it on and off mid-run, a change of port, Stop never ahead of what was queued, a
held-up timer; lane CCs ahead of the note at their beat, sent on change only, each CC's value in effect after an
edit, a CC given mid-run, a change of port and a held-up timer across loops, an edit's change still to come at its
time, an edit's value after one already handed over for later, nothing on Stop; the program change: nothing when none is set, program
alone and bank then program on the channel, the first note and its CC held back by the lead, again on the next Play,
none part-way or for a byte out of range); `clock.test.ts`; `tests/unit/components/app/sequencer/use-midi-out.test.tsx` (the real `useMidi`
with a fake `requestMIDIAccess`: one grant, the choice, the channel, every release, unplugging, Send clock per
output, lane CCs per synth and sent, the program per synth and sent before the first note, and the row); `mod-lanes.test.tsx` (the lane values a loop carries, the CC
select);
`use-midi.test.tsx` (outputs); `sequencer.test.tsx` (the run id, what MIDI out is told, the mute); and
`pattern-player.test.ts` (run echoed, muted).

## MIDI in: following a clock

The sequencer can follow a drum machine or DAW that is already running, rather than always being the master
(`f-midi-hardware-lead` t-91). The code is `lib/app/midi/follow.ts` (the follower: pure, no timers or Web MIDI) and
`components/app/sequencer/use-clock-in.ts` (the choice, the input, the timer, and the wiring to the sequencer).

**Choosing the source.** **Clock** in the readout, beside Tempo, once MIDI is connected: Internal (the sequencer's own
tempo and Play, as before) or one MIDI input. A screen setting under `kys.midiClock`, kept in this browser only, as
`kys.midiOut` is. An input chosen and unplugged stays listed as not connected, and the sequencer is its own clock until
it is back. Settings has the same choice, with Send clock, as **Clock** (t-478, [`profiles.md`](./profiles.md)). The inputs come from the page's one MIDI grant: `useMidi` now lists `inputs` beside `outputs`, and hands
clock, Start, Continue, Stop and Song Position (0xF8, 0xFA, 0xFB, 0xFC, 0xF2), with each one's `timeStamp` and the
input it came on, to whoever `listen`s. Only the chosen input's are read. Notes and the mod wheel go on working from
every input, the chosen one too.

**Transport.**

| From the input       | The sequencer                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| Start                | Plays from beat 0 on the next pulse (a Start while playing starts again from 0)                   |
| Continue             | Plays on the next pulse from the clock's count: where it stopped, or where a Song Position put it |
| Continue, playing    | Nothing: some send one on a loop jump, and the clock never stopped                                |
| Song Position        | Moves the count, while stopped (in sixteenths). A DAW sends one before Continue when moved        |
| Stop                 | Stops, letting go of everything as Stop does, MIDI out's All Notes Off included                   |
| No pulse for 2 beats | Counts as Stop, while playing                                                                     |
| Clock alone          | Starts nothing: its tempo is read and shown                                                       |

Continuing part-way through a pattern starts the player at a loop and a beat within it: `pattern` takes an `index` and
a `beat` (both 0 if left out), and plays nothing that falls before that beat: a note begun before it is passed over
with its let-go, which would otherwise let go of a later note on the same key. The loop is found from the pattern's
length (every loop is as long), so a pattern that plays once has nothing past its end to continue from, and Continue
there plays nothing. MIDI out's scheduler starts its count at the same loop and sends nothing before the beat. This is
the one change to the player the feature needed.

**Tempo.** Read from the pulses' timestamps, by a least-squares line through the last beat of them (24 spacings), so
the 1 ms or so a USB timestamp jitters by averages out: within 0.1 BPM or so at 120. Over the first beat of pulses
each reading is taken, as each is better than the last; after that it is taken as the tempo (and shown, and sent) only
once it moves more than 0.25 BPM (`TEMPO_STEP`), as each tempo sent is a message to the player
and a move of MIDI out's look-ahead. A clock coming back after a gap of more than 2 beats has its tempo read afresh.
The tempo is sent to the player as `tempo`, without editing the pattern: the Tempo encoder shows the clock's, read-only
(`Encoder`'s `readOnly`), and the pattern keeps its own for when the clock is let go. Meanwhile the pattern's own tempo
and the panel's tempo knob (the TB-303's) are not sent, and the knob does not edit the pattern's tempo: its tempo is
taken when the clock is let go. A run Play started here goes on, at the pattern's tempo again.
A Start or Continue that plays nothing (the sound not yet allowed, a pattern past its end) is not waited on: a Play
pressed later is a run of the page's own, not held to the beat the clock asked for.

**Phase.** A tempo alone drifts. On every beat (every 24th pulse) the player's beat heard at that pulse is compared with
the clock's count, and three quarters of the difference (`GAIN`) is made up over the beat after, by sending the tempo
moved by at most a tenth either way (`MAX_NUDGE`). The player's beat is read from its own `loop` events, each placed in
`performance.now()` time by the audio clock MIDI out uses (`audioClock`), so what is matched to the pulses is what is
heard, output latency and all. That makes up the latency at Start too: the run starts on the pulse, is heard a little
after it, and is pulled onto the clock over the first beat or two. With pulses jittered by 1 ms, the beat is held
within 3 ms over 64 bars, and after a change of tempo; no message to set the player's beat outright was needed.

- **Only a run the clock started is held to its beat.** Play pressed here while following still plays, from the top, at
  the clock's tempo: there is no beat of the clock's for it to be held to until a Start or Continue.
- **Another pattern while the clock's run plays** (one opened, another sound's riff) starts where the clock is now,
  not from its top, and is held to it from there, so the bars stay lined up with the drum machine's. One that plays
  once and is already past its end starts from its top, as it would without a clock.
- **No clock goes out while one comes in**: MIDI out's Send clock (t-89) is not sent, and not offered, while a clock is
  followed, whatever the choice says, so a DAW echoing it back can't have the two chase each other. Let go of the clock
  and it is sent again as chosen.
- **The input going away** (unplugged, another source chosen, MIDI turned off) stops a run the clock started, as a Stop
  would, and the sequencer is its own clock again.

Tests: `tests/unit/lib/app/midi/follow.test.ts` (a simulated player heard 40 ms after it is told, and jittered pulses:
the tempo within 0.5 BPM at three tempos, nothing on clock alone, the beat within 3 ms over 64 bars, a start at the
wrong tempo pulled in, a change of tempo, the nudge's limit, Stop and Continue, Song Position, Start while playing, Continue while playing, a start that plays nothing, the
first beat refining the tempo, a
dropout and none while stopped, a run it did not start, nothing after a stop); `pattern-player.test.ts` and
`scheduler.test.ts` (a run started part-way); `use-midi.test.tsx` (inputs, and clock messages with their input); and
`use-clock-in.test.tsx` (the real `useMidi`, `useSequencer` and `useMidiOut` with a fake `requestMIDIAccess`: the
choice kept, an unplugged source, only the chosen input read, Start, Continue part-way and Stop driving the
sequencer, a dropout on the timer, the input let go of, another pattern mid-run, the tempo not the pattern's, the
clock-out lock and its release; and the readout's Clock select and read-only Tempo).

## Playing along: count-in, metronome and drums

What plays along with a pattern (t-266, t-267) is rendered by the pattern player on the audio thread
(`lib/app/synths/audio/backing.ts`), so every click and hit lands on its sample, in time with the notes. It is silent
on a muted (MIDI-only) run, and dry: the worklet renders it on a second output (`numberOfOutputs: 2`; the main-thread
fallback on channels 2 and 3, split apart), which the engine connects straight to the speakers, past the scope and the
outboard effects rack (t-305). Only the synth goes through the effects. An offline render (the probe, `check:synths`)
passes no backing buffers, so it is mixed into the synth's output there.

- **Count-in** (on by default). `pattern` can carry `countIn` (beats; the sequencer sends `COUNT_IN_BEATS`, one bar of
  4). The player holds the loop for that many beats while it clicks, the first accented, and only then announces loop
  0, so the playhead, MIDI out and its clock start on the downbeat after the count. The sequencer asks for it when Play
  starts the pattern (Play pressed during a patch load counts in once the load ends), and when the user opens a pattern
  while one plays (which starts it again from its first step). There is no count-in while a MIDI clock is followed, on
  a muted run (a run muted during its count starts at once), for a start part-way (a Continue), for another sound's
  riff arriving while it plays, for the sound's default pattern taking the riff's place (`load`'s `quiet`) or one the
  tutor writes (`countIn: false`), for a lesson's Replay, or for the riff starting again as a patch is picked.
- **Metronome** (off by default): a click on every beat from beat 0, accented on each bar of four.
- **Drums** (off by default): one of the beats in `lib/app/sequencer/drums.ts`, a bar of sixteen sixteenths played by
  synthesised voices (kick, snare, clap, closed and open hat, rim), swung by the pattern's swing. Sixteen beats: four
  on the floor, techno, disco, pop backbeat, electro, hip-hop, trap, funk, breakbeat, one drop and half-time, and
  (t-304) motorik, synthwave, two-step garage, bossa nova and a jazz ride. Raga and Irish traditional styles, like ambient, get none. **Match** picks the
  beat with `drumStyleFor`: words in the pattern's Inspired by (a genre, or an artist known for one) first, with
  beatless styles (ambient, drone, film scores, classical) getting none; otherwise the tempo and swing.

The bar is always four beats from the pattern's first step, whatever the loop's length; a start part-way at loop
`index` takes the loops before to be as long as this one. `backing` on `pattern`, or
`patternBacking` while it plays, carries the metronome and the beat's hits; the player checks both
(`playableBacking`) as it checks a loop. The three settings are a screen setting kept in this browser (`kys.backing`,
`components/app/sequencer/use-backing.ts`). Choosing another patch puts the drums on Match and the Count-in on, from Off too
(t-277; the Metronome is left be). The page calls `backing.newPatch()` where a patch is picked (a library sound, a tutor design, one of your sounds, a shared sound opened), not when what is open changes, so a reload, the stored or account panel arriving, or another tab keeps what was chosen. Where a pattern came from the library, `LoadedPattern.inspiredBy` carries
its Inspired by for Match, when that is a genre or an artist (`styleWordsOf`: a work's title or a synth's name says
nothing of a style); the sound's own riff goes by its default pattern's, which the catalogue sends as
`defaultPattern.style`. The tutor sets all three with `choose_drums` ([`tutor.md`](./tutor.md#drums)).

## The effects a pattern brings

`f-livelier-patterns` t-302. The outboard effects rack (`lib/app/synths/audio/fx.ts`, drive → chorus → delay → reverb)
is **not a standing setting** (owner ruling, 2026-11-22): every patch chosen or created starts with it off, unless the
patch comes with effects of its own.

- **A sound may carry its own `fx`** too, and then the pattern's are not used: [`patch-effects.md`](./patch-effects.md).
- **A pattern may carry `fx`** (`PatternFxSchema`): the units it wants, each at its levels (0..1, the rack's own). A
  unit it names is switched on, every other off, and the rack on. Most patterns have none.
- **A sound's default brings them.** The catalogue sends the default's effects as `defaultPattern.fx`, and choosing
  the sound turns the rack to them (`rackForPatch`). A patch with none (another library sound, the Default patch, a
  tutor design, one of your sounds, a shared sound) turns the rack off, its knobs left where they were for when the
  visitor switches it on again.
- **The page does it where it puts the drums on Match** (`choosePatch` in `synth-page.tsx`, with `chosenSound` from
  `lib/app/synths/default-patch.ts`), so the same rule holds: a reload, the account's copy arriving or another tab is
  no patch chosen, and the rack stays as it was. The visitor can still turn the rack on and set it for the patch in
  front of them; the next patch chosen replaces that.
- A pattern opened in the sequencer's picker over the same sound does not move the rack: only a patch chosen does, or a pattern of the tutor's that names effects, as it is
  applied.
- The drums, count-in and metronome never pass through it ([Playing along](#playing-along-count-in-metronome-and-drums)).
