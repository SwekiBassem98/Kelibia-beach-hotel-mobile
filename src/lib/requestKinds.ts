import type { TranslationKey } from '@/i18n';
import type { IconName } from '@/types/content';
import type { FlowKind } from '@/types/requests';

export interface RequestHubAction {
  kind: FlowKind;
  labelKey: TranslationKey;
  icon: IconName;
}

/** Order and icons of the eight booking & request shortcuts in the Services hub. */
export const REQUEST_HUB_ACTIONS: RequestHubAction[] = [
  { kind: 'restaurant', labelKey: 'services.hub.actions.restaurant', icon: 'restaurant-outline' },
  { kind: 'spa', labelKey: 'services.hub.actions.spa', icon: 'flower-outline' },
  { kind: 'roomService', labelKey: 'services.hub.actions.roomService', icon: 'cart-outline' },
  { kind: 'housekeeping', labelKey: 'services.hub.actions.housekeeping', icon: 'sparkles-outline' },
  { kind: 'minibar', labelKey: 'services.hub.actions.minibar', icon: 'wine-outline' },
  { kind: 'maintenance', labelKey: 'services.hub.actions.maintenance', icon: 'construct-outline' },
  { kind: 'sunbed', labelKey: 'services.hub.actions.sunbed', icon: 'sunny-outline' },
  { kind: 'activity', labelKey: 'services.hub.actions.activity', icon: 'trophy-outline' },
];
