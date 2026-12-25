import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';
import { colors, spacing } from '@/theme';

import { AppText } from './AppText';

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'light' | 'dark';
  style?: StyleProp<ViewStyle>;
}

/** Editorial section heading with an optional "See all" action. */
export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  onAction,
  tone = 'light',
  style,
}: SectionHeaderProps) {
  const isDark = tone === 'dark';
  const titleColor = isDark ? colors.textOnDark : colors.textPrimary;
  const subtitleColor = isDark ? colors.textOnDarkMuted : colors.textSecondary;
  const eyebrowColor = isDark ? colors.gold300 : colors.accentStrong;

  return (
    <View style={[styles.row, style]}>
      <View style={styles.textCol}>
        {eyebrow ? (
          <AppText variant="overline" color={eyebrowColor} style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="h2" color={titleColor}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="body" color={subtitleColor} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={() => {
            haptics.tap();
            onAction();
          }}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={10}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <AppText variant="label" color={isDark ? colors.gold300 : colors.accentStrong} numberOfLines={1} maxFontSizeMultiplier={1.4}>
            {actionLabel}
          </AppText>
          <Ionicons name="arrow-forward" size={15} color={isDark ? colors.gold300 : colors.accentStrong} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  textCol: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    marginBottom: 2,
  },
  subtitle: {
    marginTop: 2,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.xs,
    paddingLeft: spacing.sm,
    flexShrink: 0,
    maxWidth: '42%',
  },
  actionPressed: {
    opacity: 0.6,
  },
});
