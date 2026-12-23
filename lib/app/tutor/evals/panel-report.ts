/**
 * What a scored smoke run is asked for, and what it says at the end (`f-tutor-guide` t-443). Kept out of
 * `scripts/smoke/tutor.ts` so it is tested: the script itself cannot be, short of a run that costs money.
 */
import { PANEL_CASES, type PanelCase } from '@/lib/app/tutor/evals/panel-cases';
import { PANEL_GRADERS, tally, type PanelTurn } from '@/lib/app/tutor/evals/panel-graders';

export interface RunOptions {
  cases: readonly PanelCase[];
  /** The lowest overall score, in per cent, the run passes with; null to only report. */
  min: number | null;
}

/** `--only=adsr,darker` and `--min=80`. Throws on anything else: a mistyped option would spend money on a whole run. */
export function readOptions(args: readonly string[]): RunOptions {
  let cases = PANEL_CASES;
  let min: number | null = null;
  for (const arg of args) {
    const only = /^--only=(.+)$/.exec(arg)?.[1].split(',');
    const least = /^--min=(\d{1,3})$/.exec(arg)?.[1];
    if (only) {
      const unknown = only.filter((id) => !PANEL_CASES.some((c) => c.id === id));
      if (unknown.length)
        throw new Error(
          `there is no case ${unknown.join(', ')}. The cases: ${PANEL_CASES.map((c) => c.id).join(', ')}`
        );
      cases = PANEL_CASES.filter((c) => only.includes(c.id));
    } else if (least && Number(least) <= 100) min = Number(least);
    else throw new Error(`cannot read ${arg}: use --only=<case,case> and --min=<0 to 100>`);
  }
  return { cases, min };
}

/** Hosts that are this machine, or its Docker database. */
const LOCAL_HOST =
  /^(localhost|127\.0\.0\.1|\[::1\]|db|host\.docker\.internal|.+\.(test|localhost))$/;

/** Whether a database or a server is a local one: a run writes an API key and conversations, so it takes no other. */
export function isLocalUrl(url: string | undefined): boolean {
  return !!url && URL.canParse(url) && LOCAL_HOST.test(new URL(url).hostname);
}

export interface RunReport {
  /** The share of scored checks that passed, in per cent; null when nothing was scored. */
  percent: number | null;
  /** Each check that failed, with its reason. */
  failures: string[];
  /** The row for the results table in `.context/app/tutor.md`, and its heading. */
  heading: string;
  row: string;
}

export function reportRun(
  turns: readonly PanelTurn[],
  run: { date: string; model: string; costUsd: number }
): RunReport {
  const graded = PANEL_GRADERS.map((g) => ({
    slug: g.slug,
    results: turns.map((turn) => ({ id: turn.case.id, ...g.grade(turn) })),
  }));
  const all = graded.flatMap((g) => g.results.map((r) => ({ ...r, slug: g.slug })));
  const scored = all.filter((r) => r.score !== null);
  const passed = scored.filter((r) => r.passed).length;
  const percent = scored.length ? Math.round((passed / scored.length) * 100) : null;
  const line = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
  return {
    percent,
    failures: scored.filter((r) => !r.passed).map((r) => `${r.id}: ${r.slug}: ${r.reasoning}`),
    heading: line(['Date', 'Model', 'Turns', 'Overall', ...graded.map((g) => g.slug), 'Cost']),
    row: line([
      run.date,
      run.model,
      String(turns.length),
      percent === null ? '–' : `${percent}%`,
      ...graded.map((g) => tally(g.results)),
      `$${run.costUsd.toFixed(2)}`,
    ]),
  };
}
