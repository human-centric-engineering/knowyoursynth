'use client';

import { useCallback, useState } from 'react';

import { synthPanelPictureHref } from '@/components/app/synth/routes';

/**
 * A synth's panel as a picture among a page's words. One that will not load is left out, with the bench it stood on
 * (`className`), rather than leaving a broken image.
 */
export function PanelPicture({
  id,
  size,
  alt,
  className,
}: {
  id: string;
  /** The panel's proportions (`panelSize`), so its place is held while it loads. */
  size: { width: number; height: number };
  /** Empty for one that is only there to be looked at. */
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  // One that failed before the page woke, when nobody was listening for its error.
  const seen = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth === 0 && img.currentSrc) setFailed(true);
  }, []);
  if (failed) return null;
  return (
    <span className={className}>
      {/* A picture of a page, from the app's own route: next/image would only re-encode it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={seen}
        src={synthPanelPictureHref(id)}
        alt={alt}
        width={size.width}
        height={size.height}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
