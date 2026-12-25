import type { ReactNode } from 'react';
import Link from 'next/link';

import { DeleteLink } from '@/components/app/account/delete-link';
import { LookChoice } from '@/components/app/account/look-choice';
import { MidiChoice } from '@/components/app/account/midi-choice';
import { PanelChoices } from '@/components/app/account/panel-choices';
import { SettingsPart } from '@/components/app/account/settings-parts';
import { Button } from '@/components/ui/button';
import { panelSize } from '@/lib/app/synths/panel-size';

/** The synth whose panel stands in each of the three looks. */
const PICTURED = 'model-d';

/** The parts that are this browser's or the player's: the look, the panel, and playing (`f-account-look` t-472). */
export function PlayerSettingsParts({ userId }: { userId: string }) {
  return (
    <>
      <SettingsPart
        id="look"
        wide
        lead="This browser only."
        help="Match my device goes dark or light when your phone or computer does, and is how the site starts out. The sun and moon at the top of every page choose dark or light, and that choice stands until you come back here."
      >
        <LookChoice pictured={PICTURED} size={panelSize(PICTURED)} />
      </SettingsPart>
      <SettingsPart id="panel">
        <PanelChoices userId={userId} />
      </SettingsPart>
      <SettingsPart id="playing">
        <MidiChoice />
      </SettingsPart>
    </>
  );
}

/** Around Sunrise's own tabs: the account's name, password, emails and language, unchanged. */
export function AccountPart({ children }: { children: ReactNode }) {
  return (
    <SettingsPart id="account" wide>
      {children}
    </SettingsPart>
  );
}

/** Sunrise's own download, and the way to its own deletion, which the Account tab above holds and asks about first. */
export function PrivacyPart() {
  return (
    <SettingsPart
      id="privacy"
      wide
      lead="Your patches, patterns and progress belong to you."
      help="The download is one file of what your account holds. It lists anything it leaves out, and why. Deleting your account opens the Account tab, where you confirm it first."
    >
      <div className="kys-set-actions">
        <Button asChild variant="secondary">
          {/* A file download from an API route, not a page: `<Link>` would prefetch it, building a whole export. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/api/v1/users/me/export">Download my data</a>
        </Button>
        <DeleteLink />
        <Link href="/privacy" className="kys-site-link">
          Privacy policy
        </Link>
      </div>
    </SettingsPart>
  );
}
