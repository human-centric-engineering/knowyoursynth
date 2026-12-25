import { KnobMark } from '@/components/app/brand/knob-mark';
import { BRAND } from '@/lib/brand';

/**
 * BrandMark — the header/footer brand slot.
 *
 * **Fork-owned scaffold** — Sunrise ships this rendering `BRAND.name` as text
 * and does NOT change it after release, so your edits here merge cleanly on
 * upgrade (the stable contract is this file's export, not its body). Treat it
 * like the landing page: a starting point you're expected to modify.
 *
 * A header brand is a *render* concern an env string can't express (image vs.
 * styled wordmark, sizing, `alt`, dark/light variants), so the seam is a
 * component. Replace only this file's body to render a logo, e.g.
 *
 * ```tsx
 * import Image from 'next/image';
 * import { BRAND } from '@/lib/brand';
 *
 * export function BrandMark() {
 *   return (
 *     <Image src="/logo.svg" alt={BRAND.name} width={120} height={28} priority />
 *   );
 * }
 * ```
 *
 * Lives in `components/` (not `lib/app/`) because the `lib/app/**` ESLint
 * boundary bans runtime `next/*` imports and a logo commonly needs `next/image`.
 *
 * The default returns a bare string so vanilla Sunrise header/footer HTML is
 * byte-for-byte unchanged (no extra wrapper element); the surrounding `<Link>`
 * supplies the type styling. `BRAND.name` stays the identity/accessibility
 * string (`alt` / `aria-label`) even when a fork renders an image.
 *
 * Full guide: CUSTOMIZATION.md §2.
 *
 * FORK (Know Your Synth): the knob mark beside the name (t-395). This adds a
 * wrapper element, so the "bare string" note above no longer holds: the name
 * sits in its own truncating span, which keeps the header's ellipsis. It is set
 * in the wordmark's face and capitals by CSS (`components/app/shell/type.css`),
 * and stays text, so the link's accessible name is unchanged and the mark is
 * decorative.
 */
export function BrandMark(): React.ReactNode {
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-2 align-middle">
      <KnobMark className="h-[1.6em] w-[1.6em] shrink-0" />
      <span className="kys-wordmark kys-brand-name min-w-0 truncate">{BRAND.name}</span>
    </span>
  );
}
