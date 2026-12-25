import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion } from '@/theme';

export interface SuccessLottieProps {
  size?: number;
}

/**
 * Web twin of the Lottie success tick (lottie-react-native's web build needs an
 * extra optional runtime, so web gets a matching Reanimated ring + checkmark).
 */
export function SuccessLottie({ size = 24 }: SuccessLottieProps) {
  const reduceMotion = useReducedMotion();
  const checkScale = useSharedValue(reduceMotion ? 1 : 0);
  const ring = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      checkScale.value = 1;
      ring.value = 1;
      return;
    }
    checkScale.value = withDelay(
      120,
      withSequence(withSpring(1.2, motion.springs.bouncy), withSpring(1, motion.springs.smooth)),
    );
    ring.value = withDelay(40, withTiming(1, { duration: 420 }));
  }, [checkScale, reduceMotion, ring]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value * 0.9,
    transform: [{ scale: 0.55 + ring.value * 0.45 }],
  }));
  const checkStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, checkScale.value),
    transform: [{ scale: checkScale.value }],
  }));

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ring,
          { width: size, height: size, borderRadius: size / 2, borderColor: colors.gold500 },
          ringStyle,
        ]}
      />
      <Animated.View style={checkStyle}>
        <Ionicons name="checkmark" size={size * 0.62} color={colors.gold300} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
  },
});
