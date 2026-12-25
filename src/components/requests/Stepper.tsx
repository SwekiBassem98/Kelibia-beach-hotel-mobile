import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { clamp } from '@/lib/validation';
import { colors, motion, spacing } from '@/theme';

export interface StepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Used to build accessible labels, e.g. "guests". */
  label: string;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

/** Quantity stepper with spring "pop" on the number and selection haptics. */
export function Stepper({ value, min, max, onChange, label, size = 'md', style }: StepperProps) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const pop = useSharedValue(1);
  const isSmall = size === 'sm';
  const buttonSize = isSmall ? 32 : 40;

  useEffect(() => {
    if (reduceMotion) {
      pop.value = 1;
      return;
    }
    pop.value = withSequence(withSpring(1.22, motion.springs.bouncy), withSpring(1, motion.springs.smooth));
  }, [pop, reduceMotion, value]);

  const valueStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pop.value }],
  }));

  const step = (delta: number) => {
    const next = clamp(value + delta, min, max);
    if (next === value) return;
    haptics.select();
    onChange(next);
  };

  const canDecrease = value > min;
  const canIncrease = value < max;

  return (
    <View style={[styles.row, style]}>
      <Pressable
        onPress={() => step(-1)}
        disabled={!canDecrease}
        accessibilityRole="button"
        accessibilityLabel={t('flows.decrease', { label })}
        accessibilityState={{ disabled: !canDecrease }}
        hitSlop={6}
        style={[styles.button, { width: buttonSize, height: buttonSize, borderRadius: buttonSize / 2 }, !canDecrease && styles.disabled]}
      >
        <Ionicons name="remove" size={isSmall ? 16 : 19} color={colors.textPrimary} />
      </Pressable>
      <Animated.View style={[styles.valueWrap, valueStyle]}>
        <AppText variant={isSmall ? 'title' : 'h3'} style={styles.value} accessibilityLiveRegion="polite">
          {value}
        </AppText>
      </Animated.View>
      <Pressable
        onPress={() => step(1)}
        disabled={!canIncrease}
        accessibilityRole="button"
        accessibilityLabel={t('flows.increase', { label })}
        accessibilityState={{ disabled: !canIncrease }}
        hitSlop={6}
        style={[
          styles.button,
          styles.buttonPrimary,
          { width: buttonSize, height: buttonSize, borderRadius: buttonSize / 2 },
          !canIncrease && styles.disabled,
        ]}
      >
        <Ionicons name="add" size={isSmall ? 16 : 19} color={colors.gold300} />
      </Pressable>
    </View>
  );
}


const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  disabled: {
    opacity: 0.35,
  },
  valueWrap: {
    minWidth: 34,
    alignItems: 'center',
  },
  value: {
    textAlign: 'center',
  },
});
