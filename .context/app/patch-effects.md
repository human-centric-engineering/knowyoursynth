# Effects as part of a patch

`f-patch-effects` (§72). A patch may come with effects: some of the outboard rack's units (drive → chorus → delay →
reverb, `lib/app/synths/audio/fx.ts`), each at its levels. Choosing the patch turns the rack to them. The Model D is the
model for how every synth's patches are voiced; what else a library should hold is
[`library-blueprint.md`](./library-blueprint.md).

## Where a patch's effects live

- **On the sound: `Preset.fx`** (`SynthSound.fx`, `{}` in the database for none). It wins whole over the effects its
  default pattern brings (`PatternFx`, [`sequencer.md`](./sequencer.md#the-effects-a-pattern-brings)): the two are never
  mixed. `soundFx()` in `lib/app/synths/default-patch.ts` is the one place that says which.
- **Why not on the pattern alone:** a pattern may be shared by several synths, and what suits a Model D lead does not
  suit the next synth playing the same song.
- A family sibling's copy of the sound, a sound made from a template, and a patch played on Home all bring them.
- The admin API takes `fx` on a sound, and `null` removes it: the sound then comes with its
  default pattern's, if that has any, so a patch meant to be dry needs a pattern without. An edit that does not name it keeps it. The admin form has
  no field for it yet.
- A sound of the user's own holds no effects: a saved copy starts with the rack off.

## How the player shows them

`components/app/synth/effects-switch.tsx`.

- **On the Play deck's bar** the Effects switch names the units that are on, whatever the tray holds. The power button
  joined to it turns the rack off and on, and changes nothing else, so the settings come back as they were.
- **Under 1024 px** the same switch is beside the patch's name, and on the phone player under the patch picker: there for a
  patch that comes with effects, or while the rack is on.
- A patch that comes with effects **still names them, struck through, while they are off**. The tip says it comes with them.
- **In the library** such a patch has a small wave under its kind, with the units in its tip.
- **The synth's own effects** (a Donner B1's delay, a Poly D's chorus) are told apart from the rack's: a patch that uses
  them has a second mark, in the accent colour, and the rack says which are on, following the panel. Both read
  `ownEffects()` in `lib/app/synths/lib/own-effects.ts`, which works from what `toEngine()` gives the voice, so a new
  synth is covered without a list. `SynthDef.ownEffects` adds only what the engine cannot say: that a drive stage is an
  effect, another name for one, or the output that must be patched before it is heard.

## Voicing a library

Each synth that has them keeps them in `scripts/app/sounds/<id>/effects.ts`, exported from its `sounds.ts` as `EFFECTS`.
`write.ts` puts them on the sounds. They are written with `voiced()` (`effects-kit.ts`) in a player's units:

```ts
'fifths-lead': voiced(108, { echo: [0.75, 0.32, 0.24], room: [2.2, 0.2] }),
//             bpm           beats, feedback, mix           seconds, mix
```

1. **Take every patch in turn.** It goes in `EFFECTS`, or in `DRY` with the reason. Neither fails the test.
2. **Choose by what the patch is for:**
   - **Leads** get an echo in time and a room. The echo is a dotted eighth or a quarter, set under the line so the next
     note is always louder. Fast lines get a shorter one with less feedback.
   - **Imitations of wind, strings and voice** get a room, and little or no chorus: a chorus says "synth".
   - **Pads and drones** get chorus and a long room. An echo is only for one that leaves gaps.
   - **Plucks, keys and arpeggios** get an echo that falls between their notes.
   - **Basses** are mostly dry, or have a little drive, chorus or a short room. Sub and tight funk basses stay dry.
   - **Drive** is for sounds that are meant to be dirty.
3. **Time the echo to what plays.** The tempo is the default pattern's, not the riff's where they differ. The test reads
   both, so a pattern whose tempo is changed fails until the echo follows.
4. **Keep the loudness.** On and off should differ in character, not level. Run
   `npx tsx scripts/app/sounds/check-effects.ts <id> [soundId…]`: it plays each patch dry and through the real rack in a
   headless Chrome and exits 1 on any more than 3 dB apart. Drive raises the level most (keep it near 0.2 to 0.3);
   chorus on one low steady tone can cancel it. A long room is what lowers a pad most. Oscillators
   drift, so one take differs from the next by up to 1.5 dB: a patch near the limit is played five times and judged by
   the mean. Needs Chrome, so it is not in CI.
5. **Listen.** None of these checks can say that a patch sounds good.

The reasons a patch is left dry are the four in the Model D's file: it is all low end, it is meant to be tight, its slow
beating is the sound, or it imitates something close by.
