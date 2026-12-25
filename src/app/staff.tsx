import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedList } from '@/components/AnimatedList';
import { AnimatedToggle } from '@/components/AnimatedToggle';
import { AppText } from '@/components/AppText';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { PulseDot } from '@/components/PulseDot';
import { Reveal } from '@/components/Reveal';
import { RequestStatusBadge } from '@/components/requests/RequestStatusBadge';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { useLocalized } from '@/hooks/useLocalized';
import { useNowMinutes } from '@/hooks/useNowMinutes';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import { useT } from '@/i18n';
import { formatClock, formatRelativeTime } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { getRequestPresentation, sortRequestsForStaff } from '@/lib/requestPresentation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, gradients, radius, shadows, spacing } from '@/theme';
import type { RequestRecord, RequestStatus } from '@/types/requests';

type StaffFilter = 'all' | RequestStatus;

export default function StaffScreen() {
  const t = useT();
  const router = useRouter();
  const toast = useToast();
  const now = useNowMinutes();

  const hydrated = useRequestStore((state) => state.hydrated);
  const hydrateError = useRequestStore((state) => state.hydrateError);
  const requests = useRequestStore((state) => state.requests);
  const demoMode = useRequestStore((state) => state.demoMode);
  const setDemoMode = useRequestStore((state) => state.setDemoMode);
  const advanceRequest = useRequestStore((state) => state.advanceRequest);
  const reopenRequest = useRequestStore((state) => state.reopenRequest);
  const clearDone = useRequestStore((state) => state.clearDone);
  const addSampleRequest = useRequestStore((state) => state.addSampleRequest);

  const [filter, setFilter] = useState<StaffFilter>('all');

  useScreenStatusBar('light');

  const sorted = useMemo(() => sortRequestsForStaff(requests), [requests]);
  const counts = useMemo(
    () => ({
      all: requests.length,
      received: requests.filter((item) => item.status === 'received').length,
      in_progress: requests.filter((item) => item.status === 'in_progress').length,
      done: requests.filter((item) => item.status === 'done').length,
    }),
    [requests],
  );
  const filtered = useMemo(
    () => (filter === 'all' ? sorted : sorted.filter((item) => item.status === filter)),
    [filter, sorted],
  );

  const handleBack = () => {
    haptics.tap();
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const handleSample = () => {
    addSampleRequest();
    toast.show({ title: t('staff.sampleSent'), tone: 'success' });
  };

  const handleClearDone = () => {
    clearDone();
    haptics.success();
    toast.show({ title: t('staff.cleared'), tone: 'info' });
  };

  const retryHydration = () => {
    haptics.tap();
    void useRequestStore.persist.rehydrate();
  };

  const header = (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <Reveal direction="fade" timing>
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel={t('staff.back')}
            hitSlop={8}
            style={({ pressed }) => [styles.glassCircle, pressed && styles.pressed]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.textOnDark} />
          </Pressable>
        </Reveal>
        <Reveal direction="fade" timing delay={70}>
          <View style={styles.livePill}>
            <PulseDot color={colors.success} size={7} />
            <AppText variant="overline" color={colors.textOnDark} style={styles.liveText}>
              {t('staff.live')}
            </AppText>
          </View>
        </Reveal>
      </View>
      <Reveal delay={40}>
        <AppText variant="overline" color={colors.gold300}>
          {t('staff.eyebrow')}
        </AppText>
      </Reveal>
      <Reveal delay={100}>
        <AppText variant="h1" color={colors.textOnDark}>
          {t('staff.title')}
        </AppText>
      </Reveal>
      <Reveal delay={160}>
        <AppText variant="body" color={colors.textOnDarkMuted}>
          {t('staff.subtitle')}
        </AppText>
      </Reveal>
    </View>
  );

  if (!hydrated) {
    return (
      <StaffShell>
        <View style={styles.header}>
          <Skeleton tone="dark" width={42} height={42} radius={21} />
          <Skeleton tone="dark" width={120} height={11} />
          <Skeleton tone="dark" width="72%" height={32} radius={radius.sm} />
          <Skeleton tone="dark" width="92%" height={13} />
        </View>
        <View style={styles.loadingBlock}>
          <View style={styles.statsRow}>
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} tone="dark" height={78} radius={radius.lg} style={styles.statSkeleton} />
            ))}
          </View>
          <Skeleton tone="dark" height={92} radius={radius.xl} />
          <Skeleton tone="dark" height={300} radius={radius.xl} />
          <Skeleton tone="dark" height={300} radius={radius.xl} />
        </View>
      </StaffShell>
    );
  }

  if (hydrateError) {
    return (
      <StaffShell>
        {header}
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <Ionicons name="cloud-offline-outline" size={30} color={colors.danger} />
          </View>
          <AppText variant="h3" color={colors.textOnDark} align="center">
            {t('staff.errorTitle')}
          </AppText>
          <AppText variant="body" color={colors.textOnDarkMuted} align="center" style={styles.emptyMessage}>
            {t('staff.errorMessage')}
          </AppText>
          <Button label={t('staff.retry')} onPress={retryHydration} variant="gold" size="md" icon="refresh-outline" />
        </View>
      </StaffShell>
    );
  }

  return (
    <StaffShell>
      {header}

      <View style={styles.statsRow}>
        {(
          [
            { key: 'received', label: t('staff.stats.received'), value: counts.received, tint: colors.teal300 },
            { key: 'in_progress', label: t('staff.stats.in_progress'), value: counts.in_progress, tint: colors.gold300 },
            { key: 'done', label: t('staff.stats.done'), value: counts.done, tint: colors.palm500 },
          ] as const
        ).map((stat, index) => (
          <Reveal key={stat.key} delay={200 + index * 60} style={styles.statCell}>
            <View style={styles.statCard}>
              <AppText variant="price" color={stat.tint}>
                {stat.value}
              </AppText>
              <AppText variant="caption" color={colors.textOnDarkMuted} numberOfLines={2}>
                {stat.label}
              </AppText>
            </View>
          </Reveal>
        ))}
      </View>

      <Reveal delay={300} style={styles.padded}>
        <View style={[styles.demoCard, demoMode && styles.demoCardOn]}>
          <View style={styles.demoIcon}>
            <Ionicons name="flask-outline" size={19} color={colors.gold300} />
          </View>
          <View style={styles.demoText}>
            <AppText variant="title" color={colors.textOnDark}>
              {t('staff.demoTitle')}
            </AppText>
            <AppText variant="caption" color={colors.textOnDarkMuted}>
              {t('staff.demoHint')}
            </AppText>
          </View>
          <AnimatedToggle
            value={demoMode}
            onValueChange={(value) => {
              setDemoMode(value);
              toast.show({
                title: t('staff.demoTitle'),
                message: t('staff.demoHint'),
                tone: value ? 'success' : 'info',
              });
            }}
            accessibilityLabel={t('staff.demoTitle')}
          />
        </View>
      </Reveal>

      <Reveal delay={340} direction="fade">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {(['all', 'received', 'in_progress', 'done'] as StaffFilter[]).map((item) => (
            <Chip
              key={item}
              tone="dark"
              label={`${t(`staff.filters.${item}`)} (${counts[item]})`}
              selected={filter === item}
              onPress={() => setFilter(item)}
            />
          ))}
        </ScrollView>
      </Reveal>

      {requests.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <Ionicons name="clipboard-outline" size={30} color={colors.gold300} />
          </View>
          <AppText variant="h3" color={colors.textOnDark} align="center">
            {t('staff.emptyTitle')}
          </AppText>
          <AppText variant="body" color={colors.textOnDarkMuted} align="center" style={styles.emptyMessage}>
            {t('staff.emptyMessage')}
          </AppText>
          <Button
            label={t('staff.sampleCta')}
            onPress={handleSample}
            variant="gold"
            size="md"
            icon="add-circle-outline"
            haptic="press"
          />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <Ionicons name="funnel-outline" size={28} color={colors.gold300} />
          </View>
          <AppText variant="h3" color={colors.textOnDark} align="center">
            {t('staff.emptyFilterTitle')}
          </AppText>
          <AppText variant="body" color={colors.textOnDarkMuted} align="center" style={styles.emptyMessage}>
            {t('staff.emptyFilterMessage')}
          </AppText>
          <Button
            label={t('staff.emptyCta')}
            onPress={() => setFilter('all')}
            variant="glass"
            size="md"
            icon="albums-outline"
          />
        </View>
      ) : (
        <AnimatedList
          data={filtered}
          keyExtractor={(item) => item.id}
          initialDelay={80}
          stagger={70}
          style={styles.list}
          renderItem={(item) => (
            <StaffRequestCard
              request={item}
              now={now}
              onAdvance={() => {
                if (item.status === 'done') {
                  haptics.tap();
                  reopenRequest(item.id);
                } else {
                  haptics.press();
                  advanceRequest(item.id);
                }
              }}
            />
          )}
        />
      )}

      <View style={styles.footerActions}>
        {requests.length > 0 ? (
          <Button
            label={t('staff.sampleCta')}
            onPress={handleSample}
            variant="glass"
            size="sm"
            icon="add-circle-outline"
          />
        ) : null}
        {counts.done > 0 ? (
          <Button
            label={t('staff.clearDone')}
            onPress={handleClearDone}
            variant="glass"
            size="sm"
            icon="trash-outline"
          />
        ) : null}
      </View>

      <AppText variant="caption" color={colors.textOnDarkFaint} align="center" style={styles.footerHint}>
        {t('staff.footerHint')}
      </AppText>
    </StaffShell>
  );
}

