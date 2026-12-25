import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { colors, durations, easings, radius, spacing, type IconName } from '@/theme';

import { AppText } from './AppText';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  tone?: 'light' | 'dark';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Filter / category chip. Selection cross-fades the fill on the UI thread and
 * gently springs the scale; a selection haptic confirms the change.
 */
export function Chip({ label, selected = false, onPress, icon, tone = 'light', style, accessibilityLabel }: ChipProps) {
  const progress = useSharedValue(selected ? 1 : 0);
  const pressed = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const isDark = tone === 'dark';

  useEffect(() => {
    progress.value = reduceMotion
      ? selected
        ? 1
        : 0
      : withTiming(selected ? 1 : 0, { duration: durations.fast, easing: easings.standard });
  }, [progress, reduceMotion, selected]);

  const unselectedBg = isDark ? colors.glassDark : colors.surface;
  const unselectedBorder = isDark ? colors.glassBorderDark : colors.border;
  const selectedBg = isDark ? colors.accent : colors.primary;
  const selectedBorder = isDark ? colors.accent : colors.primary;

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [unselectedBg, selectedBg]),
    borderColor: interpolateColor(progress.value, [0, 1], [unselectedBorder, selectedBorder]),
    transform: [{ scale: (1 - pressed.value * 0.04) * (1 + progress.value * 0.015) }],
  }));

  const selectedText = isDark ? colors.textOnGold : colors.textOnDark;
  const unselectedText = isDark ? colors.textOnDark : colors.textSecondary;
  const textColor = selected ? selectedText : unselectedText;
  const iconColor = selected ? (isDark ? colors.textOnGold : colors.gold300) : isDark ? colors.textOnDarkMuted : colors.textMuted;

  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress?.();
      }}
      onPressIn={() => {
        pressed.value = reduceMotion ? 1 : withSpring(1, { damping: 18, stiffness: 320, mass: 0.7 });
      }}
      onPressOut={() => {
        pressed.value = reduceMotion ? 0 : withSpring(0, { damping: 18, stiffness: 320, mass: 0.7 });
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={4}
      style={style}
    >
      <Animated.View style={[styles.chip, animatedStyle]}>
        {icon ? <Ionicons name={icon} size={15} color={iconColor} /> : null}
        <AppText
          variant="label"
          color={textColor}
          numberOfLines={1}
          maxFontSizeMultiplier={1.5}
          style={styles.label}
        >
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    gap: 6,
  },
  label: {
    flexShrink: 1,
  },
});
