# My sounds

`f-my-sounds`. A signed-in user's own sounds: a panel they left on a synth, named and kept under
their account. s1 is the store and the API; s2 puts them on the synth page and the dashboard. s3
keeps their settings and the last panel on each synth in the account as well, so both follow them
to another device. s4 keeps how far they got through each lesson, and what they starred. A browser that is not signed in keeps them in browser storage only
([`synth-page.md`](./synth-page.md)).

## The table

`UserSound` (`prisma/schema/app.prisma`): the synth, the definition version the panel was saved
on, a name and notes, the panel's control values and cables, and, for a copy, the library sound
it was copied from. A sound can also keep the lesson it was saved with and a mark that the tutor
designed it (`lesson`, `fromTutor`, [below](#a-sounds-lesson-t-55)), and up to five videos or
recordings its owner links on it (`links`, a JSON column; [`links.md`](./links.md#links-on-your-own-sounds)).

- **The credit is a link and a snapshot.** `sourceSoundId` points at the `SynthSound` row,
  `ON DELETE SET NULL`. `sourceSlug`, `sourceName` and `sourceRef` keep what that sound read when
  it was copied, so the credit survives it being renamed or removed. The link holds across seeds:
  the catalogue seed and the admin create a library sound once and then update it by synth and
  slug, and nothing deletes one.
- **The user's foreign key is written by hand.** `userId` is a plain string, since a Prisma
  relation would need a field on the platform's `User`. The migration adds
  `user_sound_userId_fkey`, `ON DELETE CASCADE`, so `eraseUser()` erases a user's sounds with
  them. A drift probe in `lib/app/db-drift.ts` pins it.
- **It is declared for export.** `lib/app/data-export.ts` returns a user's sounds, panels
  included, under `app.sounds` in their subject-access export.
- **It is user-owned, with no `orgId`** (`lib/app/tenancy-classification.ts`). A user's sounds are theirs
  whichever org they act in (owner ruling, 2026-10-15).
- **The synth is `Restrict`.** Nothing deletes a `Synth` row; if something ever does, it has to
  decide what happens to the sounds made on it first.

Sharing a sound by link, publishing it and copying someone else's are [`sharing.md`](./sharing.md)
(`f-sharing`); the table's sharing columns and the routes they add are described there.

## The API

Signed in, owner-scoped, under the proxy's `/api/v1` section cap. Another user's sound is a 404,
the same as one that does not exist, never a 403.

- `GET /api/v1/sounds[?synthId=]`: the caller's sounds, most recently changed first, without
  their panels. Each says whether it is `playable`.
- `POST /api/v1/sounds`: `{ synthId, name, notes?, panel: { values, cables } }`. A copy names the
  library sound, `{ synthId, source: { slug }, name?, notes?, panel? }`: with no panel it is the
  library sound as it ends, every step applied, and with no name it takes the library sound's.
  Any of them can send `lesson` and `fromTutor` ([below](#a-sounds-lesson-t-55)). 201 with the
  sound.
- `GET /api/v1/sounds/:id`: the sound with its panel. One that is not `playable` has no `panel`,
  but carries `fitted`: as much of it as fits the synth now, which the page opens.
- `PATCH /api/v1/sounds/:id`: `{ name?, notes?, panel?, lesson?, visibility?, patternId?, links? }`. `notes: null`
  clears them, and `lesson: null` removes the lesson, the only change a lesson takes; `visibility`
  is `private` or `link` ([`sharing.md`](./sharing.md)); `patternId` is the pattern the sequencer opens on with the
  sound, one of the caller's own, or `null` ([`sequencer.md`](./sequencer.md#my-patterns)); `links`
  replaces the sound's links ([`links.md`](./links.md#links-on-your-own-sounds)), and a request that
  sends them has its own cap, 20 an hour per user.
- `POST /api/v1/sounds/:id/publish`: [`sharing.md`](./sharing.md).
- `DELETE /api/v1/sounds/:id`

The rules live in `lib/app/sounds/store.ts`, the shapes in `lib/app/sounds/data.ts`, each tested
in `tests/unit/app/api/v1/sounds/route.test.ts`:

- **A panel is checked on write** with `validateSound` (`lib/app/synths/validate.ts`) against the
  synth's current definition, and refused with every problem named. It is never repaired. A new
  panel is saved on the current definition version.
- **And on read.** A sound saved on another definition version needs the mapping D1 requires
  (plan §5). No definition has one yet, so such a sound is listed and kept, `playable: false`,
  with no panel and the reason in `problems`, and `fitted` holds what of it still fits (controls
  the synth no longer has and cables to missing jacks dropped, values clamped, missing controls at
  their `init`). Saving a new panel over it brings it up to date.
  When the first rename ships a mapping, it is applied in `panelOf`.
- **Only a listed synth takes a new sound**, as only a listed synth has a page.

`npm run smoke:sounds` proves against the dev database what the unit tests cannot: the cascade
through `eraseUser()`, and the export.

## On the synth page and the dashboard (s2)

`components/app/synth/my-sounds.tsx`, wired into `synth-page.tsx`; tested in
`tests/unit/components/app/synth/synth-page-mine.test.tsx`.

- **My patches is the other side of the library** (Library or Mine, `f-player-drawers` t-461): this synth's sounds,
  from one `GET ?synthId=`, kept in step with what each save returns rather than re-read. The library's search box
  finds in them by name, tag, or the patch one was copied from.
- **Which buttons show depends on what is on the panel.** One of the user's sounds: Save (`PATCH`
  the panel), Save as… (a new sound), Rename… (name and notes, panel untouched) and Delete… (asks
  first; the panel stays). A library sound: Save a copy…, which `POST`s the panel as it is now with
  `source`, so the copy keeps its credit. Save as of a copy keeps the credit while the library still
  has the sound.
- **The open sound is `soundId` in the stored session.** Choosing a library sound or a lesson step
  clears it, since either replaces the panel. It counts as open only when the user's list has it,
  so a sound deleted elsewhere, or a session left by someone else on the same browser, opens
  nothing; until the list has loaded no Save buttons show, so Save cannot make a new sound in
  place of saving the open one. "Controls moved" and Restore count from the sound as last saved,
  which a reload fetches again.
- **Opening one sets the lesson to the library sound it was copied from**, or to none when it is
  not a copy, so nothing credits a library sound that happened to be on the panel before. One
  saved with a lesson of its own shows that instead ([below](#a-sounds-lesson-t-55)). One
  saved on another synth does not open, and when two are clicked quickly the last one clicked
  wins.
- **A sound the synth has moved on from opens with `fitted`**, and the page says what did not fit.
  Saving it then stores it on the current definition.
- **Signed out, the buttons lead to sign-in** with `callbackUrl` set to this synth and view. The
  panel is already in `kys.session.<id>` and is written when the page unmounts, so it is there when
  the user comes back.
- **The name form is inline, not a modal `<dialog>`**: its ⓘ help opens in a popover outside the
  dialog, which a modal dialog would leave inert behind it.
- **My synths (`/dashboard`) lists every one of the user's sounds**, each with Play
  ([`sharing.md`](./sharing.md#hearing-a-patch-from-its-card)) and linking to `/synths/<id>?mine=<sound>`
  ([below](#my-synths-the-first-page-after-signing-in)). A sound on a synth no longer listed has no link.

### Keep your changes? (`f-look-new-things` t-476)

Opening something else over a changed panel loses the changes: the panel's own Undo starts afresh with a new patch. So
everything that puts another patch on the panel, or leaves it for another synth, goes through `choose` in
`synth-page.tsx`: the library, My patches, a sibling's patch, History's _Load a patch in this style_, the shared strip's
_Load it_ and _Open it_, the synth picker, and a link on the page to another synth (`followLink`: a pattern's
_Inspired by_, the tutor's card for a patch made on another), unless it is opened in a tab of its own. Tested in `synth-page-keep-changes.test.tsx`.

- **What counts.** The panel against the patch as it was opened, last saved, or copied from (`patchAsOpened`), controls
  and cables both, by `samePatch`: running the synth's own sequencer is no change. A patch only just opened never asks.
- **Signed in, it asks** (`keep-changes.tsx`, a native `<dialog>`). _Save_ writes one of theirs back; _Save a copy_
  keeps anything else in My patches with what a Save of it would keep (its credit, or a design's lesson), named after it,
  or `Untitled patch` from the Default patch. Then the chosen patch opens. A failed save opens nothing and says so in
  the dialog. _Load it anyway_ (_Go without saving_ to another synth) opens it; _Go back_, Escape and a press outside
  leave everything, with the library still open.
- **Signed out it never asks**, since there is nothing to save to: the patch opens, with a message offering Undo
  (`offerUndo`, which is `undoable`, as the tutor's changes use). To another synth, the message is on the page they
  arrive at, and its Undo goes back to the synth with its panel as it was (`left-panel.ts`).
- **A lesson never asks.** Its steps set the panel as they always did. Begun over changes, or left for another patch with
  a control moved at a step, it offers Undo, signed in or not.
- **A link's patch** (`?sound=`, `?mine=`, a shared address) lands over the panel last left on that synth. If that panel
  had changes, the message offers it back, the link's own patch included: the panel's Undo never saw them.
- **Not asked about**: Restore, and the same patch chosen again, which the panel's Undo takes back; a family's version,
  which carries the panel with it; what the tutor puts on, which has its own Undo; the site's menu or the browser's Back.

## Settings and the last panel, in the account (s3)

What the page keeps in browser storage as `kys.tips`, `dim`, `heat`, `harm`, `fx` and
`kys.session.<id>` is kept under a signed-in user's account too. The screen-only keys
(`kys.synth`, `view`, `zoom`, `fxOpen`, `midi`) stay in the browser (D4). There is no stored scope setting,
so the plan's "scope" has no row.

- **Two tables**, user-owned beside `UserSound` with no `orgId`, each with a hand-written
  `ON DELETE CASCADE` user FK pinned by a drift probe, and each declared for export
  (`app.synthPanels`, `app.synthSettings`). `SynthPreference` is keyed on user and synth, and holds
  the `kys.session` shape with the definition version. `UserPreference` is one row per user: a
  null column is a setting the account has no value for yet.
- **The API** (`app/api/v1/me/`; rules in `lib/app/sounds/preferences.ts`, shapes in
  `preference-data.ts`, tested in `tests/unit/app/api/v1/me/route.test.ts`):
  - `GET`/`PATCH /api/v1/me/settings`. `PATCH` takes the settings that changed; its `fx` must be
    exactly what `normalizeFx` returns (every field, in range, nothing more), checked against
    `normalizeFx` itself, so a field added to the rack needs no schema change. Its `picker` is
    only the synth picker choices the user changed (`PickerPrefsSchema`, [`synth-picker.md`](./synth-picker.md));
    a stored one that is not one reads as `null`. It is not `/api/v1/users/me/preferences`, which is
    the platform's.
  - `GET`/`PUT /api/v1/me/panels/:synthId`. `GET` is `{ panel, now }`, `panel` being `null` when
    there is none. Both `GET`s carry `now`, the server's time as it answered. `PUT` is checked
    with `validateSound` and refused when anything is wrong, as a saved sound is; only a listed
    synth takes one. A `soundId` that is not the caller's own is kept as `null`. `GET` fits the stored panel to the synth as it is now (values clamped, what it
    no longer has dropped), as the page fits its own copy: it is only where the user left off.
  - `PATCH /api/v1/me/panels/:synthId`, `{ played: true, left }`, says the synth has just been played
    (`SynthPreference.lastPlayedAt`, t-477). The page sends it (`usePlayed`) when a note is really heard: the sound is
    on, the volume is up, and the keys, MIDI in or the sequencer is playing. What the tutor plays does not count, and
    nothing is sent for a guest. It is sent, and written, at most every five minutes (`PLAYED_EVERY_MS`). It leaves the
    kept panel and its `updatedAt` alone, since that is what the page weighs the panel by; `left`, the panel on the
    page, is kept only when the account has none there.
- **On the page** (`components/app/synth/account-storage.ts` and `settings.ts`, wired through
  `useStoredSession` and `useSettings`; tested in `synth-page-account.test.tsx`):
  - Browser storage is still written on every change, as before.
  - **The newer panel wins.** The browser's panel records when it was last changed and who was
    signed in then. The account's last panel replaces it when the account's is as new or newer,
    and it is written back to the browser. When the browser's is newer (work done signed out, or a
    last request that did not land), it is sent to the account. A panel saved while **another**
    user was signed in is never sent. Panels stored before this change have no time, so the
    account's wins.
  - **Only on coming back to the same synth.** A synth chosen over another opens on its Default patch
    (`f-default-patch`, [`synth-page.md`](./synth-page.md)), set as a change the visitor made, so it is newer than
    the account's panel and is sent to it. The account's panel is restored over the browser's only when the page
    comes back to the synth it was on (a refresh).
  - **Another tab's change shows at once** (`f-account-look` t-472), on the settings page or a player: `useSettings`
    takes it over the account's copy it holds, and drops a change of its own to the same setting still waiting to
    be sent, since that is the older. The tab it was made in sends it. Not the effects rack, which each patch sets.
    A change made while someone else is signed in there is left alone.
  - Settings work the same way, as one set: `kys.settingsAt` is when they were last changed and
    `kys.settingsBy` who was signed in then. The browser's fill what the account has no value for,
    and replace what it has when they are newer; the account's are written back to the browser.
    Settings last changed while another user was signed in are never sent, and where the account
    has no value the browser goes back to the default rather than showing theirs. `GET
/api/v1/me/settings` returns `updatedAt` for the comparison.
  - **One clock.** Each answer carries the server's time (`now`), and the page turns the account's
    `updatedAt` into its own clock's time (`skewOf`) before comparing, and stores it that way. So a
    device whose clock is off still weighs the two copies correctly.
  - **Another user.** When one user signs out, or another signs in without a reload, what is
    waiting to be sent is dropped, not sent to whoever is signed in next, and the next user's panel
    and settings are read. A panel moved by the user who left is stored as theirs.
  - The page reads both answers through Zod schemas (`AccountSettingsSchema`,
    `PanelPrefReadSchema`), and treats one that does not fit as an account it could not read.
  - A stored panel is held to what `PUT` takes: a `presetId` that is not a library slug, or a step
    past `MAX_STEP`, is dropped on reading, so the panel itself can always be kept. The step may be
    `START_STEP` (−1), a lesson's step 0, the Default patch ([`synth-page.md`](./synth-page.md)).
  - A change made before the account answered beats both, including one made before the session
    said who is signed in. If the account cannot be read, nothing is sent to it that visit, so an
    older panel never overwrites a newer one.
  - The times compared measure different moments: the browser's is when the change was made, the
    account's when its request landed (5–30 s later). So when two devices change the same thing
    within seconds of each other, the wrong copy can win.
  - **The account is written less often than the browser.** The browser is written 400 ms after the
    panel goes still, which sent to the server would pass the section's 100 a minute during play.
    The account copy goes 5 s after changes stop, and at least every 30 s while they keep coming:
    at most 12 a minute from each writer. Leaving the page, or moving to another synth, sends what
    is waiting with `keepalive`; signing out drops it.
- Signed out, none of this runs.

`npm run smoke:sounds` also proves the two tables' cascades through `eraseUser()` and their export
sections.

## Lesson progress and favourites (s4)

What the prototype did not have: how far a signed-in user got through each library sound's lesson,
and a star on a synth, a library sound or one of their own sounds. Signed out, neither shows.

- **Two tables**, user-owned beside the others with no `orgId`, each with a hand-written
  `ON DELETE CASCADE` user FK pinned by a drift probe, and each declared for export
  (`app.lessonProgress`, `app.favourites`, which name the library sound by synth and slug, not by
  row id). What a row points at is a real `Cascade` relation: progress on a library sound, or a
  star on something, that has gone means nothing.
  - `LessonProgress` is keyed on user and library sound: the furthest step reached (from 0) and
    when the lesson was first finished.
  - `Favourite` stars exactly one of `synthId`, `synthSoundId` and `userSoundId`, which the store
    keeps to one; there is no check constraint, which the migration generator would drop (B13).
    Each target has a unique key with the user, and Postgres treats nulls as distinct, so each
    binds only the column that is set.
- **The API** (`app/api/v1/me/`; rules in `lib/app/sounds/progress.ts` and `favourites.ts`, shapes
  in `progress-data.ts` and `favourite-data.ts`, tested in
  `tests/unit/app/api/v1/me/progress-favourites.test.ts`):
  - `GET /api/v1/me/progress[?synthId=]`: the lessons the caller has started, most recently moved
    first, with each one's step count and whether its synth is available (listed, with a definition).
  - `PUT /api/v1/me/progress/:synthId/:slug`: `{ step, completed? }`. **Forward only**: a step
    behind the furthest changes nothing and a finish is kept, each a conditional update so a
    request that lands late cannot move it back; a step behind leaves `updatedAt` alone too. A
    synth that is not listed, a library sound it does not have, a step its lesson does not have, or
    a finish from any step but the last is a 400.
  - `GET`/`POST /api/v1/me/favourites`, `DELETE /api/v1/me/favourites/:id`. `POST` takes
    `{ kind: 'synth', synthId }`, `{ kind: 'sound', synthId, slug }` or `{ kind: 'mine', soundId }`;
    201 with a new star, 200 with the one already there. **A sound the caller cannot see is
    refused**: a synth or library sound on an unlisted synth is a 400, another user's sound a 404,
    as the sounds API says each.
- **On the page** (`components/app/synth/progress.ts`, `favourites.tsx`; tested in
  `synth-page-marks.test.tsx`):
  - Every lesson move goes through the page's `setStep`. A step further than the user had got is
    sent; stepping back, or to a step already reached, sends nothing. Step 0, the Default patch, is
    never sent. **Finish from the last step
    finishes the lesson**; nothing else does. Scrolling the step bar moves the step, so it counts.
    A step the account did not keep is forgotten, so the next one that far sends it again.
  - The library shows "Reached step k of n" or "✓ Finished" on each lesson started, and the lesson
    says the same with **Continue from step k**.
  - Stars sit beside each library sound and each of the user's own sounds, and **beside the synth
    chooser** for the synth on show: the chooser's entries are listbox options, which cannot hold a
    button, so its list only marks the starred ones. A star changes at once and is put back if the
    request fails; while one is on its way, pressing it again does nothing.
- **On My synths** (`/dashboard`), a favourite opens its synth with the sound on the panel (`?sound=`, `?mine=`), and a
  lesson opens its library sound, where the lesson offers to continue. One on a synth no longer listed shows without a
  link.

`npm run smoke:sounds` also proves both tables' cascades through `eraseUser()` and their export
sections.

## My synths, the first page after signing in

`/dashboard`, redrawn in `f-account-look` t-471. Sunrise's page file checks the session and renders `MySynths`
(`components/app/dashboard/my-synths.tsx`); the edit is ledger row 12 in
[`platform-divergences.md`](./platform-divergences.md).

- **One read** (`lib/app/profile/my-synths.ts`): the synths they own, their lessons, patches and stars, whether their
  public page is open, and the catalogue, a query or so each however long the lists are. No row asks for anything.
  The patches come without their panels (`listUserSoundLines`), since `listUserSounds` reads and checks every one.
  A read that fails takes the page to its error card: an empty list would say their patches had gone.
- **The synths they own** stand on the stage in the order of their own list ([`profiles.md`](./profiles.md)), each a
  strip of its panel and Play. A family's member says which app synth an instrument is, so a Behringer Crave opens the
  CRAVE, and `/synths` marks the same ones as owned (`playedBy`, `lib/app/profile/instruments.ts`). One that is only here as a copy, or as the original, opens that, and the page says so ("Played here on the
  K-2"). The rest are links to what is known about them.
- **Each says when it was last played** (`f-look-new-things` t-477), "Last played today", and the last played stands
  first. The day is the reader's own (`last-played.tsx`). One with no date says nothing and keeps the order of their
  list: nobody's playing was recorded before December 2026, and when a panel was saved (`updatedAt`) is not the same
  thing.
- **Lessons**, under way first, each group most recently moved first, with Continue; **My patches** with who can open
  each and a link to its page if others can; **Favourites**. A list opens on its first eight rows, and the stage on
  six synths, with a button for the rest (`show-more.tsx`), which then moves the keyboard to the first row it added.
- **Someone with nothing yet** gets Choose a synth, Sound Design Intro and four synths to open, over how each list
  fills. Anything of theirs at all, and the page is the ordinary one.
- **Sunrise's email status card** shows only for an address nobody has verified: it is the one place the email can be
  sent again from.

Tested in `tests/unit/components/app/dashboard/my-synths.test.tsx`, over a fake database, and
`tests/unit/app/(protected)/dashboard/page.test.tsx`.

## A sound's lesson (t-55)

`f-tutor` t-55. In the prototype a sound the tutor designed came with a lesson: how it works, the
build steps, what each control does in it, things to try and a riff. Saving it as one of the user's
sounds keeps that lesson with it, so it opens with its steps every time (owner ruling on `f-tutor`,
2026-10-18). The tutor panel that saves one is t-56 ([`tutor.md`](./tutor.md)).

- **Three columns.** `lesson` (JSONB, null for a sound without one) holds `SoundLesson`
  (`lib/app/sounds/lesson.ts`): the blurb, level, category, how, steps, context, tweaks and
  phrase (`{ bpm, steps }`), which is everything about a sound but its name. `lessonVersion` is
  the definition version it was checked against, apart from `definitionVersion`, which a new
  panel moves on. `fromTutor` (false by default) marks one the tutor designed. Every sound saved
  before t-55 has none of them.
- **One set of rules for both writers.** `design_sound` takes the lesson from the model and
  `POST /api/v1/sounds` from any client, so both use `SoundLessonSchema`: the tutor's limits,
  refused rather than clamped (1–9 steps, each setting a control, plugging a cable or taking one
  out with `unplug` ([`synths.md`](./synths.md#sounds)); up to 16
  controls in the context and 5 tweaks; a riff of 1–32 notes). `checkLesson` then runs
  `validatePreset` against the synth's current definition. Any problem is a 400 with every path
  under `lesson.` (`lesson.steps.0.set.filter.cutoff`), and nothing is stored.
- **Its steps build on the Default patch**, as a library sound's do (`presetState`, `f-default-base` t-176), so step
  0 of its lesson is the Default patch too. A lesson stored before t-176 was written on `init` and is not migrated:
  the app was not live, so the dev database is reseeded instead (owner ruling, 2026-11-04).
- **Set when the sound is made, then only removed.** `PATCH` takes `lesson: null` and nothing else
  for it. Prisma's typed update writes a JSON column's NULL only with its runtime `DbNull`, which
  `lib/app/**` may not import, so the store clears it and its version in SQL inside the same locked
  transaction, keyed on the owner, and sets `updatedAt` on the row itself. The mark stays. On a
  sound with no lesson it changes nothing, so the sound does not move up the list.
- **Read only while the synth can use it.** The owner's reads, the list and the public read serve
  the lesson when its `lessonVersion` is the synth's current definition version and it still
  passes `checkLesson`, since its steps set the panel. Otherwise `lesson` is null; one that fails
  is logged on its owner's read of the one sound, as a panel that fails is. Its own version is
  what counts: saving a new panel over a sound moves the panel onto the current definition, but
  the lesson still waits for the mapping between versions (D1), kept as it was.
- **The list carries it**, unlike the panel: the Lesson panel, the riff, the sound map and the
  inspector read the open sound's lesson as soon as it is open, including on a reload, with no
  second request.

### Save over leaves the lesson as it was designed

Saving a new panel over a sound with a lesson (Save, `PATCH` with `panel`) keeps the lesson
unchanged. The lesson goes on teaching the sound as the tutor designed it, and the saved panel is
the user's version of it. That is how a copy of a library sound already behaves: its lesson is the
library sound's, whatever was saved over it since.

Rejected: dropping the lesson once the panel differs from where the lesson ends, since a small
tweak would throw away the steps the owner ruled are kept. Also rejected: rewriting the last step
so the lesson ends on the new panel, which would put words in the lesson that nobody wrote.

So the page tells the two apart. The finished patch's lesson says when a tutor's patch has changed since it was written
(t-442, [`tutor.md`](./tutor.md#refining-a-design)). **Finish** at the end of the lesson builds the sound as designed;
"_n_ controls moved" counts from the sound as saved, and **Restore patch** puts the saved panel
back.

### On the synth page

- **The Lesson panel shows the sound's own lesson** in place of the library's, for one of the
  user's own sounds and for a shared sound on its page ([`sharing.md`](./sharing.md)). It is a
  `Preset` built by `lessonPreset`, under the user sound's own id and name. Its credit line is
  _Designed by the AI tutor_ with the _AI designed · check by ear_ mark when `fromTutor`, and _A
  lesson saved with this sound_ otherwise. No library sound is marked current in the library
  while it shows.
- **Stepping through it keeps the sound open**, unlike a library lesson, since the lesson is the
  sound's own: the header still says _mine_. **Save waits for Finish** (`midLesson` on
  `SoundActions`): the panel is a step of the lesson, not the sound, and saving it would replace
  the sound with a half-built one. Save as… still keeps a step as a new sound. Nothing is recorded
  in lesson progress, which is kept for the library's lessons (s4).
- **A step with one of the user's sounds open is that sound's.** A library step closes the
  sound, so a stored step with a `soundId` is read against the sound's own lesson only: never
  against the library's while their list is loading, nor once the sound or its lesson has gone.
  Deleting the sound mid-lesson drops the step and leaves the panel.
- **Save as… carries the lesson and the mark**, as it carries the credit to a library sound. So does
  saving a sound the tutor designed for the first time: Save… sends its lesson with
  `fromTutor: true` ([`tutor.md`](./tutor.md#apply-and-undo)).
- **Choosing a library sound** shows the library's lesson again, as it always did.

The publish word check covers the lesson, with its own refusal and the way past it
([`sharing.md`](./sharing.md#publishing)). The export carries both columns (`app.sounds`).

Tests: `tests/unit/lib/app/sounds/lesson.test.ts` (the shape, the check, the read, the text the word
check reads); `tests/unit/app/api/v1/sounds/route.test.ts` (create, the 400s, none, Save over,
removal, the reads); `synth-page-mine.test.tsx` (the Lesson panel, stepping, Save over, Save as).
`npm run smoke:sounds` proves the SQL removal and the export against the dev database.
