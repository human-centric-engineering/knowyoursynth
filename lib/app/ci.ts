/**
 * App declarations for the CI and test gates.
 *
 * **Fork-owned scaffold** — Sunrise ships both lists empty and does NOT change
 * this file after release, so your edits here merge cleanly on upgrade (the
 * stable contract is this file's exports, not their values).
 *
 * Auto-wired in three places: `vitest.config.ts` spreads
 * {@link appCoverageExclusions} into `coverage.exclude`;
 * `scripts/ci/scoped-tests.ts` spreads {@link appAlwaysRunTests} into
 * `ALWAYS_RUN_TESTS`, which `npm run test:changed` and `/pre-pr` union into
 * every scoped run; and `lib/orchestration/access/ownerless-surfaces.ts`
 * spreads {@link appOwnerlessSurfaceExceptions} into the roster of files
 * allowed to read an ownerless-capable model outside the access helpers.
 *
 * ## Why this exists
 *
 * All three platform lists are *core* registries with core guards over them,
 * and none had anywhere for a fork to put its own entry. A fork that added one
 * `tsx` CLI script and one whole-tree test had to edit three Sunrise-owned
 * files it had never touched (#759) — `vitest.config.ts`,
 * `scripts/ci/missing-tests.ts` and `scripts/ci/scoped-tests.ts` — to declare
 * artefacts that were entirely its own. Each is a cheap "keep mine" on merge,
 * but it is a conflict on three files that had none, and every fork with a
 * script of its own meets it.
 *
 * Declaring here keeps the core lists — and the guards that hold them
 * accurate — exactly as they are for core entries, while your entries stay
 * yours.
 *
 * Boundary-clean: no imports at all, so this stays within the `lib/app/**`
 * framework-agnostic boundary and can be read by a vite config, a `tsx` script
 * and a test alike.
 *
 * Full guide: CUSTOMIZATION.md §4 · .context/testing/scoped-runs.md ·
 * .context/auth/authorization.md (the ownerless-surface roster)
 */

/** One path the coverage reporter should not have an opinion about. */
export interface AppCoverageExclusion {
  /**
   * The pattern, exactly as vitest's `coverage.exclude` takes it (picomatch).
   *
   * Note that `coverage.exclude` does NOT honour `!`-negated entries, so a
   * re-include has to be expressed inside the pattern — the extglob
   * `scripts/smoke/!(*-assertions).ts` upstream is the worked example.
   */
  pattern: string;
  /**
   * Why coverage cannot see it — concrete, in the terms the next person needs.
   *
   * "Structurally 0%" is not a reason on its own; *"a standalone `tsx` entry
   * point nothing imports, so vitest never executes it"* is. A required field
   * rather than a comment, so the decision travels with the entry instead of
   * living in a diff.
   */
  reason: string;
}

/**
 * Coverage exclusions this fork adds to Sunrise's own.
 *
 * The case this is for: a **standalone CLI entry point** — `main()` at module
 * scope, `process.exit()`, nothing importing it. It is absent from a full
 * coverage run altogether and only materialises at 0% when a scoped run forces
 * it in, i.e. the first time anyone edits it, where the per-file 80% floor then
 * fails on a file no test could ever have covered.
 *
 * **Exclude the file, not the directory it sits in.** Naming the wrapper is
 * almost always right: one CLI entry point, one line, and everything beside it
 * stays gated whatever it is called.
 *
 * **The directory form has one carve-out and it is spelled, not implied.**
 * `scripts/smoke/!(*-assertions).ts` excludes the whole directory *except*
 * files named `*-assertions.ts`, which is upstream's convention for the pure
 * logic a harness extracts to be testable. It spares that and nothing else — a
 * sibling called `lib.ts`, `helpers.ts` or anything else is excluded along with
 * the wrapper, tests or no tests. So reach for it only if your extracted half
 * follows that naming; otherwise the pattern silently un-gates the code you
 * separated out in order to test it, which is the opposite of what extracting
 * it was for. (Coverage `exclude` honours no `!`-negated ENTRY, which is why
 * the carve-out has to live inside the pattern.)
 *
 * **What an entry here does NOT do.** `/pre-pr` step 4f
 * (`npm run check:missing-tests`) still asks whether an excluded file should
 * have a test, exactly as it does for every core exclusion. That check reports
 * and never gates, so the answer is given in review rather than silenced here.
 *
 * @example
 * ```ts
 * export const appCoverageExclusions: AppCoverageExclusion[] = [
 *   {
 *     // The wrapper by name. `scripts/boundary/!(*-assertions).ts` would have
 *     // taken `lib.ts` with it — the tested half — because that split is
 *     // `check.ts`/`lib.ts`, not the `*-assertions.ts` naming the carve-out
 *     // keys on.
 *     pattern: 'scripts/boundary/check.ts',
 *     reason:
 *       'a tsx CLI run by `npm run framework:boundary` in the lint job — ' +
 *       'filesystem and ESLint I/O that nothing imports. Its pure logic lives ' +
 *       'in scripts/boundary/lib.ts, which stays gated and has its own tests.',
 *   },
 * ];
 * ```
 */
