'use client';

import { useState } from 'react';
import { Link2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

/** **Copy the link**: a page's own address, on the clipboard. It says so, or what to do when the browser refuses. */
export function CopyLink({
  href,
  size = 'default',
}: {
  /** The page's path. */
  href: string;
  size?: 'default' | 'sm';
}) {
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(href, window.location.origin).toString());
      setSaid({ ok: true, text: 'Link copied.' });
    } catch {
      setSaid({ ok: false, text: 'Copying was blocked. Copy it from the address bar.' });
    }
  };
  return (
    <>
      <Button variant="outline" size={size} onClick={() => void copy()}>
        <Link2 size={16} aria-hidden="true" />
        Copy the link
      </Button>
      {said && (
        <span
          role={said.ok ? 'status' : 'alert'}
          className={said.ok ? 'text-(--kys-good)' : 'text-(--kys-warn)'}
        >
          {said.text}
        </span>
      )}
    </>
  );
}
