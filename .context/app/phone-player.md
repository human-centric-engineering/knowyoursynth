# The phone player

`f-phone-player` (§58). On a phone a synth opens in a view built for the phone: the patch picker and Play, a few of
the synth's main controls drawn large, the keys, and the lesson. The full panel is one tap away. Owner's ruling,
2026-12-05: most visitors arrive from social media on a phone, and today a phone gets the full panel drawn at least
1600 px wide and scrolled sideways, under a note that it is made for a bigger screen (D10).

This page is the design (t-407), built in t-408. Where the build differs from it, **As built** below says so.

**Sign-off:** the owner signed it off as written on 2026-12-10: four to six main controls, the full panel remembered per
browser, landscape chosen by height, and the proposed lists.

**Redrawn** in `f-phone-look` (§69): the same things on it, in the new look. **In the new look** below is how it is
drawn now, and holds where a size or a colour in the design differs from it. The pictures here are the design's mocks.

## What it is, and what it is not

- **A view of the synth page, not a page of its own.** `SynthPage` holds the same state either way: the patch, its
  values and cables, the lesson step, Undo, the engine. The phone player draws a part of it. Switching to the full
  panel and back changes nothing on the synth, and the URL stays `/synths/<id>`.
- **Every synth, no account.** It works from the definition and the patch on screen, so the try-me synths and every
  other listed synth get it, signed in or not.
- **Not in it:** the layers over the panel (In use, Sensitive, Live signal, Signal), the tour, Find a control,
  the sequencer and its Pattern picker, the effects rack, the scope and harmonics, MIDI, and patching cables. Each is
  on the full panel; a patch that comes with effects has their switch under its picker
  ([`patch-effects.md`](./patch-effects.md)). Play still plays: the patch's riff, or on a synth with its own sequencer (the Subharmonicon) that
  sequencer, as today (`sequencer-synths.md`).

## When the phone player is chosen

**By the window's size, never by pointer or touch** (the repo's ruling: small-screen work goes by width, so a narrow
desktop window behaves as a phone does):

```ts
// components/app/synth/rotate-prompt.tsx, beside PHONE_QUERY
export const PHONE_PLAYER_QUERY = '(max-width: 639px), (max-width: 1023px) and (max-height: 479px)';
```

- **Portrait phone:** under 640 px wide, the width `PHONE_QUERY` already uses for the rails' menus (t-286).
- **Landscape phone:** 640–1023 px wide but under 480 px tall. A phone on its side is 844–932 px wide and about
  340–410 px tall, where the full panel fits only as a strip. A landscape tablet (1024 × 768 and up) and a desktop
  window are never caught. This adds a height test to the width rule, not a pointer test, so a short narrow desktop
  window gets the phone player too.
- **Full panel:** the header's **Full panel** button, and a tap on the panel picture, show the page as it is today.
  The choice is kept in this browser (`kys.phoneView` = `panel`, in `storage.ts`), so someone who prefers the panel
  keeps it. While the phone player's query matches, the full panel's D10 note (`RotatePrompt`) is replaced by a bar
  with a **Phone player** button that goes back and clears `kys.phoneView`. The bar is not the note: it shows whether
  or not the note was put away (`kys.rotateSeen`), and it has no OK, so a stray tap on the panel picture can never
  leave a visitor on the full panel with no way back. It replaces both of the note's wordings, so a small portrait
  tablet (600–639 px) that also matches `PORTRAIT_TABLET_QUERY` sees the bar, not "turn your tablet". Above the
  query the note is unchanged.
