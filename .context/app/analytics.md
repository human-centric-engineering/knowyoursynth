# Analytics

What the preview counts, so the owner can see which synths people play and what leads them to the waitlist
(`f-prelaunch-site` t-399). The provider is Google Analytics (GA4), the owner's ruling of 2026-12-05. It is Sunrise's
analytics (`.context/analytics/overview.md`) with this app's events added; nothing here calls `gtag`.

**Nothing runs before consent.** Google's script loads, and anything is sent, only once a visitor accepts optional
cookies. So the numbers count the visitors who accept, not all of them: compare synths and pages with each other rather
than reading them as totals.

## The events

`components/app/analytics/events.ts`. Page views are Sunrise's own, on top of these.

| Event                | Sent when                                                                        | Properties                                                                             |
| -------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `synth_opened`       | A synth's page opens (the panel, or a Coming Soon teaser), or one is put on Home | `synth`, `state` (`live` or `coming_soon`)                                             |
| `coming_soon_viewed` | A Coming Soon synth's teaser opens                                               | `synth`                                                                                |
| `patch_loaded`       | A library patch is chosen on the page, or opened by a link that names it         | `synth`, `patch` (its slug)                                                            |
| `first_note_played`  | The first note from the keys or MIDI on a synth page or Home, once per load      | `synth`                                                                                |
| `waitlist_joined`    | The waitlist form accepts a join                                                 | `joined_from` (`home`, `pricing`, `apps`, `synth`, `other`), `synth` on a synth's page |

- **Playing on Home counts** (`f-play-anywhere` t-480), as playing on the synth's page does: `synth_opened` once the synth
  is there to be played, not for its picture, and not again for its next patch; `patch_loaded` for each patch put on it,
  as Play used to open the synth on it; and the first note by hand. Under the same consent, and with nothing new sent. Play on a patch's card sends nothing.
- **A teaser sends two.** `synth_opened` compares every synth by `state`; `coming_soon_viewed` is a plain event name, which
  Google Analytics can mark as a key event without a filter.
- **`patch_loaded` is only for our library's patches.** Someone's own patch, a shared one, the tutor's and a family
  sibling's are not counted: their names and codes are not ours to send. Nor is the patch a synth opens on by itself, or
  Restore.
- **`first_note_played` is a note played, not Play pressed.** The sequencer's Play button sends nothing.
- **`waitlist_joined` counts what the form accepts.** A repeat join and a bot the form quietly turns away look the same to
  the page, so the waitlist's own admin page is the true count.

Sunrise's own events are sent too, from its account and contact forms: signing up, logging in (`method`, `provider`) and
out, a changed password, picture, profile (`fields_changed`, the names of the fields) or email choices (`marketing`,
`product_updates`), a Settings tab opened (`tab`, `previous_tab`), and the contact, invitation and password-reset forms. They carry nothing typed. The privacy page
lists them, so an upstream sync that adds one changes it.

## Rules

- **No personal data.** A property is a synth's id, a library patch's slug, or a fixed word. The types are closed, so a new
  one is added in `events.ts`. Never send an address, a name, a username, a patch someone made, or a path.
- **A new event or property changes the privacy page** (`components/app/legal/privacy-page.tsx`, "Cookies, your browser
  and analytics"), and its date with the waitlist's `consentVersion`.
- **Page addresses are reduced.** Sunrise drops the query and collapses long codes. Our share codes are ten characters,
  too short for that, so `lib/app/credential-paths.ts` declares them, and usernames: `/synths/model-d/s/[param]`. A new
  route with a code or a name in its path is added there. Pages are recorded by their
  reduced path and never their title, which on a shared page or a profile is a name (`lib/analytics/providers/ga4.ts`,
  divergence row 25), so reports list paths in place of titles.
- **Withdrawing consent turns Google off**, not only our events: `consent-switch.tsx` sets Google's own switch and expires
  its cookies.
- **Send through `useAppEvents`** (`use-app-events.ts`). It keeps the latest event of each name until the visitor accepts
  or the script loads, in memory and only while the page is open, so the page they accept on is counted. `sendNow` keeps
  nothing.

## Setting it up (owner)

1. Create a GA4 property and a web data stream for the production address.
2. Turn the stream's **Enhanced measurement** off, all of it. Its events are Google's own and skip our rules: _Page changes
   based on browser history events_ counts a view each time the synth page writes its view to the address, _Outbound
   clicks_ sends the whole address of a link, which on a profile is that person's own music page, and _Form interactions_
   reports our forms. Leave **Google signals** off too.
3. In **Custom definitions**, add an event-scoped custom dimension for each of `synth`, `patch`, `state` and
   `joined_from`. Reports show them only from then on.
4. Once events arrive, mark `waitlist_joined` as a key event.
5. Set `NEXT_PUBLIC_GA4_MEASUREMENT_ID` on production **before the build**: it is compiled in, and the security policy
   opens Google's hosts only when it is set.

In development with no measurement ID, the `console` provider logs each event instead: accept optional cookies in the
banner and watch the browser's console.
