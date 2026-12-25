import { memo, useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/theme';

type Direction = 'up' | 'down' | 'left' | 'right' | 'fade';

export interface RevealProps {
  children: ReactNode;
  /** Milliseconds to wait before entering. */
  delay?: number;
  /** Distance travelled while fading in. */
  offset?: number;
  direction?: Direction;
  /** Use a calm timing curve instead of the default gentle spring. */
  timing?: boolean;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Designed entrance animation (fade + short rise/glide) that runs entirely on the
 * UI thread and turns into a plain fade when the device asks for reduced motion.
 */
export const Reveal = memo(function Reveal({
  children,
  delay = 0,
  offset = motion.entranceOffset,
  direction = 'up',
  timing = false,
  duration = motion.durations.slow,
  style,
}: RevealProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    progress.value = withDelay(
      delay,
      timing
        ? withTiming(1, { duration, easing: motion.easings.emphasized })
        : withSpring(1, motion.springs.gentle),
    );
  }, [delay, direction, duration, offset, progress, reduceMotion, timing]);

  const animatedStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const shift = (1 - p) * offset;
    const transform =
      direction === 'up'
        ? [{ translateY: shift }]
        : direction === 'down'
          ? [{ translateY: -shift }]
          : direction === 'left'
            ? [{ translateX: shift }]
            : direction === 'right'
              ? [{ translateX: -shift }]
              : [];

    return {
      opacity: p,
      transform,
    };
  });

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
});
