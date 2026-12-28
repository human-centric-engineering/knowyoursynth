# The synth page

`/synths/[id]`: play a synth, patch it and read about it. Plan §4 "The synth page". It keeps the
prototype's layout, split from `prototype/src/App.jsx` (D3).

**Patch, not sound, on screen.** A saved or library panel setting is a **patch** everywhere a user reads it: My
patches, the Patch library, Save this patch, Explore's patches (owner ruling, 2026-10-23, t-93). The code, the URLs
(`?sound=`, `/s/<slug>`), the API (`/api/v1/sounds`) and the database still say `sound`, and stay so: renaming them would
break shared links for no visible gain. "Sound" on screen means what you hear ("Turn the sound on", the sound map), and
**Sound design** keeps its name.

## Where things are

| File                                      | What it is                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `app/(panel)/synths/[id]/page.tsx`        | The route: 404s an id the registry lacks, reads the API, renders the page                                     |
| `app/(panel)/synths/page.tsx`             | `/synths`: every synth, to choose one from ([`synth-picker.md`](./synth-picker.md#the-page))                  |
| `components/app/synth/synth-page.tsx`     | Holds the page state (`App.jsx`'s) and lays out the regions                                                   |
| `components/app/synth/synth.css`          | The instrument's classes: `kys-label`, `kys-player`, `kys-pulse`, …                                           |
| `components/app/synth/player-frame.css`   | The frame from `lg` up: header, stage, deck, and what stands in them                                          |
| `components/app/synth/player-header.tsx`  | The player's header: its menus, Save and Share, the way to the rest of the site                               |
| `components/app/synth/panel-fit.ts`       | How big the panel is drawn (`panelFit`, `useFitPanel`)                                                        |
| `components/app/synth/panel-strips.tsx`   | The switches on the panel's two strips, and how a strip fits one line; `panel-strips.css`                     |
| `components/app/synth/strip-ink.ts`       | The strips' print: the legend's colour, or the nearest to it that reads                                       |
| `components/app/synth/play-deck.tsx`      | The Play deck: which tray is open (`useTray`), the tray, its switches, the bar's tempo                        |
| `components/app/synth/player.tsx`         | The player's pieces: wordmark, the Sound Design strip, the patch picker and its drawer, play, full screen     |
| `components/app/synth/face-roles.ts`      | The player's colour roles in a faceplate's colours, for the strip and the lesson card's header                |
| `components/app/synth/player-tools.tsx`   | The panel settings on the foot strip, the strips' menus, and the small screen's bar toggles                   |
| `components/app/synth/pattern-picker.tsx` | The sequencer's pattern picker (its Pattern readout), and `use-ranked-patterns.ts`, the library ranked for it |
| `components/app/synth/drawers.tsx`        | The library's and the tutor's drawers, and the switch the tutor shares with the lesson card                   |
| `components/app/synth/lesson-card.tsx`    | The card beside the panel from `lg` up: lesson or inspector                                                   |
| `components/app/synth/routing-view.tsx`   | The back of the panel: how the synth's parts are wired, the live path lit                                     |
| `components/app/synth/engine.ts`          | One audio engine for the visit                                                                                |
| `components/app/synth/storage.ts`         | What a signed-out visitor's browser keeps                                                                     |
| `components/app/synth/routes.ts`          | `?view=`, `?sound=` and the prototype's hash links                                                            |
| `components/app/synth/my-sounds.tsx`      | My patches, and Save / Save as / Rename / Delete / Save a copy                                                |
| `components/app/synth/with-notes.ts`      | Puts the API's "Unusual on…" notes back on the definition                                                     |
| `components/app/synth/library.tsx`        | The patch library, and Mine: search, kind, level, lesson dials, stars, the loaded patch                       |
| `components/app/tutor/tutor-panel.tsx`    | The tutor, in its drawer ([`tutor.md`](./tutor.md#the-panel))                                                 |
| `components/app/synth/lesson.tsx`         | The lesson: how it works, build it step by step, make it yours                                                |
| `components/app/synth/tour.tsx`           | The orientation tour, docked under the panel                                                                  |
| `components/app/synth/lineage.tsx`        | The lineage dialog (History)                                                                                  |
| `components/app/synth/limits.tsx`         | The "What is not modelled" dialog                                                                             |
| `components/app/synth/about.tsx`          | The About dialogs: the synth's summary, and the patch's own words                                             |
| `components/app/synth/use-dialog.ts`      | Opens and closes a native `<dialog>` from an `open` prop                                                      |
| `components/app/synth/scope.tsx`          | The scope strip, the harmonics strip and the big scope view                                                   |
| `components/app/synth/sound-map.tsx`      | The sound map's legend, its "why is it dark?" line and its card note                                          |
| `components/app/synth/panel-zoom.tsx`     | The panel's size: 90% to 200%, zoomed in its scroller                                                         |
| `components/app/synth/rotate-prompt.tsx`  | The note on a small screen that the panel wants a bigger one                                                  |
| `components/app/synth/reveal.ts`          | Scrolls a lesson step's controls into view: above the Lesson sheet, or in the panel's own scroller            |
| `components/app/synth/module-mark.tsx`    | The sign of each part of a synth (a wave, a slope), beside its name                                           |
| `lib/app/synths/lib/step-notes.ts`        | A lesson step's text taken apart for the card: the text, a note per control, what to listen for               |
| `components/app/ui/bottom-sheet.tsx`      | The bottom sheet the regions beside the panel open in under `lg`                                              |
| `components/app/ui/kept.tsx`              | Keeps a region mounted while its sheet is closed                                                              |
| `components/app/synth/*.tsx` (the rest)   | Picker, search, inspector and info cards, keyboard, effects rack, bar                                         |

## Rules that are not obvious from the code

- **Content comes from the catalogue tables, the instrument from the registry.** The route calls
  `getSynthDetail()` and `listSynths()` from `lib/app/catalogue/read.ts`, the functions the
  API routes serve, so the page and every API client see the same data (a parity test pins it).
  Both take the viewer's scope (`getCatalogueScope()`, `f-try-me`): a guest in try-me plays only
  the live synths and their ticked sounds, and a Coming Soon synth's address is its teaser
  (`.context/app/try-me.md`, The catalogue scope).
  Not `serverFetch`: a server render calling its own API forwards no visitor IP, so every
  signed-out visitor would share one rate-limit bucket. The definition holds functions, so it
  cannot cross from the server page: the page component loads it by id with `loadSynthDef()`
  (`defs/load.ts`), which fetches that one definition's chunk, and suspends until it arrives.
  The page must not import `defs/index.ts`, which carries every definition
  (`load-chunks.test.ts`).
- **The page component is keyed by synth.** Another synth starts afresh rather than inheriting
  the last one's panel. The engine is the exception: it lives in `engine.ts`, outside React,
  so the sound stays on across synths. Leaving a page sends `panic`.
- **Colours are the `--kys-*` roles**, written `bg-(--kys-surface)`, `text-(--kys-muted)`.
  Sunrise's `muted` and `accent` utilities are different colours. Do not add the prototype's
  `bg-surface`-style names to a Tailwind theme: that means editing `globals.css`, which Sunrise
  owns.
- **Unusual notes are rows** (D13). `withNotes` attaches them to the definition, because the
  inspector, the search index and the tour read `unusual` from controls, jacks and areas.
- **The panel draws the synth's design** (D11), `Synth.design`, which an admin sets
  (`PATCH /api/v1/admin/synths/[id]/design`). Neutral, the default, is the panel in its own
  colours and lettering without the maker's marks; faithful adds them and needs a recorded
  approval. See `lib/app/catalogue/designs.ts`.
- **The Default patch comes first** (`f-default-patch`), named the **Default Saw** wherever it is a sawtooth
  (`defaultPatchName`, t-295). The page puts it ahead of the catalogue's sounds
  (`defaultPatchSound` in `lib/app/synths/default-patch.ts`, under the reserved id `default-patch`), so a synth with
  no session yet opens on it, and a stored sound the library no longer has falls back to it. **A synth chosen over
  another opens on it too**, whatever panel it was left with (owner ruling, 2026-11-03): on arrival the page compares
  `kys.synth`, the last synth opened, with this one (`switchedTo`), and only a refresh, which comes back to the same
  synth, restores the stored panel. The Default patch is then set as a change the visitor made, so the browser and
  the account keep it and the account's older panel does not replace it; `?sound=`, a shared sound and `?mine=` still
  open their own sound over it. The same switch turns In use, Live signal and Sensitive off: all are kept
  as settings, so they would otherwise carry over from the synth before. A dated history of each synth's recent
  panels, to get one back, is Hub idea #32. The library lists it
  above its sounds, outside their search, categories and count; it is no catalogue row. So nothing that reads or
  writes a library sound through the API is handed it: it records no lesson progress, takes no star, is credited by
  no saved copy, and is no start for the patterns that suit the patch. In the sequencer its one pattern is the C
  major scale, which `useSoundPatterns` offers without a read.
- **A lesson step is a panel state.** Choosing step _k_ sets the panel to the sound's steps up to
  _k_, on top of the Default patch (`presetState(def, sound, k)`, `f-default-base` t-176); Finish sets it back to the
  whole sound. Every sound builds on the Default patch, the library's finished sound included, so moving from one
  step to the next changes only what that step names and lights. Picking another
  sound leaves the walkthrough. The step is kept with the session. The lesson is the library
  sound's, or the open sound's own when it was saved with one
  ([`sounds.md`](./sounds.md#a-sounds-lesson-t-55)), which keeps that sound open while it steps.
- **Every lesson starts at step 0, the Default patch** (`f-default-patch` t-173), so someone following on their
  own synth starts where the panel does. It is no step of the lesson's data: the session holds it as `START_STEP`
  (−1, in `preference-data.ts`, which the account's last panel takes too), and `lessonState()` in
  `default-patch.ts` sets the panel to `defaultPatchState()` for it. Build it step by step, the Lesson's start and
  Back from step 1 go to it; its Next goes to step 1. It records no lesson progress, and a step restored from the
  session still wins over it on a refresh. It is compact: one line before the step cards in the Lesson ("Set your
  synth to the Default Saw." or "the Default patch" where it is no sawtooth, `defaultPatchName`, and what to listen
  for, from `startStep`), a short **0 · Start** chapter before step 1, and a card with no numbered moves (the Default
  patch sets the whole panel). Its controls are lit and, on a phone, revealed above the Lesson sheet as a step's are.
  It points to the checklist in the library. The Default patch's own lesson has no step 0. Its steps are the
  synth's starter checklist (`DefaultPatch.checklist`, [`synths.md`](./synths.md)), a part of the panel at a time,
  each saying where every control in it goes; its Lesson starts with "Start the checklist".
- **The sound map works from the definition, not the drawn layout**, so it answers the same
  whichever view is showing. It runs in the probe workers (`/worklets/kys-probe.js`) and falls
  back to the main thread where a host blocks workers. A new map starts 300 ms after the panel
  goes still; until then the old one stays up, marked "Updating…". An analysis that throws is
  logged and the map goes to `failed`: the legend says it could not be worked out, the layers
  draw nothing (as for off), and the next change to the sound tries again. A "why is it dark?"
  search that throws is filed as `'failed'`, not `[]` (which means no one or two controls bring
  it in), and is asked again once the control is pointed at after something else. The panel's dim,
  glow and ring layers read it from `mapStore`.
- **The control card and the inspector say the same things in the same order** (`inspector.tsx`, t-462, the
  `PlayerParts` board): what the control is (its dial, its name, its setting in amber, the part it is in), what it does
  in this patch, then what to try: the patch's own tweak for that control (`preset.tweaks`), then the sound map's line.
  The card takes no pointer and stands beside or under the one there is, so it does not cover what it is about.
- **A part of the synth has one colour and one sign everywhere**: `moduleOf()` and `ModuleMark` / `ModuleName`
  (`module-mark.tsx`), on the card, the diagram, the scope and the lesson. `scope.test.tsx` holds the four together.
  On a faceplate use `moduleOf().color`, or `.tone` inside `faceRoles()`; on the page, `.tone`. Never write one by hand.
- **The big scope's list has a tab for each part it has something on** (t-462). A tab scrolls its words up and takes
  focus there; nothing is hidden behind the others.
- **The scope reads the synth's own output**, before the effects rack. The harmonics strip shows
  the live sound while a key is down or the riff plays, and otherwise a note rendered offline
  through the model (`predict`). The big view's "What is making this shape" is `waveStory`, run
  only while the view is open.
- **The big view's keys play.** Other dialogs leave the panel inert, so the page ignores computer
  keys inside a `<dialog>`, except one marked `data-plays`.
- **The lesson, the tour and the search only point.** They light controls through
  `highlightStore` and `findStore` and open them in the inspector through `focusStore`. Nothing
  but the page changes the panel.
- **The tutor's walkthrough has a light of its own** (`guideStore`), over the others' while it is open. What draws the
  panel reads `litStore` and `spotStore`, never `highlightStore` and `findStore` ([the tutor](./tutor.md#walkthroughs)).
- **The tutor uses the page's own buttons** (t-438) through `useTutorPage`: views, playing, tempo, effects and lesson
  steps. A control added to the page needs a row in `PAGE_CONTROLS`, or `page-controls.test.tsx` fails
  ([the tutor](./tutor.md#using-the-page)).
- **The tutor changes it through the page too.** It hands the page a change the learner applies,
  or a sound it designed, and the page puts it on the panel and hands back what undoes it. A
  designed sound is `designed` in the page: its lesson shows as an open sound's does, until
  something else opens or it is saved as one of the user's. It is not kept in browser storage
  ([`tutor.md`](./tutor.md#the-panel)).
- **A search the library has nothing for** offers the tutor, which puts the request in its
  composer.
- **The library is one list with two sides, Library and Mine** (`f-player-drawers` t-461, the `Patches` board). It opens
  on the side that has the patch on the panel; a pick of the other lasts until one of the user's own patches opens or
  closes. A row is the app's `ListRow`: a dial for how far through the lesson the user is, full only once it is finished;
  the name; the patch's reference; its kind and its level as dots; a star. The one loaded says "On the panel". Kind and
  level narrow it (`PickOne`), and each empty state says what to do next: clear the search, show every kind and level,
  ask the tutor, sign in, save, or reload.

## The player

`f-player` (owner's ask, 2026-10-20): the panel is the thing you came to watch and play, so
playing, choosing and learning are gathered round it as a video player gathers its controls.
BeatBreaker's drummer player is the precedent (`components/app/studio/player/` there).

```
┌ from `lg` up, as tall as the window: nothing scrolls but a panel at its smallest ─────────────┐
│ (●) MODEL D ▾  [Model D|2016|…]  About ▾            Save  Share  [Ask the tutor]  (you)       │ header
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│     ┌ LOOK ●Panel ○In use ○Signal ○Sensitive ○Sections │ ○Live signal   ↶ ↷ │ Inspect Tour ?┐│ head strip
│     │                                  the panel                                             ││ stage
│     └ DRAWN AS ●Hardware ○Outline │ MAGNIFIER … │ HOVER HELP …   ZOOM −[Fit]+ [Find a control]┘│ foot strip
│                                                                  ┌ LEARN SOUND DESIGN ▴ ┐     │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│ (the lesson's chapters, while the tab is open)                                                │
│ [Octave · Hold notes] [Pitch Mod] [ the keys                               ] [ Scope        ] │ tray
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│ [Patch ▾] [▶ PLAY] [126 BPM]  ●Keys ○Sequencer ○Effects ○Scope     MIDI  Mute ──●──  ?  ⛶       │ bar
└───────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **From `lg` up the page is a frame as tall as the window** (`f-player-frame`; `.kys-framed`, `player-frame.css`):
  the header, the stage with the panel on it, and the Play deck. The page does not scroll. The site's header and
  footer are not drawn there (`.kys-frame:has(.kys-framed)` in the stylesheet, so nothing flashes), and the player's
  header holds the way to all they carry. Under `lg` the page is as it was: under the site's header, scrolling, the
  regions in bottom sheets.
- **How big the panel is drawn is one function** (t-456): `panelFit(room, panel, min)` in `panel-fit.ts`. The room is
  what the frame leaves between the header and the deck; the panel, its two strips included, takes the largest size
  that fits whole in it, never narrower than `MIN_PANEL` (700 px). Where that does not fit, it stays at 700 and
  scrolls in its own space, its strips, the header and the deck staying put. A tall panel with few controls
  (`smallestPanel`: under 30 of them, and nearly square, such as the Dark Energy) reads well smaller and may go down to 440.
  A panel that scrolls and ends short of the lesson's tab, which hangs in the stage's foot, has 30 px of that foot too
  (`data-spare`), unless a drawer, a lesson's card, the unplug key, a view's legend or a note is there. It is drawn no bigger for it. `useFitPanel` watches the room and writes
  `--kys-panel-w` on it, without a render; `panelFrameStyle` and `panelRailStyle` multiply that by the zoom, so Zoom
  works from the fitted size. **Anything that wants room takes it by its own place in the frame and does nothing
  else**: a tray by its height in the deck, a drawer by the padding it puts on the stage (`data-left`,
  `data-right`), the lesson card by a margin on the room (below), the tour by its padding under it (`data-tour`), a message by its line under the panel. The panel refits
  by itself. **Choosing a view takes none**: Signal is drawn at the panel's own size, and what a view marks the panel with
  (`.kys-stage-legend`) stands in the stage's foot beside the lesson's tab, two lines of it until it is pointed at or has
  focus in it, and not while the tour is there. While the lesson's strip is up the stage has no such foot, and it goes to
  the strip's head with the unplug key (`.kys-strip-tools`), whose height it does not change. So the strips stay under the pointer. Until the page has measured, the stylesheet does the same sum, so the first paint is the right size.
- **The header is one row** (t-453, `player-header.tsx`): the mark (home); the synth's name, which opens the picker;
  its versions, where it has a family; **About** (About this synth, About this patch, History, What is not modelled,
  Videos and links); then Save, Share, Ask the tutor, and a round button for **Account, theme and site**: the account's
  links, the theme (Light, Dark, As this device), the site's pages and the legal ones. So theme and account are two
  presses away. On a narrow window the maker's name goes, then the row closes up, then Save and Share keep only their
  icons (`useHeadFit`, `data-tight`). Save and Share open small panels holding the same actions the patch's row holds
  under `lg` (`SoundActions`); a guest gets the way to sign in, or in try-me the waitlist, from them and from Ask the
  tutor.
- **The stage is a plain grey, dark by night and near white by day** (`--kys-stage`), so a black panel and a
  cream one both stand off it; the faceplate keeps its own colours. The player's colours are the palette's
  (`frame.md`): `.kys-player` adds only the tint of its hairlines and the shadow under what floats. Nothing
  that holds the panel may carry `transform`, `filter` or `backdrop-filter`: the info cards, the magnifier
  and the tooltips are `fixed`.
- **The Sound Design strip teaches the sound** (t-71), over the bar, where a video's chapters are
  (`SoundDesign` in `player.tsx`). From `lg` up its "Learn sound design" tab stands on the deck's top edge at the right,
  in the foot of the stage, and lifts a little while the pointer is within `STRIP_REACH` px of the deck (`stripNear`,
  `data-near` on the dock, set without a render), but not while the panel is being worked (a drag, or a press or wheel
  on it in the last `PANEL_QUIET_MS`). A press on the tab opens the strip as the top of the deck (`data-open`, the
  page's `designOpen`), the panel giving it the room, and it stays up until its tab or its head is pressed. Before a
  chapter has been chosen since it opened (`chapterChosen`), a press anywhere outside the strip, what stands in its head and the lesson card puts
  it away too; once one has, the lesson is being followed, and only its tab or head does. Below `lg` there is no tab and
  the strip is always in the dock's flow. Up, in the frame, the tab is the cross in the strip's head and the stage's foot
  closes up (`data-lesson` on the stage), so the strip lies between the panel and the keys and the panel gives it only
  what it needs (`f-lesson-beside` t-457). Its height never changes with the step, so the panel's does not. Putting it away closes the lesson card it opened; the inspector stays
  (`closeDesign`, t-205). Opening it puts the sequencer's tray back to the keys: the two are too tall together. Opening
  the sequencer puts the strip away but leaves the lesson's card beside the panel, with its Back and Next, so a step can
  be followed over the steps (`showSequencer`, `f-sequencer-tray` t-459).
- **The strip is drawn in the faceplate's colours** (t-201), as the rails are: `faceRoles(face, face2, ink)`
  (`face-roles.ts`) redeclares the player's `--kys-*` roles from the rails' three colours (or the outline drawing's
  paper and ink), keeping text, accent and module colours at least 3:1 off the face (4.5:1 for muted text) where the
  print allows; the accent falls from amber to the day amber to the ink. The tab and the open strip carry a
  desk-tone edge along the top.
- **The patch is chosen at the start of the Play deck's bar, before Play** (`SoundPicker` with `compact`, t-279; from
  its name under the panel from t-207 until then, where it is now only named, "Patch: …"), boxed as a select at Play's
  height (the caret in its own segment; on a phone it takes the row's room beside Play): it opens the library as a drawer down the left of the screen (`SoundsDrawer`,
  rendered in the stage, at its left), or the Library sheet below `lg`, and puts
  focus in its search. Its ref is its tooltip. The Default patch is first in the library; the bar has
  no button of its own for it (t-208).
- **The foot of the player is the Play deck** (`f-player-frame` t-455, `play-deck.tsx`): a tray, and the bar under it.
  **The tray holds one thing at a time**: Keys (the octave, Hold notes, the wheels, the keys, and the scope beside
  them), the Sequencer (its rack module, [`sequencer.md`](./sequencer.md)), the Effects rack, or the Scope (the wave and
  the harmonics as the settings predict them, beside the live trace). `useTray` is the one place that says which:
  `open(tray)` opens one and closes the last, `press(tray)` is what its switch does (pressed again it goes back to the
  keys, and Keys pressed again puts the tray away, which gives the panel the most room), and it is kept in this browser
  (`kys.tray`; a browser from before it opens as its `kys.deck` and `kys.harm` say). However tall what is in it, the deck leaves 320 px over it for the header and some of the panel, and the
  tray scrolls. To put something else in the tray, add it to `TRAYS` and give `DeckTray` its body. The keys stay on the page behind the others, and the computer's keys
  and MIDI in never go through them, so both play whatever is open.
  **The bar never moves**: the patch (its name, and under it what is said of it: mine, from the tutor, made on another
  version, how many controls have moved), Play, the tempo (typed, or the arrow keys; it reads only while a MIDI clock or
  the panel's own tempo knob has it), the four switches with a lamp each, then Restore patch, MIDI, the speaker (Mute) with
  the volume beside it, help and full screen. Under `lg` the bar is over the keyboard, as it was, with Show harmonics as a switch of its own.
  **The volume** (`VolumeSlider`, `volume.ts`, t-475) is one gain after everything in the engine (`Engine.out`), so the
  synth, its effects, the drums, the count-in and the metronome go down together; the panel's own volume, the scope and
  MIDI out are left alone. 100% is the engine's own level, and the gain is the square of the level. Muting suspends the
  sound and leaves the volume where it was, and the slider is lit only while the sound is on. It is named App volume, as most panels have a Volume of their own. Under
  `lg` it is in the bar too, but not on a phone's screen (`PHONE_PLAYER_QUERY`), whose bar is as it was signed off. The
  engine follows the level on every page that plays; where there is no slider, one left at nothing plays at full and one below 40 at 40 (`f-play-anywhere`), so a
  phone or a lesson is never silent with nothing to say why.
  **Play is its biggest control** (`PlayButton`, t-210), after the patch picker, drawn as a lit green transport key at the
  bar's 44px; it glows from inside while it runs. While a pattern plays (the patch's riff included, which plays through the sequencer, t-234), the glow is
  held steady and brightens every fourth step, from the playhead (`useStepTick`, t-225); under reduced motion it stays
  steady.
- **The sequencer's Pattern readout is the pattern picker** (`PatternPicker`, `f-pattern-picker` t-213; a select
  beside Play until t-279): drawn as the readout, on its LCD, PATTERN then the name ("edited" after it once changed)
  and a caret, handed to the sequencer's strip as `PatternLibraryProps.picker`. It is not on the page while the
  sequencer is closed.
  From `lg` up its list opens upward over the deck, a popover in the dock that closes on a press outside it, on Escape
  (focus back to the button) or when focus leaves it; below `lg` it is a modal bottom sheet. The search is at its top
  and has focus as it opens. The list is the patch's own patterns, then the whole library by role, best suited first;
  how it is read and ordered is in [`pattern-library.md`](./pattern-library.md#the-play-decks-picker). Picking loads the
  pattern into the sequencer (`seq.load`, with Undo back to what was held); picked
  while the riff plays, the pattern takes over at once, from its top.
- **Play plays the sequencer whenever it holds a loaded pattern** (`playsPattern` in `synth-page.tsx`): while the
  sequencer is open, while it holds a pattern loaded into it (picked from the Pattern readout or the sequencer's strip, or
  the pattern one of the user's sounds plays), while it holds the riff edited (named "(edited)"), and with no riff to
  play. Otherwise Play plays the sound's riff, and it too plays through the sequencer, which holds it as it came
  (`riffNow`, t-234): at the tempo knob's tempo, a riff that plays once stopping at its end. The scope's Play follows the
  same rule. Another patch puts its riff back in the sequencer (`useSequencer`, keyed on the riff), and Play with it.
- **The lesson's steps are the chapters**, one per step in its module's colour, each labelled with
  its number and the part of the synth it works on (`moduleOf(step.module).label`), and its title
  from `lg` up; under `sm`, the number alone. In the frame they are drawn in the panel's own print, not the modules'
  colours: a bar filled as far as the panel has got and outlined past it, a tick for each step that is done. The first, narrower, is step 0 ("0 · Start", the Default
  patch); the last is the finished sound, labelled "How it works".
  There are no separate How it works or Make it yours buttons: the finished sound's card is the
  overview, with how the sound works, the parts it uses in order, and its ways to make it yours
  (numbered on the panel), so the lesson starts and ends on it.
  A chapter moves the panel to that step, through the same `setStep` as the Lesson region, so
  progress, the open sound's own lesson and shared sounds behave alike, and opens the lesson card
  (below). Hovered, a chapter lights its step's controls in place of whatever is lit, and leaving
  it puts back what the page had lit (`SoundDesign`'s `lit`).
- **Next step makes the step's moves one at a time** (`f-step-moves` t-178). Pressed, the session
  holds the next step at once (saved, recorded as progress and played from), but the panel shows the
  step before, and then each numbered move in its order (`stepMoves`, `stepBadges`): its control, or
  a cable's jacks, lit for `MOVE_LIGHT_MS`, then turned into place as Undo turns one
  (`HISTORY_TURN_MS`, `tweenValues`), or the cable pulled out and the new one plugged in. The engine
  follows the panel as shown, so each move is heard if a note or the riff is playing; nothing is held
  while it runs, as a load holds the synth. The move being made is `moveStore`: its ① is ringed on
  the lesson card and on the panel (`LessonBadges`), and its chip in the Lesson sheet; on a phone
  with the sheet at half height it is scrolled into view above the sheet. A move already in place is
  lit but does not turn. Only Next does this (the card's Next, the Lesson's Next step and its step
  bar's ›, from step 0 too): Previous, a chapter, a dot on the step bar, a swipe and a restored step
  set the step at once. Another press, a change on the panel, Undo, or a session landing from
  elsewhere finishes the moves at once; with reduced motion the step is set at once.
  **Replay changes** (between Back and Next step in the card's foot, under the chips on the Lesson's current
  step) puts the panel back to the step before and makes the step's moves again. With nothing
  playing, it plays the sound's riff while they are made and stops it once they are, unless Play
  or Stop was pressed meanwhile (`replayRiff`). The riff plays through the sequencer (t-234), so
  with a pattern picked it is that pattern that plays. There is no Replay at the first step of a lesson
  with no step 0 (the Default patch's own).
- **From `lg` up the page lights the step's controls itself** while the panel is at a step, since
  the lesson is not on the page there — but only once a step has been picked on this synth since
  the page opened (`litFor`). A step restored from `kys.session.<id>` (a refresh) leaves the panel
  unlit.
- **The step card** is the step the panel is at, in a column no wider than 68ch in the middle of
  the strip, between Previous and Next. With the finished sound on, it is the overview above and
  its button is "Build it step by step"; from the last step Next finishes. Their names ("Back to
  the previous lesson step", "Next lesson step", "Finish the lesson", "Lesson step 1: …") differ from the Lesson
  region's own arrows so both can be on the page.
- **The panel's two strips** (`.kys-rail`; `f-player-frame` t-454, `panel-strips.tsx`, `panel-strips.css`) are strips of
  the faceplate along its head and foot, the width of the panel, as a hardware panel's lip carries its smaller switches.
  They are the synth's own faceplate colour (`theme.panel`, `panel2`), or the outline drawing's paper, passed as
  `--rail-face` and `--rail-face2`, and **print in its legend colour at full strength** (`--rail-print`): `stripInk()`
  takes the case ink toward black or white only where it would not reach 4.5:1 on some part of the strip, a lit switch's
  wash included, and on a mid-toned plate turns the wash (`--rail-wash`) away from the print and drops the head's lift
  (`--rail-lift`), and `strip-ink.test.ts` holds every synth to that. Every switch has a lamp and a wash behind it while it
  is on, and says so to a screen reader (`aria-pressed`), so nothing rests on colour.
  **The head** is how the panel is shown, one view at a time (`LookSwitches`): **Panel**, **In use**, **Signal** (only on a
  synth with a routing), **Sensitive**, **Sections**. Choosing one puts the last off, and pressing the one that is on goes
  back to Panel. The page keeps each as it did when they were switches of their own (`kys.dim` and `kys.heat`, the other
  two not kept), and `lookOf()` reads them as one view, so a browser left with two on opens on the first of them.
  `setLook` is the one way to change it, for the strip, the phone's menu and the tutor. **Live signal** beside them is its
  own switch and stays as it is whatever view is chosen; turned on over Signal, it turns the panel face up. Then Undo and
  Redo, Inspect, the tour and help. The head's tips open below it, over the panel (`TipSide`, t-279).
  **The foot** is how the panel is drawn (Hardware or Outline; Layout, on a synth with a layout of its own (below): Modular
  or Long, or Compact or Full; and on a panel printed in another language, its Labels in that language or English,
  `kys.english`, kept in this browser), the magnifier and Hover help (the card that pops up when you point at a control;
  `kys.tips`), the zoom (not over Signal, which is at no zoom) and Find a control.
  **Each strip is one line at every width** (`useStripFit`): it is measured, not given breakpoints, since it is as wide as
  the panel and not the screen (and not a container query, which would make it the containing block of its fixed tooltips).
  It takes the first step that fits, written on it as `data-step`. The head loses the word Look and says Live, then packs
  closer, then puts the views in one Look menu. The foot loses its settings' names, the magnifier becoming one switch that
  goes 2×, 3×, off, and Hover help another, then all of them go into one **Display** menu.
  On a phone (`PHONE_QUERY`, under 640 px; t-286) both menus are always used ("Look at the panel", `RailMenu`; "Display
  settings", `PlayerSettings` with `mode="menu"`) and the search takes a line of its own. The menus' items are drawn only
  while open, so nothing is on the page twice, and into the full-screen player while it is full screen (the body is not
  drawn then).
- **In use** and **Live signal** (`f-live-panel` t-150) are the patch's signal on the panel's face.
  **In use** is the sound map's dimming of what the patch does not use (Dim unused until t-454; still `kys.dim`, kept
  in the account). **Live signal** lights each part the patch uses over its
  controls as signal goes through it, with or without the dimming. It shows nothing until there is sound, so its tip says to play the Piano or a MIDI keyboard, or start a
  Sequencer pattern. It is offered wherever the synth has a routing
  (`getSynthRouting()`) and is kept in this browser (`kys.live`). Its glow (`LiveLayer`, `components/app/panel/live-layer.tsx`) is the
  routing view's activity (`routingActivity()`) drawn over each block's cells (`liveAreas()`, the same
  `panelCells()` the dimming uses): its controls', and its jacks' with a cable in them, which is what carries
  a modular's or a pin matrix's module (a section of jacks that are all one block's lights whole once one is
  patched). A control two blocks list gets an area of its own, lit with the brighter, so no two glows overlap.
  In the block's module colour, with `--a` written once a frame. Steady under reduced motion.
  Over a contour, the knob for the stage its envelope is in lights brighter (t-152, `liveStages()`): the
  engine reports the stage (`env1Stage`, `env2Stage` on `meterStore`) and the block's `stages` names the knob.
  Under reduced motion the stage lights still step with the note: they follow it, they do not pulse.
  The knob or fader that sets the cutoff gets a second, live pointer at the cutoff the engine runs at
  (t-154, `LivePointers`, `components/app/panel/live-pointer.tsx`; `MeterEvent.cutoff` on `meterStore`), so an
  envelope or LFO sweep shows on it; so does one that sets the VCA's gain (`.amp`), where there is one (the
  Neutron, the ARP 2600; not the Model D). No per-synth data: `pointerControl()`
  (`lib/app/synths/lib/live-pointer.ts`) takes the control whose travel moves `filter.cutoff` / `vca.bias`
  furthest in `toEngine()`, passing over one that also tunes the oscillators, and reads its position for a
  metered value off `toEngine()` across that travel. None on the Easel, the SOLAR 42N or the 900 series, whose
  voices do not use the engine's filter and VCA. Hidden while under the control's own pointer; eased between
  meters, straight to each under reduced motion.
  Its lines (t-153, the Live + flow mode until t-279, part of Live signal since; `LiveFlow`, `components/app/panel/live-flow.tsx`) is Live with a line from each lit
  part to the part it feeds while the patch routes signal along it (`liveFlows()`,
  `lib/app/synths/lib/live-flow.ts`), in the routing view's style: audio heavy, control light, gate dotted, in
  the source's colour, with an arrowhead. A line runs between the boxes of the two blocks' glow areas, and is a
  short arrow across the seam where they touch; a block with nothing on the panel (the VCA, MIDI) is passed
  through, so the filter's line runs on to the output. Lines are the routing's live edges and a pin matrix's live
  pins; never a patch cable, which the face already draws, so a modular has none. `LiveLayer`'s loop writes
  each line's `--a` (the brightest of its edges' and pins' `routingActivity()` levels) and the dashes' `--run`,
  which it leaves at 0 under reduced motion: the lines show, and do not move. Kept as `kys.live` = `"flow"`.
  The search is at the foot's right as an amber readout, and `/` outside a field puts the cursor in it. Under the
  foot, while cables are plugged, a key in the same faceplate colours and print (`.kys-panel-key`) floats as a part of
  the synth, at its left end from `lg` up, clear of the lesson's tab: **Unplug all cables**, or **Remove all pins** on
  a pin matrix (`synthDef.matrix`). At the head's right, before the tour, **Undo** and **Redo**
  take back and put back the last 20 changes to the panel's controls and cables (`usePanelHistory`
  over `lib/app/synths/lib/history.ts`): every change goes through the page's `patch`, which the
  hook wraps, so a restore from storage is not one; moves within `HISTORY_GROUP_MS` are one change
  (a knob's turn); a different patch or lesson step on the panel starts it afresh; ⌘Z / ⇧⌘Z
  (Ctrl+Z / Ctrl+Y) work outside fields, dialogs and the sequencer. An undo or redo is shown being
  done: its button's LED lights, what it changes is lit (`HISTORY_LIGHT_MS`), then the controls turn
  there as a hand would (`HISTORY_TURN_MS`, `tweenValues`: a stepped knob through its steps, then
  snapped home), the engine hearing the turn; another press or a change finishes it at once. A cable swings as its ends move
  and settles (`swingStep`, `useSwing` in `parts.tsx`): its belly a damped pendulum as long as the
  cable, so a long one swings slower and further; one just plugged in carries on the swing of the
  one it replaces (the held cable, or the end moved), jolted a little as it seats. A cable unplugged on its own drops away
  from the jack still holding it (`FallingCable`). **Unplug all cables** takes them out one by one,
  in the order they were plugged (`UNPLUG_GAP_MS`), as one undo step; Undo and Redo walk cables one
  by one too (`tweenCables`). A new patch (another sound, a lesson step, the Default patch) is walked in on the
  panel: the old cables or pins out one by one, then the new in (`REPATCH_STEP_MS`), the engine
  having the new patch at once; not as the page opens, on another synth, or with reduced motion.
  A new patch from a sound opened (the library's, the user's, the tutor's, a shared one), **Default
  patch**, **Restore patch**, or the synth arriving is **loaded** (`f-default-patch` t-172): the
  panel is set to the synth's **Default patch** at once, cables and all, whatever was on it before
  (or still gliding onto it), so the controls move the same way whichever sound was last. From
  there it is **glided** onto the panel through the hook's `glide` (`glidePlan` / `glideAt` in
  `history.ts`): the Default patch's cables the new patch has not got come out first, then the
  controls turn a part at a time down the voice as the
  lessons go (`GLIDE_ORDER`: oscillators, mixer, filter, envelopes, amplifier, modulation, … effects,
  output), nothing lit around them (`GLIDE_STAGE_MS`, faster when many move, `GLIDE_KNOBS_MS`),
  and the new cables go in last. The stored session holds the new patch at once (saved, counted
  and recorded as one change); the hook hands back `sess` as the panel shows it, so the panel and
  the engine follow the glide while a save sends `stored`. A session landing meanwhile (the stored
  panel, the account's) carries the glide on to it; a change through `patch`, or Undo, finishes it.
  Not with reduced motion (`glideMotion` in `motion.ts`, which `tests/setup.ts` turns off for every
  test but the glides' own): the panel snaps to the new patch. The cables, changing one at a time,
  pass through the panel's walk-in above unchanged; lesson steps still use that walk-in alone, from
  the step before, and do not reset to the Default patch.
  **Nothing sounds while a patch loads.** The hook reports `loading` (and `isLoading()` for a note
  between renders, and `onLoad` as it begins and ends) from the moment `glide` is called until the
  glide ends, a change through `patch` or Undo finishes it, or, with reduced motion, straight away;
  a new patch that changes nothing is no load. Meanwhile the page drops notes from the keys, MIDI
  in and the scope's keyboard (dropped, not queued); lets go, as the load begins, of the keys held
  (Hold's too) and the arp's keys in the sequencer; stops a riff playing and plays the sound's
  riff again from its top once it has loaded, so nothing starts while the knobs move (`holdRiff`; a riff whose
  sound was still starting as the load began is held too). A pattern playing is stopped and started again from its
  top the same way (t-278), and both start again counted in, with the new patch's drums (t-277). Following a MIDI
  clock, the riff or pattern runs on muted instead: the clock is not the page's to stop. It holds a Play pressed meanwhile until then (the riff of the sound on the
  panel by then, should a second load take over; Mute drops it). A start waiting on the load (`waiting`) counts as
  playing for every transport (the bar's Play, the scope's, the sequencer's, a panel's Run button), so each reads Stop
  and cancels it, and Replay does not start the riff over it; the bar's Play shows a spinner and is `aria-busy`.
  Opening the sequencer or picking a pattern meanwhile makes a waiting riff start as the pattern (`riffToPattern`). It passes `silent` to MIDI
  out, so a pattern still running (one following a clock) goes on in time but muted on the synth and on the output
  (see `sequencer.md`). The patch picker's LED pulses and its label says it is loading, so a dead key
  reads as "wait". The synth arriving is a load too, from the Default patch: it waits `ARRIVE_MS`
  on it, and the stored panel landing meanwhile carries the glide on.
  Choosing another synth turns the instrument on a turntable (`ViewTransition`, transition type
  `synth-change`, `.kys-panel-turn`): the old turns away edge-on, the new turns in. The strips'
  shadows are `box-shadow`s, not filters, and they set their own `--rail-*` variables rather than
  the player's, because their tooltips are inside them.
- **Signal turns the panel over** (`f-routing-view` t-142, `routing-view.tsx`; Signal routing, then Diagram, until
  t-454): one of the head strip's views, at every width, for a synth with a routing (`getSynthRouting`, see
  [`synths.md`](./synths.md#signal-routing)); a synth without one has no such view. In the frame its back fills the
  stage and scrolls in it. Its back is a diagram of the
  synth's blocks, laid out by `layoutRouting()`
  (`lib/app/synths/lib/routing-layout.ts`) in two bands over the same columns: the audio (sources, mixer, filter,
  amplifier, output) left to right on a straight line, and under it pitch, modulation and contours, each **under the
  first part it feeds**, so a contour's line runs straight up. Lines run along and up and down, in lanes of their own:
  one that skips a column goes by a channel (over the top, between the bands or under the foot), so none passes behind a
  block (`routing-layout.test.ts` holds that for every synth). What nothing joins stands in a grid beneath.
  Hand-rolled rather than a layout library: a routing is a dozen or two blocks in a known shape, and a
  pure layout is the same every time and testable. **Drawn as the `Signal` board** (t-462): on
  the faceplate in its silkscreen ink, between the rails and at their width (the page wraps it in `railStyle`, so
  `--rail-face` / `--rail-print` are the panel's colours in Hardware and paper and ink in Outline). From `lg` up it is
  the panel's own width and height, so turning the panel over moves nothing. Under `lg` it is the whole width, for the
  view and the rails alike (t-223): the diagram is not the panel's shape, so a tall, narrow panel's fitted width would
  squeeze it.
  **It is laid out for its room and drawn at its own size, never scaled**, so its print is 12 and 13 px on every synth:
  blocks are 120 to 176 px wide and close up in a short room, and past that it scrolls, with the key still in view. The
  CRAVE and the Model D are whole at 1440 × 900; the biggest (the PERfourMER, the Matriarch) scroll sideways. A block
  is the part's sign (`ModuleMark`'s, or its own `symbol`'s), its name, what it is set to (`blockReading()`,
  `routing-reading.ts`: an oscillator's range and wave, a filter's cutoff, a contour's decay) or "Not used", and a lamp in
  its module's colour. The sign's colour is the shared one (`moduleOf().tone`) as it stands off that face
  (`faceRoles()`); the lamp is the plain one (`moduleOf().color`) in a dark seat, so it is seen on any face.
  **Lines are told apart by how they are drawn, not by colour alone**: audio thick, in the colour of what makes the
  sound all the way to the output (`soundOf()`), control thin and in ink, gate dotted, not used thin, faint and dashed.
  The player's cables are drawn over them cased, in
  their colours, with a jack at each end, and the key names each. Two layers of "in use": what
  `routingState()` says the patch routes is solid and the rest faint, its boxes dashed (structural: a filter closed
  right down is still solid). Over that, what is going through it now
  (`routingActivity()`, `lib/app/synths/lib/routing-activity.ts`) lights the lamps, tints the boxes and runs in
  the source's colour along a control line and in ink along a sound's, and fades as the sound does. A block follows its `meter`: the gate, a
  contour's envelope, or a wave. The LFO and an oscillator slow enough to see (Oscillator 3 at LO) pulse with the
  wave itself, dark at its trough and full at its peak, eased quickly both ways so the trough is drawn; the meter
  comes 25 times a second, so from 3 to 6 Hz the pulse blends into a steady glow rather than alias into a false
  slow one. An oscillator at audio pitch glows with the output's level times its share of the mixer (as the mix
  hears it, CV into its level included), and at half the output's level when it is switched out of the mixer but
  feeds the mod bus. A glow is a soft ring whose opacity follows `--a`, not an animated filter. The rest of the audio path follows the output's level (read off the engine's analyser, as the scope
  does), and the buses the brightest line into them. The audio path is the audio edges and the live audio cables
  that carry audio on from a module that makes it, so a modular's patched line glows though it has no edges, and a
  mixer passing only control stays off it. On a modular the CM1A's meter is the key held, and each 921, 911 and 902
  reads its own engine slot (`MoogMeters` in `moog-core.ts`, the meter's `moog`): a 921 its wave (pulsing at LO,
  the output's level at audio pitch), a 911 its envelope, a 902 on the audio line its gain, no brighter than the output. So
  two oscillators at different rates, or two envelopes on different contours, glow apart. Until the engine reports,
  a live module that makes signal follows the output's level (see `moog900.ts`). The view eases each part towards that once a frame
  (`settle()`: up in ~40 ms, down over ~450 ms) and writes it to `--a` on the element, never to React state; with
  reduced motion the lines glow without moving, and the LFO and slow oscillators glow steady rather than pulse
  (`steadyMeters()`). The meters are read through `createMeterReader()` (`live-meters.ts`), which the panel's live
  glow shares. It is drawn from `sess` (the panel as shown, glides and undos included) and the mod wheel, so it
  follows the panel while it shows. The panel stays laid out underneath (`.is-away`, `inert`), so its fit and
  scroll are kept for the flip back. Whatever works on the panel itself turns it face up again as it comes
  on: a find (a new one too), a lesson step, the tour, another view or the Inspector (its card, or its sheet
  under `lg`). Turning one off does not, nor does Undo, which the view follows. The flip is a view transition (transition type `routing-flip`,
  `.kys-panel-flip`, nested in the instrument's): only the snapshots turn, so nothing that holds the panel takes
  a transform; with reduced motion, or no view transitions, it swaps.
  Each block is a button for its card (`routing-card.tsx`, t-143): what it is (its designator and name), whether
  the patch uses it now, its description and specs, and the controls and jacks that set it. Hover or keyboard
  focus shows it while the pointer or focus stays (crossing into the card keeps it); a click, a tap, Enter or
  Space keeps it open and moves focus into it, and a kept card stays while the pointer passes other blocks
  (keyboard focus moving to another block takes it there). A second press of its block, or Escape, puts it away
  and returns focus to the block; a press elsewhere closes it. Choosing a control or jack finds it on the panel
  (`findStore`) and turns the panel face up, through the page's flip rather than the find (the page marks the find
  seen, so its check does not turn the view off first), so a control already found turns it over too; focus
  goes to the Signal switch. A Radix popover, not portalled, so it comes into full screen with the panel.
  Above the list, a picture of where the block sits (t-147): the faceplate under the view reused through
  `<use href="#kysPanelAll">` (`PANEL_ALL_ID`), so it is the panel at its current values, cables and design with
  no second render, cropped by `panelCrops()` (`lib/routing.ts`) and lit in the module's colour, the rest of the
  crop dimmed. The crop is padded round each control's and jack's reach (`controlReach`, `jackReach`, which the
  find's spotlight uses too). A block spread past 840 × 660 units is drawn as one crop per cluster, in a row at
  one scale; past three crops, or with nothing on the panel, there is no picture. The page passes the panel's
  definition (`panel`) to `RoutingView`, since a modular's case or a compact panel places the parts where its
  definition does not.
- **Layout: the panel as drawn** (`layoutDef()`, `lib/app/synths/lib/layout.ts`; `f-compact-panels` t-229). A
  definition may carry a layout of its own besides the full faceplate, and opens in it: `modular` (the Jupiters) cuts
  the long panel into modules stacked in rows in a case; `compact` cuts it into pieces put down on one faceplate, with
  no case, and leaves out whatever no piece cuts: a keybed the app's keyboard under the panel replaces, a band with no
  controls. A definition has one or the other, never both (`check:synths` refuses both). Either way only positions and
  the view change: ids, values, areas (clipped to the cuts) and the sound are the definition's, so the search, the
  cards, the sound map, the tour and cables work unchanged. The Layout setting on the foot keeps the full faceplate one
  toggle away (`view.long`, `?view=long`): Modular or Long on a modular, Compact or Full on a compact one, its help
  saying what each half is. Which half was last chosen is kept per kind of layout (`kys.layouts`), not for every
  synth at once. **Every surface that draws a panel goes through `layoutDef()`**, so they all draw the
  same one: the page's `def` (the live panel, the find's spotlight, the inspector, the routing view and its block
  crops, `panelCrops()`), and `panelSvg()` (`components/app/sharing/panel-svg.ts`) for the share card and the home
  page's hero, which draw the synth's own layout. The sound map and the routing model read the definition, not the
  drawn layout. A compact spec is a list of pieces, each a `cut` on the long panel (`[x0, y0, x1, y1]`) and where its
  top-left goes (`at`, from the faceplate's top-left, inside any end cheeks); pieces may not overlap, and a control or
  jack in no piece is an error. The Grandmother is the first: no keys, and GLIDE with PLAY / HOLD / TAP beside the
  ARP/SEQ section, so the panel is the faceplate's height. The Malevolent, the Mantis and the Super Gemini followed
  (t-230): each left-hand block moves beside the faceplate (the Mantis's into the empty column under its mark), its
  joystick inline and still draggable, since none of the blocks is taller than the faceplate; the Super Gemini keeps
  its ribbon strip, which has a hover card. The CS-80, DeepMind 12D, UB-Xa D and SOLAR 42N lose their empty bands
  (t-231): the CS-80's memory cover and YAMAHA band go, its performance panel moving into the cover's place and its
  ribbon kept as a slim strip; the DeepMind's title band and blank logo cell go, its VOICES lamps moving into the
  display section's empty name bar; the UB-Xa D's title band goes; the SOLAR's logo band shrinks to the DUAL
  EFFECTOR's top, its rear sockets and power legend either side of it. The Jupiters' cases and the System 15 lose their blank
  plates (t-232): each Jupiter's modules are re-packed into three rows full enough that none is padded with a blank
  (the Jupiter-6's memory in a row of its own height), and the System 15 opens compact: the hardware's BP56 and BP28
  left out, the 921 VCO closing the top row and the rest of the bottom row closed up, two 98 HP rows in place of 140,
  with the maker's strip cut on its own so the wordmark stays centred. The modular case, like the compact pieces, is
  left out of `check:synths`'s comparison with the prototype; the long panel is still compared. The CS-80's memory cover is the one hover card a
  compact panel drops, since it covers memories the app does not model; an area every part of which is cut away is
  left out of the compact def, so the tour and the search do not offer it. A compact panel is wider for its height than the full drawing, so it is
  drawn bigger only where the screen's height limits the panel; where its width does (a narrow window, a phone, the
  share card), compact is a little smaller than Full, and the help says no more than that. A compact spec cannot
  cut the same part of the long panel twice or put a piece left of or above the faceplate's corner; marks move with
  the piece their centre is in, and a pin matrix must sit in one piece.
- **The player's buttons carry their own tooltip** (`PlayerTip`, `player-tip.tsx`): the button's
  name and a line on what it does, on hover or focus, in place of the browser's slow `title`. It
  is a Radix popup that is not portalled, so it works full screen.
- **Full screen** is the whole player, and is drawn only where the browser has element full
  screen. The info cards and the tour are rendered inside the player so they still show there.
  The stage, not the player, isolates its stacking, so they still stack over the page's bottom
  nav, and they read the player's dark roles.
- **Under `lg`, under the panel, is the title row**, as under a video: the loaded sound ("Patch:" and its name on one
  line, `.kys-sound-title`), its marks and the save actions, then its ref and blurb. From `lg` up the name and marks are
  in the bar, the actions are the header's Save and Share, and the words are About this patch, in the About menu.
- **In the light theme the stage is light** (the player's tokens follow the theme; the faceplate keeps its own
  colours). **MIDI** is one button in the bar, opening a dialog with the status, Connect / Try again / Stop, and how to
  connect a keyboard.
- **On a phone** the bar's buttons wrap rather than scroll, with their words, at 44px on a touch
  screen; the wordmark hides below `md`. The strip over the keys scrolls them by a drag the page handles, so a
  mouse drags it too. **Full screen** from `lg` up is the same frame at the screen's size. The step the panel is at is not repeated here: the
  chapters and the card show it. The description is of the sound on
  the panel. It does not show a library sound's words under one of the user's own sounds, or a
  shared sound, that has no lesson of its own.
- **The lesson card stands beside the panel** (`lesson-card.tsx`, `f-lesson-beside` t-457), opened from a chapter: one
  section of the lesson, its moves numbered 1, 2, 3 on the card and on the panel (`badgeStore`). Docked, it covers no
  part of the panel. It is a child of the panel's room (`.kys-room`), which gives it a margin on its side, so
  `useFitPanel` fits the panel to what is left. It stands `CARD.gap` off the panel's edge, wherever that is
  (`panelInset`, written on the room as `--kys-panel-inset`), so a tall panel, which leaves room at its sides, hardly
  gives up any size, and the two stand together in the middle. It is as tall as the room and `--kys-card-w` wide.
  `lessonPlaces` in `panel-fit.ts` is the same sum as a pure function, tested on a wide, a tall and a modular panel.
- **The card can be lifted off.** It is dragged by its header anywhere on the screen, and then floats over the dock and
  the tutor's drawer (t-202) while the panel takes the room back. Its grip at the bottom right sizes it, by pointer or
  the arrow keys, down to 280×180, lifting it off (t-203). "Put the card back beside the panel" docks it on the side it
  was (`kys.cardSide`), with the width it was given kept (`--kys-card-set`) as far as the panel keeps its 700 px. Docked,
  ⇆ sends it to the other side. With the tutor's drawer open it stands between the panel and the drawer, where there is
  room for both (below).
- **The card and the tutor share one place in a window with no room for both** (`f-player-drawers` t-462). Both
  stand beside the panel only where it keeps nine tenths of the size it has beside one of them, and no less than its
  smallest (`roomForBoth` in `panel-fit.ts`), so a wider window never gives a much smaller panel. That goes by the
  window's height and the panel's shape as well as the width: with a lesson up, the Model D shares at 1600 by 900 and at
  1920 by 1080, and the CRAVE, which is squarer, does not. Where they share, the one asked for last is in front and the other is kept behind it, `hidden`: a lesson keeps its step, the tutor its conversation
  and what was being typed. A switch at the head of each (`BesideSwitch`, "Lesson" or "Inspector", and "Tutor") turns
  one over to the other, and focus goes with it. Ask the tutor and a walkthrough bring the tutor forward; a chapter, a
  step and Inspect bring the card; closing one shows the other. A lesson the tutor opens itself leaves the tutor in
  front, as its answer is still being read. The rings of the lesson's step stay on the panel behind the tutor,
  until the tutor marks the panel itself. A card
  lifted off the panel shares nothing. The room is the same whichever is in front (`data-shares`), so the panel does
  not change size as they turn.
- **What a step asks for is always in view.** Where the panel is at its smallest, or zoomed, and scrolls in its own
  space, `revealInScroller` brings the step's controls into it as the lesson opens, on each step, as each move is made
  (`moveStore`), and when their line in the card is pointed at or focused.
- **The card's list says each move once.** A step's `why` repeats its moves as lines of its own (`lesson-writer.ts`).
  `stepNotes` puts what such a line says of a control under that control's name and value in the list, and takes out
  "Listen for". A line that does not name one of the step's own controls and its value stays in the text as written.
  Text longer than the card fades out at its foot until the end is reached, takes focus so the arrow keys scroll it, and
  starts from its top at each step.
- **A step marks its part of the panel and dims the rest** (t-458; `components/app/panel/lesson-focus.ts` works it out,
  `layers.tsx` draws it). Each control and jack the step moves is ringed (`MarkCircle`, `MarkRect`, `data-mark` with its
  id) and carries the number of its line in the card (`LessonBadges`, over the cables, the same size on the screen on
  every panel). `placeBadges` stands a number on its ring's edge, clear of the other numbers and parts, and of the print where there is
  a side without any (`printBoxes`). A rocker, slide switch or button is ringed in a box here (`boxRings`); on the phone
  player, and wherever else the panel is drawn, in a circle. The cable the
  step plugs is outlined (`lessonCablesStore`) and the others fade; a pin has its hole ringed. `LessonDim` veils the
  panel outside the step's sections (`lessonAreaStore`), cut round any marked part that reaches past them. The veil is
  half dark at most, and less where some of the panel's print would fall under 3:1 (`veilDepth`: the CRAVE's is 0.38).
  Nothing is dimmed for step 0, the finished patch or a step that moves nothing, nor while a view, the search or
  the tutor is marking the panel (`useLessonDims`; the tutor by its walkthrough or its offer, `tutorMarksStore`, which
  puts the rings and numbers away too). The rings hold still while the strip is up, and with
  reduced motion nothing here moves.
- Turning the panel over to the Diagram closes the card, whatever it shows (t-205). Showing the lesson, its header is a
  strip of the faceplate (the face roles above, t-201). The inspector (Inspect) opens in the same card, so there is one
  card at a time.
- **The library's drawer and the tutor's stand at the sides of the stage** (`SoundsDrawer`, `TutorDrawer`), between the
  header and the deck, and the panel refits beside them (`data-left`, `data-right` on the stage, t-456). The tutor's is
  rendered all the time, `hidden` while closed, so an answer streams on and a closed one is out of the accessibility
  tree. Ask the tutor, the drawer's ✕ and Escape inside it close it; the last two hand focus back to the button. Asking
  the tutor from the library opens it. The library's closes on a press outside it, and the lesson's strip on a press
  elsewhere, **as the press ends** (`afterPress`): the panel takes the room at once, so closed as it began, what was being
  pressed would move from under the pointer and the click would miss. Below `lg` none of this is drawn and the bottom sheets (below) are used instead.
- **The tour stands over the deck** from `lg` up, its words scrolling in it, and the panel gives it the rest of its
  height, so what a stop lights is never under it. It stands above the bar, so Play is in reach to hear a stop by.

## On phones and tablets

D10: playing the full panel needs a landscape tablet or a computer. Everything else works on a
phone. On a phone a synth opens in the **phone player** (`f-phone-player`, `phone-player.md`): the keys and a few main
controls, a view of this same page's state, with the full panel one tap away. Where the phone player's query matches,
the note below gives way to a bar leading back to it. `f-phone-and-tablet` t-65 made the panel and keyboard work on
touch:

- **A section brought closer** (`components/app/panel/section-zoom.ts`): a click on bare panel fills the panel's space with
  the section there, 1.5× to 3×, and no closer than makes the panel's usual knob 60 px across. Only the SVG's `viewBox` moves, so every control works and nothing round it is laid out
  again. A drag or the arrow keys move about; the same section, **Whole panel** or Esc goes back, and so does a search,
  tour, lesson, tutor's offer or mod lane that newly points at something out of sight; Tab moves the view to what it
  reaches. Escape and a click are left to a menu, drawer or dialog that is open. Bare panel is what has no `role` and no mouse
  pointer of its own, so a new part that can be clicked must have one of them. Mouse only: a finger or pen swipes the panel. Off in the Areas view and the tour. The page must measure the panel a frame after it marks something on it, once it is whole again.
- **Under `lg` the panel is fitted as it was before the frame** (from `lg` up see `panel-fit.ts` above). The
  zoom on the panel's foot strip (−, a readout reading Fit or the size, +; t-209) draws the panel at 90% of the fitted width, or up from it in tenths to
  200%, inside its
  horizontal scroller, and keeps the middle of the view in the middle. The panel is drawn bigger,
  not magnified, so every control still works, and a drag on bare panel scrolls the page. Only the
  controls themselves are `touch-action: none`. The magnifier lens is a separate control and is
  kept. On a screen under `lg` (a phone, a tablet
  held upright, a narrow window) the fitted panel is drawn no narrower than `--kys-fit-min` (1600 px), or than fills
  the screen's height if that is less, and is swiped or scrolled sideways (t-285, t-287). On a phone the bar's tools are one row, each an icon over a short caption (`.kys-bar-tools`),
  and an open sequencer keeps a 760 px working width, its rack's face scrolling sideways between the ears, sixteen
  steps to a row (t-287).
- **Under 1024 px a note sits above the panel.** It tells a tablet held upright (portrait, at
  least 600 px wide, with a touch screen) to turn sideways. Anything else under 1024 px is told the panel is made for a
  landscape tablet or a bigger screen. It is a notice, not a block. OK hides it for good in that
  browser (`kys.rotateSeen`).
- **Each finger on the keyboard holds its own note**, so chords play on the polys. A mono synth
  gets last-note priority from the engine. Under `lg`, the keys are 44 px wide, and the octave
  buttons, Hold and the wheel are 44 px. The keys scroll sideways by a strip above them ("Drag here
  to scroll the keys", `touch-action: pan-x`). A swipe on the keys themselves plays rather than
  scrolls (`touch-action: none`): a browser pan would cancel the pointer and cut a held note or a
  chord. A finger the keyboard will not hear let go (the window loses focus, or the keyboard is
  closed) has its note let go at once. Under `sm`, the octave buttons and Hold go under the keys,
  so more keys show.
- **The lens switches over the panel and the player's bar scroll sideways on one line** under
  `sm`, instead of wrapping into a wall.
- **Nothing may make the page wider than the screen.** A grid item grows to its content's width
  unless it has `min-w-0` or a `minmax(0, …)` track, so the keyboard (whose keys scroll) and the
  regions under the panel carry one. Anything new that scrolls sideways inside a grid needs the
  same.
- **Under `lg`, the regions beside the panel open as bottom sheets** (t-66). A bar of four
  buttons under the page opens the Library, Lesson, Inspector and Tutor; at `lg` and up they are
  the drawer beside the player instead (above). The Library and Tutor are modal: the page dims, focus stays inside, and a press
  outside closes them. The Lesson and Inspector are docked at half height with the panel still
  live above them, so a press outside does not close them and focus is not held in them. Either
  can be dragged to full height. Closing a sheet hands focus back to the bar button that opened
  it, which Radix does only for its own trigger.
- **Each region stays mounted while its sheet is closed** (`kept.tsx`). It renders once into a node
  of its own, and the open sheet holds that node. Unmounting would cut off a tutor answer
  mid-stream and drop the lesson's highlight. Crossing `lg` (turning a tablet) still remounts the
  four regions: the tutor's conversation comes back from the server, an unsent draft does not.
- **A new lesson step drops a full Lesson sheet back to half** and scrolls the step's controls
  into the band above it, and into the panel's own scroller when it is zoomed (`reveal.ts`). The
  band comes from the half height (`HALF_HEIGHT`), not a measurement, since the sheet is still
  shrinking. At full height the panel is covered, so nothing scrolls.
- **On a small touch screen a tap on the panel opens the Inspector** on what was tapped, in place
  of the floating card. A tap on bare panel, a drag, a finger of a two-finger gesture, the first
  tap of a cable being patched, or an open Lesson sheet does not. In a sheet, the tutor's conversation fills it and its composer cannot be resized.
- The knobs, sliders, switches, jacks and cables needed no change for touch. They were already
  pointer events, and patching by tapping one jack and then another already worked.

## The URL

- `?view=outline`, `?view=long` or `?view=long,outline`. The last choice is kept in browser
  storage and applied when the URL has no `view`. Changing it rewrites the URL in place.
- `/synths` is the page for choosing a synth ([`synth-picker.md`](./synth-picker.md#the-page)). It has **Carry on with**
  the synth in `kys.synth` first, when the visitor can play it.
- `?sound=<id>` opens the synth with that library sound loaded, over whatever the browser had
  stored, then drops out of the URL so a reload keeps what was done since. A sound the library
  does not have is ignored. A databank record's "Load a patch in this style" links here.
- `?mine=<id>` opens one of the signed-in user's own sounds the same way, once the session is
  known; the dashboard links here. Signed out, or when a hash link is sending the visitor
  elsewhere, it opens nothing. See [`sounds.md`](./sounds.md).
- Signed in, the library and the lesson show how far the user got through each lesson, and stars
  beside the chooser, the library and My patches add favourites (`f-my-sounds` s4, in
  [`sounds.md`](./sounds.md)).
- The prototype's hash links (`#model-d`, `#model-d/outline`, `#model-d/long`) redirect from
  `/synths` and from any synth page. `#bank/<tab>/<id>` links redirect from the same places, and
  from `/bank`, to the databank's page (`components/app/bank/routes.ts`).

## Browser storage

Keys are the prototype's. Every value is checked when read; a bad one falls back to its default.
Signed in, `kys.session.<id>`, `kys.tips`, `kys.fx`, `kys.dim`, `kys.heat`, `kys.harm`, `kys.picker`,
`kys.lessMovement` and `kys.computerKeys` are kept
in the account as well. The newer copy wins ([`sounds.md`](./sounds.md)). A synth's stored panel is restored only
when the page comes back to the synth in `kys.synth`; one chosen over another opens on its Default patch, with
`kys.dim` and `kys.heat` off.

| Key                    | Holds                                                                                                                                                                                                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kys.synth`            | The last synth opened                                                                                                                                                                                                                                                  |
| `kys.view`             | The last panel view: its Outline; its `long` is not read back. Chosen in Settings or another tab, an open panel follows. A `?view=` this page wrote itself is marked in its history entry, and coming back to it shows the choice as it is now; one from a link stands |
| `kys.layouts`          | The Layout setting's last choice for each kind of layout (`{ modular?, compact? }`), so Long on a Jupiter does not open the Grandmother Full                                                                                                                           |
| `kys.session.<id>`     | That synth's panel: sound, lesson step, values, cables, the user's own sound open on it (`soundId`), when it was changed (`savedAt`) and who was signed in then (`owner`). Written 400 ms after the panel goes still, and checked against the definition when read     |
| `kys.tips`             | Info cards on                                                                                                                                                                                                                                                          |
| `kys.fx`, `kys.fxOpen` | The effects rack and whether it is unfolded. Set by each patch chosen: its own effects, or off (t-302, `sequencer.md`)                                                                                                                                                 |
| `kys.zoom`             | The magnifier: 0, 2 or 3. In this browser only (`f-account-look` t-472)                                                                                                                                                                                                |
| `kys.volume`           | How loud everything is, 0 to 100. About this device, so in this browser only (`f-look-new-things` t-475)                                                                                                                                                               |
| `kys.midi`             | Reconnect MIDI on the next visit                                                                                                                                                                                                                                       |
| `kys.dim`, `kys.heat`  | The views In use and Sensitive, each on or off (`lookOf()` reads them as one)                                                                                                                                                                                          |
| `kys.live`             | Live signal is on (`true`; a `"flow"` kept before t-279 reads as on too) (`f-live-panel`). In this browser only, never kept in the account                                                                                                                             |
| `kys.harm`             | The harmonics strip under the panel, under `lg`                                                                                                                                                                                                                        |
| `kys.picker`           | How the synth picker lists synths: only the choices changed from the site's (`PickerPrefs`, [`synth-picker.md`](./synth-picker.md))                                                                                                                                    |
| `kys.lessMovement`     | Things change at once rather than move, whatever the device asks: "reduced motion" on this page is either one (`f-look-new-things` t-478, [`profiles.md`](./profiles.md))                                                                                              |
| `kys.computerKeys`     | The letters on the computer's keyboard play notes, on unless switched off in Settings (t-478). Off, no letter plays or moves the octave and the drawn keys lose their letters. Signed out they always play, as Settings needs an account                               |
| `kys.english`          | A panel printed in another language (the Polivoks) is shown in English: the foot rail's Labels. In this browser only, never kept in the account                                                                                                                        |
| `kys.rotateSeen`       | The small-screen note above the panel has been put away                                                                                                                                                                                                                |
| `kys.deck`             | The Piano button's choice until t-455. Read for a browser with no `kys.tray`                                                                                                                                                                                           |
| `kys.tray`             | What the Play deck's tray holds from `lg` up: `keys`, `sequencer`, `effects`, `scope` or `none`. In this browser only                                                                                                                                                  |
| `kys.cardSide`         | Which side of the panel the lesson card stands at from `lg` up (`left` or `right`)                                                                                                                                                                                     |
| `kys.settingsBy`       | Who was signed in when the settings were last changed (`null` for no one), so another user's are not filled into an account                                                                                                                                            |
| `kys.settingsAt`       | When the settings were last changed (ms), weighed against the account's copy                                                                                                                                                                                           |
