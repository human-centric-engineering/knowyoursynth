import { SignInSide } from '@/components/app/brand/sign-in-side';

/**
 * The sign-in brand slots: two places a fork can put its brand on the auth
 * pages (sign-in, sign-up, password reset, email verification, invitations).
 *
 * - `AuthBand` renders full width across the top of the page, above the
 *   centred column.
 * - `AuthBrand` renders inside the centred column, directly above the form.
 *
 * **Fork-owned scaffold.** Sunrise ships both rendering nothing and does not
 * change this file after release, so your edits here merge cleanly on upgrade.
 * The stable contract is the two exports, not their bodies. Fill one, both or
 * neither. For example, to show your mark above the form:
 *
 * ```tsx
 * import { BrandMark } from '@/components/brand/brand-mark';
 *
 * export function AuthBrand() {
 *   return (
 *     <div className="mb-6 flex justify-center text-2xl font-bold">
 *       <BrandMark />
 *     </div>
 *   );
 * }
 * ```
 *
 * The theme toggle sits in the page's top-right corner, over the band (it is
 * `z-10`; keep your band below that). Leave room for it on the right if your
 * band carries content there. The band's height comes out of the screen the
 * form is centred in, so a tall band on a tall form can make the page scroll.
 *
 * Lives in `components/` (not `lib/app/`) because the `lib/app/**` ESLint
 * boundary bans runtime `next/*` imports and a logo commonly needs
 * `next/image`.
 *
 * Full guide: CUSTOMIZATION.md §2.
 */

/**
 * Full-width band across the top of every auth page. Sunrise ships it rendering
 * nothing.
 *
 * FORK (Know Your Synth): filled with the mark at the top and a stack of
 * panels down one side (t-470). Keep this body when syncing.
 */
export function AuthBand(): React.ReactNode {
  return <SignInSide />;
}

/**
 * Brand above the form, inside the centred column. Renders nothing by default,
 * and here: the mark is in the band (t-470; it held the mark from t-395).
 */
export function AuthBrand(): React.ReactNode {
  return null;
}
