/**
 * The tutor's tools, one instance each. `lib/app/capabilities.ts` registers them with the dispatcher and the seed
 * (`prisma/seeds/app-knowyoursynth/003-tutor-tools.ts`) writes each one's capability row from its
 * `functionDefinition`, so the row the model is shown and the class that runs cannot disagree.
 *
 * The panel and pattern tools read what the stream route passed as `entityContext` and only propose; `show_on_panel` only
 * points; `use_page` asks the page for one of a closed list of actions, and `choose_drums` for its drums;
 * `get_unusual_notes` reads the catalogue, as `explain_signal` does for a lesson's step titles; `find_sounds` and
 * `find_patterns` search the app's own library, and `read_sound` reads one patch of it; `search_databank` the databank,
 * and `web_search` asks Brave. None writes anything. Three read anything about the caller: `web_search` their daily
 * allowance, which each search counts against, and `find_sounds` and `read_sound` only whether there is one.
 */
import { ChooseDrumsCapability } from '@/lib/app/tutor/choose-drums';
import { DescribeSynthCapability } from '@/lib/app/tutor/describe-synth';
import { DesignSoundCapability } from '@/lib/app/tutor/design-sound';
import { ExplainSignalCapability } from '@/lib/app/tutor/explain-signal';
import { FindPatternsCapability } from '@/lib/app/tutor/find-patterns';
import { FindSoundsCapability } from '@/lib/app/tutor/find-sounds';
import { GetPanelCapability } from '@/lib/app/tutor/get-panel';
import { GetPatternCapability } from '@/lib/app/tutor/get-pattern';
import { GetUnusualNotesCapability } from '@/lib/app/tutor/get-unusual-notes';
import { ProposePanelChangeCapability } from '@/lib/app/tutor/propose-panel-change';
import { ProposePatternCapability } from '@/lib/app/tutor/propose-pattern';
import { ReadSoundCapability } from '@/lib/app/tutor/read-sound';
import { SearchDatabankCapability } from '@/lib/app/tutor/search-databank';
import { ShowOnPanelCapability } from '@/lib/app/tutor/show-on-panel';
import { UsePageCapability } from '@/lib/app/tutor/use-page';
import { WebSearchCapability } from '@/lib/app/tutor/web-search';

export const TUTOR_TOOLS = [
  new GetPanelCapability(),
  new DescribeSynthCapability(),
  new ExplainSignalCapability(),
  new GetUnusualNotesCapability(),
  new ShowOnPanelCapability(),
  new UsePageCapability(),
  new FindSoundsCapability(),
  new ReadSoundCapability(),
  new FindPatternsCapability(),
  new ProposePanelChangeCapability(),
  new DesignSoundCapability(),
  new GetPatternCapability(),
  new ProposePatternCapability(),
  new ChooseDrumsCapability(),
  new SearchDatabankCapability(),
  new WebSearchCapability(),
] as const;
