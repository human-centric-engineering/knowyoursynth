import { readdirSync } from 'fs';
import { dirname, join, relative } from 'path';
import { fileURLToPath } from 'url';
import type { Prisma } from '@prisma/client';
import { TUTOR_TOOLS } from '@/lib/app/tutor/tools';
import { reconcilePlatformAgents } from '@/lib/orchestration/agents/reconcile-platform-agents';
import { INSTALL_ORG_ID } from '@/lib/tenancy/constants';
import type { SeedUnit } from '@/prisma/runner';

/**
 * The tutor's tools as capability rows, then the tutor bound to them (`f-tutor` t-53).
 *
 * Each row's `functionDefinition` is read from the tool's class, so what the model is shown and what runs cannot
 * disagree. The update branch re-applies the three code-owned fields and nothing an admin owns (the rule
 * `capability-code-owned-fields.test.ts` holds every capability seed to). Every tutor tool reads and proposes and never
 * writes, so each is idempotent.
 *
 * No per-tool rate limit (`rateLimit` null, unlimited). The dispatcher counts one per agent, and one tutor serves every
 * learner, so any limit here would be a cap for the whole app. A learner's limit is the stream route's daily allowance,
 * which `web_search`, the one tool that costs per call, counts against; Brave's host also has the outbound per-host
 * limit.
 *
 * Then it reconciles the platform agents in the install org. Core's `021-platform-agents` runs before any app unit, so
 * on a fresh database the tutor is created there with no tools bound (a capability with no row is skipped with a
 * warning); this run binds them. The maintenance job would bind them within 15 minutes; this makes `db:seed` finish the
 * job. A failure is logged and does not fail the seed, as in 021: the org's marker is left behind, so the job retries.
 *
 * The hash takes in the tutor's folder, which holds the tool classes and the agent's definition, so a change to either
 * re-runs this unit on the next seed, and the synth contract, whose category and module lists `design_sound`'s
 * definition carries.
 */
