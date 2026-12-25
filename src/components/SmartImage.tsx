import { useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageResizeMode,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { FadeOut, useReducedMotion } from 'react-native-reanimated';

import { colors, durations, radius as radiusTokens } from '@/theme';

import { Skeleton } from './Skeleton';

export interface SmartImageProps {
  source: ImageSourcePropType;
  fallback?: ImageSourcePropType;
  /** Style applied to the frame: size, flex, borderRadius, etc. */
  style?: StyleProp<ViewStyle>;
  resizeMode?: ImageResizeMode;
  /** Show the shimmering skeleton while loading (disable for logos). */
  placeholder?: boolean;
  tone?: 'light' | 'dark';
  accessibilityLabel?: string;
  testID?: string;
}

/**
 * Local image with a skeleton while decoding and a soft cross-fade once loaded.
 * The fade is a Reanimated exiting animation on the skeleton overlay, so it runs
 * on the UI thread with zero JS-driven opacity work. Load state is keyed by the
 * source value, so swapping images shows the placeholder again automatically.
 * If an asset fails, it swaps to the Mediterranean fallback instead of breaking
 * the layout.
 */
export function SmartImage({
  source,
  fallback,
  style,
  resizeMode = 'cover',
  placeholder = true,
  tone = 'light',
  accessibilityLabel,
  testID,
}: SmartImageProps) {
  const reduceMotion = useReducedMotion();
  const [loadedSource, setLoadedSource] = useState<ImageSourcePropType | null>(null);
  const [failedSource, setFailedSource] = useState<ImageSourcePropType | null>(null);

  const failed = failedSource === source;
  const resolvedSource = failed && fallback ? fallback : source;
  const loaded = loadedSource === resolvedSource;
  const showPlaceholder = placeholder && !loaded;

  const handleLoad = () => {
    setLoadedSource(resolvedSource);
  };

  const handleError = () => {
    if (!failed && fallback) {
      setFailedSource(source);
      return;
    }
    setLoadedSource(resolvedSource);
  };

  return (
    <View style={[styles.frame, style]}>
      <Image
        source={resolvedSource}
        resizeMode={resizeMode}
        accessible={Boolean(accessibilityLabel)}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        onLoad={handleLoad}
        onError={handleError}
        fadeDuration={0}
        style={[StyleSheet.absoluteFill, styles.image]}
      />
      {showPlaceholder ? (
        <Animated.View
          pointerEvents="none"
          exiting={reduceMotion ? undefined : FadeOut.duration(durations.slow)}
          style={StyleSheet.absoluteFill}
        >
          <Skeleton style={StyleSheet.absoluteFill} radius={0} tone={tone} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
  },
  frame: {
    overflow: 'hidden',
    backgroundColor: colors.skeletonBase,
    borderRadius: radiusTokens.lg,
  },
});
