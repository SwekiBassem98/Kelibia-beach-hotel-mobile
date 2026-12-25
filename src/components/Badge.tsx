import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useT } from '@/i18n';
import { getOpenState } from '@/lib/time';
import { colors, radius, spacing, type IconName } from '@/theme';
import type { TimeRange } from '@/types/content';

import { AppText } from './AppText';

export type BadgeTone = 'open' | 'closed' | 'neutral' | 'gold' | 'teal' | 'dark' | 'light' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
  /** Shows a leading status dot instead of an icon. */
  dot?: boolean;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
  maxFontSizeMultiplier?: number;
}

const TONES: Record<BadgeTone, { bg: string; fg: string; dot: string; border: string }> = {
  open: { bg: colors.successSoft, fg: colors.success, dot: colors.success, border: colors.transparent },
  closed: { bg: colors.surface, fg: colors.textSecondary, dot: colors.danger, border: colors.border },
  neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary, dot: colors.textMuted, border: colors.transparent },
  gold: { bg: colors.accent, fg: colors.textOnGold, dot: colors.textOnGold, border: colors.transparent },
  teal: { bg: colors.tealSoft, fg: colors.tealStrong, dot: colors.tealStrong, border: colors.transparent },
  dark: { bg: colors.glassDarkStrong, fg: colors.textOnDark, dot: colors.gold300, border: colors.glassBorderDark },
  light: { bg: colors.glassLightStrong, fg: colors.textPrimary, dot: colors.success, border: colors.glassBorderLight },
  danger: { bg: colors.dangerSoft, fg: colors.danger, dot: colors.danger, border: colors.transparent },
};

/** Compact pill badge for statuses, labels and costs. */
export function Badge({
  label,
  tone = 'neutral',
  icon,
  dot = false,
  size = 'sm',
  style,
  maxFontSizeMultiplier = 1.4,
}: BadgeProps) {
  const palette = TONES[tone];
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          paddingHorizontal: isSmall ? spacing.sm : spacing.md,
          paddingVertical: isSmall ? 4 : 6,
          gap: isSmall ? 5 : 6,
        },
        style,
      ]}
    >
      {dot ? <View style={[styles.dot, { backgroundColor: palette.dot }]} /> : null}
      {icon ? <Ionicons name={icon} size={isSmall ? 12 : 14} color={palette.fg} /> : null}
      <AppText
        variant="captionMedium"
        color={palette.fg}
        numberOfLines={1}
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={isSmall ? styles.labelSmall : styles.label}
      >
        {label}
      </AppText>
    </View>
  );
}

export interface OpenStatusBadgeProps {
  schedule?: TimeRange[];
  alwaysOpen?: boolean;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

/** "Open now / Closed / Open 24/7" badge driven by the venue's schedule. */
export function OpenStatusBadge({ schedule, alwaysOpen, size = 'sm', style }: OpenStatusBadgeProps) {
  const t = useT();
  const state = getOpenState(schedule, alwaysOpen);
  if (!state) return null;

  if (state === 'always') {
    return <Badge label={t('common.open24')} tone="gold" icon="time-outline" size={size} style={style} />;
  }
  if (state === 'open') {
    return <Badge label={t('common.openNow')} tone="open" dot size={size} style={style} />;
  }
  return <Badge label={t('common.closed')} tone="closed" dot size={size} style={style} />;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    maxWidth: '100%',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  labelSmall: {
    fontSize: 11.5,
    lineHeight: 15,
    flexShrink: 1,
  },
  label: {
    fontSize: 13,
    lineHeight: 17,
    flexShrink: 1,
  },
});
