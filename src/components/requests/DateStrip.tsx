import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import type { DateOption } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { colors, motion, radius, spacing } from '@/theme';

export interface DateStripProps {
  dates: DateOption[];
  selected: string | null;
  onSelect: (dateKey: string) => void;
  /** Optional accessible label for the strip. */
  accessibilityLabel?: string;
}

/** Horizontally scrolling 14-day picker with spring-animated pills. */
export function DateStrip({ dates, selected, onSelect, accessibilityLabel }: DateStripProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      accessibilityLabel={accessibilityLabel}
    >
      {dates.map((date) => (
        <DatePill key={date.key} date={date} selected={selected === date.key} onPress={() => onSelect(date.key)} />
      ))}
    </ScrollView>
  );
}

function DatePill({ date, selected, onPress }: { date: DateOption; selected: boolean; onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(selected ? 1 : 0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    progress.value = reduceMotion
      ? selected
        ? 1
        : 0
      : withSpring(selected ? 1 : 0, motion.springs.snappy);
  }, [progress, reduceMotion, selected]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.surface, colors.primary]),
    borderColor: interpolateColor(progress.value, [0, 1], [colors.border, colors.primary]),
    transform: [{ scale: (1 - pressed.value * 0.05) * (1 + progress.value * 0.03) }],
  }));

  return (
    <Pressable
      onPress={() => {
        if (selected) return;
        haptics.select();
        onPress();
      }}
      onPressIn={() => {
        pressed.value = reduceMotion ? 0.6 : withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = reduceMotion ? 0 : withSpring(0, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${date.weekday} ${date.day} ${date.month}`}
    >
      <Animated.View style={[styles.pill, animatedStyle]}>
        <AppText variant="captionMedium" color={selected ? colors.gold300 : colors.textMuted} style={styles.weekday} numberOfLines={1}>
          {date.weekday}
        </AppText>
        <AppText variant="h3" color={selected ? colors.textOnDark : colors.textPrimary}>
          {date.day}
        </AppText>
        <AppText variant="caption" color={selected ? colors.textOnDarkMuted : colors.textMuted} numberOfLines={1}>
          {date.month}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingRight: spacing.xs,
  },
  pill: {
    width: 66,
    minHeight: 86,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: 4,
  },
  weekday: {
    fontSize: 11,
    lineHeight: 15,
  },
});
