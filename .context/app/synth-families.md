# Synth families

An original, its revisions and the instruments that copy it are one **family** (`f-synth-families`).
The TD-3 and the TB-303 are one, as are the Model 15 and the Grandmother, and the System 15, 35 and 55
as sizes of one system. The synth picker lists each member as a row of its own. A version toggle on the player
switches between its members. A member nobody has modelled yet still appears, as a blank panel saying
what that member changed.

This page is the binding design. The research behind it (which app synths pair with which originals,
how each clone differs, and the sources) is the Hub document `synth-families-originals-and-clones`.
The owner's rulings (2026-11-26) are in the feature's journal.

| What                            | Where                                                                     |
| ------------------------------- | ------------------------------------------------------------------------- |
| Tables                          | `SynthFamily`, `SynthFamilyMember` in `prisma/schema/app.prisma`          |
| Shapes and the check            | `lib/app/families/data.ts` (`FamilyFileSchema`, `checkFamilies`)          |
| Seed                            | `lib/app/families/seed.ts`, unit `007-families.ts`                        |
| Seed data                       | `prisma/seeds/app-knowyoursynth/data/families/<id>.json`                  |
| Read                            | `lib/app/families/read.ts` (`listFamilies`, `getFamilyOf`)                |
| Public API                      | `GET /api/v1/synths/families`, and `family` on `GET /api/v1/synths/:id`   |
| Carrying a panel across (t-319) | `lib/app/synths/families/`                                                |
| Picker rows, which opens        | `lib/app/picker/entries.ts` (`pickerGroups`, `familyOpens`)               |
| The toggle and its note         | `components/app/synth/family-toggle.tsx`                                  |
| The carry across the navigation | `components/app/synth/family-carry.ts`                                    |
| An unmodelled member's panel    | `components/app/synth/unmodelled-member.tsx`, `memberHref` in `routes.ts` |
| Sibling sounds (t-322)          | `siblingSounds` in `lib/app/catalogue/read.ts`, `library.tsx`             |
| Admin edits (t-323)             | `lib/app/families/edit.ts`, `/api/v1/admin/synths/families[/:id]`         |
| Admin pages and form            | `/admin/synths/catalogue/families`, `components/app/admin/catalogue/`     |

## The model

A **family** has an id (`tb-303`), a name (`TB-303`), a **default member**, the one it opens on, and
optionally the **originals** it brings together (below).
A **member** has a slug that is stable within the family (`td-3`, `mk-1`), a label the toggle shows,
the **databank instrument** it is, an optional **app synth** that models it, a **differences** text and
an order.

- **Modelled** members name an app synth, and play.
- **Unmodelled** members name only their instrument. They are shown as a blank panel with their
  differences (t-321). They are rows of their own, not catalogue `Synth` rows, because the catalogue
  serves only a synth with a definition (`lib/app/catalogue/read.ts`). A synth row with nothing to
  play would be a broken page.

Every member names its own instrument, so a TD-3 member is `behringer-td-3`, not the `roland-tb-303`
the databank links the `td-3` synth to. That instrument is what the owned-synth rule matches against
(t-320), and what membership is checked by.

## The rules

Every family passes `checkFamilies` before it is written, from the seed or from an admin's save (t-323):

1. **Two members or more**, with distinct slugs.
2. **One original, unless the family lists several.** Each member's instrument is traced through
   `recreationOf` to the original its chain ends at, and all of them must reach the same one.
   Behringer's System 15, 35 and 55 all reach `moog-modular`, so a family of sizes is the same rule.
   A family may instead list its **originals** (`originals` in the seed file, `SynthFamily.originals`,
   the admin form's Originals field; t-324). Then each member must reach one of them, and each listed
   one must be an instrument the databank has, that recreates nothing, and that some member reaches.
   That is how Moog's own 1973 systems, each an original of its own in the databank, sit beside
   Behringer's copies: `moog-modular-systems` lists `moog-modular`, `moog-model-15`, `moog-system-35`
   and `moog-system-55`. Marking the 1973 systems as recreations of `moog-modular` instead would make
   their bank pages say something false (journal, 2026-11-26). Leave it empty for any family whose
   members share one original.
3. **The databank agrees.** A modelled member's synth must be linked in the databank (`app` on an
   instrument, `BankInstrumentSynth`) to an instrument that reaches the same original as that
   member's. A family cannot say the K-2 is a TB-303.
4. **One family per synth.** A synth sits in at most one member of any family (`synthId` is unique).
5. **The default member is modelled.** A family never opens on a blank panel. It is the member most
   people are likely to own (owner ruling), which is usually the clone because clones are cheaper and
   more widely owned. A signed-in user who owns a member opens on that one instead (t-320).

