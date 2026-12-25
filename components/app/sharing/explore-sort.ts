import { EXPLORE_SORTS, type ExploreSort } from '@/lib/app/sounds/data';

const LABELS: Record<ExploreSort, string> = { newest: 'Newest', saves: 'Most saved' };

/** Explore's orders, as its filters offer them. A module of its own: the pages are the server's, the filters the browser's. */
export const SORT_OPTIONS = EXPLORE_SORTS.map((value) => ({ value, label: LABELS[value] }));
