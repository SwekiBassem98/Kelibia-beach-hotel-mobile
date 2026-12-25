import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, spacing, type IconName } from '@/theme';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Reveal } from '../Reveal';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Friendly empty state with an illustrated icon medallion and an optional action. */
export function EmptyState({
  icon = 'compass-outline',
  title,
  message,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  return (
    <Reveal timing direction="fade" style={style}>
      <View style={styles.container}>
        <View style={styles.medallion}>
          <View style={styles.ring} />
          <View style={styles.iconCircle}>
            <Ionicons name={icon} size={30} color={colors.accentStrong} />
          </View>
          <View style={styles.spark} />
        </View>
        <AppText variant="h3" align="center">
          {title}
        </AppText>
        <AppText variant="body" color={colors.textSecondary} align="center" style={styles.message}>
          {message}
        </AppText>
        {actionLabel && onAction ? (
          <Button label={actionLabel} onPress={onAction} variant="secondary" size="sm" icon="refresh-outline" style={styles.action} />
        ) : null}
      </View>
    </Reveal>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing['3xl'],
    gap: spacing.sm,
  },
  medallion: {
    width: 108,
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  ring: {
    position: 'absolute',
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spark: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.accent,
  },
  message: {
    maxWidth: 320,
  },
  action: {
    marginTop: spacing.md,
  },
});
