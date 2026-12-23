/**
 * The tutor's instructions and tool definitions go out on every model step, so they are held to a size
 * (`f-tutor-guide` t-443). Over it: shorten something, or raise the limit in `size.ts` on purpose and measure again for
 * the table in `.context/app/tutor.md` (`npm run tutor:cost`).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TUTOR_TOKEN_LIMITS, sizeOf, tutorSize } from '@/lib/app/tutor/evals/size';
import { TUTOR_TOOL_SLUGS } from '@/lib/app/tutor/agent';

const size = tutorSize();

describe('what every model step carries', () => {
  it.each(['instructions', 'tools'] as const)('the %s keep to their limit', (part) => {
    expect(size[part].tokens).toBeLessThanOrEqual(TUTOR_TOKEN_LIMITS[part]);
    // A limit far above what is there would let a lot in unseen.
    expect(size[part].tokens).toBeGreaterThan(TUTOR_TOKEN_LIMITS[part] * 0.85);
  });

  it('counts every tool, and all of its definition', () => {
    expect(Object.keys(size.byTool)).toEqual([...TUTOR_TOOL_SLUGS]);
    expect(size.byTool.get_panel.tokens).toBeGreaterThan(100);
    expect(sizeOf('')).toEqual({ chars: 0, tokens: 0 });
  });

  it('is what the documentation says', () => {
    const rows = readFileSync('.context/app/tutor.md', 'utf8')
      .split('\n')
      .map((line) => line.split('|').map((cell) => cell.trim()));
    const n = (x: number) => x.toLocaleString('en-GB');
    for (const [name, part] of [
      ['Instructions', 'instructions'],
      ['Tool definitions', 'tools'],
    ] as const) {
      const { chars, tokens } = size[part];
      const row = rows.find((cells) => cells[1] === name && cells.length === 8);
      expect(row?.slice(4, 7)).toEqual([n(chars), n(tokens), n(TUTOR_TOKEN_LIMITS[part])]);
    }
  });
});