## The seeded families

`data/families/` holds the three in-app pairs (t-319), the System 15 / 35 / 55 sizes, and every family
in the Hub research document `synth-families-originals-and-clones` (t-324): Minimoog, MS-20, Odyssey,
2600, Pro-One, Prophet-600, OB-Xa, Two Voice, Cat, Wasp, Kobol Expander, Polivoks, CS-80, Jupiter-8
and Music Easel, with the TB-03 in the TB-303's and Moog's own systems in the Moog one. Most add one
modelled synth and its unmodelled original or clone. The SH-5 family (t-359) has both members modelled: the
Roland SH-5 and Behringer's MS-5, which opens it, sharing one voice kit (`defs/sh5-kit.ts`). The Minimoog family
(t-386) has the Behringer Model D, which opens it as the more widely owned (owner ruling), and Moog's 2016 reissue,
sharing the Model D's scales and maps (`defs/minimoog-kit.ts`); the reissue's library is the Model D's sounds that fit
its panel, and more of its own (`sound-specs.md`). Behringer's D MINI (t-387) joins it as a third modelled member: built on the Model D's voice
but not a copy of it (paraphonic, one waveform and one contour, a sequencer), so, as with the Deckard's Dream, it is not
marked a recreation and the family lists `moog-minimoog` and `behringer-d-mini` as its originals. Its map carries its one
WAVEFORM, SCALE and contour to and from Oscillator 1 and the loudness contour (`families/minimoog.ts`).

- **A revision is an original of its own.** The Odyssey's Mk I, Mk II and Mk III are each their own
  databank instrument (`arp-odyssey`, `arp-odyssey-mk-ii`, `arp-odyssey-mk-iii`), so the picker and the
  toggle show each one's year, and the family lists all three as its originals. A revision is not a
  recreation, so it is not marked as one.
- **An instrument built on another's design, but not a copy of it, is an original too.** The Deckard's Dream
  (t-338) is built on the CS-80's voice, but its maker calls it a revival, not a clone. So it is not marked as a
  recreation of the CS-80, which would make its bank page say something false. The CS-80 family lists both as its
  originals, as the Moog one does.
- **Only what a source says.** Each differences text was checked against the research document's
  cited pages (and Wikipedia where those said nothing of the original). Where no source supported a
  member, it was left out: the MS-20's rev1 and rev2 filters are named in the K-2's text but are not
  members, and the Cat is its SRM alone, the edition Behringer copied.
- **Announced clones are labelled.** The Behringer Polivoks and DS-80 have "(announced)" in their
  label, and their differences open "Announced, not yet on sale." Both were added to `reference.json`
  with a source.
- **The default** is the member most people are likely to own where it is modelled: the clone,
  except where only the original is in the app (Polivoks, Jupiter-8, Music Easel). The CS-80 family stays on the
  CS-80 now the Deckard's Dream is beside it: neither is a clone of the other.

## What is served

The read follows the catalogue's rule for what a synth page can show:

- A **modelled member is served only while its synth is**: listed, and its definition in the registry.
  A hidden synth's member is left out, just as the synth is left out of the catalogue.
- An **unmodelled member is always served.**
- A **family is served only while it has a modelled member and a second member beside it.** Otherwise
  there is nothing to toggle between.
- If its default member is not served, the family opens on its **first modelled member that is**, and
  logs it at debug level (the seed reports a stored default without a synth once, as
  `defaultWithoutSynth`). The served `defaultMember` is therefore always a served, modelled member.

`GET /api/v1/synths/families` is its own route rather than a field on `GET /api/v1/synths`, because the
latter's `data` is the list of synths itself and adding a field there would change its shape for
every client. The picker reads both and groups members by `synthId`.

## Seeding

`007-families` runs after the catalogue and the databank, whose rows a member names. It keeps the
catalogue seed's rules:

- **Checked first**, against the tables as they stand. One problem and it throws with them all, having
  written nothing.
- **Idempotent.** A row that matches is not written.
- **An admin's edit stands.** A row with `editedAt` set is never written again.
- **A member's place is set once.** A new member goes after the family's last one, and an admin's
  reorder stands.
- **Never deletes, but for a replaced member.** An unedited member the data has dropped, while
  giving its synth to another member (a re-slug, or a synth moved), is deleted rather than left in the
  toggle as a blank copy, and reported (`replaced`). An empty or partial source deletes nothing.