const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..', '..');
const tsIn = (folder: string) =>
  readdirSync(join(repo, folder), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .sort()
    .map((f) => relative(here, join(repo, folder, f)));

/** The admin-facing columns, written when a row is created and the admin's after that. */
export const TUTOR_TOOL_ROWS: Record<
  string,
  { name: string; description: string; executionHandler: string }
> = {
  get_panel: {
    name: 'Tutor: read the panel',
    description:
      'Reads the synth panel the learner has open, as the tutor route passed it. Read-only.',
    executionHandler: 'GetPanelCapability',
  },
  describe_synth: {
    name: 'Tutor: look up the synth',
    description:
      "Looks up a synth's controls, jacks and legal values from its definition, whole or by section. Read-only.",
    executionHandler: 'DescribeSynthCapability',
  },
  explain_signal: {
    name: 'Tutor: explain the signal path',
    description:
      'Reads how the sound travels through the panel as it is patched: the parts in use in order, what each is doing, what modulates what, the cables, and the idle parts. Read-only.',
    executionHandler: 'ExplainSignalCapability',
  },
  get_unusual_notes: {
    name: 'Tutor: what is unusual about the synth',
    description:
      "Reads the catalogue's “Unusual on…” notes for the synth the learner has open, with its parts in signal order. Read-only.",
    executionHandler: 'GetUnusualNotesCapability',
  },
  show_on_panel: {
    name: 'Tutor: show on the panel',
    description:
      'Lights controls, jacks, sections and cables on the learner’s panel, one stop or a walkthrough of up to eight, checked against the synth. It changes no control, cable or sound.',
    executionHandler: 'ShowOnPanelCapability',
  },
  use_page: {
    name: 'Tutor: use the page',
    description:
      'Uses the synth page’s views and controls from a closed list: show a view, play and stop, tempo, effects. Anything that replaces the patch waits for the learner to press it. It cannot save, share or delete.',
    executionHandler: 'UsePageCapability',
  },
  find_sounds: {
    name: 'Tutor: find a library patch',
    description:
      "Searches the app's own library patches by words, category and level, for the synth that is open first, and returns up to six. No user's own or published patches. Read-only.",
    executionHandler: 'FindSoundsCapability',
  },
  read_sound: {
    name: 'Tutor: read a library patch',
    description:
      "Reads how one of the app's own library patches is made: the settings and cables that differ from the Default patch, and what each is for. No user's own or published patches. Read-only.",
    executionHandler: 'ReadSoundCapability',
  },
  find_patterns: {
    name: 'Tutor: find a library pattern',
    description:
      'Searches the public pattern library by words, role, tempo and inspiration, ranked for the sound on the panel when asked, and returns up to six. Read-only.',
    executionHandler: 'FindPatternsCapability',
  },
  propose_panel_change: {
    name: 'Tutor: propose a panel change',
    description:
      'Proposes controls to set and cables to add or remove, checked against the synth. The learner applies it; the tool changes nothing.',
    executionHandler: 'ProposePanelChangeCapability',
  },
  design_sound: {
    name: 'Tutor: design a sound',
    description:
      'Designs a whole sound with its lesson, checked against the synth. The learner keeps it or not; the tool changes nothing.',
    executionHandler: 'DesignSoundCapability',
  },
  get_pattern: {
    name: 'Tutor: read the pattern',
    description:
      'Reads the pattern open in the sequencer, as the tutor route passed it, as its settings, one line per step that holds notes and one per mod lane. Read-only.',
    executionHandler: 'GetPatternCapability',
  },
  propose_pattern: {
    name: 'Tutor: propose a pattern',
    description:
      'Proposes a pattern for the sequencer, new or an edit to the open one: steps, two parts, mod lanes, effects and a beat, checked against the pattern rules and the synth. The learner applies it; the tool changes nothing.',
    executionHandler: 'ProposePatternCapability',
  },
  choose_drums: {
    name: 'Tutor: choose the drums',
    description:
      'Sets the beat that plays along with the pattern, one of the sequencer’s sixteen, Match or off, and the metronome and count-in, on the learner’s page. It saves nothing on the server.',
    executionHandler: 'ChooseDrumsCapability',
  },
  search_databank: {
    name: 'Tutor: search the databank',
    description:
      "Searches the databank's artists, innovators, instruments and records by name and text, with each row's page and links. Read-only.",
    executionHandler: 'SearchDatabankCapability',
  },
  web_search: {
    name: 'Tutor: search the web',
    description:
      "Searches the web through Brave's Search API and returns up to five results, each a title, URL and snippet. Off until BRAVE_SEARCH_API_KEY is set and api.search.brave.com is allowed. Each search counts as one of the learner's daily turns. Read-only.",
    executionHandler: 'WebSearchCapability',
  },
};

const unit: SeedUnit = {
  name: 'app-knowyoursynth/003-tutor-tools',
  hashInputs: [
    ...tsIn('lib/app/tutor'),
    '../../../lib/app/synths/contract.ts',
    // propose_pattern's definition advertises the pattern model's limits and lists.
    '../../../lib/app/sequencer/pattern.ts',
    // choose_drums and propose_pattern list the beats.
    '../../../lib/app/sequencer/drums.ts',
    '../../../lib/app/bank/read.ts',
    // search_databank, find_sounds and find_patterns advertise its MAX_QUERY_LENGTH.
    '../../../lib/app/bank/search.ts',
    // find_patterns lists the roles.
    '../../../lib/app/patterns/library-roles.ts',
  ],
  async run({ prisma, logger }) {
    for (const tool of TUTOR_TOOLS) {
      const row = TUTOR_TOOL_ROWS[tool.slug];
      if (!row) throw new Error(`003-tutor-tools: no row for the tutor tool ${tool.slug}`);
      // Written out as `functionDefinition: definition`, not shorthand: the code-owned-fields guard reads `key:` entries.
      const definition = tool.functionDefinition as unknown as Prisma.InputJsonValue;
      await prisma.aiCapability.upsert({
        where: { slug: tool.slug },
        update: {
          isSystem: true,
          functionDefinition: definition,
          executionType: 'internal',
          executionHandler: row.executionHandler,
        },
        create: {
          slug: tool.slug,
          name: row.name,
          description: row.description,
          category: 'tutor',
          isIdempotent: true,
          isActive: true,
          isSystem: true,
          functionDefinition: definition,
          executionType: 'internal',
          executionHandler: row.executionHandler,
        },
      });
    }
    logger.info(`Seeded ${TUTOR_TOOLS.length} tutor tools`);

    try {
      const result = await reconcilePlatformAgents(INSTALL_ORG_ID, { db: prisma, log: logger });
      logger.info('Platform agents reconciled in the install org', {
        created: result.created,
        updated: result.updated,
        missing: result.missing,
      });
    } catch (err) {
      logger.error('Platform agents not reconciled; the maintenance job retries', {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },
};

export default unit;
