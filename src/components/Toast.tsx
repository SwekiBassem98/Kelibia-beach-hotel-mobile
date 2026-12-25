import { Ionicons } from '@expo/vector-icons';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { haptics } from '@/lib/haptics';
import { colors, durations, easings, motion, radius, shadows, spacing, type IconName } from '@/theme';

import { AppText } from './AppText';
import { SuccessLottie } from './SuccessLottie';

export type ToastTone = 'success' | 'info' | 'warning';

export interface ToastOptions {
  title: string;
  message?: string;
  tone?: ToastTone;
}

interface ToastContextValue {
  show: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

interface ToastState extends ToastOptions {
  id: number;
}

const TONE_META: Record<ToastTone, { icon: IconName; tint: string; bg: string }> = {
  success: { icon: 'checkmark', tint: colors.gold300, bg: colors.navy800 },
  info: { icon: 'sparkles', tint: colors.teal300, bg: colors.navy800 },
  warning: { icon: 'alert', tint: colors.gold300, bg: colors.navy800 },
};

const TOAST_DURATION = 3200;

/** App-wide toast host. Shows a floating glass-style pill at the top of the screen. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [toast, setToast] = useState<ToastState | null>(null);
  const progress = useSharedValue(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((options: ToastOptions) => {
    const tone = options.tone ?? 'success';
    if (tone === 'success') haptics.success();
    else if (tone === 'warning') haptics.warning();
    else haptics.tap();
    setToast({ ...options, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    if (hideTimer.current) clearTimeout(hideTimer.current);
    progress.value = reduceMotion ? 1 : 0;
    if (!reduceMotion) {
      progress.value = withSpring(1, motion.springs.smooth);
    }
    hideTimer.current = setTimeout(() => {
      if (reduceMotion) {
        setToast(null);
        return;
      }
      progress.value = withTiming(0, { duration: durations.fast, easing: easings.in }, (finished) => {
        if (finished) scheduleOnRN(setToast, null);
      });
    }, TOAST_DURATION);
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [toast, progress, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: -36 + progress.value * 36 }, { scale: 0.96 + progress.value * 0.04 }],
  }));

  const value = useMemo(() => ({ show }), [show]);
  const meta = TONE_META[toast?.tone ?? 'success'];

  return (
    <ToastContext.Provider value={value}>
      <View style={styles.root}>
        {children}
        <View pointerEvents="box-none" style={[styles.host, { top: insets.top + spacing.sm }]}>
          {toast ? (
            <Animated.View
              accessibilityLiveRegion="polite"
              accessibilityRole="alert"
              style={[styles.toast, shadows.floating, animatedStyle]}
            >
              <View style={[styles.iconWrap, { backgroundColor: meta.bg }]}>
                {toast.tone === 'success' ? (
                  <SuccessLottie size={24} />
                ) : (
                  <Ionicons name={meta.icon} size={17} color={meta.tint} />
                )}
              </View>
              <View style={styles.textCol}>
                <AppText variant="subtitle" color={colors.textOnDark} numberOfLines={2}>
                  {toast.title}
                </AppText>
                {toast.message ? (
                  <AppText variant="caption" color={colors.textOnDarkMuted} numberOfLines={3}>
                    {toast.message}
                  </AppText>
                ) : null}
              </View>
            </Animated.View>
          ) : null}
        </View>
      </View>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  host: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 1000,
    elevation: 30,
    alignItems: 'center',
  },
  toast: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.navy900,
    borderWidth: 1,
    borderColor: colors.borderOnDark,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderOnDark,
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
});
