import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { ImageKey } from '@/data/images';

export type Language = 'fr' | 'en' | 'it';

/** Every piece of hotel/mock content is stored in the three supported languages. */
export type LocalizedText = Record<Language, string>;

export type ExploreCategory = 'stay' | 'dining' | 'wellness' | 'experiences' | 'excursions';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Minutes from midnight, e.g. 07:00 → 420. `end` may be 1440 for midnight. */
export interface TimeRange {
  start: number;
  end: number;
}

export interface ExploreFact {
  id: string;
  label: LocalizedText;
  value: LocalizedText;
  icon: IconName;
}

export interface ExploreHighlight {
  id: string;
  title: LocalizedText;
  description?: LocalizedText;
  price?: LocalizedText;
  icon?: IconName;
}

export interface ExploreItem {
  id: string;
  category: ExploreCategory;
  title: LocalizedText;
  eyebrow: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  image: ImageKey;
  gallery?: ImageKey[];
  price?: LocalizedText;
  priceUnit?: LocalizedText;
  facts: ExploreFact[];
  highlightsTitle?: LocalizedText;
  highlights?: ExploreHighlight[];
  note?: LocalizedText;
  schedule?: TimeRange[];
  alwaysOpen?: boolean;
  cta: LocalizedText;
  location?: LocalizedText;
  featured?: boolean;
  icon: IconName;
}

export type ServiceCategory = 'comfort' | 'dining' | 'leisure' | 'practical';

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  icon: IconName;
  cost: 'free' | 'paid';
  image: ImageKey;
  details: LocalizedText[];
  howTo: LocalizedText;
  cta?: LocalizedText;
  contact?: 'reception' | 'whatsapp' | 'none';
}

export interface InfoItem {
  id: string;
  icon: IconName;
  title: LocalizedText;
  description: LocalizedText;
}

export type SpotCategory = 'stay' | 'beach' | 'dining' | 'wellness' | 'leisure';

export interface MapSpot {
  id: string;
  category: SpotCategory;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  /** Percent coordinates inside the illustrated resort map. */
  position: { x: number; y: number };
  icon: IconName;
  image: ImageKey;
  walkMinutes: number;
  schedule?: TimeRange[];
  alwaysOpen?: boolean;
}

export interface NearbyPlace {
  id: string;
  category: 'nearby';
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  icon: IconName;
  image: ImageKey;
  distanceKm: number;
  driveMinutes: number;
  coordinates: { latitude: number; longitude: number };
  highlights: LocalizedText[];
}

export interface HotelEvent {
  id: string;
  start: number;
  end: number;
  title: LocalizedText;
  location: LocalizedText;
  description: LocalizedText;
  icon: IconName;
}