export const appCoverageExclusions: AppCoverageExclusion[] = [
  {
    // The directory, not one file: nothing under it is app code. It is the original artefact,
    // kept as the reference the port copies from, already outside tsconfig, ESLint and Prettier,
    // and deleted at launch (D13). Its own proof is `node prototype/check.mjs --compare`.
    pattern: 'prototype/**',
    reason:
      'the reference artefact the app is ported from: untyped JS and standalone node CLIs ' +
      '(check.mjs, build.mjs) that no test imports and the app never loads. It is outside ' +
      'every other gate and is removed at launch (D13).',
  },
  {
    pattern: 'scripts/check-synths.ts',
    reason:
      'a standalone tsx CLI (`npm run check:synths`): it bundles the reference definitions with ' +
      'esbuild, renders every sound through the engine for minutes, and spawns one child process ' +
      'per synth. Nothing imports it, so vitest never executes it. Its proof is its own exit code ' +
      'against `.context/app/check/`; the engine it drives is tested under ' +
      '`tests/unit/lib/app/synths/audio/`.',
  },
  {
    pattern: 'scripts/build-audio-workers.ts',
    reason:
      'a standalone tsx CLI run by `npm run dev` (in watch mode, around the dev server) and ' +
      '`prebuild`: one esbuild context for both entry points, writing `public/worklets/`. Nothing ' +
      'imports it, so vitest never executes it; a broken ' +
      'bundle fails `npm run dev` and `npm run build` at once. The two entry points it bundles ' +
      'are tested in `tests/unit/lib/app/synths/audio/worker-entries.test.ts`.',
  },
  {
    pattern: 'scripts/record-synth-goldens.ts',
    reason:
      'a standalone tsx CLI run by hand once per port: it bundles the reference definitions with ' +
      'esbuild and writes `tests/fixtures/synths/goldens/`. Nothing imports it, so vitest never ' +
      'executes it. What it records is `scripts/synth-goldens.ts`, which stays gated and is tested ' +
      'by `tests/unit/lib/app/synths/defs/goldens.test.ts`.',
  },
  {
    pattern: 'scripts/fit-soundkind.ts',
    reason:
      'a standalone tsx CLI run by hand to refit the sound detector: it renders every library sound ' +
      'for minutes and writes `lib/app/synths/lib/soundkind-model.ts`. Nothing imports it, so vitest ' +
      'never executes it. What it runs stays gated: the fit is `soundkind-fit.ts` (tested in ' +
      '`soundkind-fit.test.ts`) and the sweep is `scripts/soundkind-sweep.ts` (run by ' +
      '`soundkind-library.test.ts`).',
  },
  {
    pattern: 'scripts/soundkind-sweep-worker.ts',
    reason:
      'the entry point of one worker thread of the sound detector sweep: `sweepLibrary` starts it ' +
      'with `new Worker` and nothing imports it, and vitest cannot see coverage inside a worker ' +
      'thread. It is two lines over `sweepShard`, which is tested in-process by ' +
      '`tests/unit/scripts/soundkind-sweep.test.ts`; `soundkind-library.test.ts` runs it for real.',
  },
  {
    pattern: 'scripts/app/export-links.ts',
    reason:
      'a standalone tsx CLI run by hand (`npm run links:export`): it reads `external_link` and ' +
      'rewrites the links seed data. Nothing imports it, so vitest never executes it. What it ' +
      'writes, and the check that refuses a table the seed would refuse, is `exportLinkData` in ' +
      '`lib/app/links/seed.ts`, which stays gated and is tested in `tests/unit/lib/app/links/seed.test.ts`.',
  },
  {
    pattern: 'scripts/app/tutor-cost.ts',
    reason:
      'a standalone tsx CLI run by hand (`npm run tutor:cost`): it runs the tutor tools against the ' +
      'local database and prints tables. Nothing imports it, so vitest never executes it. The sums ' +
      'are `priceTurn` in `lib/app/tutor/evals/cost.ts` and the sizes `size.ts` beside it, which ' +
      'stay gated and are tested in `tests/unit/lib/app/tutor/evals/`.',
  },
  {
    pattern: 'scripts/prototype-synths.ts',
    reason:
      'the esbuild bundle-and-load of the reference definitions shared by `scripts/check-synths.ts` ' +
      'and `scripts/record-synth-goldens.ts`, and imported by nothing else, so vitest never executes it. It is pure I/O with one shape check; ' +
      'a broken bundle fails `npm run check:synths` and the goldens recorder at once.',
  },
];

