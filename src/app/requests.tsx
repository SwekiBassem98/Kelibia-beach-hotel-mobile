import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AnimatedList } from '@/components/AnimatedList';
import { AnimatedToggle } from '@/components/AnimatedToggle';
import { AppText } from '@/components/AppText';
import { Badge } from '@/components/Badge';
import { Chip } from '@/components/Chip';
import { PulseDot } from '@/components/PulseDot';
import { Reveal } from '@/components/Reveal';
import { RequestStatusBadge } from '@/components/requests/RequestStatusBadge';
import { RequestTimeline } from '@/components/requests/RequestTimeline';
import { Screen } from '@/components/Screen';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { useLocalized } from '@/hooks/useLocalized';
import { useNowMinutes } from '@/hooks/useNowMinutes';
import { useT } from '@/i18n';
import { formatClock, formatRelativeTime } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import {
  getRequestPresentation,
  isActiveStatus,
  sortRequestsForGuest,
} from '@/lib/requestPresentation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, radius, shadows, spacing } from '@/theme';
import type { RequestRecord } from '@/types/requests';

type RequestFilter = 'all' | 'active' | 'done';

export default function RequestsScreen() {
  const t = useT();
  const { language } = useLocalized();
  const router = useRouter();
  const toast = useToast();
  const now = useNowMinutes();

  const hydrated = useRequestStore((state) => state.hydrated);
  const hydrateError = useRequestStore((state) => state.hydrateError);
  const requests = useRequestStore((state) => state.requests);
  const demoMode = useRequestStore((state) => state.demoMode);
  const setDemoMode = useRequestStore((state) => state.setDemoMode);

  const [filter, setFilter] = useState<RequestFilter>('all');

  const sorted = useMemo(() => sortRequestsForGuest(requests), [requests]);
  const activeCount = useMemo(() => requests.filter((item) => isActiveStatus(item.status)).length, [requests]);
  const doneCount = requests.length - activeCount;
  const filtered = useMemo(() => {
    if (filter === 'active') return sorted.filter((item) => isActiveStatus(item.status));
    if (filter === 'done') return sorted.filter((item) => item.status === 'done');
    return sorted;
  }, [filter, sorted]);

  const handleBack = () => {
    haptics.tap();
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const goToServices = () => {
    haptics.tap();
    router.navigate('/services');
  };

  const retryHydration = () => {
    haptics.tap();
    void useRequestStore.persist.rehydrate();
  };

  if (!hydrated) {
    return (
      <Screen statusBarStyle="dark" tabBarSpacing={false} contentContainerStyle={styles.loadingWrap}>
        <View style={styles.loadingBlock}>
          <Skeleton width={120} height={11} />
          <Skeleton width="68%" height={32} radius={radius.sm} />
          <Skeleton width="92%" height={13} />
        </View>
        <View style={styles.loadingBlock}>
          <Skeleton height={88} radius={radius.xl} />
          <View style={styles.loadingChips}>
            <Skeleton width={84} height={42} radius={radius.pill} />
            <Skeleton width={104} height={42} radius={radius.pill} />
            <Skeleton width={96} height={42} radius={radius.pill} />
          </View>
          <Skeleton height={300} radius={radius.xl} />
          <Skeleton height={300} radius={radius.xl} />
        </View>
      </Screen>
    );
  }

  if (hydrateError) {
    return (
      <Screen statusBarStyle="dark" tabBarSpacing={false} contentContainerStyle={styles.errorWrap}>
        <ErrorState
          title={t('requests.errorTitle')}
          message={t('requests.errorMessage')}
          retryLabel={t('requests.retry')}
          onRetry={retryHydration}
        />
      </Screen>
    );
  }

  const header = (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <Reveal direction="fade" timing>
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel={t('requests.back')}
            hitSlop={8}
            style={({ pressed }) => [styles.circleButton, pressed && styles.pressed]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
          </Pressable>
        </Reveal>
        <Reveal direction="fade" timing delay={60}>
          <Pressable
            onPress={goToServices}
            accessibilityRole="button"
            accessibilityLabel={t('requests.newRequest')}
            hitSlop={8}
            style={({ pressed }) => [styles.circleButtonPrimary, pressed && styles.pressed]}
          >
            <Ionicons name="add" size={22} color={colors.gold300} />
          </Pressable>
        </Reveal>
      </View>
      <Reveal delay={40}>
        <View style={styles.eyebrowRow}>
          <View style={styles.rule} />
          <AppText variant="overline" color={colors.accentStrong}>
            {t('requests.eyebrow')}
          </AppText>
        </View>
      </Reveal>
      <Reveal delay={100}>
        <AppText variant="h1">{t('requests.title')}</AppText>
      </Reveal>
      <Reveal delay={160}>
        <AppText variant="body" color={colors.textSecondary}>
          {t('requests.subtitle')}
        </AppText>
      </Reveal>
    </View>
  );

  return (
    <Screen statusBarStyle="dark" tabBarSpacing={false} contentContainerStyle={styles.content}>
      {header}

      {/* Demo mode */}
      <Reveal delay={200} style={styles.padded}>
        <View style={[styles.demoCard, shadows.soft, demoMode && styles.demoCardOn]}>
          <View style={[styles.demoIcon, demoMode && styles.demoIconOn]}>
            {demoMode ? <PulseDot color={colors.success} size={8} /> : <Ionicons name="flask-outline" size={19} color={colors.accentStrong} />}
          </View>
          <View style={styles.demoText}>
            <AppText variant="title">{t('requests.demo.title')}</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              {demoMode ? t('requests.demo.active') : t('requests.demo.hint')}
            </AppText>
          </View>
          <AnimatedToggle
            value={demoMode}
            onValueChange={(value) => {
              setDemoMode(value);
              toast.show({
                title: t('requests.demo.title'),
                message: value ? t('requests.demo.active') : t('requests.demo.hint'),
                tone: 'info',
              });
            }}
            accessibilityLabel={t('requests.demo.title')}
          />
        </View>
      </Reveal>

      {requests.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title={t('requests.emptyTitle')}
          message={t('requests.emptyMessage')}
          actionLabel={t('requests.emptyAction')}
          onAction={goToServices}
        />
      ) : (
        <>
          <Reveal delay={240} direction="fade">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filters}
            >
              <Chip
                label={`${t('requests.filterAll')} (${requests.length})`}
                selected={filter === 'all'}
                onPress={() => setFilter('all')}
              />
              <Chip
                label={`${t('requests.filterActive')} (${activeCount})`}
                selected={filter === 'active'}
                onPress={() => setFilter('active')}
              />
              <Chip
                label={`${t('requests.filterDone')} (${doneCount})`}
                selected={filter === 'done'}
                onPress={() => setFilter('done')}
              />
            </ScrollView>
          </Reveal>

          {filtered.length === 0 ? (
            <EmptyState
              icon="funnel-outline"
              title={t('requests.filterEmptyTitle')}
              message={t('requests.filterEmptyMessage')}
              actionLabel={t('requests.filterEmptyAction')}
              onAction={() => setFilter('all')}
            />
          ) : (
            <AnimatedList
              data={filtered}
              keyExtractor={(item) => item.id}
              initialDelay={80}
              stagger={80}
              style={styles.list}
              renderItem={(item) => <GuestRequestCard request={item} now={now} language={language} />}
            />
          )}

          <Reveal timing direction="fade">
            <View style={styles.helpRow}>
              <Ionicons name="headset-outline" size={15} color={colors.textMuted} />
              <AppText variant="caption" color={colors.textMuted} align="center" style={styles.helpText}>
                {t('requests.help')}
              </AppText>
            </View>
          </Reveal>
        </>
      )}
    </Screen>
  );
}

