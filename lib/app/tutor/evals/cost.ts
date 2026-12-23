/**
 * What one tutor turn costs, from the text each model step sends (`f-tutor-guide` t-443). For `npm run tutor:cost`,
 * which writes the turns out and runs their tools; kept apart from it so the sums are tested.
 */
import { calculateCost } from '@/lib/orchestration/llm/cost-tracker';
import { tokeniserForModel } from '@/lib/orchestration/llm/tokeniser';

/** What each step of a turn says and is answered, as text: the calls, then their results. */
export interface TurnStep {
  asked: string;
  answered: string;
}

export interface TurnText {
  /** Sent on every step, before the question: the instructions and the tool definitions. */
  fixed: string;
  /** The synth's context and what the learner asked. */
  question: string;
  steps: readonly TurnStep[];
  /** Tokens of the reply, which is a step of its own. */
  reply: number;
}

export interface TurnCost {
  input: number;
  output: number;
  /** In US dollars, with nothing cached: the worst case on Claude. */
  plain: number;
  /** What Claude costs through Sunrise, which asks for caching: each step reads what the last one sent from the cache, and writes what is new. */
  cached: number;
  /**
   * What had been spent when the last tools were asked for: over the per-turn cap there, and Sunrise ends the turn
   * without running them. Over it only at the reply, the answer is delivered.
   */
  atLastTools: { plain: number; cached: number };
}

export function priceTurn(model: string, turn: TurnText): TurnCost {
  const count = (text: string) => tokeniserForModel(model).count(text);
  const total: TurnCost = {
    ...{ input: 0, output: 0, plain: 0, cached: 0 },
    atLastTools: { plain: 0, cached: 0 },
  };
  let sent = count(turn.fixed) + count(turn.question);
  let before = 0;
  const step = (output: number) => {
    const cache = { cacheReadTokens: before, cacheWriteTokens: sent - before };
    total.input += sent;
    total.output += output;
    total.plain += calculateCost(model, sent, output).totalCostUsd;
    total.cached += calculateCost(model, sent, output, cache).totalCostUsd;
    before = sent;
  };
  for (const { asked, answered } of turn.steps) {
    const output = count(asked);
    step(output);
    total.atLastTools = { plain: total.plain, cached: total.cached };
    sent += output + count(answered);
  }
  step(turn.reply);
  return total;
}

/**
 * What a turn saves when the turn before it, on any synth, left `fixed` in the cache: a read in place of a write.
 * Nothing on a model with no cache price.
 */
export function sharedPrefixSaving(model: string, fixed: string): number {
  const tokens = tokeniserForModel(model).count(fixed);
  const cost = (usage: Parameters<typeof calculateCost>[3]) =>
    calculateCost(model, tokens, 0, usage).totalCostUsd;
  return cost({ cacheWriteTokens: tokens }) - cost({ cacheReadTokens: tokens });
}
