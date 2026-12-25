import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './AppText';
import { Reveal } from './Reveal';

export interface ScreenHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Editorial screen header with staggered entrance animations. */
export function ScreenHeader({ eyebrow, title, subtitle, right, style }: ScreenHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.row}>
        <View style={styles.titleCol}>
          <Reveal>
            <View style={styles.eyebrowRow}>
              <View style={styles.rule} />
              <AppText variant="overline" color={colors.accentStrong} style={styles.eyebrow}>
                {eyebrow}
              </AppText>
            </View>
          </Reveal>
          <Reveal delay={70}>
            <AppText variant="h1">{title}</AppText>
          </Reveal>
        </View>
        {right ? (
          <Reveal delay={130} direction="fade">
            {right}
          </Reveal>
        ) : null}
      </View>
      {subtitle ? (
        <Reveal delay={140}>
          <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
            {subtitle}
          </AppText>
        </Reveal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  titleCol: {
    flex: 1,
    gap: spacing.xs,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  rule: {
    width: 22,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.accent,
  },
  eyebrow: {
    flexShrink: 1,
  },
  subtitle: {
    maxWidth: 560,
  },
});