/** One test that must run regardless of what the module graph says. */
export interface AppAlwaysRunTest {
  /**
   * Repo-relative path, forward slashes. Must exist — a typo fails the guard.
   *
   * It does not have to live under `tests/`: a colocated
   * `lib/billing/boot-order.test.ts` is fine, as is `.spec.ts`, matching what
   * the selection side already collects. What it must be is a test file the
   * runner can hand to `vitest` as an argument, in a directory
   * `vitest.config.ts` collects — `tests/e2e/**` is excluded there, so a spec
   * declared inside it would exist, pass every other check, and never run.
   *
   * (The example is deliberately not `lib/framework/…`. That tier is reserved
   * and `tests/unit/reserved-fork-tiers.test.ts` holds it empty unless the
   * checkout declares it in `lib/app/reserved-tiers.ts` — a second decision,
   * and not one this seam should walk you into by example.)
   */
  path: string;
  /**
   * What tree state it reads, i.e. why no import chain reaches it.
   *
   * Keep it concrete: "reads the tree" is not a reason, *"reads
   * `prisma/seeds/` off disk and nothing imports a seed file"* is. The reason
   * is what tells the next person whether their new test belongs here.
   */
  reason: string;
}

/**
 * Whole-tree tests this fork adds to Sunrise's own always-run list.
 *
 * The case this is for: a test whose **subject is the repository**, not a
 * module — it globs a directory, parses a schema, greps for a call site, or
 * runs a tool over the tree. `vitest --changed` selects by import graph, and no
 * import chain reaches a test like that, so the change it exists to catch is
 * precisely the change that will not select it.
 *
 * **A scoped run is a pre-flight, not the last gate.** CI's `test-full` job runs
 * the whole suite on every PR while `CI_TEST_SCOPE` is `full` (the default), so
 * a list one entry short costs a local run that misses something CI then
 * catches. On a fork that sets `CI_TEST_SCOPE=changed`, CI's `test-changed` job
 * runs the same scoped runner on PRs, so these entries run there too, but the
 * whole suite runs only on push to `main` — a list one entry short ships the
 * miss to `main` rather than to a PR. See `.context/testing/scoped-runs.md`.
 *
 * @example
 * ```ts
 * export const appAlwaysRunTests: AppAlwaysRunTest[] = [
 *   {
 *     path: 'tests/unit/prisma/seeds/framework-boot-order.test.ts',
 *     reason:
 *       'reads `prisma/seeds/` off disk to hold `_framework/` sorting after the core ' +
 *       'seeds and before any leaf directory. Nothing imports a seed file, and a rename ' +
 *       'errors nowhere — a leaf seed just stops finding its rows.',
 *   },
 * ];
 * ```
 */
export const appAlwaysRunTests: AppAlwaysRunTest[] = [
  {
    path: 'tests/unit/prototype-boundary.test.ts',
    reason:
      'globs every source file outside `prototype/` off disk and fails on any import that ' +
      'reaches into it. The import it exists to catch is in some other file, so no import ' +
      'chain from that file reaches this test.',
  },
  {
    path: 'tests/unit/lib/app/catalogue/seed-data-boundary.test.ts',
    reason:
      'globs every source file off disk and fails on any reader of the catalogue seed data ' +
      'outside the seed folder and the synth check. The reader it exists to catch is in some ' +
      'other file, so no import chain from that file reaches this test.',
  },
  {
    path: 'tests/unit/lib/app/catalogue/scope-guard.test.ts',
    reason:
      'reads every source file off disk and fails on a direct `listed` or try-me read outside ' +
      'the catalogue scope (`f-try-me` t-401). The reader it exists to catch is in some other ' +
      'file, so no import chain from that file reaches this test.',
  },
  {
    path: 'tests/unit/lib/app/synths/defs/load-chunks.test.ts',
    reason:
      'bundles `components/app/synth/synth-page.tsx` with esbuild to prove no synth definition ' +
      'reaches the page’s up-front chunks. It imports neither the page nor anything the page ' +
      'imports, so a change that adds a static import of `defs/index.ts` (the regression it ' +
      'exists for) would not select it.',
  },
  {
    path: 'tests/unit/lib/app/synths/defs/goldens.test.ts',
    reason:
      'compares every ported definition with the goldens in `tests/fixtures/synths/goldens/`, ' +
      'read off disk. Nothing imports a golden file, so a change to one (the edit that would ' +
      'paper over a port that differs from the prototype) would not select this test.',
  },
  {
    path: 'tests/unit/scripts/app/sounds/generated.test.ts',
    reason:
      'reads each library written from specs (its sounds file in the seed data) off disk and fails ' +
      'when it is not what its specs write. The edit it exists to catch is a hand edit to that JSON, ' +
      'which nothing imports, so no import chain from it reaches this test.',
  },
];