- **A synth moves with the data.** Before writing any member, every unedited member the data no
  longer gives its synth lets go of it, so a synth the data moves, swaps or re-slugs lands on its new
  member whichever comes first. A synth is never freed for a member an admin has edited, which the
  seed does not write.
- **A synth another member already has stays there.** The seeded member is written without it and
  reported (`synthTaken`), rather than the seed taking the synth back from where an admin put it.
- **A family whose stored default member ends up without a synth is reported** (`defaultWithoutSynth`).

## Editing in the admin

Families are content, like lineage and notes (D13), so an admin corrects them without a deploy, from
**Catalogue → Edit the synth families** (`/admin/synths/catalogue/families`). The routes, all under
`withAdminAuth()`:

| Route                                      | Does                                                  |
| ------------------------------------------ | ----------------------------------------------------- |
| `GET /api/v1/admin/synths/families`        | Every stored family, served or not, in the file shape |
| `POST /api/v1/admin/synths/families`       | Create one, with its id (409 when the id is taken)    |
| `GET /api/v1/admin/synths/families/:id`    | One stored family                                     |
| `PUT /api/v1/admin/synths/families/:id`    | Replace it whole: name, default, members in order     |
| `DELETE /api/v1/admin/synths/families/:id` | Remove it and its members                             |

- **Saved whole.** A save sends the family in its seed file's shape. A member it leaves out is removed,
  and the members' order is the order sent.
- **Checked as the seed checks.** The family goes through `checkFamilies` beside every other stored
  family, checked last, so a synth another family has is reported on it. Only its own problems refuse
  it; another family's never do. A refusal is a 400 naming each problem, with nothing written.
- **The admin's from then on.** A save stamps `editedAt` on the family and every member it keeps. The
  seed writes none of an edited family's members, so it does not put back a member the admin removed,
  and frees no synth for them.
- **A delete is not remembered.** The seed creates the family again while its data file has it, so a
  family that should go is taken out of the data as well.
- Every write is audited as `synth_family` (`synth_family.create`, `.update`, `.delete`); a save that
  changes nothing writes and audits nothing. Writes hold the stored families' rows for their
  transaction, so two saves cannot both take one synth.

The databank admin checks the stored families too (`checkFamilies`). An instrument change that would
add a family problem is refused, naming each one, as any other broken reference is. So an instrument a
member is cannot be removed, and an instrument cannot be re-pointed so that a family's members stop
tracing back to one original.

The unit is on `APP_UNCHECKED_SEEDS` (`lib/app/capability-seed-pairs.ts`), because the capability
parity test's mock client has no databank to check against.

## Carrying a panel across

`translate(values, cables, from, to)` (`lib/app/synths/families/translate.ts`) carries a panel from
one member's definition to another's. It is pure, and returns:

- `values` and `cables`: what carried, under the ids of the member it went to. The caller lays them
  over the other member's own panel. Pass the whole panel: a rule can read one control to decide
  another, and anything left out is read as the member's Default patch.
- `dropped`: each control and cable that did not carry, in the order given, with the reason
  ("The TB-303 has no distortion"). A `ui` control, a panel mode that never changes the sound, is
  never listed.
