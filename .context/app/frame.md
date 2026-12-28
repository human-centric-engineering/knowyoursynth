# The app frame

How Know Your Synth dresses Sunrise: the synth page's own route group, the consumer palette,
the faces, and the nav seams. f-app-frame (§4) in [`planning/app-plan.md`](./planning/app-plan.md).

## The `(panel)` route group

```
app/(panel)/
├── layout.tsx            the faces, the frame, maintenance mode
├── error.tsx             inside the frame, so the header stays
└── synths/
    ├── page.tsx          every synth, to choose one from (see synth-picker.md)
    └── [id]/page.tsx     the synth page (synth-page.md)
```

A group of its own because a synth panel is a full-window instrument. `(public)` and
`(protected)` put their pages in a centred `container`, and a nested layout cannot escape its
parent. Public: a synth opens without an account, so nothing here is in `protected-routes.ts`.

The frame is `components/app/shell/`:

| File                  | What it is                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `site-header.tsx`     | The mark, the menu, **My synths** for someone signed in, Sunrise's theme switch and account button |
| `site-footer.tsx`     | The notice, the pages the menu leaves out, the legal links, **Cookie Preferences**, the credit     |
| `site.css`            | How the two are drawn                                                                              |
| `type.ts`, `type.css` | The whole app's faces and type classes (see The faces)                                             |

**Every page has the same two** (`f-site-look` t-466): the `(public)`, `(panel)` and `(protected)` layouts all render
them, in place of Sunrise's (divergence rows 20 and 29). Under 768 px the menu folds into a button at the end of the
row. The sign-in pages have a frame of their own, and `/admin` is Sunrise's.

