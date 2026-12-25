import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { useT } from '@/i18n';
import { colors, gradients, motion, radius, shadows, spacing } from '@/theme';

export interface FlowCartBarProps {
  count: number;
  totalTnd: number;
  label: string;
  emptyLabel: string;
}

/**
 * Animated cart summary for minibar & room service: the cart icon and the TND total
 * pop on every change, and the bar turns navy/gold as soon as something is added.
 */
export function FlowCartBar({ count, totalTnd, label, emptyLabel }: FlowCartBarProps) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const iconScale = useSharedValue(1);
  const totalScale = useSharedValue(1);
  const filled = count > 0;
  const totalText = t('flows.tnd', { amount: totalTnd });

  useEffect(() => {
    if (reduceMotion || count === 0) return;
    iconScale.value = withSequence(withSpring(1.24, motion.springs.bouncy), withSpring(1, motion.springs.smooth));
    totalScale.value = withSequence(withSpring(1.14, motion.springs.smooth), withSpring(1, motion.springs.smooth));
  }, [count, iconScale, reduceMotion, totalScale, totalTnd]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));
  const totalStyle = useAnimatedStyle(() => ({ transform: [{ scale: totalScale.value }] }));

  return (
    <View
      style={[styles.shell, shadows.soft, !filled && styles.shellEmpty]}
      accessible
      accessibilityLabel={`${label}. ${filled ? totalText : emptyLabel}`}
      accessibilityLiveRegion="polite"
    >
      {filled ? (
        <LinearGradient
          colors={gradients.buttonNavy}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <Animated.View style={[styles.iconWrap, filled && styles.iconWrapFilled, iconStyle]}>
        <Ionicons name="cart-outline" size={21} color={filled ? colors.gold300 : colors.textMuted} />
        {filled ? (
          <View style={styles.badge}>
            <AppText variant="captionMedium" color={colors.textOnGold} style={styles.badgeText}>
              {count}
            </AppText>
          </View>
        ) : null}
      </Animated.View>
      <View style={styles.textCol}>
        <AppText variant="captionMedium" color={filled ? colors.gold300 : colors.textMuted} numberOfLines={1}>
          {label}
        </AppText>
        {filled ? (
          <Animated.View style={totalStyle}>
            <AppText variant="h3" color={colors.textOnDark} accessibilityLiveRegion="polite">
              {totalText}
            </AppText>
          </Animated.View>
        ) : (
          <AppText variant="caption" color={colors.textMuted} numberOfLines={2}>
            {emptyLabel}
          </AppText>
        )}
      </View>
      {filled ? (
        <View style={styles.countPill}>
          <AppText variant="captionMedium" color={colors.textOnDark} numberOfLines={1}>
            {t('requests.itemsCount', { count })}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 68,
    padding: spacing.md,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.primary,
  },
  shellEmpty: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconWrap: {
    width: 42,
    height: 42,
    flexShrink: 0,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  iconWrapFilled: {
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 19,
    height: 19,
    paddingHorizontal: 4,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  badgeText: {
    fontSize: 10.5,
    lineHeight: 14,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  countPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
    flexShrink: 0,
  },
});