- **The first paint is chosen by CSS.** `useMediaQuery` is false on the server and while the page hydrates, so a
  view chosen in script alone would paint the full panel first on every phone and swap a frame later. So the server
  HTML holds the full panel as today, inside a wrapper that `PHONE_PLAYER_QUERY` hides in CSS, and beside it a
  skeleton of the phone player (the header, an empty tray, the keys' strip) that the same query shows. A desktop's
  first paint is the full panel, unchanged: no skeleton, no layout shift. A phone's first paint is the skeleton.
  Once the client has read both the query and the stored choice (`kys.phoneView` is also read with an _unknown_
  server snapshot, so neither is guessed), it mounts the chosen view alone and drops the other. The cost is on the
  phone: the hidden full panel is hydrated once before it is dropped, and its mount effects run and tear down
  (resize and fit observers, stored-setting reads). t-408 lists those effects, and any with an effect the visitor
  would notice (an audio, worklet or MIDI start, a permission prompt, a storage write) is kept out of the hidden
  shell and mounts only once the view is chosen. A phone whose visitor chose the full panel
  sees the skeleton until the stored choice is read, then the panel: the one swap left, and only for them.
- Crossing the query (turning the phone, widening the window) swaps the view without a reload. The engine and the
  patch carry on, as they do when the bottom sheets remount at `lg`. A finger held on a key is let go: the swap
  unmounts one `Keyboard` and mounts the other, and `Keyboard` lets every finger go when it unmounts (its window
  listeners' cleanup), so no note is left sounding. t-408 tests that a held key sends its note-off on the swap.

## The layout

Portrait, 390 × 844 (an iPhone 15). The keys and the bar of four buttons are pinned to the bottom. The middle
scrolls when what is in it is taller than the room left.

![The phone player in portrait: the Model D on the Default Saw](./phone-player/portrait-main.png)

From the top:

1. **Header (48 px).** The synth's name as the synth picker (`SynthPicker variant="caption"`), About, and **Full
   panel**.
2. **The panel picture.** The faceplate drawn whole at the page's width, at most 118 px tall (a tall panel such as
   the Jupiter-8's three rows is drawn narrower and centred). It is not live: a tap anywhere on it opens the full
   panel. The main controls are ringed in blue-green on it, so the visitor sees where they are on the real instrument. It
   is `SynthPanel` rendered on the client as a static SVG at the patch's values (no handlers), with a blue-green ring
   drawn over each main control's reach (`controlReach()`). It is not the picker's thumbnail (`panel-thumbnail.ts`):
   that is a cached 240 × 100 PNG at `init`, blurry at a phone's full width and with no rings.
3. **Patch and Play (44 px).** `SoundPicker compact` and `PlayButton`, as the Play deck's bar has them.
   The picker opens the Library sheet.
4. **The controls tray.** The main controls, three to a row, in the faceplate's own colours (`faceRoles()`, as the
   Sound Design strip is drawn: the face, its darker shade and the silkscreen ink). Each is the control drawn large
   (about 84 px), its name, and its value as the inspector reads it (`formatValue`). Undo sits in its head.
5. **The lesson and Make it yours** (see Lessons below).
6. **The keys.** `Keyboard` as below `lg` today: 44 px keys, the drag strip above them, octave buttons, Hold and the
   wheel. About eight white keys show, a little over an octave.
7. **The bar.** Library, Lesson, Inspector, Ask AI: the four bottom-sheet buttons the page already has below `lg`.
   Tapping a control's name opens the Inspector sheet on it (`focusStore`), as a tap on the panel does today.

![The Jupiter-8: faders drawn on their own, and a patch's Make it yours](./phone-player/portrait-faders.png)

**Landscape, 844 × 390** (as designed; **In the new look** has it as drawn now). One header row carries the name, the patch picker, Play and Full panel (with the panel
picture shrunk into the button). Under it the tray lays the six controls in one row, with Make it yours (or the
lesson's step card) beside it. The keys take the rest of the height and show about two and a half octaves. The bar's
four buttons are icons at the header's left (not drawn in the mock). The tray is one row in landscape whatever the
step sets: past six cells it scrolls sideways (the last cell cut at the edge, so it reads as more), never wraps,
and the keys keep at least 150 px of height. In Safari with its bars showing (about 330 px of 390) that leaves the
header 44 px and the tray about 130 px.

![The phone player in landscape: the TB-303](./phone-player/landscape.png)

## Which controls are the main ones

### The proposal: a short list on the definition

```ts
// lib/app/synths/contract.ts, on SynthDef
/** Four to six control ids, in order: what the phone player shows for this synth (f-phone-player). */
mainControls?: string[];
```

Optional in the type, required in practice: a test over `SYNTH_DEFS` (beside `validate.ts`'s) fails a definition that
lacks one. Each id must name a control, the list must have no repeats, at least four ids and at most six, and none
may be a `ui` control (a panel mode that is part of no sound). Where `pointerControl` finds the control that sets
the filter's cutoff, the list must include it: no synth's phone player leaves the filter out. Its inputs are the
synth's Default patch: `values` are `init` with the Default patch's `set` over it, and `ctx` is the engine context
of the Default patch's cables (the wheel at 0), so on a modular the knob found is the one the patch on screen routes
to the filter. Where it returns null (no knob on show moves the cutoff with that patch), the rule does not apply and
the test passes that synth by name, in a list the test holds, so a null is never a silent pass.

Every playable definition gets one in t-408 (58 in `SYNTH_DEFS` today). A family's members that share ids (the Model
D and the Minimoog Model D) share the list. A script drafts each list from the synth's library (below), and t-408
fixes the drafts by the rules above and by hand where the draft is wrong.

**Why a list and not a derived pick at run time:** both derivations were measured (next section). The sound map
picks what moves the sound most, which is tuning and volume, and it is too slow for a phone. The library's
Make it yours count picks well on a synth with a big library, but leaves the filter out of the D MINI's and picks
utilities on a modular. Either is a good first draft and neither is safe unread. 58 short lists are a few hours'
work once, and the owner can change any of them by editing one line.

### Proposed lists for the measured synths

| Synth                     | Main controls (in order)                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Model D, Minimoog Model D | CUTOFF FREQUENCY, EMPHASIS, AMOUNT OF CONTOUR, DECAY (filter contour), DECAY (loudness contour), GLIDE           |
| D MINI                    | CUTOFF, EMPHASIS, Contour amount, DECAY, DETUNE, MOD DEPTH                                                       |
| Jupiter-8 (poly)          | Filter cutoff, Resonance, Filter envelope depth, ENV-1 decay, ENV-2 release, Cross mod                           |
| 2600 (semi-modular)       | INITIAL FILTER FREQUENCY, RESONANCE, ADSR (VCF CONTROL), ATTACK TIME, DECAY TIME, INITIAL OSC FREQUENCY (VCO 2)  |
| System 55 (modular)       | 904A FIXED CONTROL VOLTAGE (cutoff)†, REGENERATION, 911 (1) T2, 911 (1) E SUS, 921B (2) FREQUENCY, 921 FREQUENCY |
| Subharmonicon (sequencer) | CUTOFF, RESONANCE, VCF EG AMT, VCA DECAY, RHYTHM 1, TEMPO                                                        |
| TB-303 (sequencer synth)  | CUT OFF FREQ, RESONANCE, ENV MOD, DECAY, ACCENT, WAVEFORM                                                        |

† Unverified: the cutoff knob is whichever `pointerControl` finds with the Default patch's cables (the sound map
ranked 902 (1) FIXED CONTROL VOLTAGE), and t-408 puts that knob here. The System 55 list is checked in t-408 against what its Default patch's cables route: on a modular a knob is main
only when the patch on screen uses it. A modular whose Default patch routes no envelope through its filter takes the
controls that patch does route.

### What the two derivations pick (measured 2026-12-09)

Measured on the Default patch with the sound map's own code run offline (`buildJobs` and `summarise` from
`lib/app/synths/lib/soundmap.ts`, `createProbe` from `lib/app/synths/audio/probe.ts`, single-threaded on an M-series Mac), and from the library sounds in
`prisma/seeds/app-knowyoursynth/data/sounds/<id>.json`, counting each sound's Make it yours moves (`tweaks`) once.

| Synth            | Sound map, most sensitive first (time)                                                         | Make it yours, most named first (sounds)                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Model D          | TUNE, VOLUME (output), VOLUME (osc 1), DECAY (loudness), EMPHASIS, SUSTAIN (1.5 s)             | EMPHASIS 85, MOD DEPTH 70, CUTOFF 67, DECAY (loudness) 47, LFO RATE 40, DECAY (filter) 39 (240)     |
| Minimoog Model D | VOLUME (output), TUNE, VOLUME (osc 1), DECAY TIME, EMPHASIS, SUSTAIN LEVEL (1.1 s)             | DECAY TIME 21, EMPHASIS 19, CUTOFF 13, DECAY TIME (filter) 11, VOLUME (osc 2) 11, Osc 2 freq 9 (59) |
| D MINI           | VOLUME, EMPHASIS, DETUNE, DECAY, SUSTAIN (0.7 s)                                               | DETUNE 4, Waveform 3, LFO wave 2, LFO RATE 2, OSC MOD 2, Contour amount 1 (14): **no CUTOFF**       |
| Jupiter-8        | VOLUME, VCA level, Resonance, ENV-2 release, VCO mod ENV-1 depth, VCO mod LFO depth (2.8 s)    | Filter cutoff 22, Resonance 18, Cross mod 12, VCO-2 range 11, Tremolo depth 10, LFO rate 9 (150)    |
| 2600             | VCO 3 INITIAL FREQUENCY, VCO 3 FINE TUNE, PHONES, ADSR (VCA), VCA (MIXER), SUS LEVEL (5.3 s)   | RESONANCE 51, DECAY TIME 29, INITIAL FILTER FREQUENCY 26, VCO 2 FREQUENCY 19, ADSR (VCF) 18 (150)   |
| System 55        | 921 FREQUENCY, 902 (1) FIXED CONTROL VOLTAGE, 911 (1) E SUS: three in all (10.3 s)             | 995 ATTENUATOR 1 20, 921 FREQUENCY 17, 911A DELAY TIME 16, 960 VERNIER 14, 921B (2) FREQ 14 (150)   |
| Subharmonicon    | VCO 1 FREQ, VCO 1 SUB 2 LEVEL, VCO 2 SUB 2 LEVEL, VCO 1 SUB 1 LEVEL, VCO 2 SUB 1 LEVEL (3.5 s) | RHYTHM 1 32, VCA DECAY 22, RHYTHM 2 20, CUTOFF 17, VCO 2 FREQ 15, QUANTIZE 12 (128)                 |
| TB-303           | TUNING, RESONANCE, VOLUME, CUT OFF FREQ: four in all (0.5 s)                                   | CUT OFF FREQ 40, RESONANCE 39, DECAY 34, WAVEFORM 33, ENV MOD 15, TUNING 8 (150)                    |

What this shows:

- **The sound map answers a different question.** It ranks what a small nudge changes most. That is tuning, volume
  and mixer levels, because those change any sound, so it leads with TUNE and VOLUME on every synth here. On a patch
  with the filter open (the Default Saw) the cutoff barely registers. It also costs 0.5 to 10 seconds of rendering on
  a desktop, several times that on a phone, before anything could be drawn.
- **Make it yours is the better signal where the library is big.** The Jupiter-8's and the TB-303's top six are
  close to what a player would pick. It breaks down on a thin library (the D MINI's 14 sounds leave CUTOFF out) and
  on a modular (the System 55's top move is an attenuator).
- **No fixed six covers a patch's own moves.** Across all 58 libraries, a synth's six most-named Make it yours
  controls hold between 25% (SOLAR 42N) and 95% (TB-303) of its sounds' moves, about half on most. So the patch's
  own moves are shown as well (below), not folded into the list.

### The patch's own moves: Make it yours

Under the tray, a library patch shows its Make it yours moves as chips: the first with its words ("Filter cutoff:
raise to 7. Brighter, like sunlight on the sand."), the rest by name. A tap on a chip lights its control in the tray
when it is one of the main controls. When it is not, the tray gains a seventh cell at its end for that control while
the chip is chosen, marked as this patch's. Every library sound has at least one move, so every library patch has
the card. The Default patch, and a sound of the user's own with no lesson, have no card.

## Drawing a control outside its panel

**Knobs and faders are the panel's own components** (`Knob` and `Fader` from `components/app/panel/parts.tsx`), each
drawn alone in an SVG of its own, its view box the control's reach (`controlReach()`), scaled to about 84 px. So a
Model D knob looks like the Model D's and a Jupiter fader like the Jupiter's, and the drag, the value steps and the
ghost pointer are the code the panel already runs, with the one change below for scrolling. Faders are drawn longer
than on the panel (the cell's height, not the control's `len`: 200 units by default, 58 on the Jupiter-8 and CS-80), since a short fader scaled up stays a short throw: the tray passes the `Fader` a copy of
the control with `len` set to the cell's length, and takes the view box from `controlReach()` of that copy, so the
drag's `moved / len` matches the track drawn.

**The tray scrolls with the page.** The panel's controls are `touch-action: none`, so on the panel a drag never
scrolls. The tray fills most of the middle, which scrolls when a step sets more than six controls, so there a swipe
over a cell must scroll, not turn. In the tray a knob is `touch-action: pan-y` and turns by a horizontal drag only
(right raises); a drag that starts mostly vertical scrolls the page and leaves the knob alone. A fader turns only
from its cap (the cap `touch-action: none`, the rest of the cell `pan-y`). Segments are taps.

Neither is what the panel's code does today, so t-408 adds a tray mode to it. `useKnobDrag` (in `parts.tsx`) takes
pointer capture and calls `preventDefault()` on pointerdown, adds the vertical and horizontal moves together, and
its hit circle is `touch-action: none`. In the tray mode it waits for the first few pixels of movement: mostly
horizontal, it captures the pointer and turns by the horizontal move alone; mostly vertical, it lets the pointer go
to the page. The panel's `Fader` has one transparent hit rect over the whole slot and cap; the tray mode gives it a
hit target over the cap alone and leaves the slot to the page. The panel keeps its own behaviour.

- **Drawn alone, not cut out of the panel.** The first mock cut each control out of the rendered panel: the
  Jupiter-8's faders are so close together that every cut showed its neighbours. Rendering the one control into its
  own SVG draws nothing else.
- **Switches, rockers, buttons and selects become a row of labelled segments** in the tray's ink: one per position,
  named by `option.label` (Sawtooth | Square for the TB-303's WAVEFORM; the mock shortens them). A slide switch scaled up is still a small target whose
  positions are named only by panel print outside the control. A bool control is a two-segment Off | On. A select
  of more than four positions is a dropdown.
- **No jacks.** Cables are not patched in the phone player.

## Lessons in the phone player

A lesson step is a panel state (`synth-page.md`), and the phone player keeps that. Stepping sets every control and
cable the step names, whether or not the phone player shows them, so the sound is always right.

![A lesson step: the tray shows the step's own controls](./phone-player/portrait-lesson.png)

- **The tray follows the step.** With a step chosen, the tray shows the controls that step sets, in the step's own
  order, numbered ①②③ in their module's colour, as the lesson card and `LessonBadges` number them on the panel. Its
  head reads "Step 4 · what it sets", with **Main controls** to go back. Finish, choosing another patch, or Main
  controls puts the main controls back. A step's controls are rarely the main ones: only 3% of the 18,636 library
  steps set controls that all sit in their synth's six most-named. So a tray that kept the main controls would show
  almost nothing of the step.
- **More than six:** 69% of steps set six controls or fewer. The tray takes as many rows as the step needs, and the
  middle of the page scrolls. The keys stay put.
- **The step card and the chapters take the panel picture's place.** While a step is chosen, the chapters (numbers
  in module colours, as under `sm` today) and the step card (title, why, Previous, Replay changes, Next step) stand
  where the panel picture was. Full panel stays in the header.
- **Next step makes its moves in the tray.** The moves run as on the panel (`stepMoves`, `moveStore`): each control
  lit, then turned into place, the move being made ringed. A control in no tray cell is moved without being shown.
- **Steps that patch cables** (19% of steps; nearly every System 55 step) say so on the card ("This step patches 2
  cables") with **See it on the full panel**, which opens the full panel at the same step. The cables are in either
  way.
- Step 0 and the Default patch's checklist behave as a step does: the tray shows the controls the checklist step
  names.

## As built (t-408)

The code: `components/app/phone-player/` (`phone-player.tsx`, `tray.tsx`, `view-choice.ts`), `SynthPage` choosing the
view, the tray mode in `components/app/panel/parts.tsx` (`PanelCtx.tray`), and `mainControls` on every definition.

- **The System 15, 35 and 55 lists are not the proposed one.** Their Default patch is a 921 sawtooth into a 902 VCA
  opened by 911 (1): no filter is patched, so `pointerControl` finds no cutoff knob. As the rule above says, they take
  the controls that patch routes: 921 FREQUENCY, 902 (1) FIXED CONTROL VOLTAGE, and 911 (1) T1, T2, E SUS and T3.
- **No cutoff knob with the Default patch** on eight synths, named in `main-controls.test.ts`: the three modulars, the
  Easel, the SOLAR 42N, the 0-Coast and the two Syncussions.
- **A lesson starts from the bar's Lesson sheet**, as it does on the full panel below `lg`. Once a step is chosen the
  step card and its chapters stand in the panel picture's place.
- **The hidden full panel on a phone's first paint** mounts and is dropped once. Its mount effects: the fit and scroll
  observers (`useKeepCentre`, `useStripFit`, `useFitPanel`, which take the view as a key so they watch the panel
  again when it comes back), the keyboard's window listeners, and the videos and links section's read of its links,
  one request the visitor does not see. None starts audio, a worklet or MIDI, asks a permission or writes storage.
- **In landscape the panel picture was left out** until `f-phone-look`, which has it beside the tray.

## In the new look (`f-phone-look`)

The owner's ruling, 2026-12-10, holds: the bar is Library, Lesson, Inspector and Tutor, and there is no sequencer, no
panel view and no Find a control here, though the new boards draw them. One thing opens the sequencer on a phone, as it
did: a shared pattern's page, in a sheet.

All of it is in `components/app/phone-player/phone.css`: the player, the bar, the sheets' sizes and the first paint's
query. `phone-css.test.ts` adds up its rows, and `synth-page-phone-player.test.tsx` checks what is pressed.

**Rules**

- **44 px at least** for what is pressed, by whichever is larger of its box and its `::after` (the mod wheel's lamp and a
  field's help are drawn small). Not the piano's keys, nor the sequencer's steps in height alone.
- **Nothing is wider than the window**, from 320 px. A row gives way inside itself: the synth's name takes two lines, a
  long lesson's steps scroll in their strip.
- **By the window's size**, never the kind of pointer.
- **Clear of the notch and the home bar.** The `(panel)` layout sets `viewport-fit: cover`, `site.css` (which all of its
  pages load) keeps the phone's insets as `--kys-safe-t`, `-r`, `-b` and `-l`, and that layout's frame,
  `.kys-panel-frame`, pads by them under 1024 px. The cookie banner, outside the frame, does too. Read those, not
  `env()`: a check can set them on `:root`.

**Upright, from the top**

1. **One header, 56 px:** the mark (home), the synth's name as its picker, its star when signed in, About, **Full
   panel** and the site's round menu. The site's own header is hidden here, as it is over the full player, and its
   pages, the account and the theme are in that menu (`SiteMenu` with `home`). Under 360 px Full panel is its sign
   alone, as it is under 375 px with a star. The mark gives way to the name under 375 px, or under 430 px with a star.
   A name with a word of ten letters or more (Subharmonicon) is set smaller, so the word is not broken.
2. **The panel's picture**, at most 140 px tall, on a band of the stage's colour. A main control is ringed as a lesson
   rings one (`MarkCircle`), or round its slot where it is a fader (`MarkRect`).
3. **The patch and Play.** A shared patch's or pattern's strip comes under them, so what the link was sent for can be
   played without scrolling.
4. **The tray**, on the faceplate. A cell has its name on top, a button for the Inspector, with its module's sign or, in
   a lesson, its number (`kys-card-num`); the control; and its value in the readout's face. The panel's printed
   name is left out of the drawing (`ControlLabel` draws none in the tray): the cell's name says it. A switch of more
   than two positions is two across. A readout is never cut: it takes more lines, and has the room of the longest the
   control can show (`longestValue`), so nothing moves as it is turned.
5. **Make it yours**, with its chips.
6. **The keys** (`Keyboard` with `deck="phone"`): octave and Hold as the Play deck draws them, the wheels, and the strip
   that scrolls the keys. The strip is 44 px to the finger and drawn thinner.
7. **The bar**, which the full panel under 1024 px has too.

In a window under 700 px tall the keys are shorter. Under 480 px (a page zoomed to 200%) they scroll with the page, so
they do not cover it.

**On its side** (640 to 1023 px wide, under 480 px tall), all of it on screen at 740 × 360:

- **One row, 50 px:** the synth's name, the patch and Play, then About, Full panel (its sign alone under 780 px) and the
  site's menu.
- **The panel beside the tray.** The picture has a quarter of the width, on its stage. The tray is one row that scrolls
  sideways, its title and Undo standing at its left. Names are in narrower letters, without the module's sign. A cell is
  as wide as its longest readout, over two lines by a knob. A chip's control says "This patch's" with no line of its own.
- **The keys** under both, with the octave and Hold at their right. They take the height that is left, 142 px at least.
- **The bar** is a rail down the left, 62 px and the notch.
- **A lesson's step** takes the picture's place and the height of the keys too, so its words have room. They scroll
  inside it, over Back, Replay changes and Next step.
- **A shared strip and Make it yours** are under the keys, a scroll away. The strip is after the tray in the page's order
  too, for the Tab key; upright it is before it.

Turning the phone changes the stylesheet's layout and nothing else: `PhonePlayer` is not mounted again, so the patch, Hold,
the lesson's step, the tray and an open sheet stay as they were.

**A lesson's step** has its strip of steps, its place in the lesson and its title in the faceplate's colours, then the
words, then Back, Replay changes and Next step. A digit in the strip is in the face's quiet ink, which reads 4.5:1 on
every face; its ring keeps the module's colour, which is held to 3:1.

**The gradients** (`PanelDefs`) are drawn once, in the first element of the player. A gradient's id is found by the first
element that has it, and one inside a hidden picture paints nothing: a tray's knobs lost their silver that way.

**Sheets** open, close and give focus back as they did. Their handle is a finger high, over the title's row. The
sequencer's puts its readouts in columns and four steps to a row on a narrow phone, eight on a wider one.

## What t-408 builds, in brief

1. `mainControls` on the contract, a list on every definition (drafted by script from the library, then corrected),
   and the test that holds every definition to the rules above.
2. `PHONE_PLAYER_QUERY`, `kys.phoneView`, and `SynthPage` drawing `PhonePlayer` in place of the player while the
   query matches and the visitor has not chosen the full panel; the CSS-chosen first paint (panel hidden, skeleton shown under the query) until the query and the choice are read; the Phone
   player bar in the D10 note's place, shown whatever `kys.rotateSeen` says.
3. `components/app/synth/phone-player.tsx`: header, panel picture, patch and Play, the tray (the panel's own `Knob`
   and `Fader` alone in an SVG each, segments for switches), Make it yours, the lesson's place, keys and bar, in
   portrait and landscape.
4. Tests: the query and the stored choice, the bar showing after the note was put away, the server HTML holding
   both shells under the CSS query and one view mounted once both are read, a vertical swipe over a tray knob
   scrolling the page, a held key let go on the swap, the tray following the step, a chip's seventh cell,
   segments for each switch kind.

## Asked of the owner

- **Six controls, or fewer?** Six fill two rows at 390 px. Four would leave room for the panel picture during a
  lesson, at the cost of the filter envelope on most synths.
- **Remember the full panel per browser** (proposed), or ask again on every visit?
- **Landscape by height:** a short window under 1024 px wide gets the phone player even on a desktop. Proposed, since
  the full panel in under 480 px of height is a strip.
- **The proposed lists above.**
