# Try-me preview

Before sign-ups open, the site is public as a preview: guests play a few **live** synths, released a family at a
time every few days, and every other synth shows as **Coming Soon** with the waitlist. Admins choose what is live
and which of each live synth's sounds guests get. `f-try-me` (§56); the owner's rulings are journaled on it
(2026-12-05).

This page is the binding design. What is built so far: the data, the switch and the admin API (t-400), the one scope
every catalogue read goes through (t-401), the admin page (t-402), the waitlist (t-404), what a guest sees on a
synth (t-403) and the home page (t-405).

## Who sees what

| Viewer               | Try-me on                                                  | Try-me off         |
| -------------------- | ---------------------------------------------------------- | ------------------ |
| Guest (no session)   | Live synths with their ticked sounds; the rest Coming Soon | Every listed synth |
| Signed in (any role) | Every listed synth                                         | Every listed synth |

Signed-in accounts are invited from the waitlist while sign-ups are invite-only, so seeing everything is their early
access (owner ruling). Admins are signed in, so they see everything too.

**Hidden is not a try-me state.** A synth with `listed: false` is served to nobody, as before. Try-me only splits the
listed synths into Live and Coming Soon. Patterns are not restricted: they are not patches, and a live sound's
default pattern has to play.

## The data

| Column                  | Values                | Default       | Written by         |
| ----------------------- | --------------------- | ------------- | ------------------ |
| `Synth.tryMe`           | `LIVE`, `COMING_SOON` | `COMING_SOON` | the admin API only |
| `SynthSound.tryMe`      | ticked or not         | not ticked    | the admin API only |
| `TryMeSettings.enabled` | one row, id `site`    | no row = off  | the admin API only |

- **Off until turned on.** No row is off, so an install that never uses try-me serves every listed synth to everyone,
  and the tasks that build try-me land on main without changing what anyone sees. The switch is in the database, not
  an env var, so opening up never needs a redeploy.
- **Released on purpose.** A new synth arrives Coming Soon and a sound arrives unticked.
- **Operator-owned.** These are not the content the catalogue seed reconciles (`lib/app/catalogue/seed.ts`): the seed
  never writes them, on create or update, and writing them never sets `editedAt`. Setting `editedAt` would stop the
  seed updating that synth's or sound's content. The same rule as `design` (D11). Tested in
  `tests/unit/lib/app/catalogue/seed.test.ts`.
- `TryMeSettings` is global config (`lib/app/tenancy-classification.ts`), shared by every org, like
  `SynthPickerSettings`. None of the three has a user foreign key, so none is in the export manifest.

## The family rule

**A family goes live whole** (owner ruling), so the version toggle never mixes a live member with a Coming Soon one.

- Setting a family writes every member that names a synth, in one transaction. A member nobody has modelled has no
  synth and nothing to write.
- A synth in a family is never set on its own: the request is refused, naming the family.
- A synth in no family is set alone.
- **A family's state is read from its members**: Live when every modelled member is, Coming Soon when every one is,
  and `mixed` otherwise. A synth added to a live family arrives Coming Soon, so the family reads `mixed` until an admin
  sets it again. That is the only way a family gets there, apart from a family save landing at the same moment as a
  lone synth's write (below), and the admin page shows it either way.
- A family with no modelled member cannot be set: there is nothing to release. The admin GET still lists it, with
  `synthIds: []` and the state `coming-soon`; the page shows it without a toggle.

The family and lone-synth writes hold the stored families' rows (`lockFamilies`, `lib/app/families/edit.ts`), as a
family save does, so a save cannot move a synth into or out of a family while its state is written. A family
_created_ at the same moment has no row to lock yet, and the family seed adds members without the lock; either can
take a synth whose state was just set alone, and the family then reads `mixed`. Both transactions share the family
save's 15-second timeout (`FAMILY_TX`), since they can wait on a save's lock.

## The catalogue scope

Every read of the catalogue is for a viewer's scope (`lib/app/catalogue/scope.ts`, t-401), so a new reader cannot
forget the guest's limit.

