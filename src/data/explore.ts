import type { ExploreCategory, ExploreItem } from '@/types/content';

import { diningVenues } from './dining';
import { excursions } from './excursions';
import { experiences } from './experiences';
import { rooms } from './rooms';
import { wellness } from './wellness';

/** Ordered categories used by filters and by the "all" view. */
export const exploreCategories: ExploreCategory[] = ['stay', 'dining', 'wellness', 'experiences', 'excursions'];

export { rooms, diningVenues, wellness, experiences, excursions };

export const exploreItems: ExploreItem[] = [
  ...rooms,
  ...diningVenues,
  ...wellness,
  ...experiences,
  ...excursions,
];

export function getExploreItem(id: string): ExploreItem | undefined {
  return exploreItems.find((item) => item.id === id);
}

/** Search across localized title, summary, eyebrow and location for the active language. */
export function searchExploreItems(
  items: ExploreItem[],
  query: string,
  lang: keyof ExploreItem['title'],
): ExploreItem[] {
  const needle = query.trim().toLocaleLowerCase(lang);
  if (!needle) return items;
  return items.filter((item) => {
    const haystack = [item.title[lang], item.summary[lang], item.eyebrow[lang], item.location?.[lang] ?? '']
      .join(' ')
      .toLocaleLowerCase(lang);
    return haystack.includes(needle);
  });
}
