import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius as radiusTokens, spacing } from '@/theme';

export interface GlassCardProps {
  children: ReactNode;
  tone?: 'light' | 'dark';
  intensity?: number;
  padding?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Frosted-glass surface built on expo-blur. A translucent tint sits underneath the
 * blur so content stays readable on Android and web where blur support varies.
 */
export function GlassCard({
  children,
  tone = 'light',
  intensity = 42,
  padding = spacing.lg,
  borderRadius = radiusTokens.xl,
  style,
  accessibilityLabel,
}: GlassCardProps) {
  const isDark = tone === 'dark';

  return (
    <View
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.shell,
        {
          borderRadius,
          borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
          backgroundColor: isDark ? colors.glassDarkStrong : colors.glassLightStrong,
        },
        style,
      ]}
    >
      <BlurView
        intensity={intensity}
        tint={isDark ? 'dark' : 'light'}
        blurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={{ padding }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    overflow: 'hidden',
    borderWidth: 1,
  },
});