- **A page or route** reads `getCatalogueScope()` (once per request: a session means the whole catalogue; no session
  means the switch decides) and passes it to the read layer. A session that cannot be read counts as a guest, and
  a switch that cannot be read counts as on (logged), so a failure falls towards the limit and the page still serves.
- **The sitemap** reads `getGuestScope()` whoever asks: a crawler is a guest.
- **A signed-in-only read** (favourites, progress, saving a sound, suggesting a link) uses `FULL_CATALOGUE`.
- **Patterns, a Coming Soon synth's picture, and Sound Design Intro's panels** use `LISTED_SYNTH`: try-me does not limit
  them.
- **The guard.** `tests/unit/lib/app/catalogue/scope-guard.test.ts` fails on code outside the scope that filters on
  `listed` or reads the try-me columns. Its allowlist names the admin's reads, the seed, and other columns that share the
  name, with exact counts. Do not raise a count to make it pass: read through the scope instead. It cannot see a new
  read of `Synth` or `SynthSound` that filters on neither, so a new public reader must take a scope by review.

What a guest in try-me gets, reader by reader:

| Reader                                             | Live synth                       | Coming Soon synth                                     |
| -------------------------------------------------- | -------------------------------- | ----------------------------------------------------- |
| `GET /api/v1/synths`                               | Its entry, ticked sounds counted | Flagged `comingSoon: true`, nothing about sounds      |
| `/synths` and `GET /api/v1/synths/list`            | Under Play now                   | Under Coming soon, leading to its teaser              |
| `GET /api/v1/synths/:id`, the synth page           | Only its ticked sounds           | API: 404. Page: the teaser (`ComingSoon`)             |
| `GET /api/v1/synths/sounds/search`                 | Only its ticked sounds           | Nothing, as for a synth that does not exist           |
| `?sound=` naming an unticked sound                 | Opens on its first ticked sound  | The teaser                                            |
| Families (`GET /api/v1/synths/families`, toggle)   | Served                           | Its members left out                                  |
| Shared sounds (`/s/`, its API), Explore, profiles  | Served, with Play on the card    | Hidden with the synth; `/s/` shows the synth's teaser |
| `GET /api/v1/synths/:id/sounds/:slug`, to play one | Ticked patches only, else a 404  | 404                                                   |
| Shared patterns on a synth (`/p/`)                 | Served                           | Sent to the pattern on a live synth                   |
| Databank "Load a sound in this style", video links | Ticked sounds only               | None                                                  |
| Sitemap                                            | Its page                         | Its page (the teaser)                                 |

**Caching.** An answer that depends on who asks keeps the API's `private, no-cache`, and its ETag is the body's, so no
shared cache hands one viewer's answer to another. The panel thumbnail (`public, no-cache`) is the same for everyone:
every listed synth has one.

## The admin API

