'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';

const ACCOUNT_TAB = 'account';

/**
 * The way from Privacy and data to deleting the account, which is on the Account tab above and nowhere else. The focus
 * goes there with the page, so someone on the keyboard is not left below it.
 */
export function DeleteLink() {
  const tab = useSearchParams().get('tab');
  const pressed = useRef(false);
  const arrive = () => {
    pressed.current = false;
    document.getElementById('account')?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (pressed.current && tab === ACCOUNT_TAB) arrive();
  }, [tab]);
  return (
    <Button asChild variant="destructive">
      <Link
        href={`/settings?tab=${ACCOUNT_TAB}#account`}
        onClick={() => {
          pressed.current = true;
          if (tab === ACCOUNT_TAB) arrive();
        }}
      >
        Delete my account
      </Link>
    </Button>
  );
}
