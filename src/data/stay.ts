import type { IconName, LocalizedText } from '@/types/content';

import { l } from './helpers';

export type RoomTypeId = 'classique' | 'deluxe' | 'superior' | 'suite';

export type BoardId = 'roomOnly' | 'bedBreakfast' | 'halfBoard' | 'allInclusive';

export interface RoomTypeOption {
  id: RoomTypeId;
  name: LocalizedText;
  view: LocalizedText;
  icon: IconName;
}

/** Room categories offered during registration (names mirror the Explore stay items). */
export const roomTypeOptions: RoomTypeOption[] = [
  {
    id: 'classique',
    name: l('Classique', 'Classique', 'Classique'),
    view: l('Vue jardin', 'Garden view', 'Vista giardino'),
    icon: 'leaf-outline',
  },
  {
    id: 'deluxe',
    name: l('Deluxe', 'Deluxe', 'Deluxe'),
    view: l('Vue mer latérale', 'Side sea view', 'Vista mare laterale'),
    icon: 'water-outline',
  },
  {
    id: 'superior',
    name: l('Superior', 'Superior', 'Superior'),
    view: l('Pleine vue mer', 'Front sea view', 'Vista mare frontale'),
    icon: 'sunny-outline',
  },
  {
    id: 'suite',
    name: l('Suite', 'Suite', 'Suite'),
    view: l('Pleine vue mer · salon', 'Front sea view · lounge', 'Vista mare frontale · salotto'),
    icon: 'sparkles-outline',
  },
];

export interface BoardOption {
  id: BoardId;
  name: LocalizedText;
  icon: IconName;
}

export const boardOptions: BoardOption[] = [
  { id: 'roomOnly', name: l('Sans repas', 'Room only', 'Solo camera'), icon: 'bed-outline' },
  { id: 'bedBreakfast', name: l('Petit-déjeuner', 'Bed & breakfast', 'Colazione'), icon: 'cafe-outline' },
  { id: 'halfBoard', name: l('Demi-pension', 'Half board', 'Mezza pensione'), icon: 'restaurant-outline' },
  { id: 'allInclusive', name: l('Tout inclus', 'All inclusive', 'Tutto incluso'), icon: 'sparkles-outline' },
];

export function getRoomTypeOption(id: RoomTypeId | undefined): RoomTypeOption | undefined {
  return roomTypeOptions.find((option) => option.id === id);
}

export function getBoardOption(id: BoardId | undefined): BoardOption | undefined {
  return boardOptions.find((option) => option.id === id);
}
