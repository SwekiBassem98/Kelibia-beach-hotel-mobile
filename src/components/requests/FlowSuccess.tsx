import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Reveal } from '@/components/Reveal';
import { SuccessLottie } from '@/components/SuccessLottie';
import { useT } from '@/i18n';
import { getRequestPresentation } from '@/lib/requestPresentation';
import { colors, radius, shadows, spacing } from '@/theme';
import type { RequestRecord } from '@/types/requests';

export interface FlowSuccessProps {
  record: RequestRecord;
  title: string;
  message: string;
  demoMode: boolean;
}

export interface FlowSuccessActionsProps {
  onViewRequests: () => void;
  onDone: () => void;
}

/** Animated confirmation shared by every request flow. */
export function FlowSuccess({ record, title, message, demoMode }: FlowSuccessProps) {
  const t = useT();
  const presentation = getRequestPresentation(record);

  return (
    <View style={styles.wrap}>
      <View style={styles.heroArea}>
        <Reveal timing direction="fade">
          <View style={[styles.medallion, shadows.card]}>
            <SuccessLottie size={84} />
          </View>
        </Reveal>
        <View style={[styles.spark, styles.sparkGold]} />
        <View style={[styles.spark, styles.sparkTeal]} />
        <View style={[styles.spark, styles.sparkCoral]} />
      </View>

      <Reveal delay={120} offset={16}>
        <AppText variant="h1" align="center">
          {title}
        </AppText>
      </Reveal>
      <Reveal delay={190} offset={14}>
        <AppText variant="body" color={colors.textSecondary} align="center" style={styles.message}>
          {message}
        </AppText>
      </Reveal>

      <Reveal delay={260} offset={18} style={styles.fullWidth}>
        <View style={[styles.card, shadows.soft]}>
          <View style={styles.cardHead}>
            <View style={styles.cardIcon}>
              <Ionicons name={presentation.icon} size={20} color={colors.gold300} />
            </View>
            <View style={styles.cardHeadText}>
              <AppText variant="title" numberOfLines={2}>
                {presentation.title}
              </AppText>
              <AppText variant="captionMedium" color={colors.accentStrong}>
                {t('requests.code', { code: record.code })}
              </AppText>
            </View>
          </View>
          <View style={styles.divider} />
          {presentation.lines.slice(0, 6).map((line, index) => (
            <View key={`${line.label}-${index}`} style={styles.lineRow}>
              <AppText variant="caption" color={colors.textMuted} style={styles.lineLabel}>
                {line.label}
              </AppText>
              <AppText variant="label" style={styles.lineValue}>
                {line.value}
              </AppText>
            </View>
          ))}
          {presentation.totalTnd && presentation.totalTnd > 0 ? (
            <>
              <View style={styles.divider} />
              <View style={styles.totalRow}>
                <AppText variant="title">{t('requests.total')}</AppText>
                <AppText variant="price" color={colors.primary}>
                  {t('requests.priceLine', { amount: presentation.totalTnd })}
                </AppText>
              </View>
            </>
          ) : null}
        </View>
      </Reveal>

      {demoMode ? (
        <Reveal delay={320} direction="fade">
          <View style={styles.demoHint}>
            <Ionicons name="sparkles-outline" size={16} color={colors.gold700} style={styles.demoIcon} />
            <AppText variant="caption" color={colors.gold700} style={styles.demoText}>
              {t('flows.demoOnHint')}
            </AppText>
          </View>
        </Reveal>
      ) : null}

    </View>
  );
}

/** Sticky footer actions shared by every flow once a request has been submitted. */
export function FlowSuccessActions({ onViewRequests, onDone }: FlowSuccessActionsProps) {
  const t = useT();
  return (
    <View style={styles.actions}>
      <Button
        label={t('flows.viewRequests')}
        onPress={onViewRequests}
        variant="gold"
        size="lg"
        icon="list-outline"
        fullWidth
        haptic="press"
      />
      <Button label={t('flows.doneButton')} onPress={onDone} variant="secondary" size="md" fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  wrap: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  heroArea: {
    width: 180,
    height: 126,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  medallion: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.gold500,
  },
  spark: {
    position: 'absolute',
    borderRadius: 6,
  },
  sparkGold: {
    width: 12,
    height: 12,
    backgroundColor: colors.gold300,
    top: 16,
    right: 22,
  },
  sparkTeal: {
    width: 9,
    height: 9,
    backgroundColor: colors.teal500,
    bottom: 20,
    left: 20,
  },
  sparkCoral: {
    width: 7,
    height: 7,
    backgroundColor: colors.danger,
    top: 34,
    left: 26,
  },
  message: {
    maxWidth: 330,
    marginTop: 2,
  },
  card: {
    width: '100%',
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  cardHeadText: {
    flex: 1,
    gap: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 2,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  lineLabel: {
    flex: 0.9,
    paddingTop: 1,
  },
  lineValue: {
    flex: 1.1,
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  demoHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    marginTop: spacing.xs,
  },
  demoIcon: {
    marginTop: 1,
  },
  demoText: {
    flex: 1,
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
  },
});
