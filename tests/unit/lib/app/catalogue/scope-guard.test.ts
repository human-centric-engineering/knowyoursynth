/**
 * Whole-tree guard (`f-try-me` t-401): what a viewer may play is decided in one place, `lib/app/catalogue/scope.ts`.
 *
 * A reader that filters on `Synth.listed` itself, or reads the try-me columns, would serve a guest in try-me every
 * listed synth and every sound: the limit only holds while every reader goes through the scope. So outside the scope
 * module, a mention of `listed:` / `.listed` or of `tryMe` / `tryMeSettings` in `app/`, `lib/` or `components/` fails
 * here, unless its file is in `ALLOWLIST` with the reason it is not a catalogue read for a viewer: the admin's own
 * reads and writes, the seed, and other columns that happen to share the name.
 *
 * The allowlist is exact in both directions, as `tests/unit/db-raw-sql-allowlist.test.ts` is: a new mention in a listed
 * file fails until its count is raised on purpose, and a count that drops fails until it is lowered, so the list stays
 * a record. **Do not raise a count to make this pass without reading the new line**: a viewer's read goes through
 * `getCatalogueScope()` and the scope's where clauses and predicates instead.
 *
 * Comments are left out of the count, so a docblock can say "listed". Test files are not scanned. Registered in
 * `appAlwaysRunTests` (`lib/app/ci.ts`): a new reader anywhere in the tree is the change whose import graph never
 * reaches this file.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOTS = ['app', 'lib', 'components'];
const SCOPE_MODULE = 'lib/app/catalogue/scope.ts';

/** `listed:` or `listed?:` as a key, and `.listed` as a property (not the spread `...listed`). */
const LISTED = /\blisted\b\s*\??:|(?<!\.)\.listed\b/g;
/** The try-me columns and the switch's model. */
const TRY_ME = /\btryMe(?:Settings)?\b/g;

/** A file's text without its comments, so prose does not count. */
function withoutComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

/** How many direct `listed` and try-me reads a file's text has. */
function directReads(text: string): { listed: number; tryMe: number } {
  const code = withoutComments(text);
  return {
    listed: code.match(LISTED)?.length ?? 0,
    tryMe: code.match(TRY_ME)?.length ?? 0,
  };
}

/** Sorted by path; keep it that way. */
const ALLOWLIST: ReadonlyArray<{ file: string; listed: number; tryMe: number; why: string }> = [
  {
    file: 'app/admin/synths/catalogue/[id]/page.tsx',
    listed: 2,
    tryMe: 0,
    why: 'the admin catalogue page shows whether a synth is listed: an admin sees every synth',
  },
  {
    file: 'app/api/v1/admin/synths/try-me/families/[id]/route.ts',
    listed: 0,
    tryMe: 2,
    why: 'the audit entry of a family’s try-me write names the state it set (admin only)',
  },
  {
    file: 'app/api/v1/admin/synths/try-me/synths/[id]/route.ts',
    listed: 0,
    tryMe: 2,
    why: 'the audit entry of a synth’s try-me write names the state it set (admin only)',
  },
  {
    file: 'components/app/account/instrument-picker.tsx',
    listed: 1,
    tryMe: 0,
    why: 'a prop named `listed`: the instruments a user put on their own lists, not the catalogue column',
  },
  {
    file: 'components/app/admin/bank/bank-form.tsx',
    listed: 6,
    tryMe: 0,
    why: 'the databank form’s song-part synths, each listed under a synth or not: another column (BankSongPartSynth)',
  },
  {
    file: 'components/app/admin/synths/catalogue-table.tsx',
    listed: 5,
    tryMe: 0,
    why: 'the admin catalogue table lists and sets whether each synth is listed',
  },
  {
    file: 'components/app/admin/synths/synth-designs-table.tsx',
    listed: 3,
    tryMe: 0,
    why: 'the admin designs table shows every synth, listed or not',
  },
  {
    file: 'components/app/admin/synths/try-me-admin.tsx',
    listed: 2,
    tryMe: 2,
    why: 'the admin try-me page (t-402) shows every synth, listed or not, and which of its sounds are ticked',
  },
  {
    file: 'lib/app/bank/read.ts',
    listed: 2,
    tryMe: 0,
    why: 'a song part listed under a synth (BankSongPartSynth.listed), another column; the synth itself is gated by the catalogue read that asks',
  },
  {
    file: 'lib/app/bank/seed.ts',
    listed: 2,
    tryMe: 0,
    why: 'the databank seed writes BankSongPartSynth.listed, another column',
  },
  {
    file: 'lib/app/catalogue/data.ts',
    listed: 1,
    tryMe: 0,
    why: 'the catalogue seed file’s schema: placement the seed writes, not a read',
  },
  {
    file: 'lib/app/catalogue/designs.ts',
    listed: 4,
    tryMe: 0,
    why: 'the admin designs read: every synth, listed or not',
  },
  {
    file: 'lib/app/catalogue/edit.ts',
    listed: 4,
    tryMe: 0,
    why: 'the admin catalogue edit reads and sets whether a synth is listed',
  },
  {
    file: 'lib/app/catalogue/seed.ts',
    listed: 3,
    tryMe: 0,
    why: 'the catalogue seed writes placement (listed, order) from the seed files',
  },
  {
    file: 'lib/app/catalogue/try-me-shape.ts',
    listed: 1,
    tryMe: 1,
    why: 'the shape of the admin’s try-me answer (t-402), which the admin page checks; no read',
  },
  {
    file: 'lib/app/catalogue/try-me.ts',
    listed: 3,
    tryMe: 16,
    why: 'the admin’s try-me state and its writes (t-400): the columns the scope reads are written here',
  },
];

function listSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      listSourceFiles(full, out);
    } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
      out.push(full.split(path.sep).join('/'));
    }
  }
  return out;
}

describe('the matcher', () => {
  it('counts a where clause, a select, a type and a property read on `listed`', () => {
    expect(
      directReads(
        'prisma.synth.findMany({ where: { listed: true } }); const s: { listed?: boolean } = row; s.listed;'
      ).listed
    ).toBe(3);
  });

  it('counts the try-me columns and the switch’s model', () => {
    expect(
      directReads("where: { tryMe: 'LIVE' }; row.tryMe; prisma.tryMeSettings.findUnique()").tryMe
    ).toBe(3);
  });

  it('leaves out comments, a spread and a variable named `listed`', () => {
    const text = [
      '/** Every listed: synth. */',
      '// listed: true, row.tryMe',
      'const listed = new Set(ids);',
      'out.push({ ...listed(top) });',
      'if (listed.has(id)) go();',
    ].join('\n');
    expect(directReads(text)).toEqual({ listed: 0, tryMe: 0 });
  });
});

describe('catalogue reads go through the scope', () => {
  const files = ROOTS.flatMap((root) => listSourceFiles(root));
  const found = new Map(
    files
      .filter((file) => file !== SCOPE_MODULE)
      .map((file) => [file, directReads(readFileSync(file, 'utf8'))] as const)
      .filter(([, n]) => n.listed + n.tryMe > 0)
  );

  it('scans a tree that has the scope module and its readers', () => {
    expect(files).toContain(SCOPE_MODULE);
    expect(files).toContain('lib/app/catalogue/read.ts');
    expect(files.length).toBeGreaterThan(100);
  });

  it('finds no direct read outside the allowlist', () => {
    const allowed = new Set(ALLOWLIST.map((a) => a.file));
    const stray = [...found.keys()].filter((file) => !allowed.has(file));
    expect(stray, 'read through `lib/app/catalogue/scope.ts` instead').toEqual([]);
  });

  it('matches each allowed file’s count exactly, so the list stays a record', () => {
    const counts = ALLOWLIST.map((a) => ({
      file: a.file,
      ...(found.get(a.file) ?? { listed: 0, tryMe: 0 }),
    }));
    expect(counts).toEqual(ALLOWLIST.map(({ file, listed, tryMe }) => ({ file, listed, tryMe })));
  });

  it('keeps the allowlist sorted and every entry explained', () => {
    const paths = ALLOWLIST.map((a) => a.file);
    expect(paths).toEqual([...paths].sort());
    for (const entry of ALLOWLIST) expect(entry.why.length).toBeGreaterThan(20);
  });
});
