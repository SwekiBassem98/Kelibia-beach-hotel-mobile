import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { colors, gradients, motion, radius, shadows, spacing } from '@/theme';

import { AppText } from './AppText';
import { SmartImage } from './SmartImage';

export interface CardProps {
  image: React.ComponentProps<typeof SmartImage>['source'];
  title: string;
  subtitle?: string;
  eyebrow?: string;
  /** Badge rendered at the top-left of the image. */
  badge?: ReactNode;
  /** Action rendered at the top-right (e.g. favorite button). */
  topRight?: ReactNode;
  /** Price or meta rendered at the bottom-right. */
  bottomRight?: ReactNode;
  /** Fixed card height; default 240. */
  height?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  scrim?: 'default' | 'soft';
  borderRadius?: number;
  children?: ReactNode;
}

/**
 * Editorial image card: photo, legible gradient overlay and overlaid title.
 * Pressing gives spring scale feedback + a light haptic; reduced-motion users
 * still get the press state because the spring is visual-only.
 */
export function Card({
  image,
  title,
  subtitle,
  eyebrow,
  badge,
  topRight,
  bottomRight,
  height = 240,
  onPress,
  style,
  accessibilityLabel,
  scrim = 'default',
  borderRadius = radius.xl,
  children,
}: CardProps) {
  const pressed = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.022 }],
  }));

  const handlePressIn = () => {
    pressed.value = reduceMotion ? 1 : withSpring(1, motion.springs.press);
  };
  const handlePressOut = () => {
    pressed.value = reduceMotion ? 0 : withSpring(0, motion.springs.press);
  };

  return (
    <Animated.View style={[styles.shell, shadows.card, { borderRadius }, style, animatedStyle]}>
      <Pressable
        onPress={
          onPress
            ? () => {
                haptics.tap();
                onPress();
              }
            : undefined
        }
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={accessibilityLabel ?? (subtitle ? `${title}. ${subtitle}` : title)}
        style={[styles.pressable, { height, borderRadius }]}
      >
        <SmartImage source={image} style={[StyleSheet.absoluteFill, styles.image]} resizeMode="cover" />
        <LinearGradient
          colors={scrim === 'soft' ? gradients.cardScrimSoft : gradients.cardScrim}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.content}>
          {eyebrow ? (
            <AppText variant="overline" color={colors.gold300} maxFontSizeMultiplier={1.35} numberOfLines={1}>
              {eyebrow}
            </AppText>
          ) : null}
          <AppText variant="h3" color={colors.textOnDark} maxFontSizeMultiplier={1.35} numberOfLines={2}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText
              variant="caption"
              color={colors.textOnDarkMuted}
              maxFontSizeMultiplier={1.35}
              numberOfLines={2}
              style={styles.subtitle}
            >
              {subtitle}
            </AppText>
          ) : null}
          {children}
        </View>
        {bottomRight ? <View style={styles.bottomRight} pointerEvents="none">{bottomRight}</View> : null}
      </Pressable>
      {badge ? <View style={styles.badge} pointerEvents="none">{badge}</View> : null}
      {topRight ? <View style={styles.topRight}>{topRight}</View> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: colors.surfaceNavy,
    position: 'relative',
  },
  pressable: {
    overflow: 'hidden',
    backgroundColor: colors.surfaceNavy,
  },
  image: {
    borderRadius: 0,
  },
  badge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
  },
  topRight: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
    paddingBottom: spacing.lg + 2,
    paddingRight: spacing['3xl'],
    gap: 4,
  },
  subtitle: {
    marginTop: 2,
  },
  bottomRight: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    alignItems: 'flex-end',
  },
});
