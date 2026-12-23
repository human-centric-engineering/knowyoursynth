/**
 * What `npm run tutor:cost` works out for a turn (`f-tutor-guide` t-443).
 *
 * @see lib/app/tutor/evals/cost.ts
 */
import { describe, expect, it } from 'vitest';
import { priceTurn, sharedPrefixSaving } from '@/lib/app/tutor/evals/cost';
import { calculateCost } from '@/lib/orchestration/llm/cost-tracker';
import { tokeniserForModel } from '@/lib/orchestration/llm/tokeniser';

const MODEL = 'claude-sonnet-4-6';
const count = (text: string) => tokeniserForModel(MODEL).count(text);
const text = { fixed: 'You are a patient tutor. '.repeat(40), question: 'What does ADSR mean?' };

describe('priceTurn', () => {
  it('charges one step for what it sends and says', () => {
    const cost = priceTurn(MODEL, { ...text, steps: [], reply: 100 });
    const sent = count(text.fixed) + count(text.question);
    expect(cost).toMatchObject({ input: sent, output: 100 });
    expect(cost.plain).toBeGreaterThan(0);
    expect(cost.plain).toBeCloseTo(calculateCost(MODEL, sent, 100).totalCostUsd, 10);
    // Nothing to read back yet, and writing to the cache costs more than sending.
    expect(cost.cached).toBeGreaterThan(cost.plain);
  });

  it('sends everything again on each step, with the calls and results so far', () => {
    const step = { asked: 'get_panel{}', answered: '{"success":true,"data":{"values":{}}}' };
    const first = count(text.fixed) + count(text.question);
    const second = first + count(step.asked) + count(step.answered);
    const cost = priceTurn(MODEL, { ...text, steps: [step], reply: 100 });
    expect(cost.input).toBe(first + second);
    expect(cost.output).toBe(count(step.asked) + 100);
    // Where the per-turn cap is checked before the tools run: the first step alone.
    const asked = calculateCost(MODEL, first, count(step.asked)).totalCostUsd;
    expect(cost.atLastTools.plain).toBeCloseTo(asked, 10);
    // The second step reads the first one's text back at a tenth of the price.
    expect(cost.cached).toBeLessThan(cost.plain);
  });
});

describe('sharedPrefixSaving', () => {
  it('is the write a warm cache spares, less the read', () => {
    const tokens = count(text.fixed);
    const plain = calculateCost(MODEL, tokens, 0).totalCostUsd;
    // Claude writes at 1.25 times the input price and reads at a tenth.
    expect(sharedPrefixSaving(MODEL, text.fixed)).toBeCloseTo(plain * 1.15, 10);
  });

  it('is nothing on a model with no cache price in the registry', () => {
    expect(sharedPrefixSaving('gpt-4.1', text.fixed)).toBe(0);
  });
});
