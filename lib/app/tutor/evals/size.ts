/**
 * How much of a turn is the tutor itself: its instructions and its tools' definitions, which Sunrise sends on every model
 * step (`f-tutor-guide` t-443). `size.test.ts` holds them to the limits below, and `npm run tutor:cost` prints them with
 * what a typical turn costs.
 *
 * Counted with Sunrise's own tokeniser for GPT-4.1 (`o200k_base`), of each definition as JSON. It is an estimate: a
 * provider wraps the definitions in its own words, and counts in its own tokens. Sunrise adds 10% for Claude.
 */
import { TUTOR_INSTRUCTIONS } from '@/lib/app/tutor/agent';
import { TUTOR_TOOLS } from '@/lib/app/tutor/tools';
import { tokeniserForModel } from '@/lib/orchestration/llm/tokeniser';

export interface Size {
  chars: number;
  tokens: number;
}

/**
 * The most tokens each may be. There is room for a rule or a field, but less than the smallest tool or a usual paragraph
 * takes, so neither fits without something else going, or the limit being raised on purpose with the table in `.context/app/tutor.md`.
 */
export const TUTOR_TOKEN_LIMITS = { instructions: 2150, tools: 6100 } as const;

export function sizeOf(text: string): Size {
  return { chars: text.length, tokens: tokeniserForModel('gpt-4.1').count(text) };
}

export function tutorSize(): { instructions: Size; tools: Size; byTool: Record<string, Size> } {
  const byTool = Object.fromEntries(
    TUTOR_TOOLS.map((t) => [t.slug, sizeOf(JSON.stringify(t.functionDefinition))] as const)
  );
  const tools = Object.values(byTool).reduce(
    (sum, s) => ({ chars: sum.chars + s.chars, tokens: sum.tokens + s.tokens }),
    { chars: 0, tokens: 0 }
  );
  return { instructions: sizeOf(TUTOR_INSTRUCTIONS), tools, byTool };
}
