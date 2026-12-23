/**
 * The scored panel cases (`f-tutor-guide` t-443): everything one names is really there, so a renamed control or a patch
 * taken out fails here and not in a run that costs money.
 *
 * @see lib/app/tutor/evals/panel-cases.ts
 */
import { describe, expect, it } from 'vitest';
import { FIX_SILENT } from '@/components/app/tutor/tutor-panel';
import { laneControl } from '@/lib/app/sequencer/lanes';
import { getSynthDef } from '@/lib/app/synths/defs';
import {
  PANEL_CASES,
  heard,
  sceneOf,
  type Expectation,
  type PanelCase,
} from '@/lib/app/tutor/evals/panel-cases';
import { PANEL_GRADERS } from '@/lib/app/tutor/evals/panel-graders';
import { TutorStreamRequestSchema } from '@/lib/app/tutor/request';
import { validateSound } from '@/lib/app/synths/validate';
import type { Preset } from '@/lib/app/synths/contract';
import { loadPatternData } from '@/prisma/seeds/app-knowyoursynth/pattern-data';
import { catalogueData } from '@/tests/helpers/synth-detail';

const patchesOf = (synthId: string): Preset[] =>
  catalogueData().sounds.find((s) => s.synth === synthId)?.sounds ?? [];
const patchOf = (c: PanelCase): Preset | null =>
  patchesOf(c.synthId).find((p) => p.id === c.patch) ?? null;
const named = PANEL_CASES.map((c) => [c.id, c] as const);

describe('the panel cases', () => {
  it('cover every kind of thing the graders score, under their own ids', () => {
    const kinds: Record<Expectation['kind'], true> = {
      teach: true,
      walkthrough: true,
      find_sound: true,
      find_pattern: true,
      design: true,
      change: true,
      pattern: true,
      drums: true,
    };
    expect(new Set(PANEL_CASES.map((c) => c.expect.kind))).toEqual(new Set(Object.keys(kinds)));
    for (const kind of Object.keys(kinds))
      expect(PANEL_GRADERS.map((g) => g.covers)).toContain(kind);
    expect(new Set(PANEL_CASES.map((c) => c.id)).size).toBe(PANEL_CASES.length);
  });

  it.each(named)(
    '%s: its synth, patch, panel, pattern and page are ones the route takes',
    (_id, c) => {
      const scene = sceneOf(c, patchOf(c));
      const body = TutorStreamRequestSchema.safeParse(scene.body);
      expect(body.error?.issues).toBeUndefined();
      const checked = validateSound(scene.def, scene.body.panel);
      expect(checked.problems).toEqual([]);
    }
  );

  it.each(named)('%s: every id, patch, pattern and beat it looks for is there', (_id, c) => {
    const def = getSynthDef(c.synthId);
    if (!def) throw new Error(`no synth ${c.synthId}`);
    const has = new Set([...def.controls, ...def.jacks, ...def.areas].map((x) => x.id));
    const { expect: e } = c;
    if (e.kind === 'teach' || e.kind === 'walkthrough')
      expect(e.parts.flat().filter((id) => !has.has(id))).toEqual([]);
    if (e.kind === 'teach' && e.bypassed)
      expect([...e.bypassed.part, ...e.bypassed.by].filter((id) => !has.has(id))).toEqual([]);
    if (e.kind === 'pattern') for (const id of e.rises) expect(laneControl(def, id)?.id).toBe(id);
    if (e.kind === 'find_sound')
      expect(patchesOf(c.synthId).some((p) => p.tags[0] === e.category)).toBe(true);
    if (e.kind === 'find_pattern' && e.named) {
      const rows = loadPatternData().flatMap((b) => b.patterns);
      const row = rows.find((p) => p.key === e.named?.key);
      expect(row).toMatchObject({ name: e.named.name, role: e.role });
    }
  });

  it('says so when a case names a synth or a patch there is none of', () => {
    const [c] = PANEL_CASES;
    expect(() => sceneOf({ ...c, synthId: 'moog-9000' }, null)).toThrow('no synth moog-9000');
    expect(() => sceneOf({ ...c, patch: 'gone' }, null)).toThrow('no patch gone');
  });

  it('are silent only where the question is about a patch that makes no sound', () => {
    for (const c of PANEL_CASES) {
      const { def, panel, body } = sceneOf(c, patchOf(c));
      const silent = c.expect.kind === 'change' && c.expect.to === 'heard';
      expect(heard(def, panel).silent, c.id).toBe(silent);
      expect(body.page?.reading?.features.silent, c.id).toBe(silent);
      if (silent) expect(c.message).toBe(FIX_SILENT);
    }
  });
});
