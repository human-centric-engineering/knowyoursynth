import type { Metadata } from 'next';

import { ChooseSynth } from '@/components/app/choose/choose-synth';
import { readSynthList } from '@/lib/app/picker/read';
import { BRAND } from '@/lib/brand';

/**
 * `/synths`: every synth in the app, to choose one from (`f-choose-a-synth` t-464). It took the place of the page that
 * reopened the last synth; someone who has opened one before finds it first, as Carry on with.
 *
 * Read in process by the function `GET /api/v1/synths/list` serves (see `[id]/page.tsx` for why), for the viewer's scope:
 * a guest in the try-me preview sees which synths play now and which are coming soon. The choices in the address are read
 * by the component, on the server as in the browser; every one of them is this page, so it is the canonical address.
 */

export const metadata: Metadata = {
  title: 'Choose a synth',
  description: `Every synth on ${BRAND.name}, by maker, kind and year. Open one and play its panel in your browser.`,
  alternates: { canonical: '/synths' },
};

export default async function SynthsRoute() {
  return <ChooseSynth list={await readSynthList()} />;
}