function GuestRequestCard({
  request,
  now,
  language,
}: {
  request: RequestRecord;
  now: number;
  language: Parameters<typeof formatClock>[1];
}) {
  const t = useT();
  const presentation = getRequestPresentation(request);
  const doneEntry = request.timeline.find((entry) => entry.status === 'done');

  return (
    <View style={[styles.card, shadows.soft, presentation.urgent && styles.cardUrgent]}>
      <View style={styles.cardTop}>
        <View style={styles.cardIcon}>
          <Ionicons name={presentation.icon} size={21} color={colors.accentStrong} />
        </View>
        <View style={styles.cardHeadText}>
          <AppText variant="overline" color={colors.accentStrong} style={styles.cardType}>
            {presentation.typeLabel}
          </AppText>
          <AppText variant="h3" numberOfLines={2}>
            {presentation.title}
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {t('requests.code', { code: request.code })} · {formatRelativeTime(request.createdAt, language, now)}
          </AppText>
        </View>
        <RequestStatusBadge status={request.status} />
      </View>

      {presentation.urgent ? (
        <Badge
          label={t('requests.urgentBadge')}
          tone="danger"
          icon="alert-circle-outline"
          style={styles.urgentBadge}
        />
      ) : null}

      <View style={styles.detailBox}>
        {presentation.lines.map((line, index) => (
          <View key={`${line.label}-${index}`} style={styles.detailRow}>
            <AppText variant="caption" color={colors.textMuted} style={styles.detailLabel}>
              {line.label}
            </AppText>
            <AppText variant="label" style={styles.detailValue}>
              {line.value}
            </AppText>
          </View>
        ))}
        {presentation.totalTnd && presentation.totalTnd > 0 ? (
          <>
            <View style={styles.detailDivider} />
            <View style={styles.totalRow}>
              <AppText variant="subtitle">{t('requests.total')}</AppText>
              <AppText variant="title" color={colors.primary}>
                {t('requests.priceLine', { amount: presentation.totalTnd })}
              </AppText>
            </View>
          </>
        ) : null}
      </View>

      <View style={styles.statusHint}>
        <AppText variant="caption" color={colors.textSecondary}>
          {t(`requests.statusHint.${request.status}`)}
        </AppText>
      </View>

      <RequestTimeline status={request.status} timeline={request.timeline} />

      {request.status === 'done' && doneEntry ? (
        <AppText variant="caption" color={colors.textMuted} align="center" style={styles.doneAt}>
          {t('requests.timelineDoneAt', { time: formatClock(doneEntry.at, language) })}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing['6xl'],
    gap: spacing.lg,
  },
  errorWrap: {
    justifyContent: 'center',
  },
  loadingWrap: {
    gap: spacing['2xl'],
    paddingTop: spacing['2xl'],
  },
  loadingBlock: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  loadingChips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  circleButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  circleButtonPrimary: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rule: {
    width: 22,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.accent,
  },
  padded: {
    paddingHorizontal: spacing.xl,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  demoCardOn: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  demoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  demoIconOn: {
    backgroundColor: colors.successSoft,
  },
  demoText: {
    flex: 1,
    gap: 2,
  },
  filters: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  list: {
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
    paddingTop: spacing.xs,
  },
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardUrgent: {
    borderColor: colors.danger,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  cardHeadText: {
    flex: 1,
    gap: 2,
  },
  cardType: {
    fontSize: 10,
    lineHeight: 14,
  },
  urgentBadge: {
    alignSelf: 'flex-start',
  },
  detailBox: {
    gap: spacing.xs + 2,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  detailLabel: {
    flex: 0.85,
    paddingTop: 1,
  },
  detailValue: {
    flex: 1.15,
    textAlign: 'right',
  },
  detailDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 2,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  statusHint: {
    paddingHorizontal: 2,
  },
  doneAt: {
    marginTop: -spacing.xs,
  },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: spacing['2xl'],
    marginTop: spacing.sm,
  },
  helpText: {
    flexShrink: 1,
  },
});