All under `withAdminAuth`, Zod-checked, audited with before and after, and `writesSharedSettings` on the writes (at
`multi`, only the install org's admins). Code: `lib/app/catalogue/try-me.ts`.

| Route                                               | Body                                 | What                                                                                      |
| --------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------- |
| `GET /api/v1/admin/synths/try-me`                   |                                      | The switch, every family with its state and modelled members, every synth with its sounds |
| `PUT /api/v1/admin/synths/try-me`                   | `{ enabled }`                        | Turn try-me mode on or off. Audited `try_me.switch`                                       |
| `PUT /api/v1/admin/synths/try-me/families/:id`      | `{ state: 'live' \| 'coming-soon' }` | Set a family's modelled members. Audited `try_me.family`                                  |
| `PUT /api/v1/admin/synths/try-me/synths/:id`        | `{ state }`                          | Set a synth in no family; a member is refused. Audited `try_me.synth`                     |
| `PUT /api/v1/admin/synths/try-me/synths/:id/sounds` | `{ slugs }`                          | The whole set of ticked sounds; an unknown slug is refused. Audited `try_me.sounds`       |

A write that changes nothing is not audited.

## The admin page

`/admin/synths/try-me` (Synths → Try-me in the admin sidebar), a server shell over the GET above
(`app/admin/synths/try-me/page.tsx`) and the controls (`components/app/admin/synths/try-me-admin.tsx`). It reads and
writes only through the admin API, and checks the GET's answer with `AdminTryMeSchema`
(`lib/app/catalogue/try-me-shape.ts`), which the server's types are inferred from, so the two cannot drift.

- **The switch** saves when flipped. Turning it **off** asks first, since that opens every listed synth to guests.
- **Catalogue order.** A family is shown where its first member sits in the catalogue, with its modelled members, and
  has one Live / Coming Soon toggle. A synth in no family has its own. A family with no modelled member comes last,
  without a toggle. A family whose members differ shows Mixed. An unlisted synth is marked Not listed, and one this build cannot draw No panel.
- **Sounds.** Under each synth, its library with a checkbox per sound and the count ticked. Save sends the whole set.
- Every save shows what the API answered beside its control, and a refused save through `<SaveError>`. An admin who
  may not write shared settings (at `multi`, outside the install org) sees every control disabled.
- **The runbook** below is shown beside the controls. The page has its own copy: change both together.

## The waitlist

Sunrise's waitlist (`.context/waitlist/overview.md`), switched on by filling `lib/app/waitlist-config.ts` (t-404). The
confirm and leave pages, the admin page (Admin → Waitlist), the CSV export and the invite waves are Sunrise's.

- **Two questions, both optional.** "Which synth do you want to play next?" (`nextSynth`, a select) and "Which synths
  do you own?" (`ownedSynths`, free text up to 500 characters, with "Any make and model, or none yet." as its help:
  Sunrise's fields take no placeholder). A join with neither is still a join.
- **The config offers every synth, the form only the Coming Soon ones.** The config's choices are every synth the app
  defines (`SYNTH_DEFS`), by synth id, labelled "{maker} {name}", so the join route accepts any of them, before and
  after a release. `<TryMeWaitlist>` (`components/app/try-me/waitlist.tsx`) cuts them to what a guest sees as Coming
  Soon now, in catalogue order, and leaves the question out when nothing is, or when the catalogue cannot be read. Releasing a synth needs no config
  change. The choices are synths, not families: families live in the database, which the config cannot read, and a
  synth's own page chooses that synth. `GET /api/v1/waitlist` therefore lists every synth, live and unlisted ones too:
  their ids and names are already public in the repository. Sunrise's admin page filters by an exact answer (a synth id) and can invite a
  wave by it; it does not count the answers per synth.
- **Where it shows.** `SiteWaitlist` mounts `<TryMeWaitlist>` on Pricing and Apps, the home page's `#waitlist`
  section (below), a Coming Soon synth's teaser and the guest prompts (below). `joinPath`, where the login page sends
  people while sign-ups are invite-only (and About and Contact link), is `/#waitlist`: the home page shows that section
  to every reader, try-me on or off, whenever there is a form to show (`siteWaitlistForm`, t-414). With no waitlist,
  a list that cannot be read or a closed one, there is no section, and nothing on the page links to it.
- **Consent.** The consent line (`siteWaitlistCopy`) covers invitations, new synths and the apps: the list is exported
  to the newsletter tool (owner ruling). `consentVersion` is the privacy page's date (`PRIVACY_UPDATED`), and its
  section "The waitlist" says what an entry keeps and for how long. Change the two together;
  `tests/unit/lib/app/waitlist-config.test.ts` fails when they differ.
- **Retention** is Sunrise's defaults: unconfirmed 30 days, removed 90 days, a closed list 12 months after it closed.
- **Sign-ups:** production sets `SIGNUP_MODE=invite_only` for the preview (documented in `.env.example`, where it stays
  commented out for local copies); opening up sets it back (below).

## What a guest sees on a synth

t-403. The words are `.context/app/planning/site-copy.md` §8 and §9. The server pages
(`app/(panel)/synths/[id]/page.tsx`, its `s/` and `p/` pages, and `synths/about/[instrument]`) read the catalogue
once and pass both lists down. The waitlist forms come from `components/app/try-me/guest-waitlist.tsx`.

- **The picker** (`lib/app/picker/entries.ts`, `synth-picker.tsx`) lists the live synths as chosen (by brand, by name or by
  lineage), then a **Coming soon** group of every Coming Soon synth, in the order chosen, under no brand and in no
  lineage of its own. A live synth that recreates one still sits under it by lineage, with the original shown dimmed
  as context, as a filtered-out original is. The box and the kinds find them like any other row. A row has its picture and a plain "Coming soon" tag,
  and choosing it goes to the synth's address, which is its teaser. A signed-in viewer, or anyone while try-me is off,
  has no Coming Soon synths, so the group is never there for them.
- **The version switch** shows only served members. `listFamilies(scope)` already leaves out a Coming Soon member
  (t-401), and the family rule keeps a family from being half live.
- **The teaser** (board `ComingSoon`, `f-choose-a-synth` t-465) is the panel's large picture on the bench, what to expect
  of the synth, the waitlist, and up to four synths that play now, its own kind first, with a link to `/synths`.
  `readTeaser` (`lib/app/picker/teaser.ts`) reads all but the synth and the form: the picture's proportions, so its place is
  kept; facts from the definition (kind, controls, patch points, a sequencer of its own); and the databank instrument it
  models. It says nothing about the synth's sounds, and what it cannot read is left out.
- **The teaser** gets the waitlist form whenever the app has a waitlist (`teaserWaitlist`), with the synth already
  chosen as the one they want next. Sunrise's form takes `defaultDetails` for that (divergence row 22). Its line
  that people invited from the list get an account shows only while sign-ups are by invitation.
- **The form is settled on the server.** `teaserWaitlist` and `guestWaitlist` render the form before handing it down,
  so a list that cannot be read, no list, or a closed one is no form (`openOnly`: they ask people to join): the teaser drops its waitlist section and Save and the tutor
  keep their sign-in links, rather than showing a heading over nothing or a Join button that opens an empty dialog.
- **Guest prompts.** While sign-ups are invite-only and the app has a waitlist, a guest's **Save** (Save a copy…)
  opens a popover with §9's prompt, and the **tutor** panel shows its prompt in place of the sign-in line. **Join the
  waitlist** opens the form in a dialog over the page, and **Sign in** is for someone already invited. Both are
  `components/app/try-me/guest-prompt.tsx`, neither portalled, so they work with the player full screen. The dialog is a
  native modal, which makes the rest of the page inert, so it provides itself as the portal container
  (`components/ui/portal-container.tsx`, divergence row 23) and the form's select and help open inside it. The page
  renders the form (`guestWaitlist`) only for a request with no session. Someone signed in, or anyone while sign-ups
  are open, sees Save and the tutor as before.
- **No synth chosen in a guest prompt.** The question offers only Coming Soon synths, and a guest prompt is on a live
  synth, so the form starts at no preference there. §9's "with the synth on the panel chosen" cannot apply.
- **Share and publish** are on a guest's page nowhere: they act on a patch of one's own, which a guest has none of.
  Their sign-in links that remain (My patches, the pattern library, a shared patch's Save a copy) go to the login
  page, which says "Accounts are by invitation for now" with a link to the waitlist (Sunrise's
  `WaitlistLoginNotice`, `joinPath`).

## The home page

t-405. The words are `.context/app/planning/site-copy.md` §7 and §14. `components/app/marketing/home-page.tsx` reads
the viewer's scope once: a guest in try-me gets the preview's page, and anyone else, or everyone while try-me is off,
gets §1's words in the same layout (`f-site-look` t-467). The metadata follows the same scope (`generateMetadata`), so a crawler, a guest, reads the
preview's description.

- **The hero** (`components/app/marketing/home-hero.tsx`) has a synth dropdown, the live synths under **Live now** then
  the Coming Soon ones under **Coming soon**, each group in catalogue order. It opens on the first live synth, with
  its first patch chosen, or on the synth `?synth=` names when it is one listed.
- **The patches** are in a row under the panel, as the guest is served them (`listServedPatches`: ticked, on a live
  synth, and valid as the synth page checks them). **Play** plays the chosen one there ([below](#playing-the-panel-on-home)),
  and **Open the {name}** opens the synth on it (`?sound=`). A Coming Soon synth has no Play and no keys, and shows its picture and a line
  linking to `/?synth=<id>#waitlist` instead (`homeWaitlistHref`, t-413), so the form below has that synth chosen as
  the one they want next. The rack's checks are kept per sound until its row changes (t-416): a visit reads which
  sounds are served and when each changed, and reads in full only those changed since.
- **The panel** over them is a picture the server draws (`/synths/[id]/panel.png`, `panel-picture.ts`): the synth
  at its start, or with `?sound=` at that patch, read through the viewer's scope (`getServedSound`), so an unticked
  sound is a 404 to a guest. Drawn per patch rather than written into the page, since one panel's SVG is 100–280 KB.
  Kept in memory under a hash of what it shows, and revalidated by that ETag. Capped at 120 requests a minute per IP
  in the handler (`panel-picture-limit.ts`, t-417), since the proxy's matcher skips `.png` paths.
- **What's live, the waitlist and the questions.** "Live now, and what's coming" replaces §1's synth list. The
  `#waitlist` section shows whenever there is a form to show. "What you can do" keeps §1's sections with §7's two
  changes, and the questions are §14's; "Tell us which one you want next" only while some synth is Coming Soon (t-415).

### Playing the panel on Home

`f-play-anywhere` t-480. The hero is a picture, a Play and four octaves of keys (`components/app/play/keys.tsx`) until one
of them is pressed. That press fetches the voice, the synth and the patch (`use-instrument.ts`, on the loader the cards
use: [`sharing.md`](./sharing.md#hearing-a-patch-from-its-card)), so a guest can only ever put on what they are served.

- **The panel** (`home-stage.tsx`) comes by its own `import()` with the first press, and takes the picture's place on the
  same bench at the same size, so nothing under it moves. Its controls turn, and pointing at one shows its card, unless
  hover help is off. Only at 1,024 px and over: under that the picture stays, and Play and the keys work the same.
- **Someone who presses nothing** is sent none of it. `loads-nothing.test.ts` follows the hero's imports.
- **A key pressed first** loads the patch without playing its riff, and sounds as soon as it can. Of several let go one
  after another before then, the last sounds.
- **A picture that would not load** leaves its space, with a line saying so, where the panel can come.
- **The computer's letters** play the notes they do on the synth's page while the hero is on the screen, not in a field, a list
  or a dialog, and not with the setting off (`kys.computerKeys`; signed out they
  always play, as there). A letter that plays does not also pick a synth by name.
- **Another synth or patch** stops the sound and puts its panel on, quiet until it is played. The last panel stays,
  dimmed, until the next is there. What was turned is not carried over to the synth's page: the patch is.
- **It counts as playing the synth** ([`analytics.md`](./analytics.md)), but not as when it was last played: that is the
  synth page's, with the panel it keeps.

## Releasing a synth

The runbook, in order. Nothing goes live until the first two are done (owner ruling).

1. **Check its text against its manual.** Every sound's blurb, how and steps, the synth's summary, notes and lineage,
   and the family's differences. Quoted passages are rewritten as paraphrase in the seed data. Method and results in
   `.context/app/rights.md` (t-406 writes it for the Model D family).
2. **Get the legal review to cover it.** The owner records the outcome in `rights.md`.
3. **Tick its sounds** on the admin page: the ones guests get.
4. **Set its family Live** (or the synth, if it is in no family).
5. **Announce it**: export the waitlist and send the news from the newsletter tool, and post it on the social channels.
   Nothing in the app sends announcements (owner ruling).

## Counting it

Which synths people open, which patches they load and where they join the waitlist from go to Google Analytics, for
visitors who accept optional cookies: [`analytics.md`](./analytics.md).

## Opening up

Turn try-me off on the admin page, set `SIGNUP_MODE` to open, and update the Pricing page. Plans and subscriptions
are `f-plans` (§59).
