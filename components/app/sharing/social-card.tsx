import { KnobMark } from '@/components/app/brand/knob-mark';
import { PALETTE } from '@/lib/app/synths/lib/palette';

/**
 * A shared sound's social card (`f-sharing` h2; redrawn in `f-site-look` t-469): its name, the synth, and `@username` as
 * the byline rule allows, on the stage every panel stands on in the app, with the app's mark. The same day and night:
 * whoever unfurls it has no theme of ours.
 *
 * With `panel` (t-50), the card shows the sound itself: the faceplate with this sound's values and cables
 * (`panel-image.tsx`), in the synth's own colours. Without it, as when the picture could not be drawn, the text card.
 *
 * Plain JSX for `next/og`'s `ImageResponse`, which lays out flexbox only: every element with more than one child says
 * `display: flex`. Its lettering is `cardLetterFonts` (`card-fonts.ts`).
 */

export const SOCIAL_CARD_SIZE = { width: 1200, height: 630 } as const;

/** The box the panel picture is fitted into on the card: the card less its padding and the two lines above. */
export const SOCIAL_CARD_PANEL_BOX = { width: 1104, height: 408 } as const;

/** A picture of the panel, as `next/og` takes an image: a `data:` URL and the size it was drawn at. */
export interface SocialCardPanel {
  src: string;
  width: number;
  height: number;
}

export interface SocialCardInput {
  name: string;
  synthName: string;
  maker: string;
  /** Null when the byline rule shows none. */
  author: string | null;
  brand: string;
  /** The sound's panel; null for the text card. */
  panel?: SocialCardPanel | null;
}

const C = PALETTE.dark;

const card = {
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  background: C.stage,
  color: C.text,
  fontFamily: 'Instrument Sans',
  fontWeight: 500,
} as const;

/** One line of it; what does not fit gives way with an ellipsis. */
const line = { display: 'flex', whiteSpace: 'nowrap', overflow: 'hidden' } as const;
const gives = {
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  flexShrink: 1,
  minWidth: 0,
} as const;

/** The mark and the name beside it, as the header has them. */
function Brand({ brand }: { brand: string }) {
  return (
    <div style={{ display: 'flex', flexShrink: 0, alignItems: 'center' }}>
      <KnobMark
        fixed={{
          size: 42,
          lines: C.text,
          pointer: C['guide-text'],
          cap: C.raised,
          face: C.surface,
        }}
      />
      <div
        style={{
          display: 'flex',
          marginLeft: 14,
          fontFamily: 'Michroma',
          fontWeight: 400,
          fontSize: 19,
          textTransform: 'uppercase',
        }}
      >
        {brand}
      </div>
    </div>
  );
}

/** The synth, then the byline, which is never the part to give way. */
function Made({
  maker,
  synthName,
  author,
}: Pick<SocialCardInput, 'maker' | 'synthName' | 'author'>) {
  return (
    <div style={{ ...line, fontSize: 28 }}>
      <div style={gives}>{`${maker} ${synthName}`}</div>
      {author && (
        <div style={{ display: 'flex', flexShrink: 0 }}>
          <div style={{ display: 'flex', marginRight: 8 }}>, by</div>
          <div
            style={{ display: 'flex', flexShrink: 0, color: C['guide-text'] }}
          >{`@${author}`}</div>
        </div>
      )}
    </div>
  );
}

export function SocialCard({ name, synthName, maker, author, brand, panel }: SocialCardInput) {
  if (!panel)
    return (
      <div style={{ ...card, justifyContent: 'space-between', padding: 72 }}>
        <Brand brand={brand} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {/* As many lines as there is room for; a name with no spaces breaks where it must. */}
          <div
            style={{
              display: 'block',
              fontSize: 88,
              fontWeight: 700,
              lineHeight: 1.05,
              lineClamp: 4,
              wordBreak: 'break-word',
            }}
          >
            {name}
          </div>
          <div style={{ display: 'flex', marginTop: 20 }}>
            <Made {...{ maker, synthName, author }} />
          </div>
        </div>
      </div>
    );
  return (
    <div style={{ ...card, padding: '34px 48px 40px' }}>
      <div style={{ ...line, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ ...gives, fontSize: 60, fontWeight: 700, lineHeight: 1.15, marginRight: 40 }}>
          {name}
        </div>
        <Brand brand={brand} />
      </div>
      <Made {...{ maker, synthName, author }} />
      <div
        style={{
          display: 'flex',
          flexGrow: 1,
          alignItems: 'flex-end',
          justifyContent: 'center',
          marginTop: 16,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain <img> */}
        <img src={panel.src} width={panel.width} height={panel.height} alt="" />
      </div>
    </div>
  );
}
