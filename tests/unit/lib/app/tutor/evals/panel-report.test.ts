/**
 * What a scored smoke run is asked for, and what it says at the end (`f-tutor-guide` t-443).
 *
 * @see lib/app/tutor/evals/panel-report.ts
 */
import { describe, expect, it } from 'vitest';
import { PANEL_CASES, sceneOf, type PanelCase } from '@/lib/app/tutor/evals/panel-cases';
import { PANEL_GRADERS, type PanelTurn } from '@/lib/app/tutor/evals/panel-graders';
import { isLocalUrl, readOptions, reportRun } from '@/lib/app/tutor/evals/panel-report';

const caseOf = (id: string): PanelCase => {
  const c = PANEL_CASES.find((x) => x.id === id);
  if (!c) throw new Error(`no case ${id}`);
  return c;
};
const turn = (id: string, over: Partial<PanelTurn> = {}): PanelTurn => ({
  case: caseOf(id),
  scene: sceneOf(caseOf(id), null),
  reply: 'An answer.',
  calls: [],
  error: null,
  ...over,
});
const run = { date: '2026-12-23', model: 'anthropic / a-model', costUsd: 0.456 };

describe('readOptions', () => {
  it('asks every case, with no lowest score, unless told', () => {
    expect(readOptions([])).toEqual({ cases: PANEL_CASES, min: null });
    const { cases, min } = readOptions(['--only=darker,adsr', '--min=80']);
    expect(cases.map((c) => c.id)).toEqual(['adsr', 'darker']);
    expect(min).toBe(80);
  });

  it('refuses a case there is none of, and an option it cannot read, before any money is spent', () => {
    expect(() => readOptions(['--only=adsr,dakrer'])).toThrow(/no case dakrer.*drums/);
    for (const arg of ['--min=101', '--min=most', '--only=', 'adsr'])
      expect(() => readOptions([arg]), arg).toThrow(/cannot read/);
  });
});

describe('isLocalUrl', () => {
  it('takes a database or a server on this machine, and no other', () => {
    for (const url of [
      'postgresql://me:secret@localhost:5432/app',
      'postgresql://me:secret@db:5432/app',
      'http://127.0.0.1:3000',
      'http://[::1]:3000',
      'http://knowyoursynth.test:3041',
    ])
      expect(isLocalUrl(url), url).toBe(true);
    for (const url of [
      'postgresql://me:secret@localhost.db.example.com:5432/app',
      'postgresql://localhost:secret@db.example.com/app',
      'https://example.com',
      'localhost',
      '',
      undefined,
    ])
      expect(isLocalUrl(url), url).toBe(false);
  });
});

describe('reportRun', () => {
  it('scores what was covered, and says why each check failed', () => {
    const report = reportRun([turn('adsr'), turn('drums')], run);
    // Each case: its own grader fails, and left_alone and reply pass.
    expect(report.percent).toBe(67);
    expect(report.failures).toEqual([
      'adsr: teaches: explain_signal was not read.',
      'drums: chooses_drums: choose_drums set no beat.',
    ]);
    const cells = report.row.split(' | ');
    expect(cells[0]).toBe('| 2026-12-23');
    expect(cells.at(-1)).toBe('$0.46 |');
    expect(cells).toHaveLength(report.heading.split(' | ').length);
    const column = (slug: string) => cells[report.heading.split(' | ').indexOf(slug)];
    expect(column('teaches')).toBe('0/1');
    expect(column('left_alone')).toBe('2/2');
    expect(column('designs')).toBe('–');
    for (const g of PANEL_GRADERS) expect(report.heading).toContain(` ${g.slug} `);
  });

  it('gives no score when the provider answered nothing', () => {
    const report = reportRun([turn('adsr', { reply: '', error: 'provider_error' })], run);
    expect(report).toMatchObject({ percent: null, failures: [] });
    expect(report.row).toContain('| 1 | – |');
  });

  it('counts an answer cut off or declined against the tutor', () => {
    for (const error of ['finish_length', 'finish_error', 'tool_loop_cap'])
      expect(reportRun([turn('adsr', { error })], run).failures.join(), error).toContain(error);
  });
});