/**
 * One source file allowed to read `AiWorkflowExecution`, `AiConversation` or
 * `AiMessage` without going through `lib/orchestration/access/`.
 *
 * The shape mirrors the core roster's — see
 * `lib/orchestration/access/ownerless-surfaces.ts` for the rule, the reasons
 * the core entries give, and what each disposition means.
 */
export interface AppOwnerlessSurfaceException {
  /** Repo-relative path, forward slashes. Must exist and must still read one of the models. */
  path: string;
  /**
   * `'by-design'` — the file has no caller to scope to, or scopes by a road
   * the helper does not offer, and that is the intended end state.
   * `'known-gap'` — it should go through the helper and does not yet; `tracking`
   * names where the fix lives, and the entry leaves when the fix lands.
   */
  disposition: 'by-design' | 'known-gap';
  /**
   * Why, in the terms the next person needs — at least 20 characters, and
   * concrete: *"a machine caller authenticated by HMAC, with no admin whose
   * rows it could be narrowed to"* is a reason; *"background job"* is not.
   */
  reason: string;
  /** For `'known-gap'` only: the issue or Hub task that closes it (`#773`, `t-694`). */
  tracking?: string;
}

/**
 * Files in this fork that read an ownerless-capable model outside the access
 * helpers, and why each is allowed to.
 *
 * The case this is for: a fork route or job of its own that queries
 * `prisma.aiConversation` / `aiWorkflowExecution` / `aiMessage` (or the tables
 * in raw SQL) and legitimately does not go through `adminCanViewConversation`,
 * `conversationVisibilityWhere`, `adminCanViewExecution` or
 * `executionVisibilityWhere`. The roster test
 * (`tests/unit/scripts/ci/ownerless-surfaces.test.ts`) is
 * derived from the source, so **your file fails it the first time it lands** —
 * that is the check working. Import the helper if the read is an admin
 * surface; declare it here if it is not, and say why.
 *
 * The entry is validated the way core's are: the file must exist and still
 * read one of the models (an entry for a file that now imports the helper is
 * reported as stale), the reason must be at least 20 characters, a
 * `'known-gap'` must carry `tracking`, and a path may appear once.
 *
 * @example
 * ```ts
 * export const appOwnerlessSurfaceExceptions: AppOwnerlessSurfaceException[] = [
 *   {
 *     path: 'lib/app/billing/usage-rollup.ts',
 *     disposition: 'by-design',
 *     reason:
 *       'nightly rollup summing `totalCostUsd` over every execution into a per-org ' +
 *       'ledger row — a platform job with no caller to scope to; the rows it writes ' +
 *       'are what the org-scoped billing page then reads.',
 *   },
 * ];
 * ```
 */
export const appOwnerlessSurfaceExceptions: AppOwnerlessSurfaceException[] = [
  {
    path: 'lib/app/tutor/allowance.ts',
    disposition: 'by-design',
    reason:
      "the tutor's daily allowance counts the caller's own messages to the tutor, " +
      '`conversation: { userId }` from the session: hard-scoped on purpose, like core’s ' +
      '`conversations/export`. A thread nobody owns is nobody’s turn, and a shared one ' +
      'is its owner’s, so it has nothing to ask the helper (`f-tutor` t-54).',
  },
  {
    path: 'app/api/v1/tutor/stream/route.ts',
    disposition: 'by-design',
    reason:
      'the tutor carries on a conversation only when it is the caller’s own, on the synth the turn is ' +
      'about: `userId` from the session, matched as `streamChat` itself loads a conversation. A thread ' +
      'nobody owns is never carried on through a consumer route, so it has nothing to ask the helper ' +
      '(`f-tutor` t-54).',
  },
  {
    path: 'lib/app/tutor/conversation.ts',
    disposition: 'by-design',
    reason:
      'the tutor panel resumes the caller’s own latest tutor conversation on the synth it is open on: `userId` ' +
      'from the session, matched as the stream route checks one it carries on. A thread nobody owns is never ' +
      'resumed through a consumer route, so it has nothing to ask the helper (`f-tutor` t-56).',
  },
];
