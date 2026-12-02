import '@/components/app/marketing/faces';
import '@/components/app/learn/learn.css';

import type { Metadata } from 'next';
import { SoundDesignIntroIndex } from '@/components/app/learn/area-index';

/**
 * `/sound-design-intro`: the Sound Design Intro area (`f-learn` t-375), one card per lesson. One lesson today, so one
 * card and no placeholders. Public, like Explore.
 */

const description =
  'Lessons on how synths work, whichever one is in front of you: what the oscillator, filter and amplifier do, drawn on a real panel.';

export const metadata: Metadata = {
  title: 'Sound Design Intro',
  description,
  alternates: { canonical: '/sound-design-intro' },
};

export default function SoundDesignIntroPage() {
  return <SoundDesignIntroIndex />;
}
