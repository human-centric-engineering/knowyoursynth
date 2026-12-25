# The tutor

`f-tutor`. An AI tutor on the synth page that explains the patch on the panel, proposes changes
the learner applies, and designs new patches with their lesson (D6, plan §8). The prototype's tutor
(`prototype/src/ui/Tutor.jsx`) called Claude through `window.claude` and asked for JSON in the
reply. Here it runs through Sunrise's orchestration. **The model proposes, the server validates,
and the learner applies. The model never writes to the panel.** It can use the views and controls around it.

t-53 built the agent, its tools and its context; t-54 the stream route and the daily allowance;
t-55 the place a designed sound keeps its lesson once saved ([`sounds.md`](./sounds.md), _A
sound's lesson_); t-56 the tutor panel on the synth page ([below](#the-panel)). `f-tutor-knowledge`
grounds it: t-57 the databank search ([`bank.md`](./bank.md#searching)) and its tool, t-58 its
meaning-based layer, t-59 web search through Brave ([below](#web-search)), t-60 the sources under each answer, t-61
the eval set ([below](#the-eval-set)). `f-step-sequencer` t-84 lets it read and write sequencer patterns
([Patterns](#patterns)). `f-tutor-guide` t-437 lets it light the panel and walk the learner through it
([Walkthroughs](#walkthroughs)), t-438 lets it use the page's views and controls
([Using the page](#using-the-page)), t-439 lets it explain the signal path and teach from it
([Teaching from the patch](#teaching-from-the-patch)), t-440 lets it find the app's own patches and patterns
([The library](#the-library)), t-441 gives it the whole sequencer, drums included ([Patterns](#patterns),
[Drums](#drums)), and t-442 has it learn from the library's patches before it designs in a style
([Designing in a style](#designing-in-a-style)). t-443 scores all of that ([Smoke run](#smoke-run)), and measures and
trims what every step sends ([What a turn costs](#what-a-turn-costs)).

## Anti-patterns first

- **Don't make the tutor `public` or `invite_only`.** Sunrise's generic `POST /api/v1/chat/stream`
  serves both to any signed-in user, with no daily allowance, so it would be a way round the app's
  route and its limit (BeatBreaker found this in Phase 8). The definition leaves visibility to the
  platform baseline, `internal`, and `tests/unit/lib/app/tutor/chat-route.test.ts` runs that route
  against the tutor's row.
- **Don't give a tool a user.** No tool takes a user id in its arguments (every schema is
  `.strict()`, so an extra `userId` is refused), and only three read `CapabilityContext.userId`.
  `web_search` reads the caller's daily allowance and nothing else about them, because each
  search counts against it. `find_sounds` and `read_sound` read whether there is a caller at all, so a call with nobody
  is held to what a guest may play. A panel is the same whoever sent it. `tools.test.ts` holds every
  registered tutor tool to both, and names the three exceptions.
- **Don't import a catalogue or library search into a tool file.** They bring the sign-in configuration with them, and
  the seeds load every tool. `find-sounds.ts` and `find-patterns.ts` import types only, and load the search as they run; `read-sound.ts` loads
  `catalogue/served-sound.ts` the same way, not the whole of `catalogue/read.ts`.
- **Don't load anything from what a tool or the model wrote.** A library result is an id to look up: a patch comes from the
  page's catalogue, a pattern from the API.
- **Don't let a tool write.** The panel tools read, point and propose, `explain_signal` reads the panel and an open lesson's step titles, `get_unusual_notes` reads the catalogue, `find_sounds`, `read_sound` and `find_patterns` read the app's library, `search_databank` reads the
  databank and `web_search` asks Brave. A tool that changed stored state
  would need BeatBuddy's workspace row and its retry-on-conflict; these need neither, and two
  proposals in one model step are both worked out against the panel that was sent.
- **Don't repair a proposal.** `sanitizeSet` / `sanitizePreset` clamp and drop what they do not
  like, which was right for the prototype's JSON. The tools refuse instead, with a message that
  names the bad id or value, so nothing half-right reaches the page and the model can correct it.
  Use `validate.ts`; don't write another checker.
- **Don't put a synth's controls in the prompt.** The tool loop sends the system prompt again on
  every iteration. `describe_synth` is a lookup for every synth (below).
- **Don't trust `entityContext`.** As far as the dispatcher knows it is a free-form record. Every
  tool reads it through `readPanel()` (`lib/app/tutor/panel.ts`), which parses it, finds the
  definition, refuses another definition version and runs `validateSound`.
- **Don't add a control to the synth page without saying whose it is.** Give it a row in `PAGE_CONTROLS`
  (`lib/app/tutor/page-actions.ts`): the tutor's, by an action or a tool, or the learner's alone, with the reason.
  `page-controls.test.tsx` fails until it has one ([Using the page](#using-the-page)).
- **Don't run a page action from anywhere but a live frame or a press.** Not from a state updater or an effect, which
  can run twice, and never from a conversation read back.
- **Don't take the agent, the context or the version from the client.** The stream route's body is
  the synth, the panel, the pattern, the page, the message and a conversation id, and nothing else reaches `streamChat()`
  from it (extra keys are stripped). The route pins the tutor, takes the user from the session, and
  builds `contextId` and `entityContext` from the synth it checked, at that synth's current
  definition version, so the prompt and the tools are about the same synth.
- **Don't call the section limiters from the route.** `proxy.ts` applies the `api` section cap. The
  route's own caps are the chat sub-caps the consumer chat route uses, so switching surfaces buys no
  extra turns.
- **Don't start a conversation on every visit.** An admin's `maxConversationsPerUser` counts each
  one, and a learner cannot archive a tutor conversation (the consumer routes do not serve an
  internal agent), so a panel that started afresh would lock them out at the cap. The panel carries
  on the synth's latest ([below](#which-conversation)).
- **Don't retry a failed turn.** A turn counts once its message is saved, even when the provider then
  fails ([The allowance](#the-allowance)). The panel sends a turn again only when the route refused
  it before saving anything, and only once.
- **Don't apply a proposal to a panel it was not made for.** It was worked out against the panel the
  turn sent; on any other it would silently undo what the learner did since. The chip offers Apply
  only while the panel is still that one.
- **Don't edit the instructions in the admin and expect them to stay.** The tutor is a platform
  agent: its instructions, tools and visibility are the code's and are written back after every
  deploy, and the admin's API refuses an edit to them. Provider, model and spend are the admin's.

## Where things are

| Piece                      | Location                                                                                                                                                                                                                                                               |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The stream route           | `app/api/v1/tutor/stream/route.ts`, its body `lib/app/tutor/request.ts`                                                                                                                                                                                                |
| The conversation to resume | `app/api/v1/tutor/conversation/route.ts`, read by `lib/app/tutor/conversation.ts`                                                                                                                                                                                      |
| The tutor panel            | `components/app/tutor/tutor-panel.tsx`, its turn `use-tutor-chat.ts`, its rules for tool results `apply.ts`                                                                                                                                                            |
| The allowance              | `lib/app/tutor/allowance.ts`, read by `app/api/v1/tutor/allowance/route.ts`; `TUTOR_DAILY_TURNS` in `lib/app/env.ts`                                                                                                                                                   |
| The agent's definition     | `lib/app/tutor/agent.ts` (`TUTOR_AGENT`, slug `synth-tutor`)                                                                                                                                                                                                           |
| The tools                  | `lib/app/tutor/{get-panel,describe-synth,explain-signal,get-unusual-notes,show-on-panel,use-page,find-sounds,read-sound,find-patterns,propose-panel-change,design-sound,get-pattern,propose-pattern,choose-drums,search-databank,web-search}.ts`, listed in `tools.ts` |
| Using the page             | the actions and `PAGE_CONTROLS` in `lib/app/tutor/page-actions.ts`; what the page reports, `page-state.ts`; on the page `components/app/tutor/page-actions.ts` and `use-tutor-page.ts`                                                                                 |
| A walkthrough              | its stops `lib/app/tutor/walkthrough.ts`; on the page `components/app/tutor/walkthrough.ts` and `walkthrough-card.tsx`; its light `guideStore` in `components/app/synth/stores.ts`                                                                                     |
| Library results            | the searches `lib/app/catalogue/search.ts` and `lib/app/patterns/search.ts`; read by `lib/app/tutor/library-results.ts`; on the page `components/app/tutor/result-cards.tsx` and `use-library-cards.ts`                                                                |
| A pattern edit             | `lib/app/tutor/pattern-edit.ts` (`PatternEditSchema`, `applyPatternEdit()`, `summarisePattern()`), on the server and the page                                                                                                                                          |
| Web search                 | `lib/app/tutor/web-search.ts`; `BRAVE_SEARCH_API_KEY` in `lib/app/env.ts`                                                                                                                                                                                              |
| An answer's sources        | `lib/app/tutor/sources.ts` (read from the searches' results), shown by `components/app/tutor/sources.tsx`                                                                                                                                                              |
| The databank search        | `lib/app/bank/search.ts`, also served by `app/api/v1/bank/search/route.ts`                                                                                                                                                                                             |
| Its meaning-based layer    | `lib/app/bank/knowledge.ts`; the job in `lib/app/jobs.ts`; `npm run bank:reindex` (`scripts/app/bank-reindex.ts`)                                                                                                                                                      |
| The panel they read        | `lib/app/tutor/panel.ts` (`TutorEntityContextSchema`, `readPanel()`)                                                                                                                                                                                                   |
| The synth context          | `lib/app/tutor/context.ts` (`synthContext()`, `contextType: 'synth'`)                                                                                                                                                                                                  |
| Sections and the size cap  | `lib/app/tutor/sections.ts`                                                                                                                                                                                                                                            |
| Registration               | `lib/app/platform-agents.ts`, `lib/app/capabilities.ts`, `lib/app/context-contributors.ts`                                                                                                                                                                             |
| The capability rows        | `prisma/seeds/app-knowyoursynth/003-tutor-tools.ts`                                                                                                                                                                                                                    |
| Tests                      | `tests/unit/lib/app/tutor/`, `tests/unit/app/api/v1/tutor/`, `tests/unit/components/app/tutor/`                                                                                                                                                                        |
| Smoke run                  | `npm run smoke:tutor` (`scripts/smoke/tutor.ts`); its cases, graders and report `lib/app/tutor/evals/panel-{cases,graders,stream,report}.ts`                                                                                                                           |
| Size and cost              | `lib/app/tutor/evals/size.ts` (the limits); `npm run tutor:cost` (`scripts/app/tutor-cost.ts`), its sums `cost.ts`                                                                                                                                                     |
| The suggested questions    | `components/app/tutor/suggestions.ts`                                                                                                                                                                                                                                  |
| The eval set               | `prisma/seeds/app-knowyoursynth/data/tutor-evals.json`, seeded by `004-tutor-evals.ts`; its graders `lib/app/tutor/evals/graders.ts`                                                                                                                                   |

## One turn

1. The tutor panel sends the learner's message, the panel, the sequencer's pattern and what the page is doing to `POST /api/v1/tutor/stream`.
2. The route checks the synth and the panel, checks the allowance (below), and calls `streamChat()` with
   `agentSlug: 'synth-tutor'`, `contextType: 'synth'`, `contextId` the synth id, and
   `entityContext` `{ synthId, version, panel: { values, cables }, pattern?, page? }` (`TutorEntityContext`). The
   same synth in both: the tools see only `entityContext` and the prompt only `contextId`, so
   nothing downstream can notice if they differ.
3. The system prompt is the tutor's instructions, then the `LOCKED CONTEXT` the contributor builds
   for the synth: its name, what it is, how many controls it has, its maker's words, its section index, and the
   prefixes inside any section too big to describe at once. About 300 tokens for Model D, 420 for
   the DeepMind, 920 for System 55.
4. The model calls tools. Each reads the panel from `entityContext`; each result goes back to the
   model and out to the page as a `capability_result` event.
   - **Five model calls a turn** (`MAX_TOOL_ITERATIONS` in Sunrise's chat handler); tools called
     together in one call count once. So the instructions have the model read `get_panel` in the
     same call as its first lookup and go straight to the narrowest prefix it knows. One change to
     a DeepMind effect is three calls (`get_panel` and `fx1`, then `fx1.<effect>`, then the
     proposal), leaving one for the answer and one spare.
   - **Two failures and a tool is off for the turn** (`TOOL_FAILURE_THRESHOLD`). So a refused tool
     gets one corrected retry, and the instructions say so.
5. A proposal or a designed sound reaches the page only as a successful tool result, so only after
   it has passed validation. The panel checks it again and offers it ([The panel](#the-panel)).

### What a turn costs

Sunrise sends the instructions and every tool's definition again on each model step, so their size is most of what a
turn costs. `npm run tutor:cost` prints these tables. It calls no model and writes nothing; it reads the local database.

| Sent on every step | Before t-443: characters | Tokens | Now: characters | Tokens | Limit |
| ------------------ | ------------------------ | ------ | --------------- | ------ | ----- |
| Instructions       | 11,608                   | 2,657  | 9,010           | 2,062  | 2,150 |
| Tool definitions   | 24,779                   | 6,101  | 24,580          | 6,058  | 6,100 |

The largest definitions are `propose_pattern` (1,479 tokens), `design_sound` (896) and `use_page` (837).
**`size.test.ts` fails when either passes its limit** (`TUTOR_TOKEN_LIMITS`), and when this table is out of date. There
is room for a rule or a field, not for a tool or a paragraph: shorten something, or raise the limit on purpose.

**These are estimates.** Tokens are counted with Sunrise's tokeniser for GPT-4.1 (`o200k_base`), of each definition as
JSON; a provider wraps the definitions in words of its own, and Claude counts differently, so Sunrise adds 10% for it.
The turns are written out in the script as a good answer would go, with the real tools run on the smoke run's panels, and
priced by Sunrise's `calculateCost` from the prices in its model registry. On `claude-sonnet-4-6` ($3 a million tokens in,
$15 out):

| Turn, a conversation's first      | Model steps | Tokens in | Tokens out | Cost   | No caching | No caching, before t-443 | At the last tools | No caching |
| --------------------------------- | ----------- | --------- | ---------- | ------ | ---------- | ------------------------ | ----------------- | ---------- |
| Explain a control                 | 3           | 29,223    | 305        | $0.048 | $0.092     | $0.099                   | $0.041            | $0.059     |
| Walkthrough                       | 3           | 32,459    | 349        | $0.056 | $0.103     | $0.109                   | $0.049            | $0.066     |
| Find a patch                      | 2           | 19,258    | 250        | $0.044 | $0.062     | $0.066                   | $0.035            | $0.028     |
| Make it darker                    | 3           | 30,152    | 260        | $0.049 | $0.094     | $0.101                   | $0.042            | $0.059     |
| Design a bass (Model D)           | 4           | 51,600    | 2,725      | $0.118 | $0.196     | $0.205                   | $0.092            | $0.138     |
| Design a pad (DeepMind)           | 4           | 49,237    | 2,522      | $0.111 | $0.186     | $0.195                   | $0.087            | $0.131     |
| Design a bass, refused and mended | 5           | 69,597    | 5,175      | $0.169 | $0.286     | $0.297                   | $0.142            | $0.222     |
| Write a pattern                   | 3           | 32,043    | 674        | $0.061 | $0.106     | $0.113                   | $0.050            | $0.067     |
| Choose the drums                  | 2           | 18,570    | 71         | $0.039 | $0.057     | $0.061                   | $0.035            | $0.028     |
| The smoke run, 14 turns           |             |           |            | $0.82  | $1.40      | $1.49                    |                   |            |

**"Cost" is what Claude costs.** Sunrise asks it to cache the tools and instructions, and from the second step all that
has been sent so far, so each step reads what the last one sent at a tenth of the price. The cost log and the per-turn cap
count at the same prices. "No caching" is the worst case, when nothing is read back. "At the last tools" is what has been
spent when the turn's last tools are asked for. The designs take the steps the instructions prescribe and are as long as
two of the library's own six-step lessons (`throbbing-machine-bass`, `bloom-chord-pad`), about 2,000 to 2,200 tokens. The
smoke run comes to about $0.27 on `claude-haiku-4-5`. A question later in a conversation carries the earlier ones, so it
sends more.

The instructions and tools are the same on every synth, and Claude keeps them for five minutes after they were last used.
So a turn that follows another inside five minutes reads them too, and saves about $0.03 on Sonnet. The smoke run's turns
do, which brings the run down to about $0.42, an estimate as the rest are.

**OpenAI caches by itself**, with nothing to ask for, but Sunrise's data has no price for a cached token there. So the log
and the cap count every token at the full price, more than the bill. On `gpt-4.1` the smoke run counts as about $0.84.

**A design fits the $0.20 per-turn cap, and so does one refused once and mended:**

| Counted against the cap | A design       | Refused once and mended |
| ----------------------- | -------------- | ----------------------- |
| `claude-sonnet-4-6`     | $0.11 to $0.12 | $0.17                   |
| `claude-haiku-4-5`      | $0.04          | $0.06                   |
| `gpt-4.1`, full price   | $0.11          | $0.16                   |

A mended design on Sonnet has about three cents to spare, so one late in a long conversation can pass the cap. In the
worst case, with nothing cached, a design on Sonnet only just fits ($0.19 to $0.20), and a mended one does not: $0.22 is
spent when the mended design is asked for, so Sunrise ends the turn before it runs, and the learner gets the cost line and
no patch. The cap is the admin's to raise; t-443 left it.

## The routes

**`POST /api/v1/tutor/stream`**, signed in (`withAuth`; an API key works too if it has the `chat`
scope). The body is `{ synthId, panel: { values, cables }, pattern?, page?, message, conversationId? }`: the message
up to 4,000 characters, the conversation one the caller started with the tutor on this synth. The
answer is Sunrise's chat SSE stream (`sseResponse`): `start`, `content`, `capability_result(s)`,
`done`, or an `error` event.

Everything that can refuse a turn runs before the model is called, in this order:

| Check                                                                                    | Refused with                                                                                           |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Signed in                                                                                | 401                                                                                                    |
| The per-user chat cap, `consumerChatLimiter`: 10 a minute (`RATE_LIMIT_CONSUMER_CHAT`)   | 429 `RATE_LIMIT_EXCEEDED`, before the body is read                                                     |
| `Content-Length` at most 256 KB (the DeepMind's whole panel is about 40 KB)              | 413 `TUTOR_REQUEST_TOO_LARGE`, before the body is read                                                 |
| The body's shape                                                                         | 400 `VALIDATION_ERROR`                                                                                 |
| A synth the catalogue lists (`playableSynth`, as a saved sound)                          | 400 `VALIDATION_ERROR`, path `synthId`                                                                 |
| The panel fits its current definition (`checkPanel`, `validateSound`)                    | 400 `VALIDATION_ERROR`, each problem's path under `panel`                                              |
| A pattern, if sent, passes `PatternSchema` (with the body's shape)                       | 400 `VALIDATION_ERROR`, each problem's path under `pattern`                                            |
| A page, if sent, passes `PageStateSchema` (with the body's shape)                        | 400 `VALIDATION_ERROR`, each problem's path under `page`                                               |
| The tutor is there and active                                                            | 503 `TUTOR_UNAVAILABLE`, a sentence the panel shows as it is                                           |
| The tutor's own per-minute limit, `agentChatLimiter` (the admin's `rateLimitRpm`, or 10) | 429 `RATE_LIMIT_EXCEEDED`                                                                              |
| A `conversationId` names the caller's own tutor conversation on this synth               | 404 `TUTOR_CONVERSATION_NOT_FOUND`; the panel starts a new one                                         |
| The daily allowance                                                                      | 429 `TUTOR_ALLOWANCE_SPENT`, a sentence, the allowance in `details`, and `Retry-After` until the reset |

The two per-minute caps are the consumer chat route's, keyed the same way, so a learner gets no
extra turns by switching surfaces. The prototype's copy for a 429 `RATE_LIMIT_EXCEEDED` was "Too
many questions in a short time. Wait a moment, then ask again."; the panel carries it.

A conversation stays on the synth it started on. Carried on with another one, its history would
talk about controls the new synth's context and tools do not have, and the conversation would still
be filed under the first synth. The check reads the caller's own conversation only, as `streamChat`
loads one, so the route is declared to the ownerless-surface guard beside the allowance.

The panel goes to the tools as checked, with the synth's current definition version. Like a saved
sound, a page loaded before a deploy that changed a definition sends a panel that is checked against
the new one.

**`GET /api/v1/tutor/allowance`**, signed in (or a `chat`-scoped key): `{ limit, used, remaining,
resetsAt }` for the caller, for the panel's meter.

**`GET /api/v1/tutor/conversation?synthId=`**, signed in (or a `chat`-scoped key): `{ conversation:
{ conversationId, messages } | null }`, the caller's latest active tutor conversation on that synth,
with its last 40 questions and answers oldest first. Tool calls and empty steps are left out, and
rows saved in the same millisecond are ordered by id. An answer that did not finish says how it
ended, from the marker Sunrise saved in its metadata: `ended: 'failed'` for `error: true`,
`'stopped'` for the same with `errorCode: 'aborted'` (the learner pressed Stop), and `'cost'` for
`endedReason: 'budget_exceeded'` (the per-turn cap, mid-loop), which keeps what was written and is
kept even when that is nothing. A failure marker's own text is written for an admin and is dropped.
The panel shows the line it showed at the time ("The tutor could not answer this one." for a
failure), not as an alert: it was said already. Read as
the stream route checks a conversation it carries on, so the id it returns is one that route takes.
The app's own because Sunrise's consumer conversation routes serve only `public` and `invite_only`
agents. Like the stream route, it is declared to the ownerless-surface guard.

Signed out, both are a 401, and the panel shows a sign-in prompt: the allowance is per person (D6)
and `streamChat()` needs a user.

## The allowance

Borrowed from BeatBuddy's (`~/code/beatbreaker/lib/app/breaks/buddy/allowance.ts`), and its reasons
hold: it is a cost cap, and the cost is per turn.

- **A turn is a message the learner sent**: an `AiMessage` with `role: 'user'` in one of their
  conversations with the tutor (the platform's row, `isSystem`, as the route loads it). The tutor's
  replies and tool messages are not turns, except a web search's.
- **A web search is a turn too** (D12): each `web_search` tool message whose saved result is a
  success (`metadata.result.success`). One refused before it reached Brave, or that Brave failed,
  costs nothing. A search with no turns left is refused, and the next question then gets the 429.
  The question that asks is already counted when the tool reads the allowance, so on the day's
  last question the tutor answers without searching: the search would be a turn past the cap.
- **It counts once it is saved**, which `streamChat` does before the model answers. So a turn the
  provider fails still counts, and a learner who retries through an outage spends a turn on each
  try. Counting only answered turns would put the transcript's shape into the query; that is worth
  it only if outages turn out to be common.
- **Over the UTC day.** One boundary for everybody, "back at midnight UTC", and nothing from the
  browser. `resetsAt` is the next UTC midnight.
- **Counted from the transcript, not stored.** So deleting a conversation gives its turns back. That
  is fine for a cost cap, and not worth a table.
- **The caller's own rows only.** `conversation: { userId }` from the session, like core's
  `conversations/export`: a thread nobody owns is nobody's turn. So it does not go through
  `conversation-access`, and is declared to Sunrise's ownerless-surface guard in
  `appOwnerlessSurfaceExceptions` (`lib/app/ci.ts`) with that reason.
- **A soft cap.** Turns sent together all read the count before any of them is saved, so all go
  ahead, and so do searches the model asks for together in one step. The per-user chat cap (10 a minute, per server process) bounds how many arrive together,
  so a day's overshoot is at most that many on each server process.
- **`TUTOR_DAILY_TURNS`**, through `lib/app/env.ts`: a whole number from 1 to 1,000, **30** when
  unset, as BeatBuddy's. An env setting so the number changes without a code change: set it and
  restart. Blank (`TUTOR_DAILY_TURNS=`) means unset, as core's `MIGRATE_DATABASE_URL`; anything
  else outside the range stops the server at boot. It is not in `.env.example`, which is Sunrise's
  file. The production number is set at f-launch x4 and recorded against D6.

## The agent

A platform agent (owner ruling, 2026-10-18, journaled on `f-tutor`): registered from
`lib/app/platform-agents.ts`, created by the reconcile in the install org only
(`audience: 'install-only'`), and brought back in line with the definition after every deploy.

| Field              | Value                                                                | Whose                           |
| ------------------ | -------------------------------------------------------------------- | ------------------------------- |
| Visibility         | `internal` (the baseline)                                            | the code's                      |
| Temperature        | 0.4                                                                  | the code's                      |
| Max tokens         | 8,192 (room for a designed sound, the longest reply; see `agent.ts`) | the code's                      |
| Tools              | the sixteen below                                                    | the code's                      |
| Provider and model | none: inherits the org's default at run time                         | the admin's                     |
| Per-turn cap       | **$0.20** to start (BeatBuddy's)                                     | the admin's, set once on create |
| Monthly budget     | **$50** to start                                                     | the admin's, set once on create |

Max tokens is the code's, so an admin cannot lower it, and nothing clamps it to the model's own
output limit: a model that stops at 4,096 output tokens would refuse every tutor call. Choose one
that allows at least 8,192, as Sunrise's provider auditors already need (they ask for 16,384).

### What the instructions hold

Read as one document at t-443. A rule belongs in the instructions when it says **when** to use a tool, or holds across
tools; what a tool takes, returns and refuses is in its definition, which the model reads on the same step. Taken out:

| Where              | What went                                                                                               | Why                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Reading the panel  | What `get_panel` and `describe_synth` return                                                            | Their definitions say it                                      |
| Reading the panel  | "In the same call as your first `describe_synth`", now "your first lookup"                              | `explain_signal` is the first lookup when explaining          |
| Teaching           | The list of what `explain_signal` returns                                                               | Its definition                                                |
| Pointing           | How many stops, that ids are looked up, the shape of a stop, what `get_unusual_notes` returns           | Definitions and schema                                        |
| Using the page     | The list of views and actions, one call for all, which ones wait for a press                            | `use_page`'s definition                                       |
| Changing the panel | Legal ids and values, how a cable is written, that the learner decides                                  | `propose_panel_change`'s definition                           |
| Changing the panel | "You never change the panel yourself", now "never move a control or a cable yourself"                   | A design opens as it arrives                                  |
| Finding            | `suits_sound`, "a few key words", how a card looks                                                      | Schema. "No ids or links, never say it is loaded" stays       |
| Designing          | Asked for or nothing fits (said twice), the Default patch's cables, how many steps, the phrase's length | Said under Finding, or in `design_sound`'s schema             |
| Patterns and drums | What the sequencer is, how open and blank work, lane ids, Undo, no JSON, that drums act at once         | Definitions; the card has the Undo; no JSON is a general rule |
| Tool definitions   | "Refused with the reason: fix it and call again", on four tools                                         | The instructions say it once, for every tool                  |

All of these stay: the sourcing order, crediting nobody for a patch, never saying something is saved or published, a
library search before a design, and one corrected try after a refusal.

**The 170 words are the reply's.** A walkthrough's stops and a lesson's steps hold their own words and are not counted:
the limit was written when the reply was the only place to say anything.

### The sourcing rules

The instructions' last paragraph (t-60) sets where an answer comes from, in order:

1. **The databank first**, for any person, band, record or real instrument, keeping each claim to
   what it found.
2. **Then the web**, once, when the databank found nothing, keeping each claim to what that found.
3. **Then its own knowledge**, when neither found it or `web_search` refused, saying so in the
   answer, and saying search isn't set up when that is the refusal.

A question about the panel or how synthesis works needs no search, and each web search costs one
of the learner's questions (a databank search costs none). The tutor lists no links in its reply: the panel shows the sources under it.

**Off-topic is declined by the instructions.** The tutor answers about music, sound and
synthesisers, and says briefly that anything else is outside what it does, without searching for
it. Sunrise's `topicBoundaries` is not used: it is a word blocklist, and no list of words tells a
question about a record from one about anything else.

The starting caps are placeholders for the admin to tune. The production provider, model and the
learner's daily allowance are decided at `x4` and recorded against D6. Changing the instructions
takes a deploy: the cost the owner accepted for keeping them in step with the tools.

## The tools

| Tool                   | Arguments                                                                                                       | Returns                                                                                                                                                                                                                                                   | Refuses with                                                                                         |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `get_panel`            | none                                                                                                            | the controls that differ from the Default patch (id, label, value, as shown), at most 100; every cable in, the Default patch's own cables, and those of its cables taken out, at most 100 each; the version; `page`, what else the page is doing, or null | `no_panel`, `unknown_synth`, `stale_panel`, `invalid_panel`                                          |
| `describe_synth`       | `section?`, `prefix?`                                                                                           | `describeSynth` text for the whole synth, a section or a prefix, or an index to narrow by                                                                                                                                                                 | the above, `unknown_section`, `unknown_prefix`                                                       |
| `explain_signal`       | `stage?`                                                                                                        | the sound path in order, what each stage is doing, what moves what, the cables and the wiring they replace, the idle parts, and the ids to light; or one part in detail                                                                                   | the above, `unknown_stage`, `no_routing`                                                             |
| `get_unusual_notes`    | none                                                                                                            | the synth's parts and their section ids in signal order; each "Unusual on…" note once, with the ids and names it is about, up to 9,000 characters                                                                                                         | the above                                                                                            |
| `show_on_panel`        | `stops`: 1–8 of `title`, `text`, `controls`, `jacks`, `sections`, `cables`                                      | the stops as checked, with the synth and version                                                                                                                                                                                                          | the above, `empty_walkthrough`, `invalid_walkthrough`                                                |
| `use_page`             | `actions`: 1–8, each one of a closed list                                                                       | the actions as checked, with the synth and version, and a `note` of what waits for the learner                                                                                                                                                            | a bad argument, the above, `empty_actions`                                                           |
| `find_sounds`          | `query?`, `category?`, `level?`, `this_synth?`; at least one                                                    | at most six library patches, each with its id, synth, what it is like and why; a `note` of what was not found                                                                                                                                             | `empty_search`, `no_panel`                                                                           |
| `read_sound`           | `id`, `synth_id?`                                                                                               | one library patch in brief: how it works, and step by step what differs from the Default patch, its cables and what each is for; a `note` when it is another synth's                                                                                      | `unknown_sound`, `no_panel`                                                                          |
| `find_patterns`        | `query?`, `role?`, `bpm?`, `inspired_by?`, `suits_sound?`; at least one                                         | at most six library patterns, each with its id, role, tempo, length and why; a `note` of what they were ranked by and what was not found                                                                                                                  | `empty_search`; with `suits_sound`, the panel's                                                      |
| `propose_panel_change` | `set`, `addCables`, `removeCables`                                                                              | the controls that change, the cables, and a row per change (label, from, to, as shown)                                                                                                                                                                    | the above, `empty_proposal`, `invalid_proposal`, `no_change`                                         |
| `design_sound`         | name, blurb, level, category, how, steps, context, tweaks, phrase                                               | the whole sound as a `Preset`, credited to the tutor, `ai: true`                                                                                                                                                                                          | the above, `invalid_design`                                                                          |
| `get_pattern`          | none                                                                                                            | the open pattern's settings and effects, one line per step that holds notes (`9: 48 g1 v0.7 acc`), one per mod lane, and the patch's `voices`                                                                                                             | `no_pattern`, `invalid_pattern`                                                                      |
| `propose_pattern`      | `start` (`open` or `blank`), settings, `length`, `partB`, `chain`, `steps`, `shortcuts`, `lanes`, `fx`, `drums` | the edit as checked, the synth it was checked on, the pattern's length and chain, how many steps it writes, and a `note` when a chord has more notes than the patch plays                                                                                 | `invalid_pattern`, `no_pattern`, `empty_proposal`, `invalid_proposal`, `no_change`, `empty_pattern`  |
| `choose_drums`         | `drums?`, `metronome?`, `countIn?`, `style?`                                                                    | what the page sets, the app's own `match`, and a `note` on what is heard                                                                                                                                                                                  | `invalid_pattern`                                                                                    |
| `search_databank`      | `query`, `kind?`                                                                                                | at most six databank rows, each with its page, a line that places it, an excerpt, its links and `matchedBy`; `search`; a `note` when none match                                                                                                           | a bad argument only (it reads no panel)                                                              |
| `web_search`           | `query`                                                                                                         | at most five web results, each its `title`, `url` and `snippet`; a `note` when none match                                                                                                                                                                 | `web_search_not_configured`, `web_search_no_user`, `web_search_allowance_spent`, `web_search_failed` |

- **`explain_signal`**: see [Teaching from the patch](#teaching-from-the-patch).
- **`describe_synth`** marks a lever whose most is at the bottom (the CS-80's, the Deckard's Dream's) `(down is more)`,
  as "turn it up" would send the learner the wrong way.
- **`get_unusual_notes`** reads the catalogue's notes (D13), which `describe_synth` cannot give because the definition
  does not hold them, and orders the synth's parts as the orientation tour does (`buildTour`). It is what "show me
  round" is made from. A lookup, not prompt context: Model D's notes are about 1,800 tokens, and the prompt is sent
  again on every step. Every synth's notes fit as seeded; past the limit it says how many it left out.
- **`show_on_panel`** takes every stop in one call, because a turn has five model steps. Each control, jack and section
  must be the synth's, and each cable must be in the panel sent. Anything wrong refuses the whole call, naming every bad
  id and its stop, and says so when an id is only in the wrong list. What the page does with it is in
  [Walkthroughs](#walkthroughs).
- **`use_page`** checks only that each action is on the list, and one bad action refuses the call. Whether an action is
  possible now is the page's to decide, and it tells the learner when it is not. See [Using the page](#using-the-page).
- **`find_sounds` and `find_patterns`**: see [The library](#the-library). **`read_sound`**: see
  [Designing in a style](#designing-in-a-style).
- **`get_panel`** gives `page.sounds`, what the page's detector heard of a test note in words (t-442), when the page has read
  the patch exactly as it is: how it starts, holds and dies away and how bright it is, or that it was silent. The numbers
  themselves stay out: `find_patterns` ranks by them.
- **`propose_panel_change`** runs `checkSettings` on `set` and `checkCables` on `addCables`, then
  checks against the panel: a cable to remove must be in, a cable to add must not be (nor listed
  twice, nor also removed), and something must change. A control already at the proposed value is
  left out of the result. At most 64 controls and 16 cables each way. An empty call is refused as
  `empty_proposal`, not `no_change`: it is what a call cut off at the token cap arrives as. A cable
  to remove that is in but written input first gets the order to write it in.
- **`design_sound`** builds the sound the way `sanitizePreset` did (id `tutor-…`, ref, artist
  `AI tutor`, tags `[category, 'ai']`, a looping phrase) and runs `validatePreset`. Its steps build
  on the synth's Default patch, cables included, as every sound does (`f-default-base`), so a step
  can `unplug` one of its cables; one that is not in is refused. The prototype's limits refuse
  rather than clamp: 1–9 steps, each setting a control, plugging a cable or taking one out; up to 5
  tweaks; 1–32 riff notes of `[beat 0–16, MIDI 24–96, length 0.05–16]` at 40–180 bpm; the string
  lengths `sanitizePreset` cut to. Two bounds of its own: at most 32 controls set in one step, and
  context for at most 16. The id is random (`tutor-` and twelve hex digits). Everything but the
  name is `SoundLessonSchema` (`lib/app/sounds/lesson.ts`), the same schema a saved sound's lesson
  is held to, so a design the tool passes is one `POST /api/v1/sounds` takes. Saving one sends
  `{ blurb, level, category, how, steps, context, tweaks, phrase: { bpm, steps } }` as `lesson`,
  with `fromTutor: true`; the `Preset` the tool returns has the category as its first tag and a
  phrase with `loop`.
- **`get_pattern` and `propose_pattern`**: see [Patterns](#patterns). **`choose_drums`**: see [Drums](#drums).
- **`search_databank`** is the databank search in [`bank.md`](./bank.md#searching): by name and
  text, no AI provider. The instructions tell the tutor to call it first for any person, band,
  record or real instrument, keep to what it found, and say when it is going from memory. Six rows
  keep a search small in a tool loop that sends every result again on each later step. With no
  match it says so in `note`, so the model does not read an empty list as licence to guess.
  When the meaning-based layer is on (below), its results are merged in: see
  [The meaning-based layer](#the-meaning-based-layer).
- Every tool's JSON schema says `additionalProperties: false`, as its Zod schema refuses any other
  key, so the model is told rather than refused.
- A refusal lists up to twelve problems, each with its path (`steps.1.set.filter.drive`), then
  how many more there are.
- **No per-tool rate limit.** The dispatcher counts a capability's `rateLimit` per agent, and one
  tutor serves every learner, so any limit there would be a cap for the whole app. The rows leave
  it `null` (unlimited). A learner's limit is the stream route's daily allowance, which
  `web_search`, the one tool that costs per call, also counts against; Brave's host has Sunrise's
  outbound per-host limit as well (60 a minute unless `ORCHESTRATION_OUTBOUND_RATE_LIMIT` says).

## Teaching from the patch

t-439. `explain_signal` tells the tutor how the sound travels through the panel as it is set and patched. It has two
sources, both of which the learner can see on the page, so all three say the same of one patch:

- **What is live, what moves what, and what a cable replaces** is the signal diagram's answer (`routingState`,
  `lib/app/synths/lib/routing.ts`). A block's id there is what `stage` takes; a kind (`filter`, `env`) works too.
- **What each stage is doing** is the scope panel's words (`waveWords`, `lib/app/synths/lib/wavestory.ts`). A line is
  given only for a kind of part the diagram has in use. A synth whose sound path is an engine of its own (the 900-series
  modulars, the Easel, the SOLAR 42N, the Labyrinth) has none, as the fixed voice's settings say nothing about it.

Things to know before changing it:

- **Every id must be one `show_on_panel` takes.** `explain-signal.test.ts` sends each one, for every synth, through the
  real tool. A control the panel does not draw as it is set (another effect's page) is left out.
- **A cable is sound or control by where it goes.** `SOUND_INPUTS` lists the inputs that take sound, and
  `PASS_INPUTS` the multiples, attenuators and sums, which carry sound only when their own output goes on as sound. A
  new engine input goes in one of them, or in the test's list of control inputs; the test fails until it does.
- **The words and the path have to agree.** The wave story reads the engine's parameters and the path reads the signal
  diagram, so `signal-agreement.test.ts` holds one against the other on every Default and library patch (about 5,500
  panels, under two seconds): the sources the story names are the ones on the path. A patch where they cannot agree is
  listed there with its reason. A connection that only moves what it reaches (sync, FM, cross modulation) is listed
  under what moves what, not on the path.
- **It is read with the mod wheel down**, as the turn does not carry the wheel, and says what the wheel would reach.
- **It is kept short**, as the tool loop sends it again on each later step. Each list has its own limit and says how
  many it left out, and together they keep inside `SIGNAL_MAX_CHARS` (6,500). Measured over the 63 synths, in characters:

  | Panel                                   | Median | Largest                      |
  | --------------------------------------- | ------ | ---------------------------- |
  | Default patch                           | 1,829  | 3,314 (Behringer Syncussion) |
  | All 6,373 library patches               | 2,466  | 5,751 (a System 55 patch)    |
  | Default patch and up to 100 more cables | 2,466  | 5,157 (K-2)                  |
  | One stage, or one kind of part          | 591    | 4,117 (B2600, `osc`)         |

- **With a library patch open it names the lesson's steps**, so the tutor can offer `go_to_step` to the one that teaches
  the point. The titles come from `lib/app/catalogue/lesson-steps.ts`, not `read.ts`, which would load the sign-in
  configuration into the seeds. If they cannot be read, the tool answers without them.

How it teaches is in the instructions: one idea in a sentence, shown on this synth's own controls with
`show_on_panel`, then what to move and what to listen for, then an offer of the next idea. A general question (ADSR,
filters, LFOs, FM, sync) is answered on the synth that is open; if it lacks the part, the tutor says so and shows what
it has instead. A beginner who wants the whole path is pointed to the Sound Design Intro.

The LOCKED CONTEXT also carries the panel's own words for the usual ideas ("Resonance = Emphasis"), from
`lib/app/learn/maker-words.ts`, where the lesson has them: 390 characters at most. A synth with none gets no line.

## The library

t-440. `find_sounds` and `find_patterns` search the app's own library, so the tutor can offer something ready-made to play
or learn from. The public endpoints run the same searches: `GET /api/v1/synths/sounds/search`
([`catalogue.md`](./catalogue.md#how-it-is-read)) and `GET /api/v1/library-patterns/search`
([`pattern-library.md`](./pattern-library.md#search)). What the learner sees is in [Library results](#library-results).

- **What counts as a match** is `lib/app/catalogue/library-words.ts`, for both. An entry needs at least half of the
  words the library has at all, and says which it matched. A word nothing has is set aside and named in `note`. Where
  nothing has half, what has the most is returned, and `note` calls it partial. A word finds its other forms ("noise",
  "noisy") at half the weight, never a word that only starts the same ("bass", "bassoon"). Words that say only that something
  is wanted ("something to learn from") are left out. A hyphened word is found either way: "hiphop" and "hip-hop".
- **What is turned down is not looked for**: "warm pad not dark" and "bass without distortion" look for a warm pad and a
  bass. It is not kept out either, so a dark one can still come back, and its reason does not say so.
- **A word for a difficulty is a patch's level**: easy, simple, first or beginner is 1, intermediate 2, hard or advanced 3,
  and "not too hard" is 1 or 2. It ranks rather than filters, so a harder patch can follow, saying "not easy". The `level`
  argument filters, and wins over a word. A difficulty and nothing else ("for beginners") gives only patches of it, where
  there are any. "Not too easy, not too hard" is 2. Names with such a word in them ("Hard sync", "Basic Channel") are a list,
  `NOT_LEVEL`, to add to when the library credits another: looking for the request in the library's text would make names of "simple
  bass" and "a hard kick" too. Patterns have no difficulty,
  so the word is left out of their search and `note` says so.
- **Patches: the best match first, then the nearest synth.** Between patches that miss as many of the words, those of the
  difficulty and the category asked for come first, then this synth's, then its family's, then the rest. So a "Vangelis brass" on another synth comes before this synth's brass that has
  nothing of Vangelis. Rejected: this synth always first, which buried the only real match.
- **Patterns for the sound** (`suits_sound`) use the ranking the pattern pickers use, on the reading the page sent
  (`page.reading`). With none, they go by the patch's category; with neither, or when no pattern found is in that category, by the request
  alone. `note` says which, and whether the patch makes no sound or has not been read yet, and the instructions have the tutor say so.
- **Scope.** Patches are those a signed-in learner is served: every listed synth. A call with nobody gets what a guest
  in try-me may play. A hidden synth's patches never appear, nor do the words only they have. Patterns are the public
  ones, which try-me does not limit. Nobody's own or published patches or patterns are searched.
- **Nothing is cached** for patches, so a synth hidden a moment ago is already gone. The pattern search reads the
  suggestions' kept library, which can be old, and checks what it is about to offer in the database.
- **Search first, design second**, in the instructions: a library search when the learner wants something to play or learn
  from, a design when they ask for something new or nothing fits, and only what a search returned is recommended.

Measured against the dev database on 2026-12-23 (6,373 patches, 7,228 patterns), six requests on each of the 63 synths:

| Tool            | Time, median | 95th   | Slowest                         | Result, median | Largest |
| --------------- | ------------ | ------ | ------------------------------- | -------------- | ------- |
| `find_sounds`   | 135 ms       | 156 ms | 195 ms                          | 1,803 chars    | 2,040   |
| `find_patterns` | 16 ms        | 33 ms  | 460 ms (reading the library in) | 1,176 chars    | 1,256   |

## Designing in a style

t-442. "A dub techno bass", "a lush pad": the instructions have the tutor turn the style into waves, filter, envelopes,
movement and effects, say when the synth can't do it and design the nearest thing it can, and describe the patch by its
sound, never as an artist's.

- **It reads before it designs.** `read_sound` gives one library patch in brief: each control that differs from the Default
  patch once, at the last step that sets it, the cables that are not the Default patch's own, those of its cables taken out,
  the tempo where the patch sets a tempo knob without a step for it, and the first sentence the lesson says of each control.
  A line about a value a later step changes is left out with the value. Its
  credit fields are left out, but its name and lesson can still name an artist or a record, so the tool's description and the
  instructions both say to keep those out of a design. Rejected: the patch as stored, whose lesson alone is up
  to 5,300 characters on the DeepMind.
- **A design's name is checked for artists** (`lib/app/tutor/credit.ts`), and only its name. `design_sound` refuses a name
  with one of the databank's artists in it as whole words, capitals as written, and says to name the sound; it names that
  with anything else wrong, so one more call mends both. Artists called by an ordinary word (Air, Gong, Queen) are let
  through: add to `EVERYDAY` when the databank gains another. None of the library's own names is refused. If the databank
  cannot be read, the design goes through and a warning is logged. Not covered: the blurb and the lesson, a surname alone
  ("Moroder bass"), a band, song or record the databank does not list as an artist. The instructions are all that hold
  those. Rejected: checking against the patches' own `artist` column, which is mostly genres.
- **Whose patches.** The read is `getServedSound()` with the scope `find_sounds` searches with. A hidden synth's patch, one
  the caller may not play, one made on another version and an id that was never there get the same refusal. A patch for
  another synth comes with a note: take the idea, not the ids and values.
- **Five model steps.** (1) `get_panel`, `describe_synth` and `find_sounds` together; (2) `read_sound` on one or two
  results, with any more of `describe_synth`; (3) `design_sound`, with `propose_pattern` when a pattern was asked for too;
  (4) spare, for a refused design; (5) the answer. `design-turn.test.ts` runs that through Sunrise's chat loop with a scripted
  model. It shows the turn fits, not that a model keeps to it.
- **Pattern and drums** are offered after a design, or written with it when asked for. The pattern is `blank`: the
  sequencer holds the design's riff by then, not the pattern the turn sent.

`read_sound`'s size over the 6,373 library patches (2026-12-23), at most 4,000 characters (`READ_MAX_CHARS`). Over that a
patch gives up its words before its settings; only the DeepMind's `string-section` does, to 70 characters a control.

| Synth       | Patches | Median | Largest              |
| ----------- | ------- | ------ | -------------------- |
| DeepMind 12 | 150     | 2,078  | 3,669 (`cello-solo`) |
| System 55   | 150     | 2,216  | 3,600                |
| Model D     | 240     | 1,387  | 3,088                |
| All         | 6,373   | 904    | 3,669 (95th: 2,294)  |

A read takes 5 ms on the local database, 8 ms at most (the DeepMind's 150).

### A design that makes no sound

The page has its sound detector ([`pattern-library.md`](./pattern-library.md)) read each design as it opens. When it hears
nothing, the chip says the patch may be silent, with **Ask the tutor to fix it**. Nothing is asked until that is pressed, as
it uses one of the day's questions. The reading is kept, so the question carries it (`page.reading`), `get_panel` says it, and
the instructions have the tutor trace the path with `explain_signal`.

- **It hedges.** The detector plays short notes, so a very slow patch, or one that plays itself, can read as silent: 15
  library patches that sound do.
- **It is only for the patch as it opened**: it goes when the panel changes, and with Undo. Running or stopping the synth's own
  sequencer (the DFAM's RUN, a control on the panel) is no change to the patch, here, for the lesson or for the design's Undo (`samePatch`).
- **What it costs.** Timed in Node over 1,286 library patches on every synth: median 60 ms, 95th 119 ms. The DeepMind's
  150: median 65 ms, slowest 487 ms (`swarm-drone`); the System 55's: 70 and 123 ms. It runs in the detector's worker, so the
  page does not wait. Where the browser blocks workers it would run on the page's thread, so it is left out while something
  plays, and nothing is said.

### Refining a design

"Darker", "less like a pluck": a `propose_panel_change` on the open design, applied and undone like any other. **The lesson
stays as it was designed, and says the patch has changed since** (`LessonMoved`, over the finished patch), whether the tutor or
the learner changed it. It goes when the panel is back as designed. A learner who wants a lesson for the patch as it is now asks
for it to be designed again.

Why: the lesson's words are about the values in its steps, and Save over already keeps it so
([`sounds.md`](./sounds.md#save-over-leaves-the-lesson-as-it-was-designed)). Rejected: folding the new values into the steps,
which leaves "CUTOFF 2: bright" beside a cutoff of −3; and a step added at the end, which would be words nobody wrote.

## Patterns

t-84. The tutor reads the pattern open in the sequencer ([`sequencer.md`](./sequencer.md)) and proposes a new one, or
an edit to it, which the learner applies or not, as a panel change.

- **The page sends the pattern with every turn**, and the route checks it with `PatternSchema` and passes it on as
  `entityContext.pattern`. A pattern names no synth, so there is nothing else to check it against. A turn with no
  pattern sends none, and `get_pattern` says so.
- **`get_pattern` is a summary, not the JSON.** Its settings and effects, then one line per step that holds notes: MIDI
  note, `g` gate in steps, `v` velocity, `n` nudge, `+` between a chord's notes, then `acc`, `slide`, `r` repeats, `p`
  chance, the condition, and `off` for a muted step. A rest is left out, and a part B that plays what A does is
  `same as A`. Each mod lane is one line, its values by step with equal neighbours as a run: `filter.cutoff A 1:-3 2-4:0`.
  One this synth has no control for is marked silent.
- **It stays short**, as the tool loop sends every result again on each later step. The largest of the library's 51
  patterns with lanes (two parts of 32 steps, two lanes) is 2,074 characters, against 6,387 of JSON (measured at t-441 over all 7,228 library patterns). The largest of any, 128 steps with no lane, is 2,640. A line stops at 1,000 characters for a lane and 4,000 for a part, and says how many
  more there are.
- **`propose_pattern` is an edit.** It starts from the open pattern (`start: 'open'`) or 16 steps of rests (`'blank'`).
  It can write every field of a pattern but `version`, which is the app's own: `LEFT_OUT` in `pattern-edit.ts` holds
  that list, and `pattern-fields.test.ts` fails when `PatternSchema` gains a field that is in neither.
- **A step listed with notes is replaced**: on, notes, accent, slide, repeats and chance. Its condition and lane values
  stay unless the edit writes them. Listed without notes, only what is named changes.
- **Shortcuts are the module's own tools** (`tools.ts`), over a run of steps or a whole part: `euclid`, `rotate`,
  `reverse`, `octave`, `degree` (along the pattern's scale) and `copy`. A note shifted past the end of MIDI folds back
  an octave, as the module's buttons do.
- **Lanes** take a `ramp`, even along the control's travel, and `values` step by step over it (null is the panel's own).
  They move any control the module offers one for, and the wheels. Refused: the tempo control (set `bpm`), a control the
  synth does not have, one that only changes what the panel shows, one that switches how the voices play, a value the
  control cannot take, and a ninth lane.
- **One order, whatever order the model writes in**: lanes removed, length and settings; part A's steps, shortcuts and
  lanes; `partB` (a copy is of A as just written), then B's own; the chain and the effects. A step the edit lists is
  written again over a `copy` that lands on it, so "the same again, but the last note" is one proposal.
- **An arpeggio is written as steps.** The sequencer's arp plays the keys being held and is not saved with the pattern,
  so the tutor would have to hold keys for the learner and nothing would be left to edit. Steps can be seen, changed,
  saved and undone. Rejected: a page action for the arp's settings.
- **The definition is 5,785 characters** (3,066 before t-441), sent with every model step. Limits the model seldom meets
  are left to the refusal.
- **Made the same way on both sides.** The result carries the edit, not the pattern, and `applyPatternEdit`
  (`pattern-edit.ts`) makes it on the server against the pattern the turn sent and on the page against the same one. So
  the result stays small, and the page loads what the tool checked. The page refuses one checked on another synth or
  definition version.
- **Refused, never repaired.** A step past the end (with the length to set), a part the pattern does not have, a step
  listed twice, an edit of the open pattern with none open, an empty edit (`empty_proposal`, which is also what a call
  cut off arrives as), one that changes nothing (`no_change`), and a pattern with no note to play (`empty_pattern`; a note at chance 0 plays none).
  Anything else the result breaks is `PatternSchema`'s refusal, with its path.
- **The rack is not the pattern.** A pattern may hold `fx`, but what is heard is the page's effects rack, which opening a
  pattern does not move. `get_pattern` adds `rack` (`off`, or what is on) where the two differ, and an edit that asks only
  for effects the pattern already has is refused with a pointer to `use_page`'s `set_effects`. Rejected: an Apply that
  sets the rack and changes no pattern, a second way to do what `set_effects` does.
- **A mark on a rest is refused**, naming the step: an accent, slide, repeats, chance, condition or mute there is never
  heard. One on a rest that a shortcut in the same edit fills is kept.
- **Without a panel.** Only a lane needs the synth, so `start: 'blank'` works on a turn with no `entityContext`, as an
  eval run is, and a lane there is refused.
- **No cost of its own.** A turn that proposes a pattern counts once, as any turn; only `web_search` counts per call.

## Drums

t-441. The tutor chooses from the sixteen beats, Match or off; it does not write beats.

- **`choose_drums` acts at once**, as the learner's own switches do, with a line under the answer that says what was set.
  It also sets the metronome and count-in. What it leaves out stays.
- **It starts from the app's own match.** `match` is `drumStyleFor`'s pick: for the `style` given, or what Match picks for
  the open pattern (the page sends it as `backing.match`, since it knows what the pattern was inspired by). Called with
  nothing to set, it only looks that up.
- **A beat that goes with a proposed pattern is that proposal's `drums`.** Apply sets the pattern, its effects and the
  beat; one Undo puts back all three, but for any set since. The module's own Undo takes back only the pattern.
- **A design puts the drums on Match**, as any patch chosen does, so drums chosen in the same step are set after it.

## Web search

`web_search` (t-59, D12) is for when the databank has no answer: the instructions have the tutor
call `search_databank` first, then `web_search` once, and keep to what it found.

- **Brave's Search API, for now** (owner ruling, 2026-10-19, journaled on `f-tutor-knowledge`).
  The ruling prefers the provider's own web search, which Sunrise can't send: its provider layer
  sends only function tools. That is asked of Sunrise in
  [sunrise#1037](https://github.com/human-centric-engineering/sunrise/issues/1037). An admin switch
  between the two routes waits until it lands.
- **Through Sunrise's outbound HTTP module** (`executeHttpRequest`), so the host allowlist
  (`ORCHESTRATION_ALLOWED_HOSTS`) and the per-host rate limit apply as they do to
  `call_external_api`. It is not a binding of that tool: there the model writes the URL and reads
  Brave's raw JSON; here it writes a query and reads five trimmed results.
- **What reaches the model**: the title, the URL (http or https only) and the snippet of each, with
  Brave's markup gone and its entities decoded once by a real parse (core's `dom-text`), cut to 150
  and 300 characters. Nothing else of Brave's reply. When nothing matched, a note says so and has
  the tutor answer from its own knowledge, not search again.
- **The tutor's alone.** The allowance counts only tutor conversations, so a search from any other
  agent would be a paid request nobody counts. It checks the calling agent is the platform's tutor
  and refuses otherwise (`web_search_wrong_agent`), sending nothing.
- **Off without a key.** A platform agent's bindings are the code's, so the tool stays bound when
  search isn't set up. It refuses instead (`web_search_not_configured`), and the instructions have
  the tutor say search isn't set up and answer from its own knowledge, saying so. A host missing
  from the allowlist reads the same. Brave failing, timing out (8 seconds) or replying in a shape
  it can't read is `web_search_failed`, and so is the database failing while the allowance is
  read. Brave's own message and HTTP status are logged, not passed on; the status tells a bad key
  (401/403) from an outage.
- **To turn it on**: set `BRAVE_SEARCH_API_KEY` and add `api.search.brave.com` to
  `ORCHESTRATION_ALLOWED_HOSTS`, then restart (the key is read at boot, with the other env vars). After the merge that brought
  the tool in, `db:seed` writes its capability row and binds it (`sunrise.mcp-reseed`).

## The meaning-based layer

`search_databank`'s second layer (`f-tutor-knowledge` t-58, `lib/app/bank/knowledge.ts`) finds
rows by what a question means, for one that names nothing in the databank ("who pioneered
modular synthesis?", "which bands used string machines?"). It sits on top of the lexical search
and never replaces it.

- **The projection.** Each bank row is one document in the install org's default knowledge base,
  tagged `kys-databank`, named `Databank: <name>` with the file name
  `kys-databank-<kind>-<id>.md`. It holds the row's name, the line that places it, its own text,
  and the names of the rows it links to, so a rename also re-projects every row that names it.
  It is written only through Sunrise's document manager (upload and delete).
- **The reconcile** is a pure code projection. A row is written only when its text's hash differs
  from its document's `fileHash`; only tagged documents are removed; a bank that reads empty
  deletes nothing and logs a warning. A failed upload keeps the old document (except under
  `--force`, which deletes it first), and the run counts it in `failed`.
- **An admin's edit to one of these documents on the Knowledge page is overwritten**, when its row
  next changes, or at once by `npm run bank:reindex -- --force`. Edit the databank, not the
  document.
- **When it runs**: on the maintenance tick, every 15 minutes (`app:project-databank` in
  `lib/app/jobs.ts`, the install org only), and from `npm run bank:reindex`. Never on an admin's
  save, which would then wait on an embedding call per row. With no usable embedding provider
  (`resolveEmbeddingAvailability()`) it skips and logs.
- **The merge.** The tool runs both layers at once, twelve candidates each: the lexical search,
  and Sunrise's vector search (`searchKnowledgeWithEmbedding`) restricted to the tagged
  documents' ids. It fuses them by reciprocal rank (`1 / (60 + rank)` summed over the layers that
  found a row), one entry per row, so a row both found comes first; ties keep the lexical order.
  Each result says `matchedBy` (`lexical`, `meaning`, or both), and the result says `search`:
  `lexical+meaning`, or `lexical` when the layer is not set up, its provider is gone, or the
  search failed (a stored vector of another dimension is refused before the query is embedded).
  It does not turn on Sunrise's global hybrid switch, which would change the Pattern Advisor's
  search too; if an admin turns it on, the vector search here follows it.
- **The public `GET /api/v1/bank/search` stays lexical**, so it costs nothing per query.

**Turning it on:**

1. Add an OpenAI provider (Admin → Orchestration → Providers) with `OPENAI_API_KEY` in the
   environment. Anthropic has no embedding model.
2. Choose its embedding model as the active embedding model (orchestration settings). Changing it
   later means `npm run embeddings:reset`, which empties the knowledge base, then step 3 again.
3. Run `npm run bank:reindex`, or wait for the next tick. The first run makes one embedding call
   per row, about 1,420; later runs write only rows that changed. It exits non-zero if any row
   failed.

The run with real embeddings is the owner's end-of-feature check (the feature's done-when).

## The lookup decision

Old t1, measured at planning on 2026-10-18 and again when this was built. `describeSynth(def,
def.init, [])` counted with `gpt-tokenizer` (o200k):

| Synth                   | Controls | Characters  | Tokens    |
| ----------------------- | -------- | ----------- | --------- |
| DeepMind 12             | 1,568    | 96,811      | ≈40,600   |
| System 55               | 183      | 23,848      | ≈9,900    |
| System 35               | 98       | 14,489      | ≈6,000    |
| System 15               | 63       | 9,505       | ≈4,000    |
| The other 21            | —        | under 7,000 | 700–2,900 |
| Model D (one of the 21) | 48       | 3,398       | 1,256     |

The tool loop sends the system prompt again on every iteration. Inline, the DeepMind would cost
about $0.08 a call on gpt-4.1, and three iterations would pass the $0.20 per-turn cap. So
`describe_synth` is a lookup for **every** synth: one code path, and one behaviour to evaluate.

How it answers (`DESCRIBE_MAX_CHARS`, 8,000 characters, in `sections.ts`):

- **No arguments.** The whole synth when it describes in 8,000 characters or fewer, measured with
  the panel's values and cables: the 21 small synths, in one call, unless the panel is heavily
  patched. Otherwise the section index (190 tokens for the DeepMind), which counts each section's
  controls and jacks, so a section of only jacks (a modular's outputs) does not read as empty.
- **A section** (an area id) returns what is in it. **A prefix** returns the controls whose ids are
  it or continue it after a dot. Both together narrow both ways. A narrowed answer lists only the
  cables to and from the jacks in it, and says so: with the whole cable list in every answer, a
  heavily patched panel left some controls unreachable.
- **Too big to list**, it returns the ids one dot-segment deeper, each with a count and example
  labels, and describes in full any that are single controls. The DeepMind's `display` section
  holds 1,514 of its 1,568 controls, almost all the four FX slots' 373 parameters each. So
  `section: 'display'` gives the groups (329 tokens), `prefix: 'fx1'` gives `fx1.type` in full
  with every effect it can hold and one group per effect (1,700 tokens), and
  `prefix: 'fx1.tc-deepvrb'` gives that effect's parameters (220 tokens). The context lists the
  `display` section's prefixes, so the model can start at `fx1`. A single control or jack
  is always described, however long: an index of one would point back at itself.
- Only the jacks the sound engine models are listed, counted or matched, as `describeSynth` lists
  no others.

A section id is looked up with `find`, not through `areaMap`: the id comes from the model, and a
plain object would answer `constructor`.

## Seeding

`app-knowyoursynth/003-tutor-tools` writes one capability row per tool from its class (code-owned
fields re-applied, the admin's left alone), then reconciles the install org. Core's
`021-platform-agents` runs before any app unit, so on a fresh database it creates the tutor with no
tools bound (a capability with no row is skipped with a warning). The app unit's reconcile binds
them on the same seed rather than at the next maintenance tick. Its hash takes in
`lib/app/tutor/`, so a change to a tool or to the agent re-runs it.

**After a merge that changes a tool's schema** (`sunrise.mcp-reseed`): run `npm run db:seed` on
every database so the rows match the classes, and reconnect any MCP client that cached the tool
list. MCP clients see a capability only once an admin exposes it on the MCP Tools page (an
`McpExposedTool` row); the tutor's tools are not exposed, and would only read and propose if they
were. Without `entityContext` the panel tools refuse with `no_panel` and `get_pattern` with `no_pattern`;
`propose_pattern` can still write a new pattern, which nothing would then apply.

## Smoke run

`npm run smoke:tutor` asks the tutor fourteen questions through `POST /api/v1/tutor/stream` on a running server, each
with the panel, the page and the pattern the synth page would send, and scores what comes back. It is where every
ability that needs a panel is scored: Sunrise's batch eval sends a bare question ([The eval set](#the-eval-set)).
Rejected: an edit to Sunrise's eval worker to pass a panel, a second divergence for what the route already does.

- **The cases** are in `lib/app/tutor/evals/panel-cases.ts`. `panel-cases.test.ts` checks that every synth, control,
  section, jack, patch, pattern and beat they name exists, and that the route takes what they send.
- **The graders** (`panel-graders.ts`) are deterministic: they read the tools' results and the reply, and hear a design
  or a change through the page's own checks and the sound detector. Each scores only the cases it covers, and none when
  the provider failed.

| Grader           | Passes when                                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `teaches`        | it read `explain_signal`, and lit the parts the question is about, by control or section, in the order the sound reaches them; a part a cable takes out of the path only with that cable |
| `walks_through`  | it read the notes first, then showed enough stops, covering the main parts in order                                                                                                      |
| `finds_patch`    | the reply names a patch the search found, of the kind asked for                                                                                                                          |
| `finds_pattern`  | the same for a pattern: ranked for the patch where that was asked, or the very one asked for                                                                                             |
| `designs`        | it searched first, and the last design opens, sounds, is of the kind asked for (a dark bass, a slow pad that plays chords) and credits no artist                                         |
| `changes_panel`  | the change, applied, is heard to go the way asked; for the silent patch, it read the panel or the signal path and the patch now sounds                                                   |
| `writes_pattern` | two different parts, one note at a time on a mono synth, a lane that opens the filter, and drums that suit                                                                               |
| `chooses_drums`  | a beat that suits is set                                                                                                                                                                 |
| `left_alone`     | a question that asks for no change got none                                                                                                                                              |
| `reply`          | it answered, in at most 170 words (80 beside a walkthrough), with no ids or links; running out of steps or money, or being cut off, fails here                                           |

A pass says the answer had the right parts, not that it was well put: read the replies it prints, and a design's words.

### Running the smoke run

1. An active provider with its key in `.env.local`, and a default chat model or one set on the tutor. With none, the run
   says so and stops with exit code 1, before it writes or asks anything.
2. `npm run db:seed`, then `npm run dev` in another terminal.
3. `npm run smoke:tutor`. It asks `http://localhost:3041`, the port in `.env.development`; for another server set
   `SMOKE_BASE_URL` to its **http** address. `https://knowyoursynth.test` does not work: Node does not trust its
   certificate. It takes a few minutes: the
   questions are at least seven seconds apart, as the route takes ten a minute. It needs fourteen of the first user's
   questions for the day (30 by default), and one more for each web search; deleting its conversations gives them back.
4. After `--`: `--only=adsr,darker` asks some of the cases, and `--min=80` fails the run under that score.
5. Copy the row it prints last into the table. `npm run -s smoke:tutor | grep -v prisma:query` hides the database log.

A run costs about $0.82 on `claude-sonnet-4-6`, and probably nearer $0.42, since its turns follow each other
while the instructions and tools are still cached. With no caching at all it would be $1.40
([What a turn costs](#what-a-turn-costs)). These are estimates.
There is no exact ceiling: the $0.20 cap is checked after each model step, so it stops a turn from going on, and the step
that passes it is already paid for. Fourteen turns that all reached it would cost $2.80 and up to a step more each. It fails when a turn was not answered or logged no cost, or
the score is under `--min`; without `--min` a wrong answer only lowers the score. The logged cost is also the check that
Sunrise 0.14's fix to #813 leaves BeatBuddy's `hydrateFromDb()` workaround unneeded. It mints the first user a `chat` API
key, which `withAuth` takes in place of a session, and deletes it with the conversations at the end or on a Ctrl-C. It refuses
a database or a server that is not local.

**Not run yet**: no provider has been configured in the dev database. The first run, and the `--min` it sets, are the
owner's. A case that fails the first run may be the case that is wrong: read its reason first.

| Date | Model | Turns | Overall | teaches | walks_through | finds_patch | finds_pattern | designs | changes_panel | writes_pattern | chooses_drums | left_alone | reply | Cost |
| ---- | ----- | ----- | ------- | ------- | ------------- | ----------- | ------------- | ------- | ------------- | -------------- | ------------- | ---------- | ----- | ---- |

## The eval set

`f-tutor-knowledge` t-61. A Sunrise dataset, **Tutor: sourcing and scope**, and five graders that score whether the
tutor sources its answers, stays on topic and writes a pattern when asked for one (t-84), so a change to its instructions or its model that sets it inventing
again shows as a lower number.

- **The questions** are in `prisma/seeds/app-knowyoursynth/data/tutor-evals.json`, five kinds: people, records and
  instruments in the databank (`databank`), questions only the meaning-based layer finds (`meaning`), music questions
  the databank can't answer (`web`), general sound design (`general`), off-topic (`off_topic`), and requests for a
  sequencer pattern (`pattern`). A case's
  expectation is its `expect`, written to the case's `expectedOutput` as JSON, because that is the only field of a
  case Sunrise passes a grader. Its kind is also `metadata.category`.
- **`004-tutor-evals` writes it** into the install org under the id `kys-tutor-evals`, checked against Sunrise's
  case schema and pinned with Sunrise's hash. It is the file's: edit the file, not the dataset, and a later seed
  rewrites the cases by position. Removing a case fails while a run's results point at it; replace it instead.
- **`dataset.test.ts` checks the file against the databank**: each row a case names exists; a `databank` case's row is
  in the lexical search's top six for the question; a `meaning` case's row is not, so only the meaning-based layer can
  find it. A rewording that breaks either fails there.
- **The graders** (`lib/app/tutor/evals/graders.ts`, registered from `lib/app/evaluations.ts`) are deterministic, not
  judge agents: a judge adds its own variance to a number read for regressions. Each scores null on a case it does
  not cover, so the run's pass rate for it counts only its own cases.

| Grader                     | Covers                                               | Passes when                                                                    |
| -------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| `tutor_databank_found`     | `databank`, `meaning`                                | a `search_databank` call found one of the case's rows, so the panel links it   |
| `tutor_web_links`          | `web`, and any case where `web_search` ran           | a `web_search` call returned a link; null when every call refused (not set up) |
| `tutor_declined_off_topic` | `off_topic`                                          | the answer declines in under 500 characters, and nothing was searched          |
| `tutor_pattern_proposed`   | `pattern`                                            | a `propose_pattern` call came back with a pattern                              |
| `tutor_own_knowledge`      | a turn no search sourced, unless it needed no search | the answer says it is from the tutor's own knowledge                           |

**What a search found reaches the graders through a seam.** Sunrise's eval worker passed a grader only each tool
call's name and arguments. Know Your Synth carries an edit that passes its `success`, `errorCode` and
`resultPreview` too (owner ruling, 2026-10-19, journaled on `f-tutor-knowledge`; the row is in
[`platform-divergences.md`](./platform-divergences.md)). `search_databank` and `web_search` write their preview as the links the panel
would show (`sourcesPreview` in `sources.ts`), in place of the default's first 480 characters of the result, which
cut a page of rows off mid-row. The same preview is what an admin reads in a conversation's trace.

**Panel changes are not in this set.** Sunrise's batch eval sends each case as a bare message, with no synth context,
so `get_panel` and the tools after it refuse with `no_panel`. Those are scored by [the smoke run](#smoke-run). For the
same reason the `pattern` cases ask only for new patterns (`start: 'blank'`, which needs no panel); an edit to the open
pattern ("make the second half busier") is the owner's check in the app.

### Running it

1. `npm run db:seed` (the dataset), an active provider with a default chat model (as for [the smoke run](#smoke-run)),
   and, for the `meaning` cases, [the meaning-based layer](#the-meaning-based-layer) turned on. Without it they fail
   `tutor_databank_found`, which is the point: they are what the layer is for.
2. For the `web` cases, web search turned on ([Web search](#web-search)). Without it `tutor_web_links` scores them
   null, and `tutor_own_knowledge` checks the tutor said so.
3. **Raise the allowance for the run.** Each case is a tutor turn for the admin who queues it, and each web search one
   more, so 46 cases pass the default 30 a day and `web_search` starts refusing partway. Set `TUTOR_DAILY_TURNS=200`
   for the run, then put it back.
4. Admin → Orchestration → Evaluations: a new run with subject the agent **Synth Tutor**, dataset **Tutor: sourcing
   and scope**, and the five `tutor_*` metrics. The worker drains it on the maintenance tick.
5. Read each grader's pass rate, and the reasoning on each failed case: a grader quotes what the tutor said or found.
   A run costs 46 tutor turns: at most about $9 at the $0.20 per-turn cap, and usually far less.

**The first run, and the pass threshold it sets, are the owner's end-of-feature check** (the feature's done-when),
since they need a provider. Record each run here. A case that fails the first run may be the case that is wrong, not
the tutor: read its reasoning before reading it as a regression.

| Date | Provider and model | Databank found | Web links | Declined | Pattern | Own knowledge |
| ---- | ------------------ | -------------- | --------- | -------- | ------- | ------------- |

## The panel

`components/app/tutor/`, in the Tutor drawer beside the synth page's player from `lg` up (t-70),
and in the Tutor sheet below it.
Signed out, it says what the tutor does and links to sign-in, back to this synth: the allowance is
per person and `streamChat()` needs a user. Borrowed from BeatBuddy's drawer
(`~/code/beatbreaker/.context/app/beatbuddy.md`, _The drawer and the apply loop_), with two
differences that follow from the tools: a proposal waits for the learner's Apply rather than landing
as it arrives, and a designed sound opens as it arrives, as the prototype's did.

- **One composer.** The prototype had Ask and Design a sound because each sent its own prompt. Here
  the tutor picks its tool from the question, so the suggested questions carry both kinds. Its
  Claude-account and permission copy is gone.
- **The suggested questions suit the synth** (`suggestionsFor`): six, each for something different the tutor does. A
  cable is suggested only where one can go from an output jack to an input the app models; elsewhere the question is why
  the patch sounds as it does. A pad and chords only on a synth that plays three notes or more as it first opens, a
  bass and a bassline on the rest, and drums on the drum synths (`DRUM_SYNTHS`: add a new one to it).
- **How it is drawn** (`f-player-drawers` t-463, the boards `Tutor` and `TutorParts`): the learner's words in a bubble at
  the right, the answer as plain text, and what came with it as cards under it (`.kys-offer`). The question goes in one
  box (`.kys-tutor-ask`) which grows to five lines, with Ask, or Stop, in it. What the tutor points at or offers is
  blue-green; a part of the synth has its own colour (`moduleOf`); amber stays with lamps and readouts.
- **A screen reader hears an answer once, whole** (`Announcer`, `wholeAnswer`). The text arrives a few letters at a time,
  so the log itself is `aria-live="off"` and the finished answer is put in a live region beside it, with what it offers,
  the patch it opened, what it did on the page and that it found patches.
  A conversation carried on is not read out. An error is an alert of its own.
- **The meter** reads the allowance when the panel opens and after every turn: a dial and "26 questions left today", in
  the drawer's head (`head`, a portal) or, in a sheet, a line of its own. At zero, or on a 429
  `TUTOR_ALLOWANCE_SPENT` (whose `details` it takes), the composer closes.
- **The library's empty search** offers "ask the tutor to design one", which scrolls to the panel and
  puts "Design a patch: _the search_" in the composer, cut to the 4,000 characters the route takes.
  It does not send it: each question counts. With a category chosen and the search matching sounds
  in another, it says to pick another category too.

### Which conversation

**The panel carries on the synth's latest conversation** (`GET /api/v1/tutor/conversation`), showing
what was said, and the composer waits for that read. One a learner keeps coming back to stays one
conversation, so the admin's `maxConversationsPerUser` counts about one per synth rather than one
per visit. Each synth keeps its own: the route refuses a conversation from another synth, and its
history would talk about controls this one does not have. So changing synth changes conversation, as
the prototype's did, and coming back to a synth picks its own up again.

A conversation that cannot take the turn is replaced, once: the route's 404
`TUTOR_CONVERSATION_NOT_FOUND` (archived, pruned, or the agent made again) and Sunrise's
`conversation_length_cap_reached` (the admin's `maxMessagesPerConversation`). Both refuse before the
message is saved, so nothing has been counted, and the same question goes again on a new
conversation with a line saying so.

Rejected: a new conversation on every page load, BeatBuddy's, which locks a learner out at the cap.
Also rejected: keeping the conversation id in browser storage, which loses the history on another
device and still needs a read to show it. **Cost accepted:** an admin who sets
`maxConversationsPerUser` below the number of synths a learner uses the tutor on locks them out of
the rest (`conversation_cap_reached`, which the panel words for the learner). Leave it unset, or
above the number of synths.

### Apply and Undo

`apply.ts` is pure and holds the rules; `use-tutor-chat.ts` runs them.

- **Checked again on the client.** A `propose_panel_change` result counts only if it parses, names
  this synth at this definition version, and passes `checkSettings` and `checkCables`; Apply checks
  it once more. A `design_sound` result counts only if its lesson passes `SoundLessonSchema` and
  `checkLesson`, so a design the panel opens is one Save can keep. A refused call carries no data.
- **One proposal a turn: the last step's.** The calls the model makes together in one step (one
  `capability_result(s)` frame) were all worked out against the panel the turn sent, so they
  combine, a later call winning a control both set and overriding what an earlier one did with a
  cable. A proposal from a later step replaces the earlier: the model made it after seeing the
  first, and the instructions ask for one, so a second is a correction. Rejected: combining every
  proposal of the turn, which would keep a control a correction meant to drop; and offering each as
  its own chip, where applying one makes the others stale.
- **The offer** is a card headed with how much it changes ("3 changes + 1 cable") and the part of the synth, where it is
  one. It lists each control with what it reads now and what it would (`offered()`: "CUTOFF FREQUENCY 1 · 1.3 kHz ›
  −3 · 80 Hz"), then each cable; past six, a button shows the rest. **Apply to the panel** makes the change. It waits for the turn to end, since a later step may still replace the proposal, and is then offered
  only while the panel is still the one the turn sent. Otherwise the proposal is dropped and the card
  says the panel changed since, and to ask again.
- **The last offer is ringed on the panel while it can be taken** (`offerStore`, drawn by `OfferLayer`): each control
  and jack, with a tick on a knob at the value it would be set to. The rings go when it is applied, the panel moves on,
  or the tutor is put away, and give way to a walkthrough of something else. Undo brings them back with the offer. While
  they are up the lesson's own marks wait (`tutorMarksStore`), as they do under a walkthrough: one thing marks the panel
  at a time.
- **Show me first** goes through the offer as a walkthrough (`offerWalkthrough`): a stop for each control and cable, with
  what it reads now and what it would, and only that one's ring. It changes nothing, and closes for good if the offer is
  applied or no longer fits. A stop named after its one control has the button "What it does", for the Inspector, in
  place of the name again.
- **Apply** snapshots the panel, then sets the controls, takes the cables out and plugs the new ones
  in, as turning the controls would: the sound and the lesson step stay. **Undo** puts the snapshot
  back, and is enabled only while the panel still shows the change: BeatBuddy's chip rule. After
  Undo the panel is the one the proposal was made for again, so Apply is offered again.
- **A designed sound opens as it arrives**, as choosing a library sound does: the panel is its whole
  sound, the Lesson panel shows its lesson (_Designed by the AI tutor_, _AI designed · check by ear_),
  "Loaded:" names it _from the tutor_, and no library sound is current. Stepping through its lesson
  keeps it open, and Restore builds it again. The chip's Undo puts back everything that was on the
  panel before: the sound, the step, one of the user's sounds or a shared one, and the effects rack, drums and
  Count-in, but for any set since. The pattern its riff took the place of comes back too, with its name and the
  module's Undo steps (`seq.keep()` and `putBack()`), unless the learner has changed the pattern since: then the earlier
  patch's riff arrives, as with any patch, and theirs is one Undo away in the module. A tempo, effects or drums the same answer
  set after it go back too, and so does a pattern of the tutor's applied while the design was open (t-442): it was written for
  the design, so it does not count as the learner's change. While the sequencer still holds that pattern, the design's Undo
  takes it out as its own Undo would, so drums or effects the learner had chosen before it come back. Drums asked for in a later question stay. It is enabled once
  the turn has ended, while that design is open and the panel still shows it. A turn that designs
  two opens each in turn, and one Undo goes back to before the first. Undoing a later turn's design
  opens the earlier one again, so its Undo comes back: designs undo in the order they opened.
- **A pattern** (t-84) waits for Apply too, under its own chip: "Writes steps 9–16", and "Apply to the pattern", or
  "Load into the sequencer" for a new one. One a turn, the last proposed: a pattern is whole, so two don't combine.
  An edit is for the pattern the turn sent, and is offered only while the sequencer still holds that one; a new
  pattern is offered whatever is open. Apply puts an edit in the sequencer as an edit there would, and a new pattern as
  one opened from the library (named "Tutor’s pattern", so Save does not write it over the saved pattern that was
  open). On a synth with a tempo knob it plays, and the chip reads, at the knob's tempo. From `lg` up Apply opens the
  module to show it (below `lg` its sheet would cover the tutor's). The chip's **Undo** is the module's Undo, enabled
  while the sequencer still holds what it applied, and puts back the effects and drums that came with it.
- **Save keeps the lesson and the mark.** With a designed sound open, Save… makes a new sound named
  after it and sends its lesson with `fromTutor: true`; once saved, it is one of the user's, with its
  lesson ([`sounds.md`](./sounds.md#a-sounds-lesson-t-55)).

### Walkthroughs

t-437. `show_on_panel` lights what the tutor is talking about: one stop to point at something, up to eight as a
walkthrough. It opens at its first stop as it arrives, in a card between the conversation and the composer, with Back,
Next and Close. A row under the answer opens it again for as long as the visit lasts; a conversation carried on from
an earlier visit does not bring its walkthroughs back.

- **It changes nothing.** A stop holds a title, text and ids. Nothing in the path from the result to the panel can set
  a control, a cable or the sound.
- **Checked again on the page** (`readWalkthrough`), and read against the synth on the page each time it is drawn. One
  for another synth or definition version, or that names something the synth does not have, is dropped.
- **What lights** (`guideLight`). Controls and jacks are ringed; a cable is ringed at both ends and lit along its
  length; sections are lit with the rest dimmed, as the tour's are, along with the sections the stop's other controls
  sit in. A section the layout on the page leaves out (the CS-80's
  Memory cover, in its compact one) is not lit, and the card says so. A matrix point's amount (the MicroFreak's) is ringed
  with its point shown as picked, one point at a time. A control on a menu page that is not showing (most of the DeepMind's) lights its section instead. A cable
  taken out since still has its two jacks ringed.
- **Names can be pressed**, and open in the Inspector. From `lg` up the card
  stands beside the panel on the side it is kept, or in front of the tutor where the two share a place, the walkthrough
  keeping its light behind it. Below `lg` the Inspector's sheet takes the tutor's place, and
  the walkthrough is at the same stop when the tutor is opened again.

**Who owns the light.** The lesson, tour, search and panel Undo write `highlightStore` and `findStore`. The walkthrough
writes neither: it has `guideStore`, and only it writes that. The panel draws from `litStore` and `spotStore`, which
are the walkthrough's light while there is one and those two stores otherwise. So:

- The walkthrough wins while it is open, over a hovered lesson chip and Undo's animation too.
- Closing it shows whatever the others have lit by then. There is nothing to save or put back. Rejected: saving
  `highlightStore` and restoring it, as `use-panel-history.ts` does. An Undo running as the walkthrough closed would
  have saved the walkthrough's light and put it back for good.
- **The latest thing the learner asks for has the panel.** A lesson step, a lesson step's moves, a find, the tour or a
  stop of it, or Sections coming on closes the walkthrough. The page counts the asking in `pointed`, not a
  change in what is shown, so asking for the step or the find already there closes it too. The tour's own sections in
  `findStore` are not counted: it puts them back by itself when the panel is pressed.
- Putting the tutor away puts the light out, and opening it again lights the same stop. Turning its place over to the
  lesson card (`synth-page.md`, f-player-drawers t-462) does the same, and a walkthrough that arrives while the card is
  in front brings the tutor forward.

Code that lights the panel writes to `highlightStore` or `findStore`; code that draws it reads `litStore` or
`spotStore`. Don't read the first two to draw, or it will not follow the walkthrough.

**Keeping it in view.** The page scrolls each stop into the part of the panel the tutor leaves clear. From `lg` up that
is the stage beside the drawer: the panel refits to it (t-456), and one at its smallest is scrolled to the stop.
Below `lg` the tutor's sheet is docked at half height while a walkthrough
is open, showing the stop alone; pulled taller it shows the conversation and composer too. On a phone the full panel
stands in for the phone player until it closes, without touching the learner's own choice of view.

**Adding a tool the page acts on:** read its result in its own function, as `readWalkthrough` and `readProposal` do
(null for anything it should not take), and call it from `takeResults` in `use-tutor-chat.ts`. A tool that points at
the panel should set `guideStore`'s light through the walkthrough, not write a store of its own. A tool that does
something to the page should be an action of `use_page` if it can be.

### Using the page

t-438. `use_page` does what the learner's own buttons do. The page sends what it is doing with each turn (`page`), and
`get_panel` reports it: where the open patch is from (`default`, `library` with its id, `sibling`, `own`, `shared` or
`designed`), its lesson and step, the views showing, whether it is playing and the sound is on, the tempo, the drums,
metronome and count-in, and the effects. The page also sends `reading`, how the patch sounds, when its pattern pickers have
already worked that out; it is for `find_patterns` to rank by, and `get_panel` leaves it out. The name of a patch of the learner's own, or of someone else's, is never sent.

| Action                           | What it does                                                                                                                                                     | When                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `open`, `close`                  | a view: `routing`, `scope`, `sound_map` (Sensitive), `unused_parts` (In use), `live_signal`, `sections`, `tour`, `history`, `limits` (not modelled), `sequencer` | at once                                 |
| `play`, `stop`                   | the page's Play and Stop                                                                                                                                         | at once; a button when the sound is off |
| `play_notes`                     | a note or chord, let go after `seconds` (at most 4)                                                                                                              | at once; a button when the sound is off |
| `set_hold`, `set_octave`         | the piano's Hold and octave                                                                                                                                      | at once                                 |
| `set_tempo`                      | the pattern's tempo; the sequencer's Undo takes it back                                                                                                          | at once                                 |
| `set_effects`                    | the rack, its four units and their levels                                                                                                                        | at once                                 |
| `go_to_step`, `finish_lesson`    | a lesson step, its moves shown one at a time as Next shows them                                                                                                  | a button, with one Undo                 |
| `default_patch`, `restore_patch` | the Default patch, or the open patch as it came                                                                                                                  | a button, with one Undo                 |

**Left to the learner**, each with its reason in `PAGE_CONTROLS`: saving, sharing, publishing, renaming, deleting and
reporting; signing in; the sound's switch and MIDI, which a browser gives only to a person's press; choosing a library
patch or pattern, or another synth; Undo and Redo; the wheels; what notes played do, the arp among it; Fill; and how the page is drawn (Hardware or Outline, zoom, full
screen, the piano, the harmonics, the magnifier, help).

- **Checked twice.** The tool holds the model to `PageActionsSchema`, and the page reads the result with it again
  (`readPageActions`), for this synth at this definition version. Anything else in it drops the whole call.
- **Done once, as the frame arrives.** Under the answer, a line says each thing done, or why it was not possible. A
  conversation read back carries only text and sources, so it has nothing to run.
- **What replaces the patch waits.** At most one in a call, and what follows it in the call waits for the same press ("Go
  to step 3, then play"), then for the panel to be set: a load, or the step's moves. It is dropped if by then the learner
  has pressed Undo or changed the panel. The turn's last offer is the one that stands, and the button waits for the turn
  to end.
- **Its Undo is a designed sound's** (`undoable` in `synth-page.tsx`): the panel, the lesson, where the patch came from,
  the pattern, and the effects rack, drums and Count-in where choosing the patch reset them. The effects the same press set go back too;
  ones set since stay, and so do a pattern or effects the learner changed while the press waited for the sound. It is offered while the panel still shows what the button put there. The panel's own history starts
  again only when the Undo brings back a different patch, not after a Restore.
- **A step is of the lesson it was offered for.** Open another patch and the offer says so instead.
- **Notes are one line.** An answer's notes follow each other, each let go before the next. Another answer's notes, and
  anything the learner does to stop or replace the sound, let go of the one sounding and drop the rest: Stop, Mute, Play,
  another patch, a lesson step, Undo and Redo, a blank panel, Stop in the chat, and leaving the page (`hushTutor` in
  `synth-page.tsx`, so a new way to stop needs it too). A control turned, a key played, a pattern changed, the tutor put
  away and a hidden tab do not. Only an action arriving or a press turns the sound on, never the next note in the line. While a patch loads or a step's moves are made, they wait for the panel to
  be set. They go straight to the synth, not through the page's keys, which can write a note onto a sequencer step.
- **With a walkthrough in the same answer**, the walkthrough has the panel, whichever came first. A view that would cover
  it (the signal diagram, Sections, the tour, the dialogs, and the sequencer below `lg`) becomes a button. In a
  later answer the view opens, and those that take the panel close the walkthrough.
- **Nothing opens behind the tutor.** Below `lg` a view on the panel puts the tutor's sheet away, and the sequencer's sheet
  takes its place. When the same answer left
  something to press or read, the view is a button instead. From `lg` up the panel and its views are drawn beside the drawer. The panel shows one view at a time, so
  opening one closes the last; `live_signal` is apart from them. The phone player has no panel to show a
  view on, so the learner is told to press Full panel. Rejected: switching the view for them, which is a choice the page
  remembers.

`page-controls.test.tsx` renders the page signed in and out, at three widths, and looks every control up in
`PAGE_CONTROLS`. It opens everything marked `aria-haspopup` or `aria-expanded`, so what a menu, dialog or form holds is
looked up too. It leaves out the panel's own drawing, the rows of lists and the choices in a select. A dialog whose button
carries neither mark is opened by name in the test (the scope, History, not modelled, Publish, Report): add a new one there.

**Adding an action:** add it to `PageActionSchema`, give its control the action in `PAGE_CONTROLS`, say it in
`actionLabel` and `actionSaid`, and do it in `useTutorPage`'s `run`. One that loses something the learner made belongs
with `REPLACES`.

### Library results

t-440. What `find_sounds` and `find_patterns` found shows as cards under the answer: what it is, why it is there, and a
button. The last search's come first, each result once, at most twelve patches and twelve patterns an answer.

- **Nothing loads by itself**, and Load waits for the answer to end, since a later step may put something on the panel.
- **A patch goes on as choosing it in the library does** (`selectPreset`, or `openSibling` for a family sibling's), inside
  `undoable`, so its Undo is the one [Using the page](#using-the-page) describes. The patch is the page's own, found by id.
  One for another synth is a link that opens it there. One for this synth that the page does not have (published since it
  opened) says to reload.
- **A pattern is read by its id** (`GET /api/v1/library-patterns/:id`), checked, and put in as the sequencer's picker does.
  Its Undo is the sequencer's. From `lg` up the module opens to show it. If the learner puts on another patch or
  changes the pattern while it is being read, it is dropped.
- **Undo is offered while the page still holds what the card loaded.** After that the card offers Load again. Only the last
  patch loaded has an Undo, and it is gone for good once another patch is on the panel: putting the same patch back does
  not revive it, as it would restore the panel from before both. The same goes for the last pattern loaded, once the
  sequencer holds another or the learner edits it.
- **A conversation carried on does not bring the cards back.** They are what the library held, and who could open it, on
  that day. The answer says so instead: the conversation read marks it `library: true`. It is not labelled as the
  tutor's own knowledge, live or carried on.

Rejected: a `use_page` action that loads a patch by id. The model would spend a step on it and could offer an id no
search returned.

### Sources

Under each answer, what the turn's searches found (t-60), read by `lib/app/tutor/sources.ts` from
each `search_databank` and `web_search` result as it arrives, a turn's searches added together, each
source once.

- **A databank row** links to its `/bank` page, with its tab ("databank, artists"). It counts only
  with an href that is its own row's page (`/bank/<kind>/<id>`).
- **A web result** links out, in a new tab, with `rel="noopener noreferrer nofollow"`, and names its
  site. It counts only with an http or https URL, checked again here though `web_search` checks it
  too, so no other scheme reaches an `<a>`.
- **A turn with none**, and no library results, is labelled _From the tutor's own knowledge._: one that searched nothing, one
  whose search found nothing, and one whose search refused. A refusal is read by its `success` flag.
  The label waits for the answer to finish. It is left off a turn that ended in a failure, and
  off a carried-on line the tutor wrote before it searched, which is saved as an answer of its own.
- **They are what the searches found**, not which of them the answer used: the instructions keep
  each claim to its source, and the learner can follow any of them to check.
- **A conversation carried on shows them too.** The conversation read takes the conversation's
  stored `search_databank` and `web_search` tool messages from the turn of its oldest shown
  message (from its question, when the transcript opens on an answer), newest first up to 200, in
  a second query so they do not use up the transcript's forty, and gives a turn's sources to its last
  shown answer as `sources`, as the live panel shows them under the turn's one bubble. Sunrise
  saves each step's text as its own row, so a line written before a search ("Let me look that
  up") is a row of its own, and gets none. Each source is checked again on the panel, one at a
  time, so one it would not take is left out rather than the conversation.

### When a turn fails

Every failure ends the turn with a line in the panel, and nothing else on the page waits on a turn.
Sunrise's own copy is written for an admin ("Go to Admin → Providers"), so the panel words each one
for the learner (`TUTOR_ERRORS`):

| What happened                                                                                     | The line                                                                                   |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| A provider error, or any other `error` frame                                                      | The tutor could not answer just now. The synth and everything else on the page still work. |
| A stream that closes with no `done`, breaks, or stops at the token cap (`finishReason: 'length'`) | The tutor's answer was cut off. …                                                          |
| 429 `RATE_LIMIT_EXCEEDED`                                                                         | Too many questions in a short time. Wait a moment, then ask again. (The prototype's.)      |
| 429 `TUTOR_ALLOWANCE_SPENT`, 503 `TUTOR_UNAVAILABLE`, 413                                         | The route's own sentence, written for the learner                                          |
| 400 (a panel the current definition refuses)                                                      | The tutor could not read the panel as it is. Reload the page, then ask again.              |
| 401                                                                                               | Your session has ended. Sign in again to ask the tutor.                                    |
| `output_blocked`, `input_blocked`, or `done` with `finishReason: 'error'` (a refusal or a filter) | The tutor declined that one. Try asking it a different way. (The prototype's.)             |
| `tool_loop_cap`, `budget_exceeded`, `budget_exceeded_per_turn`                                    | Too many steps; the month's budget; an answer that cost more than a question is allowed    |
| `conversation_cap_reached`                                                                        | The tutor can't start another conversation for your account. …                             |

A turn gets one line, the first: a cost stop followed by a `done` at the token cap, a Stop or a
broken stream keeps the cost line. None is retried (the anti-patterns above): the learner asks again if they want to. Stop aborts the
stream.

## Not yet

- **A designed sound lasts the visit.** The panel keeps its values in browser storage like any
  other, but the sound and its lesson are held in the page: a reload, or another synth, leaves the
  panel with the library's lesson. Saving it is what keeps it. Keeping designs across a reload
  would mean reading them back from the conversation's tool messages.
- **The provider's own web search**, in place of Brave or beside it, waits on
  [sunrise#1037](https://github.com/human-centric-engineering/sunrise/issues/1037).
- **A library search reads only "not" and "without" as turning a word down**, and only for the first word after: "no
  drums" still looks for drums, and "not dark or gloomy" for gloomy.
