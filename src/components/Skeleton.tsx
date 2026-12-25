import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type DimensionValue, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, easings, gradients, radius as radiusTokens } from '@/theme';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  tone?: 'light' | 'dark';
  style?: StyleProp<ViewStyle>;
}

/**
 * Shimmering skeleton block. The highlight is a gradient translated with a
 * transform (no layout work) at a gentle pace; static when reduced motion is on.
 */
export function Skeleton({ width = '100%', height = 16, radius = radiusTokens.sm, tone = 'light', style }: SkeletonProps) {
  const reduceMotion = useReducedMotion();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(progress);
      progress.value = 0;
      return;
    }
    progress.value = 0;
    progress.value = withRepeat(withTiming(1, { duration: 1500, easing: easings.inOut }), -1, false);
    return () => cancelAnimation(progress);
  }, [progress, reduceMotion]);

  const shimmerStyle = useAnimatedStyle(() => {
    const w = measuredWidth || 120;
    return {
      transform: [{ translateX: -w + progress.value * w * 2 }],
    };
  });

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (next > 0 && Math.abs(next - measuredWidth) > 1) setMeasuredWidth(next);
  };

  return (
    <View
      onLayout={onLayout}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.base,
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: tone === 'dark' ? colors.skeletonOnDark : colors.skeletonBase,
        },
        style,
      ]}
    >
      {!reduceMotion && measuredWidth > 0 ? (
        <Animated.View style={[styles.shimmer, { width: measuredWidth }, shimmerStyle]} pointerEvents="none">
          <LinearGradient
            colors={tone === 'dark' ? gradients.skeletonDark : gradients.skeleton}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Pre-composed skeleton blocks shared by several screens. */
export function SkeletonText({ lines = 2, tone = 'light' }: { lines?: number; tone?: 'light' | 'dark' }) {
  return (
    <View style={styles.lines}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={`line-${index}`}
          tone={tone}
          height={12}
          radius={radiusTokens.xs}
          width={index === lines - 1 && lines > 1 ? '64%' : '100%'}
        />
      ))}
    </View>
  );
}

export function SkeletonCard({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <View style={[styles.card, { backgroundColor: tone === 'dark' ? colors.glassDark : colors.surface }]}>
      <Skeleton tone={tone} height={188} radius={radiusTokens.lg} />
      <View style={styles.cardBody}>
        <Skeleton tone={tone} height={10} width="32%" radius={radiusTokens.xs} />
        <Skeleton tone={tone} height={18} width="72%" radius={radiusTokens.xs} />
        <SkeletonText lines={2} tone={tone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  lines: {
    gap: 8,
  },
  card: {
    borderRadius: radiusTokens.xl,
    padding: 12,
    gap: 4,
    overflow: 'hidden',
  },
  cardBody: {
    paddingHorizontal: 8,
    paddingTop: 14,
    paddingBottom: 8,
    gap: 10,
  },
});
