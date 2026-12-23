/**
 * What the scored smoke run reads from a turn's stream (`f-tutor-guide` t-443).
 *
 * @see lib/app/tutor/evals/panel-stream.ts
 */
import { describe, expect, it } from 'vitest';
import { PANEL_CASES, sceneOf } from '@/lib/app/tutor/evals/panel-cases';
import { gradeReply } from '@/lib/app/tutor/evals/panel-graders';
import { parseSse, questionsUsed, readTurn, type Frame } from '@/lib/app/tutor/evals/panel-stream';

const start = { type: 'start', conversationId: 'c1' };
const says = (delta: string) => ({ type: 'content', delta });
const done = { type: 'done', provider: 'anthropic', model: 'a-model', finishReason: 'stop' };
const cap = { type: 'budget_exceeded_per_turn', code: 'budget_exceeded_per_turn', usedUsd: 0.25 };
const result = (capabilitySlug: string, success = true) => ({
  capabilitySlug,
  result: { success },
});

const [adsr] = PANEL_CASES;
const graded = (events: Frame[]) => {
  const { reply, calls, error } = readTurn(events);
  return gradeReply({ case: adsr, scene: sceneOf(adsr, null), reply, calls, error });
};

describe('parseSse', () => {
  it('reads the events and skips the keepalives', () => {
    const body = `event: start\ndata: ${JSON.stringify(start)}\n\n: keepalive\n\nevent: done\ndata: {"type":"done"}\n\n`;
    expect(parseSse(body)).toEqual([start, { type: 'done' }]);
  });
});

describe('readTurn', () => {
  it('reads the results in order, a batch as one step, and the reply', () => {
    const batch = {
      type: 'capability_results',
      results: [result('get_panel'), result('describe_synth')],
    };
    const one = { type: 'capability_result', ...result('propose_panel_change') };
    expect(
      readTurn([start, says('Let me look.'), batch, one, says('Turn '), says('it.'), done])
    ).toEqual({
      conversationId: 'c1',
      calls: ['get_panel', 'describe_synth', 'propose_panel_change'].map((slug) => ({
        slug,
        result: { success: true },
      })),
      steps: 3,
      reply: 'Let me look.\n\nTurn it.',
      model: 'anthropic / a-model',
      error: null,
    });
  });

  it('drops what a provider said before another took over', () => {
    const reset = { type: 'content_reset', reason: 'provider_fallback' };
    expect(readTurn([start, says('Half'), reset, says('Whole.'), done]).reply).toBe('Whole.');
  });

  it('takes a turn the cost cap stopped as the tutor’s failure', () => {
    const events = [start, says('Let me look.'), cap];
    expect(readTurn(events)).toMatchObject({ error: 'budget_exceeded_per_turn', model: null });
    expect(graded(events)).toMatchObject({ score: 0 });
  });

  it('takes an answer that came and only cost too much as answered', () => {
    const events = [start, says('Turn CUTOFF up.'), cap, done];
    expect(readTurn(events).error).toBeNull();
    expect(graded(events)).toMatchObject({ score: 1 });
  });

  it('says how else a turn ended early', () => {
    const ends = (...events: Frame[]) => readTurn([start, ...events]).error;
    expect(ends({ type: 'error', code: 'provider_error' })).toBe('provider_error');
    expect(ends({ ...done, finishReason: 'length' })).toBe('finish_length');
    expect(ends({ ...done, finishReason: 'error' })).toBe('finish_error');
    expect(ends(says('Half'))).toBe('no_done');
    expect(readTurn([]).conversationId).toBeNull();
  });
});

describe('questionsUsed', () => {
  it('counts the question, and each web search that came back', () => {
    const calls = (...results: ReturnType<typeof result>[]) =>
      readTurn([start, { type: 'capability_results', results }, done]).calls;
    expect(questionsUsed(calls(result('search_databank'), result('get_panel')))).toBe(1);
    expect(
      questionsUsed(calls(result('web_search'), result('web_search', false), result('web_search')))
    ).toBe(3);
  });
});
