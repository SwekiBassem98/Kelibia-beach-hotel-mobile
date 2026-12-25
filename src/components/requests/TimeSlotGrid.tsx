import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedList } from '@/components/AnimatedList';
import { AppText } from '@/components/AppText';
import { haptics } from '@/lib/haptics';
import { colors, motion, radius, spacing } from '@/theme';

export interface TimeSlot {
  value: string;
  label?: string;
  disabled?: boolean;
}

export interface TimeSlotGridProps {
  slots: TimeSlot[];
  selected: string | null;
  onSelect: (value: string) => void;
  /** Changing this key (date, venue, treatment…) replays the staggered entrance. */
  animationKey: string;
  emptyLabel?: string;
  columns?: number;
}

/** Staggered grid of time slots with animated selection and disabled past slots. */
export function TimeSlotGrid({
  slots,
  selected,
  onSelect,
  animationKey,
  emptyLabel,
  columns = 3,
}: TimeSlotGridProps) {
  const { width } = useWindowDimensions();
  const gap = spacing.sm;
  const available = Math.min(width, 640) - spacing.xl * 2;
  const slotWidth = Math.floor((available - gap * (columns - 1)) / columns);

  if (slots.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="time-outline" size={18} color={colors.textMuted} />
        <AppText variant="body" color={colors.textSecondary} style={styles.emptyText}>
          {emptyLabel}
        </AppText>
      </View>
    );
  }

  return (
    <AnimatedList
      key={animationKey}
      data={slots}
      keyExtractor={(slot) => slot.value}
      initialDelay={30}
      stagger={24}
      style={styles.grid}
      itemStyle={{ width: slotWidth }}
      renderItem={(slot) => (
        <SlotButton
          slot={slot}
          selected={selected === slot.value}
          onPress={() => {
            if (slot.disabled) return;
            haptics.select();
            onSelect(slot.value);
          }}
        />
      )}
    />
  );
}

function SlotButton({ slot, selected, onPress }: { slot: TimeSlot; selected: boolean; onPress: () => void }) {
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
    transform: [{ scale: (1 - pressed.value * 0.05) * (1 + progress.value * 0.02) }],
  }));

  const labelColor = slot.disabled ? colors.textFaint : selected ? colors.textOnDark : colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={slot.disabled}
      onPressIn={() => {
        pressed.value = reduceMotion ? 0.5 : withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = reduceMotion ? 0 : withSpring(0, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: slot.disabled }}
      accessibilityLabel={slot.label ?? slot.value}
      style={slot.disabled && styles.disabledPressable}
    >
      <Animated.View style={[styles.slot, animatedStyle]}>
        {selected ? <Ionicons name="checkmark" size={14} color={colors.gold300} /> : null}
        <AppText variant="label" color={labelColor} numberOfLines={1}>
          {slot.label ?? slot.value}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  slot: {
    height: 46,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  disabledPressable: {
    opacity: 0.42,
  },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  emptyText: {
    flex: 1,
  },
});