From `lg` up the synth player draws neither: it is a frame as tall as the window, and its own header's
**Account, theme and site** menu holds the account, the theme, the site's pages, the legal links, Cookie
Preferences and the attribution line ([`synth-page.md`](./synth-page.md#the-player)). It reads the
same lists (`lib/app/public-nav.ts`, `lib/app/footer.ts`). Anything else added to the header or footer has to be put
in that menu too.

The footer must keep Cookie Preferences. A fork that supplies its own footer frame has to render
a real one (`lib/app/footer.ts`).

## The faces

Five faces, one job each, all from **Fontsource**, Latin subset only. `components/app/shell/type.ts` loads them for the
whole site, through `app/brand-root.ts`, and `type.css` beside it names them and gives the type classes. A page needs no
font import of its own, and fetches a face only when text on it is set in it.

| Face                  | Variable             | For                                                          |
| --------------------- | -------------------- | ------------------------------------------------------------ |
| Archivo, with widths  | `--kys-face-heading` | headings and labels                                          |
| Instrument Sans       | `--kys-face-text`    | sentences, buttons, fields. It is the site's `font-sans` too |
| JetBrains Mono        | `--kys-face-value`   | values, tempo, note names. It is the site's `font-mono` too  |
| Michroma              | `--kys-face-mark`    | the wordmark, a synth's name, the names on a strip           |
| Barlow Semi Condensed | `--kys-face-print`   | what is printed on a faceplate and its rails                 |

| Class               | Size                         | For                                |
| ------------------- | ---------------------------- | ---------------------------------- |
| `kys-page-title`    | 44 on 47, width 118          | the page's `h1`; 32 on a phone     |
| `kys-section-title` | 28 on 30, width 118          | a section of a page; 23 on a phone |
| `kys-title`         | 18 on 23, width 108          | a drawer, a card, a module         |
| `kys-label`         | 12 on 14, width 94, capitals | the name of a control or a group   |
| `kys-name`          | the place's                  | a synth's name, or a strip's       |

The classes are unlayered, so a size utility beside one does nothing: pick the class for the job. Reading text is 17 on
28, the interface 15 on 22, small print 13.5 on 20. **Nothing is under 10 px** (12 until the owner's ruling, 2026-12-28), which
`tests/unit/app/type-size.test.ts` holds for the stylesheets and the components. What is printed on a faceplate is
drawn at the panel's own scale and is left out.

**Not `next/font`.** `next/font` renames each family to a hash (`'__Michroma_1a2b3c'`), and the ported panel names its
faces literally in SVG attributes (`fontFamily="'Michroma', …"`), as the prototype did. Fontsource declares the real
names, self-hosted from the bundle: no third-party request, no CSP change. A panel also prints in Archivo Narrow and in
Barlow's 500, which no page text uses: `app/(panel)/layout.tsx` and `components/app/marketing/faces.ts` import those.

## The palette

`app/brand-theme.css` is the one place a colour is written. The site and the player both read it.
`tests/unit/app/brand-theme.test.ts` fails if a component or another stylesheet writes one of its
values, or if a text or edge colour loses the contrast the `Palette` board gives for it.

- **`--kys-*`** are the app's roles, on `:root` with dark values under `:root.dark`: the surfaces
  (desk, ground, surface, raised, stage), line and edge, text, muted and faint, the accent
  (`accent`, `-ink`, `-text`), the guide (`guide`, `-ink`, `-text`, `-wash`, `-rim`), good and warn,
  one colour per part of a synth (`osc`, `filter`, `env`, `amp`, `mod`, `fx`, `util`), and the depth
  set (`hi`, `lo`, `sink`, `glow`, `float`). They are on `:root`, not the consumer surface, because
  the sequencer is drawn in `/admin` too.
- **`--color-*`** are Sunrise's tokens, mapped onto them for the **consumer** surface only, which is
  everything but `/admin`: the frame, the marketing pages, the dashboard, the auth pages and every
  portaled overlay. Admin keeps Sunrise's defaults. The surface split is the platform's default
  `classifySurface`; the seam is not filled.

Change a colour in the `--kys-*` block; the `--color-*` mapping follows it.

**Three signals, one job each.** No colour does another's job, so a glance says which is meant.

- **Amber is lit.** `accent`, `accent-ink`, `accent-text` and `lamp` are for a lamp, a readout, a sounding key and a
  switch that is on.
- **Blue-green is pointed at.** `guide` and its set are for a link, the main button, the focus ring, a lesson's numbers
  and Next step, the tutor's offers, what is chosen in a list, and every ring the app draws on a panel.
- **Green goes.** The `play` set is for Play, and `good` for saved and connected.

The focus ring is `guide-text`; on a faceplate it is `mark`. A mark on a faceplate always has its dark rim: the
blue-green alone is too close to eleven of the faces (the yellow, orange, red and pale ones), and
`tests/unit/components/app/synth/face-roles.test.ts` lists them. Draw one with `MarkCircle` or `MarkRect`
(`components/app/panel/parts.tsx`).

The stage is lighter than the page by night. Write on it in `text` or `muted`, not `faint` (3.1:1), and a warning in
`.kys-stage-warn`.

A few roles are the same day and night, because they are drawn on the instrument: `--kys-mark` (what
the app marks on a faceplate, with a dark rim), `--kys-lamp` (a bulb) and the Play key's greens.

**Values in code.** Where a colour has to be worked out or drawn with no page round it (the panel's
SVG, a canvas), read `lib/app/synths/lib/palette.ts`. It copies the values it needs, and the same
test holds the copies to the stylesheet.

**Module colours.** `moduleOf(module)` (`lib/app/synths/lib/modules.ts`) gives each part's `tone` and
`text` for the page, `ink` for what is written on it, and `color`, a plain value, for a mark on a
faceplate.

**On a faceplate.** The pieces drawn in a synth's own colours (the lesson strip and card, the phone's
tray) take every role again from `faceRoles()` (`components/app/synth/face-roles.ts`), which works
out what stands off that face. Inside them, use the same `--kys-*` names as anywhere else.

**Light and dark** are Sunrise's `.dark` class and its toggle, replacing the prototype's
`kys.theme`. Sunrise saves the first preference it sees and stops following the device
(sunrise#756). Lelañea's divergence ledger, row 2, is the worked fix, if the app wants it before
upstream does.

## The shared parts

A button, a field or a card is drawn once. Use one of these before writing another, and never write a colour of your own.

**Sunrise's own, in our look.** `components/ui/**` carries a hook class each (`ui-btn`, `ui-input`, `ui-menu` and so on),
which `components/app/ui/ui.css` styles on the consumer surface only. `/admin` keeps Sunrise's look. Which button is which:

| Variant       | When                                                      |
| ------------- | --------------------------------------------------------- |
| `default`     | Lit: the next thing to do. One to a view.                 |
| `secondary`   | A cap: an ordinary press.                                 |
| `outline`     | Beside a lit one.                                         |
| `ghost`       | Quiet: one that repeats in a row, or an icon in a header. |
| `destructive` | Deletes something: an outline with its words in red.      |

Play is none of these: it is the green `PlayButton`.

`ui.css` is unlayered, so a Tailwind utility put on one of these parts is lost unless `ui.css` has a rule for it. It has
one for a delete in a dialog (`bg-destructive` on `AlertDialogAction`), a red ghost button (`text-destructive`), a
password's room for its eye (`pr-10`) and the round avatar button (`rounded-full p-0`).

**Ours, in `components/app/ui/`.**

| Part                                 | For                                                                                                                                                                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Choices` (`choices.tsx`)            | One of a few, side by side: versions, ranges. With `href` on each it is navigation. `lamp` optional.                                                                                                                   |
| `PickOne` (`pick-one.tsx`)           | One of many from the browser's own list, to narrow what is under it: "All kinds". For a form, Sunrise's `Select` in a `Field`.                                                                                         |
| `Tag`, `Key` (`tag.tsx`)             | A fact to read, ticked when it is about you. A key on the keyboard.                                                                                                                                                    |
| `Lamp` (`lamp.tsx`)                  | Off, `guide` (chosen), `on` (amber, the instrument), `recording`. Always beside words.                                                                                                                                 |
| `Dial` (`dial.tsx`)                  | Zero to one as eleven ticks: a value, a lesson's steps, the tutor's allowance.                                                                                                                                         |
| `Field`, `SearchField` (`field.tsx`) | A label, a box, then a note or what is wrong. A search box.                                                                                                                                                            |
| `Readout` (`readout.tsx`)            | What is chosen, in a window that opens its list.                                                                                                                                                                       |
| `List`, `ListRow` (`list.tsx`)       | Rows. `Thumb` and `Year` go at the head of one. The title is the link and the whole row presses; `current` marks the one open now (`mark` says where it is, with a lamp), `busy` one on its way. `dense` in a popover. |
| `Message` (`message.tsx`)            | One line about what happened. A failure is announced at once.                                                                                                                                                          |
| `Empty` (`empty.tsx`)                | A place with nothing in it, or that needs an account.                                                                                                                                                                  |
| `Waiting` (`waiting.tsx`)            | Something on its way, where it will stand.                                                                                                                                                                             |
| `Drawer` (`drawer.tsx`)              | Stands at either side of the player, from `lg` up. Below that, `BottomSheet`. `lead`: a row under its head.                                                                                                            |

A plain card is Sunrise's `Card`, or the class `kys-box`. `kys-card` is the card floating over the panel, not this.

- What is on is blue-green. Inside an element with the class `kys-lit` it is amber, for a control that belongs to the
  instrument.
- Focus is one ring for the whole site, 2 px of `--kys-guide-text`, 3 px clear. A text box is ringed at its own edge.
- Under 700 px wide, or with a finger, nothing to press is under 44 px. It goes by width as well as by pointer.
- Caps move in 60 ms, lamps in 120, drawers in 180. With reduced motion none of them moves.
- A knob, fader, jack or cable on a panel is the panel's own part (`components/app/panel/parts.tsx`).

## The nav seams

- `lib/app/protected-nav.ts`: the header reads one link from it, the page people land on, called **My synths**. The rest
  keeps Sunrise's `ProtectedNav` right for anything that renders it.
- `lib/app/auth-landing.ts`: the label only. The landing stays `/dashboard`.
- `lib/app/public-nav.ts`: the menu's four places, **Synths**, **Learn** (`/sound-design-intro`, which keeps the name
  Sound Design Intro on its page), **Databank** and **Explore** (owner, 2026-12-24). The footer's list has the pages the
  menu leaves out: Pricing, Apps, About and Contact. The mark leads home. The legal list stays `null`: a filled copy of a
  default stops tracking upstream. The player's menu lists both.
- `lib/app/footer.ts`: the not-affiliated notice, verbatim and with no year (`f-front-door` t-63,
  `planning/site-copy.md` §4). The footer and the player's menu read it through
  `resolveFooterCopyright`. About carries the notice in full.

**A nav link joins when its route exists.** A link to a 404 is worse than none.

## The marketing pages

`/`, `/about`, `/contact`, `/pricing` and `/apps` are thin shims (CUSTOMIZATION.md §6): each route
file re-exports a module in `components/app/marketing/`. The first three replace Sunrise's pages and
have a divergence row; Pricing and Apps (`f-prelaunch-site` t-398) are new files. The words are
[`planning/site-copy.md`](./planning/site-copy.md)'s.

- **The pages to read** (About, Pricing, Apps, Contact, and the legal pages below) are one layout, `ReadingPage` and
  `ReadingSection` (`components/app/shell/reading-page.tsx`, `f-site-look` t-470): the title and what the page says first
  on one side, its sections on the other, one column under 1024px. A line of words is at most about 75 letters
  everywhere on the site, which in Instrument Sans is about `50ch`, not `75ch`: its 0 is a wide figure.
- **Type.** The faces and type classes are the site's. Home and the lessons import `faces.ts` for the synth stylesheet
  and the faces a drawn panel prints.
- **Home reads the catalogue** (`listSynths`, or `listCatalogue` in the preview) with the patches the viewer is served,
  and is one layout for both (`f-site-look` t-467). Someone served whole libraries is offered the first eight patches of a
  synth, and its page has the rest. The row of panels has twelve synths, and `/synths` has them all. Nothing on the page
  counts anything.
- **The picture** at the top (`home-hero.tsx`) is the chosen synth's panel at the chosen patch, from
  `/synths/[id]/panel.png` (`panel-picture.ts`). It is asked for first and the row's only as they are scrolled to. The
  bench it stands on keeps one shape, so nothing under it moves as synths are chosen or pictures arrive. It can't be
  played yet: that is `f-play-anywhere`.
- **The page's own parts** are in `components/app/shell/site.css`: `kys-wide` (the column), `kys-band` (the stage across
  the page) and `kys-site-link`. A signed-in page puts `kys-full` on its outer element to set its own column: Sunrise's
  layout has a narrower one round every page.
- **The waitlist form** on Pricing and Apps is `site-waitlist.tsx`: Sunrise's `<Waitlist>` with the
  site's words (§15) on a `--kys-surface` panel. It renders nothing until `lib/app/waitlist-config.ts`
  is filled. Its thank-you and closed lines end before "Follow along on {channels}": the copy prop
  takes a string there, so it can't carry the links.
- **Social channels** are one list, `social.ts` (`{ channel, url }`), read by the footer's **Follow
  along** line, Contact's **Follow along** card and About's "Who makes it". A channel with no URL
  is shown nowhere, so give a channel its URL when its account exists. Named in text, no logos.
- **Owner facts** (the origin story on About, the contact address) show as `[OWNER: …]` through
  `components/app/legal/owner-field.tsx` until they are filled. `grep -rn "OwnerField"
components/app` lists what is left.

## The sign-in pages

Sign in, sign up, reset, verify and invitations are Sunrise's pages in Sunrise's `app/(auth)/layout.tsx`, which is as
shipped. The fork fills its `AuthBand` slot (`components/brand/auth-brand.tsx`) with `SignInSide`
(`components/app/brand/sign-in-side.tsx`, t-470): the mark, which leads home, and from 1024px four panels on the stage
down the right half. `sign-in.css` moves the layout's column to the left half and takes the edge off its card, reaching
both as what follows the slot. The panels are for looks: hidden from a screen reader, not asked for on a phone, and left
out if they will not load.

## An address with nothing at it

`NothingHere` (`components/app/shell/nothing-here.tsx`, t-469) says what happened and gives one way on. It is
`app/(public)/not-found.tsx` for the public site, and the pages for a shared patch or pattern that is gone.

## The legal pages

`/privacy` and `/terms` are thin shims too, onto `components/app/legal/{privacy,terms}-page.tsx`, in
the reading pages' layout (`legal-page.tsx`). Each has a divergence row.

- **The policy is written from the code, not a template.** It is prose by hand: a new kind of
  data, or a new service that receives any, needs a sentence, and "Who else handles it" names every
  outside service the code sends to. It does not list the download's parts (owner, 2026-12-07): the
  download names them itself. So no test ties the export manifests to the page any more: a model
  added to the export needs its sentence added by hand, checked in review.
- **The owner's facts** (the entity, the age, the providers chosen at launch, the retention and
  liability wording) are `OwnerField`s for the f-launch legal review.
- **Bump `PRIVACY_UPDATED` or `TERMS_UPDATED`** with any change to what a page says.
