import type { LocalizedText } from '@/types/content';

import { l } from './helpers';

/** Mock guest profile for the demo. Dates match a 7-night December stay. */
export const guest = {
  name: 'Bassem Sweki',
  memberId: 'KB-0042-118',
  tier: l('Membre Riviera', 'Riviera Member', 'Membro Riviera') satisfies LocalizedText,
  stayStatus: l('Séjour en cours', 'Stay in progress', 'Soggiorno in corso') satisfies LocalizedText,
  roomName: l('Suite Prestige', 'Prestige Suite', 'Suite Prestige') satisfies LocalizedText,
  roomNumber: '412',
  building: l('Aile mer, 4ᵉ étage', 'Sea wing, 4th floor', 'Ala mare, 4° piano') satisfies LocalizedText,
  checkIn: l('18 décembre 2026', '18 December 2026', '18 dicembre 2026') satisfies LocalizedText,
  checkOut: l('25 décembre 2026', '25 December 2026', '25 dicembre 2026') satisfies LocalizedText,
  nights: 7,
  guests: l('2 adultes', '2 adults', '2 adulti') satisfies LocalizedText,
  board: l('Demi-pension', 'Half board', 'Mezza pensione') satisfies LocalizedText,
} as const;
