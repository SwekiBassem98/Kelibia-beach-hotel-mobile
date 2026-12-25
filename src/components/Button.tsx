import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { colors, gradients, radius, shadows, spacing, typography, type GradientName, type IconName } from '@/theme';

import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'gold' | 'secondary' | 'ghost' | 'glass' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  /** Haptic fired on press-in; "none" disables it. Defaults to a light tap. */
  haptic?: 'tap' | 'press' | 'none';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

interface VariantStyle {
  text: string;
  icon: string;
  background: string;
  border: string;
  gradient?: GradientName;
  shadow: ViewStyle;
}

const VARIANTS: Record<ButtonVariant, VariantStyle> = {
  primary: {
    text: colors.textOnDark,
    icon: colors.gold300,
    background: colors.primary,
    border: colors.transparent,
    gradient: 'buttonNavy',
    shadow: shadows.soft,
  },
  gold: {
    text: colors.textOnGold,
    icon: colors.textOnGold,
    background: colors.accent,
    border: colors.transparent,
    gradient: 'buttonGold',
    shadow: shadows.gold,
  },
  secondary: {
    text: colors.textPrimary,
    icon: colors.accentStrong,
    background: colors.surface,
    border: colors.borderStrong,
    shadow: shadows.soft,
  },
  ghost: {
    text: colors.textPrimary,
    icon: colors.accentStrong,
    background: colors.transparent,
    border: colors.transparent,
    shadow: shadows.none,
  },
  glass: {
    text: colors.textOnDark,
    icon: colors.gold300,
    background: colors.glassDark,
    border: colors.glassBorderDark,
    shadow: shadows.none,
  },
  danger: {
    text: colors.danger,
    icon: colors.danger,
    background: colors.dangerSoft,
    border: colors.transparent,
    shadow: shadows.none,
  },
};

const SIZES: Record<ButtonSize, { paddingH: number; minHeight: number; gap: number; icon: number; text: object }> = {
  sm: { paddingH: spacing.lg, minHeight: 42, gap: spacing.sm - 2, icon: 16, text: { fontSize: 13, lineHeight: 18 } },
  md: { paddingH: spacing.xl, minHeight: 52, gap: spacing.sm, icon: 18, text: {} },
  lg: { paddingH: spacing['2xl'], minHeight: 58, gap: spacing.sm + 2, icon: 20, text: { fontSize: 16, lineHeight: 22 } },
};

/**
 * Tactile button with spring press feedback, optional gradient fill and haptics.
 * Uses minHeight (never a fixed height) so labels wrap gracefully with large text.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  fullWidth = false,
  disabled = false,
  loading = false,
  haptic = 'tap',
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const palette = VARIANTS[variant];
  const metrics = SIZES[size];
  const pressed = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const inactive = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.035 }],
    opacity: disabled ? 0.5 : 1 - pressed.value * 0.06,
  }));

  const handlePressIn = () => {
    pressed.value = reduceMotion ? 1 : withSpring(1, { damping: 18, stiffness: 320, mass: 0.7 });
    if (haptic === 'press') haptics.press();
    else if (haptic === 'tap') haptics.tap();
  };

  const handlePressOut = () => {
    pressed.value = reduceMotion ? 0 : withSpring(0, { damping: 18, stiffness: 320, mass: 0.7 });
  };

  const content = loading ? (
    <ActivityIndicator size="small" color={palette.icon} />
  ) : (
    <>
      {icon && iconPosition === 'left' ? <Ionicons name={icon} size={metrics.icon} color={palette.icon} /> : null}
      <AppText
        variant="button"
        color={palette.text}
        style={[metrics.text, styles.label]}
        maxFontSizeMultiplier={1.6}
      >
        {label}
      </AppText>
      {icon && iconPosition === 'right' ? <Ionicons name={icon} size={metrics.icon} color={palette.icon} /> : null}
    </>
  );

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      testID={testID}
      style={fullWidth ? styles.fullWidth : styles.selfStart}
    >
      <Animated.View style={[styles.shadowWrap, palette.shadow, style, animatedStyle]}>
        <View
          style={[
            styles.inner,
            {
              paddingHorizontal: metrics.paddingH,
              minHeight: metrics.minHeight,
              gap: metrics.gap,
              backgroundColor: palette.background,
              borderColor: palette.border,
              borderWidth: variant === 'secondary' || variant === 'glass' ? 1 : 0,
            },
          ]}
        >
          {palette.gradient ? (
            <LinearGradient
              colors={gradients[palette.gradient]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          ) : null}
          {content}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    alignSelf: 'stretch',
  },
  selfStart: {
    alignSelf: 'center',
  },
  shadowWrap: {
    borderRadius: radius.pill,
  },
  inner: {
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  label: {
    ...typography.button,
    flexShrink: 1,
    textAlign: 'center',
  },
});
