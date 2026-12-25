/**
 * What a stylesheet declares, read from its text, for a test that adds up sizes: no test environment here lays a page
 * out. Plain rules and one level of `@media`; a rule's `calc()` and `var()` are left as written.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface CssRule {
  selectors: string[];
  body: string;
}

/** Split at the commas that are not inside brackets. */
function commas(s: string): string[] {
  const out = [''];
  let depth = 0;
  for (const ch of s) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) out.push('');
    else out[out.length - 1] += ch;
  }
  return out.map((one) => one.trim().replace(/\s+/g, ' '));
}

/** A stylesheet's rules, by the media query they are under; `''` for those under none. */
export function cssRules(path: string): Map<string, CssRule[]> {
  const css = readFileSync(join(process.cwd(), path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const out = new Map<string, CssRule[]>([['', []]]);
  const read = (text: string, media: string) => {
    let at = 0;
    while (at < text.length) {
      const open = text.indexOf('{', at);
      if (open < 0) return;
      const head = text.slice(at, open).trim().replace(/\s+/g, ' ');
      let end = open + 1;
      for (let depth = 1; depth > 0 && end < text.length; end++) {
        if (text[end] === '{') depth++;
        if (text[end] === '}') depth--;
      }
      const body = text.slice(open + 1, end - 1);
      if (head.startsWith('@media')) read(body, head.slice('@media'.length).trim());
      else if (!head.startsWith('@')) {
        out.set(media, [...(out.get(media) ?? []), { selectors: commas(head), body }]);
      }
      at = end;
    }
  };
  read(css, '');
  return out;
}

/** What the last rule for exactly this selector gives a property; throws where none does. */
export function declared(rules: readonly CssRule[], selector: string, property: string): string {
  let found: string | undefined;
  for (const rule of rules) {
    if (!rule.selectors.includes(selector)) continue;
    const m = new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`).exec(rule.body);
    if (m) found = m[1].trim();
  }
  if (found === undefined) throw new Error(`${selector} sets no ${property}`);
  return found;
}

/** The same, one length of it, in px. */
export function px(
  rules: readonly CssRule[],
  selector: string,
  property: string,
  part = 0
): number {
  const value = declared(rules, selector, property).split(' ')[part];
  if (value === '0') return 0;
  if (!/^-?[\d.]+px$/.test(value)) throw new Error(`${selector} ${property}: ${value} is not px`);
  return Number.parseFloat(value);
}
