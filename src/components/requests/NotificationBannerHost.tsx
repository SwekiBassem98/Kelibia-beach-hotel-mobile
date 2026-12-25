import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/AppText';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { getRequestPresentation } from '@/lib/requestPresentation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, durations, easings, motion, radius, shadows, spacing } from '@/theme';
import type { RequestBanner, RequestRecord, RequestStatus } from '@/types/requests';

const BANNER_VISIBLE_MS = 4600;

const STATUS_META: Record<RequestStatus, { icon: 'notifications-outline' | 'hourglass-outline' | 'checkmark-circle'; tint: string }> = {
  received: { icon: 'notifications-outline', tint: colors.gold300 },
  in_progress: { icon: 'hourglass-outline', tint: colors.gold300 },
  done: { icon: 'checkmark-circle', tint: colors.success },
};

/**
 * Guest-facing in-app notification banner. Status changes pushed by the staff
 * dashboard or demo mode surface here with a spring entrance, haptic feedback,
 * auto-dismiss and a shortcut to My Requests.
 */
export function NotificationBannerHost() {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  const banner = useRequestStore((state) => state.banners[0] ?? null);
  const request = useRequestStore((state) =>
    banner ? state.requests.find((item) => item.id === banner.requestId) : undefined,
  );
  const dismissBanner = useRequestStore((state) => state.dismissBanner);

  const progress = useSharedValue(0);
  const currentId = banner?.id ?? null;

  /* eslint-disable react-hooks/immutability -- Reanimated shared values are mutable by design; the banner progress is animated from the auto-dismiss timer and the close action. */
  const hide = useCallback(
    (id: string) => {
      if (reduceMotion) {
        dismissBanner(id);
        return;
      }
      progress.value = withTiming(0, { duration: durations.fast, easing: easings.in }, (finished) => {
        if (finished) scheduleOnRN(dismissBanner, id);
      });
    },
    [dismissBanner, progress, reduceMotion],
  );

  useEffect(() => {
    if (!currentId) return;
    const entering = useRequestStore.getState().banners.find((item) => item.id === currentId);
    if (entering) {
      if (entering.status === 'done') haptics.success();
      else haptics.press();
    }
    progress.value = reduceMotion ? 1 : 0;
    if (!reduceMotion) {
      progress.value = withSpring(1, motion.springs.smooth);
    }
    const timer = setTimeout(() => hide(currentId), BANNER_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [currentId, hide, progress, reduceMotion]);
  /* eslint-enable react-hooks/immutability */

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: -46 + progress.value * 46 }, { scale: 0.97 + progress.value * 0.03 }],
  }));

  if (!banner) return null;

  const content = getBannerContent(banner, request, t);
  const meta = STATUS_META[banner.status];

  const openRequests = () => {
    hide(banner.id);
    if (pathname !== '/requests') router.push('/requests');
  };

  return (
    <View pointerEvents="box-none" style={[styles.host, { top: insets.top + spacing.sm }]}>
      <Animated.View style={[styles.banner, shadows.floating, animatedStyle]} accessibilityLiveRegion="polite">
        <Pressable
          onPress={openRequests}
          accessibilityRole="button"
          accessibilityLabel={`${content.title}. ${content.message}`}
          style={styles.main}
        >
          <View style={styles.iconWrap}>
            <Ionicons name={meta.icon} size={20} color={meta.tint} />
          </View>
          <View style={styles.textCol}>
            <AppText variant="subtitle" color={colors.textOnDark} numberOfLines={2}>
              {content.title}
            </AppText>
            <AppText variant="caption" color={colors.textOnDarkMuted} numberOfLines={2}>
              {content.message}
            </AppText>
            <AppText variant="overline" color={colors.gold300} style={styles.viewHint}>
              {t('requests.banner.view')}
            </AppText>
          </View>
        </Pressable>
        <Pressable
          onPress={() => hide(banner.id)}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          hitSlop={10}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
        >
          <Ionicons name="close" size={17} color={colors.textOnDarkMuted} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

function getBannerContent(
  banner: RequestBanner,
  request: RequestRecord | undefined,
  t: ReturnType<typeof useT>,
): { title: string; message: string } {
  if (banner.status === 'done') {
    return {
      title: t('requests.banner.doneTitle', { code: banner.code }),
      message: t('requests.banner.doneMessage'),
    };
  }
  if (banner.status === 'in_progress') {
    const team = request ? getRequestPresentation(request).typeLabel : '';
    return {
      title: t('requests.banner.in_progressTitle', { code: banner.code }),
      message: t('requests.banner.in_progressMessage', { team }),
    };
  }
  return {
    title: t('requests.banner.receivedTitle', { code: banner.code }),
    message: t('requests.banner.receivedMessage'),
  };
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 2000,
    elevation: 40,
    alignItems: 'center',
  },
  banner: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.navy900,
    borderWidth: 1,
    borderColor: colors.gold500,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy800,
    borderWidth: 1,
    borderColor: colors.borderOnDark,
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  viewHint: {
    marginTop: 4,
    fontSize: 10,
  },
  close: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassDark,
  },
  pressed: {
    opacity: 0.65,
  },
});