function StaffShell({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <LinearGradient colors={gradients.navyDeep} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.glowGold} pointerEvents="none" />
      <View style={styles.glowTeal} pointerEvents="none" />
      <SafeAreaView edges={['top']} style={styles.safe}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + spacing['5xl'] }]}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function StaffRequestCard({
  request,
  now,
  onAdvance,
}: {
  request: RequestRecord;
  now: number;
  onAdvance: () => void;
}) {
  const t = useT();
  const { language } = useLocalized();
  const reduceMotion = useReducedMotion();
  const presentation = getRequestPresentation(request);
  const guestName = request.guest.name ?? t('auth.guestName');
  const isNew = request.status === 'received';
  const roomLabel = request.guest.roomNumber
    ? t('profile.stay.roomValue', { number: request.guest.roomNumber })
    : t('staff.noRoom');
  const guestInfo = `${guestName} · ${roomLabel}`;

  const actionLabel =
    request.status === 'received'
      ? t('staff.actionStart')
      : request.status === 'in_progress'
        ? t('staff.actionDone')
        : t('staff.actionReopen');

  const actionIcon =
    request.status === 'received'
      ? 'play-outline'
      : request.status === 'in_progress'
        ? 'checkmark-done-outline'
        : 'refresh-outline';

  return (
    <Animated.View
      layout={reduceMotion ? undefined : LinearTransition.springify().damping(18).stiffness(160)}
      style={[styles.card, isNew && styles.cardNew, presentation.urgent && styles.cardUrgent]}
    >
      <View style={styles.cardTop}>
        <View style={[styles.cardIcon, isNew && styles.cardIconNew]}>
          <Ionicons name={presentation.icon} size={21} color={colors.gold300} />
        </View>
        <View style={styles.cardHeadText}>
          <AppText variant="overline" color={colors.gold300} style={styles.cardType}>
            {presentation.typeLabel}
          </AppText>
          <AppText variant="h3" color={colors.textOnDark} numberOfLines={2}>
            {presentation.title}
          </AppText>
          <AppText variant="caption" color={colors.textOnDarkMuted}>
            {t('requests.code', { code: request.code })} · {formatRelativeTime(request.createdAt, language, now)}
          </AppText>
        </View>
        <RequestStatusBadge status={request.status} />
      </View>

      <View style={styles.guestRow}>
        <Ionicons name="person-outline" size={15} color={colors.gold300} />
        <AppText variant="label" color={colors.textOnDark} style={styles.guestText} numberOfLines={2}>
          {guestInfo}
        </AppText>
        {presentation.urgent ? <Badge label={t('staff.urgent')} tone="danger" icon="alert-circle-outline" /> : null}
      </View>

      <View style={styles.detailBox}>
        {presentation.lines.map((line, index) => (
          <View key={`${line.label}-${index}`} style={styles.detailRow}>
            <AppText variant="caption" color={colors.textOnDarkFaint} style={styles.detailLabel}>
              {line.label}
            </AppText>
            <AppText variant="label" color={colors.textOnDark} style={styles.detailValue}>
              {line.value}
            </AppText>
          </View>
        ))}
        {presentation.totalTnd && presentation.totalTnd > 0 ? (
          <>
            <View style={styles.detailDivider} />
            <View style={styles.detailRow}>
              <AppText variant="subtitle" color={colors.textOnDark}>
                {t('requests.total')}
              </AppText>
              <AppText variant="title" color={colors.gold300}>
                {t('requests.priceLine', { amount: presentation.totalTnd })}
              </AppText>
            </View>
          </>
        ) : null}
      </View>

      {request.status === 'done' ? (
        <View style={styles.doneRow}>
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <AppText variant="caption" color={colors.textOnDarkMuted}>
            {request.timeline.find((entry) => entry.status === 'done')
              ? t('requests.timelineDoneAt', {
                  time: formatClock(
                    request.timeline.find((entry) => entry.status === 'done')?.at ?? request.updatedAt,
                    language,
                  ),
                })
              : ''}
          </AppText>
        </View>
      ) : null}

      <Button
        label={actionLabel}
        onPress={onAdvance}
        variant={request.status === 'done' ? 'glass' : 'gold'}
        size="md"
        icon={actionIcon}
        fullWidth
        haptic="none"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.navy950,
  },
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingTop: spacing.sm,
  },
  glowGold: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    top: -120,
    right: -110,
    backgroundColor: colors.gold300,
    opacity: 0.1,
  },
  glowTeal: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    bottom: -130,
    left: -120,
    backgroundColor: colors.teal500,
    opacity: 0.12,
  },
  header: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  glassCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  pressed: {
    opacity: 0.7,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 34,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  liveText: {
    fontSize: 10,
  },
  padded: {
    paddingHorizontal: spacing.xl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  statCell: {
    flex: 1,
  },
  statCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.navy900,
    borderWidth: 1,
    borderColor: colors.borderOnDark,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: 2,
    minHeight: 82,
    justifyContent: 'center',
  },
  statSkeleton: {
    flex: 1,
  },
  loadingBlock: {
    gap: spacing.lg,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.navy900,
    borderWidth: 1.5,
    borderColor: colors.borderOnDark,
  },
  demoCardOn: {
    borderColor: colors.gold500,
  },
  demoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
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
  emptyWrap: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing['4xl'],
  },
  emptyIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
    marginBottom: spacing.sm,
  },
  emptyMessage: {
    maxWidth: 320,
    marginBottom: spacing.sm,
  },
  list: {
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
    paddingTop: spacing.xs,
  },
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.navy900,
    borderWidth: 1.5,
    borderColor: colors.borderOnDark,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.floating,
  },
  cardNew: {
    borderColor: colors.gold500,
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
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  cardIconNew: {
    backgroundColor: colors.navy800,
    borderColor: colors.gold500,
  },
  cardHeadText: {
    flex: 1,
    gap: 2,
  },
  cardType: {
    fontSize: 10,
    lineHeight: 14,
  },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: 2,
  },
  guestText: {
    flexShrink: 1,
  },
  detailBox: {
    gap: spacing.xs + 2,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.navy950,
    borderWidth: 1,
    borderColor: colors.borderOnDark,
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
    backgroundColor: colors.borderOnDark,
    marginVertical: 2,
  },
  doneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 2,
  },
  footerActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.xs,
  },
  footerHint: {
    paddingHorizontal: spacing['2xl'],
  },
});
