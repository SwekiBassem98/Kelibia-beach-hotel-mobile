import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useT } from '@/i18n';
import { colors, spacing } from '@/theme';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Reveal } from '../Reveal';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry: () => void;
  retryLabel?: string;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

/** Recoverable error state with a retry action and a warm, on-brand illustration. */
export function ErrorState({ title, message, onRetry, retryLabel, style, compact = false }: ErrorStateProps) {
  const t = useT();

  return (
    <Reveal timing direction="fade" style={style}>
      <View
        style={[styles.container, compact && styles.compact]}
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
      >
        <View style={styles.medallion}>
          <View style={styles.outerRing} />
          <View style={styles.iconCircle}>
            <Ionicons name="cloud-offline-outline" size={32} color={colors.danger} />
          </View>
        </View>
        <AppText variant="h3" align="center">
          {title ?? t('common.errorTitle')}
        </AppText>
        <AppText variant="body" color={colors.textSecondary} align="center" style={styles.message}>
          {message ?? t('common.errorMessage')}
        </AppText>
        <Button
          label={retryLabel ?? t('common.retry')}
          onPress={onRetry}
          icon="refresh-outline"
          variant="primary"
          size="md"
          haptic="press"
          style={styles.action}
        />
      </View>
    </Reveal>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing['4xl'],
    gap: spacing.sm,
  },
  compact: {
    paddingVertical: spacing['2xl'],
  },
  medallion: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  outerRing: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.dangerSoft,
    opacity: 0.55,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  message: {
    maxWidth: 320,
  },
  action: {
    marginTop: spacing.lg,
  },
});
