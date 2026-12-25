import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let enabled = true;

/** Called by the app store so haptics respect the guest's preference. */
export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptics = {
  /** Light tap for chips, tabs and card presses. */
  tap(): void {
    if (!enabled || !supported) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  },
  /** Slightly stronger tap for primary buttons. */
  press(): void {
    if (!enabled || !supported) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
  },
  /** Selection change for segmented controls, filters and language switches. */
  select(): void {
    if (!enabled || !supported) return;
    void Haptics.selectionAsync().catch(() => undefined);
  },
  /** Success notification for requests, favorites and bookings. */
  success(): void {
    if (!enabled || !supported) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  },
  /** Warning / error notification. */
  warning(): void {
    if (!enabled || !supported) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
  },
};