- `changed`: each value that carried, but not as it was, or that a dropped control set (the Grandmother's NOISE to 0). A number past the other member's range is
  clamped (the TD-3's TUNE goes 12 semitones either way, the TB-303's TUNING 5), and an option can
  lose part of itself (the Model 15's `saw+sub` is a Grandmother's `saw`).

`dropped` and `changed` list everything. What the note shows is narrower: `departures(from, t)`
keeps only what the panel moved from `from`'s Default patch (t-326). A control left at its default,
or a cable the Default patch puts in, is no loss worth naming: "The TB-303 has no distortion" says
nothing to someone whose DIST was off. The version toggle's carry and a sibling's sound both use it.

A family's **map** (`FamilyMap`, one file per family beside `translate.ts`, listed in `maps.ts`) is
one-way links between its members. A link is identity plus what it names: a control or jack renamed,
an option renamed, a control dropped while the panel is set a certain way (the Model 15's MIX 3,
which is the sub's level while OSC 2 is under its SUB bracket; the Grandmother's NOISE then goes to 0,
since the Model 15 has no noise there), and why something the other member
lacks does not carry. A value that is not legal on the other member is dropped, never forced. The
System 15, 35 and 55 map needs no renames: a module one size lacks drops with its knobs and its
cables, named by its area ("The System 15 has no 921B Oscillator (5)").

Ids are never renamed in a definition to make two members match. The map does that, and ids stay
stable (`synths.md`). A family with no map still translates, under shared ids only, and
`check:synths` fails until it has one. What it checks is in `.context/app/check/README.md`.

## The picker and the toggle

The picker (`synth-picker.tsx`, `.context/app/synth-picker.md`) lists each member of a family as a row of its own,
under its maker, so a member is found and opened as itself. An unmodelled member's row opens its blank panel: over the
synth you are on when it is in that synth's family, else over the first member, in toggle order, that the signed-in
user owns (`GET /api/v1/me/instruments`, matched on each member's instrument), else the family's default. The box
finds every member of a family by the family's name.

The **version toggle** sits by the caption on a synth with a family, one segment per modelled member the catalogue
serves, then one per unmodelled member. A switch to a modelled member navigates to `/synths/<member>`, so the URL, saved
sounds, favourites, progress and `SynthPreference` stay each member's own.

The page is keyed by synth, so the panel is carried across the navigation by hand:

1. The toggle loads the other member's definition and calls `translate()` on the panel as it stands, where this
   member's definition is at hand.
2. It leaves the result in `family-carry.ts`: module state, which a client navigation keeps, keyed by the member it
   goes to. Not the URL, which would make a carried panel a link, and not storage, which outlives the one arrival it
   is for.
3. The member's page takes it in its arrival effect, where a synth switched to would get its Default patch, and lays
   the values over that Default patch with the carried cables in place of the default's. It lands as a change the
   visitor made, so the account's older panel does not replace it.
4. Its note, under the patch's name, names each reason something did not carry or changed, once each.

A carry is taken only by the member it was made for, and taking it clears it. The member takes it in the same commit
that unmounts the page it came from; that page lets go of it as it unmounts (`releaseCarry`), on a timer that fires
after the commit, so a link away or a navigation cut short leaves nothing for a later visit. `CARRY_TTL_MS` (60
seconds) is the backstop. The note goes once anything else opens on the panel. A full reload, or the member opened in a new tab, opens as any arrival
does. If the definition cannot be loaded, the switch goes ahead with nothing carried.

## An unmodelled member

An unmodelled member has no synth id, so it has no page of its own. Its address is the page of the modelled member it was
chosen from, with its slug in the query: `/synths/model-d?member=minimoog` (`memberHref`). Any modelled member of the
family names it as well, so the address holds while that member is in the family. A slug that is not one of the family's
unmodelled members opens the synth itself.

Choosing it in the toggle shows a blank faceplate in the panel's place (`unmodelled-member.tsx`): its maker, name and
year, its differences text a paragraph to each blank line, and a way back to the member whose page it is.

- **The page stays mounted under it.** The address is written with `history.pushState`, not the router, so the server
  does not render the page again for what is only its own state, and the panel, the dock and their state are hidden
  rather than taken down. Going back, through the toggle, the faceplate's button or the browser's Back (`popstate`),
  shows the panel as it was.
- **One history entry.** Choosing a member pushes its address, marked in the entry's state; choosing another member
  from its blank panel replaces it, keeping the mark. The way back steps back from a marked entry, so the browser's
  Back then leaves the page rather than reopening the blank panel, and the mark holds across Back and Forward. On an
  address arrived on directly there is no mark, and the way back replaces the address instead.
- **The address is read first.** On the client the page takes the member from the address before anything else,
  then again on `popstate`: Back to a member's address from another page restores this page from the router's cache,
  rendered before the address named the member, and the view restored on arrival rewrites the address from it. A
  member the server names later in the page's life comes the same way.
- **Its own writes carry no router state.** A `replaceState` of the page's address passes the blank panel's mark or
  nothing, never the entry's state as it was: given the router's own keys, Next takes the write as its own and keeps
  its idea of the address.
- **Nothing plays.** However it is reached, it stops the riff or pattern and lets every note go, and a run that starts
  while it shows (a MIDI clock's Start, a load ending with a pattern waiting) is stopped as it starts. While it shows, `noteOn` drops every
  note, from the keys, MIDI in and the scope's keyboard alike.
- **What needs a definition is hidden, not shown dead:** the panel and its rails, the patch's name and Save, the dock
  (lesson strip, bar, keyboard, sequencer), the sequencer rack, the tutor, the tips, the tour, the description's links
  and the videos and links section. The panel, the dock, the sequencer rack and the videos and links are hidden with
  `display: none` and kept mounted, so they come back as they were; what measures them (the panel's fit around the dock
  and the rack) measures again as they show. What was open over the panel (the library, the lesson card, the tutor, a
  phone's sheet) closes, and so do the page's dialogs (About, History, What is not modelled, the scope).
- **Switching on to another modelled member** carries the panel left underneath, as any switch does.
- On a shared sound's or pattern's page the blank panel shows the same way, but the address stays the shared one, since
  a member's address is a synth's own page.

A shared sound's or pattern's page passes no families, so its picker lists every synth alone; its toggle still shows.

## Sibling sounds

A member's library also lists its siblings' sounds (owner ruling, t-322): someone with a TD-3 wants the
TB-303's sounds too. `GET /api/v1/synths/:id` serves them as `siblingSounds`, already carried onto the
member being read. Each one comes with `from` (the synth id and name of the member it was made on) and
the `dropped` and `changed` lists that `translate()` returns, narrowed by `departures()` to what the
sound moved from its own member's Default patch.

- **How a sound is read.** It is first read as its own synth serves it (`validSound`): a row made on an
  old definition version, or one that fails validation there, is left out. It is logged at debug
  level here, because its own synth's read already reports it as an error. Then its whole panel (`presetState`) is translated onto the member,
  and the result is checked against the member with `validatePreset`. A sound that fails that check is
  left out and logged (`a sibling sound fails validation once carried`). If the sibling sounds cannot
  be read at all, the synth is still served, with its own sounds only, and a warning is logged.
- **A sound the member already serves under the same slug is left out.** That is the member's own port
  of it (the Minimoog Model D's library is ported from the Model D's, t-386), so listing it again under
  **From other versions** would show the same lesson twice.
- **The panel comes across, the lesson does not.** A lesson's steps name the controls of the member it
  was written for, so the carried sound has **one step**. That step lands the panel just as the
  toggle's carry does: the translated values over the member's Default patch, and the carried cables
  in place of the Default patch's. It names only what differs from the Default patch, so showing the
  step lights and turns only what the sound changes.
  Its `context` and `tweaks` name the sibling's controls too, so they stay behind. Its riff
  (`phrase`) comes with it. So does its `defaultPattern`, for the effects (`fx`) and drum style it
  carries (t-326): choosing the sound turns the rack and the drums' Match to them, as for one of the
  member's own. Its `id` names a pattern of the sibling's, and nothing loads it here: the sequencer
  offers no patterns for a sibling's sound, and `played` is never set on it.
- **It stays its member's.** Its `id` is still its slug on the sibling, so the page keys it as
  `<from>/<slug>` and opens it under a page-only id (`sibling:<from>/<slug>`). It is never read as one
  of the member's own library sounds: it records no lesson progress, takes no star, gets no videos
  and links, and nothing credits it.
- **The library** lists sibling sounds after the member's own, under **From other versions**, each
  marked "Made on the TD-3". The search and the categories cover them. The count covers only the
  member's own sounds.
- **Loading one** opens it the way a tutor-designed sound opens (`sibling` state beside `designed` in
  `synth-page.tsx`). Its one step is its lesson, the name row says "made on the TD-3", and Restore puts
  it back. The session names no sound for it, so the page asks the panel history to start afresh
  (`glide`'s `fresh`). Otherwise Undo after loading a second sibling sound would put the first one's
  panel back under the second one's name. Picking the same sibling sound again is Restore and keeps
  the history, as a library sound does. The tutor's Undo after a design opened over a sibling's sound
  starts the history afresh too, or panel Undo would put the design back under the sibling's name. The toggle's note (`CarriedNote`, with `soundName`) says what did not come across.
- **Saving one** is **Save a copy** (`copyOf` on `SoundActions`). It creates the user's own sound on the
  open member, named after the sibling's sound, with the panel as it is now. It sends no `source`: a
  library credit is keyed to the member's own library (`source.slug` is looked up on the synth being
  saved to), so a cross-member credit would need the source member recorded on the user's sound.

The payload grows with the family. Each of the System 15, 35 and 55 serves its two siblings' 300
sounds beside its own 150. The API's ETag lets a repeat request revalidate instead of downloading
again. The synth pages read the detail on the server, though, so every render carries the whole
of it.

## Not here

- **A credit across members.** A copy of a sibling's sound credits nothing (see Sibling sounds).
- **One model for several members.** Where a new member's definition would otherwise repeat an
  existing one's voice, follow `defs/syncussion-kit.ts`. The TB-303 and TD-3 were deliberately not
  moved onto a kit (journal, 2026-11-26).
- **Playable panels for originals** (Minimoog, MS-20 and the rest) are synths of their own
  (`f-next-synths`). Each one joins its family as data: a member row gains a `synthId`.
