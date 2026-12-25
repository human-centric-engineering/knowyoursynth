import '@/components/app/brand/sign-in.css';

import Link from 'next/link';

import { BrandMark } from '@/components/brand/brand-mark';
import { PanelPicture } from '@/components/app/shell/panel-picture';
import { panelSize } from '@/lib/app/synths/panel-size';

/**
 * What stands round the form on every sign-in page (`f-site-look` t-470): the app's mark at the top, which leads home,
 * and on a wide screen a stack of panels on the stage down the other half. Sunrise's layout has a slot for it
 * (`AuthBand`, `components/brand/auth-brand.tsx`), so the layout itself is as shipped; `sign-in.css` moves its form over.
 */

/** Four that look nothing like each other. */
const PANELS = ['cat', 'grandmother', 'ems-vcs3', 'jupiter-8'];

export function SignInSide() {
  return (
    <>
      <div className="kys-auth-top">
        <Link href="/">
          <BrandMark />
        </Link>
      </div>
      <div className="kys-auth-side" aria-hidden="true">
        <div>
          {PANELS.map((id) => {
            const size = panelSize(id);
            return size && <PanelPicture key={id} id={id} size={size} alt="" />;
          })}
        </div>
      </div>
    </>
  );
}
