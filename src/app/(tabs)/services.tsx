import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { AnimatedList } from '@/components/AnimatedList';
import { AppText } from '@/components/AppText';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { PulseDot } from '@/components/PulseDot';
import { useRequestFlow } from '@/components/requests/RequestFlowProvider';
import { Reveal } from '@/components/Reveal';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { ServiceDetailSheet } from '@/components/ServiceDetailSheet';
import { ListSkeleton } from '@/components/Skeletons';
import { useToast } from '@/components/Toast';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { goodToKnow, hotel, serviceCategories, services } from '@/data';
import { useContentLoader } from '@/hooks/useContentLoader';
import { useLocalized } from '@/hooks/useLocalized';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { openUrl } from '@/lib/links';
import { REQUEST_HUB_ACTIONS } from '@/lib/requestKinds';
import { countActiveRequests } from '@/lib/requestPresentation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, gradients, motion, radius, shadows, spacing } from '@/theme';
import type { ServiceCategory, ServiceItem } from '@/types/content';

type ServiceFilter = 'all' | ServiceCategory;

export default function ServicesScreen() {
  const t = useT();
  const { l, language } = useLocalized();
  const { width } = useWindowDimensions();
  const loader = useContentLoader(750);
  const toast = useToast();
  const router = useRouter();
  const { openFlow } = useRequestFlow();
  const activeRequests = useRequestStore((state) => countActiveRequests(state.requests));

  const [category, setCategory] = useState<ServiceFilter>('all');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [selected, setSelected] = useState<ServiceItem | null>(null);

  const filtered = useMemo(() => {
    const needle = deferredQuery.trim().toLocaleLowerCase(language);
    return services.filter((service) => {
      if (category !== 'all' && service.category !== category) return false;
      if (!needle) return true;
      const haystack = [service.title[language], service.summary[language], service.description[language]]
        .join(' ')
        .toLocaleLowerCase(language);
      return haystack.includes(needle);
    });
  }, [category, deferredQuery, language]);

  const columns = width >= 780 ? 3 : 2;
  const tileWidth = Math.floor(
    (Math.min(width, 980) - spacing.xl * 2 - spacing.md * (columns - 1)) / columns,
  );

  const openLink = async (url: string) => {
    const ok = await openUrl(url);
    if (!ok) {
      toast.show({ title: t('services.linkError'), tone: 'warning' });
    }
  };

  const clearFilters = () => {
    haptics.tap();
    setQuery('');
    setCategory('all');
  };

  const handleRefresh = () => {
    haptics.tap();
    loader.refresh();
  };

  if (loader.isLoading) {
    return <ListSkeleton cards={4} grid />;
  }

  if (loader.isError) {
    return (
      <Screen statusBarStyle="dark" contentContainerStyle={styles.errorWrap}>
        <ErrorState onRetry={loader.retry} />
      </Screen>
    );
  }

  const hasQuery = query.trim().length > 0;
  const filtersActive = hasQuery || category !== 'all';

  return (
    <>
      <Screen
        statusBarStyle="dark"
        refreshControl={
          <RefreshControl
            refreshing={loader.refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accentStrong}
            colors={[colors.accentStrong, colors.teal]}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        <ScreenHeader eyebrow={t('services.eyebrow')} title={t('services.title')} subtitle={t('services.subtitle')} />

        {/* Booking & request hub */}
        <View style={styles.hub}>
          <Reveal delay={120} style={styles.hubHead}>
            <AppText variant="overline" color={colors.accentStrong}>
              {t('services.hub.eyebrow')}
            </AppText>
            <AppText variant="h2" style={styles.hubTitle}>
              {t('services.hub.title')}
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={styles.hubSubtitle}>
              {t('services.hub.subtitle')}
            </AppText>
          </Reveal>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hubActions}
          >
            {REQUEST_HUB_ACTIONS.map((action, index) => (
              <Reveal key={action.kind} delay={140 + index * 45} offset={14}>
                <Pressable
                  onPress={() => openFlow(action.kind)}
                  accessibilityRole="button"
                  accessibilityLabel={t(action.labelKey)}
                  style={({ pressed }) => [styles.hubTile, shadows.soft, pressed && styles.hubTilePressed]}
                >
                  <View style={styles.hubIcon}>
                    <Ionicons name={action.icon} size={21} color={colors.gold300} />
                  </View>
                  <AppText
                    variant="captionMedium"
                    color={colors.textSecondary}
                    align="center"
                    numberOfLines={2}
                    maxFontSizeMultiplier={1.3}
                    style={styles.hubLabel}
                  >
                    {t(action.labelKey)}
                  </AppText>
                </Pressable>
              </Reveal>
            ))}
          </ScrollView>

          <Reveal delay={300}>
            <Pressable
              onPress={() => {
                haptics.tap();
                router.push('/requests');
              }}
              accessibilityRole="button"
              accessibilityLabel={t('services.hub.myRequests')}
              style={({ pressed }) => [styles.hubRequests, shadows.soft, pressed && styles.hubTilePressed]}
            >
              <Ionicons name="list-outline" size={18} color={colors.accentStrong} />
              <AppText variant="label" style={styles.hubRequestsText}>
                {t('services.hub.myRequests')}
              </AppText>
              {activeRequests > 0 ? (
                <Badge label={t('services.hub.active', { count: activeRequests })} tone="gold" />
              ) : null}
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          </Reveal>
        </View>

        {/* Concierge hero */}
        <Reveal delay={160}>
          <View style={[styles.hero, shadows.card]}>
            <LinearGradient
              colors={gradients.navy}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroOrbGold} pointerEvents="none" />
            <View style={styles.heroOrbTeal} pointerEvents="none" />
            <View style={styles.heroContent}>
              <Reveal delay={240} direction="fade">
                <View style={styles.heroEyebrowRow}>
                  <PulseDot color={colors.gold300} size={7} />
                  <AppText variant="overline" color={colors.gold300}>
                    {t('services.hero.eyebrow')}
                  </AppText>
                </View>
              </Reveal>
              <Reveal delay={290}>
                <AppText variant="h2" color={colors.textOnDark}>
                  {t('services.hero.title')}
                </AppText>
              </Reveal>
              <Reveal delay={340}>
                <AppText variant="body" color={colors.textOnDarkMuted}>
                  {t('services.hero.subtitle')}
                </AppText>
              </Reveal>
              <Reveal delay={390}>
                <View style={styles.heroButtons}>
                  <Button
                    label={t('services.hero.call')}
                    onPress={() => {
                      void openLink(`tel:${hotel.phone}`);
                    }}
                    variant="gold"
                    size="sm"
                    icon="call-outline"
                  />
                  <Button
                    label={t('services.hero.whatsapp')}
                    onPress={() => {
                      void openLink(hotel.whatsappUrl);
                    }}
                    variant="glass"
                    size="sm"
                    icon="logo-whatsapp"
                  />
                </View>
              </Reveal>
              <Reveal delay={440} direction="fade">
                <View style={styles.availability}>
                  <PulseDot color={colors.teal300} size={6} />
                  <AppText variant="caption" color={colors.textOnDarkMuted}>
                    {t('services.hero.available')}
                  </AppText>
                </View>
              </Reveal>
            </View>
          </View>
        </Reveal>

        {/* Hotel stats */}
        <Reveal delay={230}>
          <View style={[styles.statsCard, shadows.soft]} accessibilityLabel={t('services.statsLabel')}>
            {hotel.stats.map((stat, index) => (
              <View key={stat.id} style={[styles.statItem, index < hotel.stats.length - 1 && styles.statDivider]}>
                <AppText variant="price" color={colors.primary} align="center">
                  {stat.value}
                </AppText>
                <AppText variant="caption" color={colors.textMuted} align="center" numberOfLines={2} maxFontSizeMultiplier={1.3}>
                  {l(stat.label)}
                </AppText>
              </View>
            ))}
          </View>
        </Reveal>

        <Reveal delay={290}>
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder={t('services.searchPlaceholder')}
            accessibilityLabel={t('services.searchLabel')}
            style={styles.search}
          />
        </Reveal>

        <Reveal delay={340} direction="fade">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
            accessibilityLabel={t('services.categoriesLabel')}
          >
            {(['all', ...serviceCategories] as ServiceFilter[]).map((item) => (
              <Chip
                key={item}
                label={t(`services.categories.${item}`)}
                selected={category === item}
                onPress={() => setCategory(item)}
              />
            ))}
          </ScrollView>
        </Reveal>

        <View style={styles.metaRow}>
          <Reveal delay={370} direction="fade">
            <AppText variant="captionMedium" color={colors.textMuted} accessibilityLiveRegion="polite">
              {t('services.count', { count: filtered.length })}
            </AppText>
          </Reveal>
          {filtersActive && filtered.length > 0 ? (
            <Reveal delay={390} direction="fade">
              <AppText
                variant="captionMedium"
                color={colors.accentStrong}
                onPress={clearFilters}
                suppressHighlighting
                accessibilityRole="button"
                accessibilityLabel={t('services.emptyAction')}
              >
                {t('services.emptyAction')}
              </AppText>
            </Reveal>
          ) : null}
        </View>

        {filtered.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title={t('services.emptyTitle', { query: query.trim() })}
            message={t('services.emptyMessage')}
            actionLabel={t('services.emptyAction')}
            onAction={clearFilters}
          />
        ) : (
          <AnimatedList
            key={`${category}-${columns}`}
            data={filtered}
            keyExtractor={(item) => item.id}
            initialDelay={300}
            stagger={55}
            style={styles.grid}
            itemStyle={{ width: tileWidth }}
            renderItem={(item) => (
              <ServiceTile
                service={item}
                title={l(item.title)}
                summary={l(item.summary)}
                costLabel={t(item.cost === 'free' ? 'services.costFree' : 'services.costPaid')}
                detailsLabel={t('services.detailsCta')}
                onPress={() => setSelected(item)}
              />
            )}
          />
        )}

        {/* Good to know */}
        <View style={styles.goodToKnow}>
          <Reveal>
            <View style={styles.goodHeader}>
              <AppText variant="overline" color={colors.accentStrong}>
                {t('services.goodToKnow.eyebrow')}
              </AppText>
              <AppText variant="h2">{t('services.goodToKnow.title')}</AppText>
              <AppText variant="body" color={colors.textSecondary}>
                {t('services.goodToKnow.subtitle')}
              </AppText>
            </View>
          </Reveal>
          <AnimatedList
            data={goodToKnow}
            keyExtractor={(item) => item.id}
            initialDelay={80}
            stagger={65}
            style={styles.infoList}
            renderItem={(item, index) => {
              const warm = index % 2 === 0;
              return (
                <View style={[styles.infoCard, shadows.soft]}>
                  <View style={[styles.infoIcon, { backgroundColor: warm ? colors.accentSoft : colors.tealSoft }]}>
                    <Ionicons name={item.icon} size={20} color={warm ? colors.gold700 : colors.tealStrong} />
                  </View>
                  <View style={styles.infoText}>
                    <AppText variant="title">{l(item.title)}</AppText>
                    <AppText variant="caption" color={colors.textSecondary} style={styles.infoDescription}>
                      {l(item.description)}
                    </AppText>
                  </View>
                </View>
              );
            }}
          />
        </View>
      </Screen>

      <ServiceDetailSheet service={selected} onClose={() => setSelected(null)} />
    </>
  );
}

interface ServiceTileProps {
  service: ServiceItem;
  title: string;
  summary: string;
  costLabel: string;
  detailsLabel: string;
  onPress: () => void;
}

function ServiceTile({ service, title, summary, costLabel, detailsLabel, onPress }: ServiceTileProps) {
  const pressed = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.03 }, { translateY: pressed.value * 2 }],
  }));
  const warm = service.cost === 'paid';

  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      onPressIn={() => {
        pressed.value = reduceMotion ? 1 : withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = reduceMotion ? 0 : withSpring(0, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${summary}`}
      accessibilityHint={detailsLabel}
      style={styles.tilePressable}
    >
      <Animated.View style={[styles.tile, shadows.soft, animatedStyle]}>
        <View style={styles.tileTop}>
          <View style={[styles.tileIcon, { backgroundColor: warm ? colors.accentSoft : colors.tealSoft }]}>
            <Ionicons name={service.icon} size={22} color={warm ? colors.gold700 : colors.tealStrong} />
          </View>
          <Badge label={costLabel} tone={warm ? 'gold' : 'teal'} size="sm" />
        </View>
        <AppText variant="title" numberOfLines={2} style={styles.tileTitle}>
          {title}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary} numberOfLines={3} style={styles.tileSummary}>
          {summary}
        </AppText>
        <View style={styles.tileFooter}>
          <AppText variant="captionMedium" color={colors.accentStrong} numberOfLines={1} style={styles.tileFooterText}>
            {detailsLabel}
          </AppText>
          <View style={styles.tileArrow}>
            <Ionicons name="arrow-forward" size={13} color={colors.gold300} />
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  errorWrap: {
    justifyContent: 'center',
  },
  hub: {
    marginBottom: spacing.xs,
    gap: spacing.md,
  },
  hubHead: {
    paddingHorizontal: spacing.xl,
    gap: 2,
  },
  hubTitle: {
    marginTop: 2,
  },
  hubSubtitle: {
    marginTop: 2,
  },
  hubActions: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  hubTile: {
    width: 98,
    minHeight: 108,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hubTilePressed: {
    opacity: 0.72,
  },
  hubIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  hubLabel: {
    minHeight: 32,
  },
  hubRequests: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hubRequestsText: {
    flex: 1,
  },
  hero: {
    marginHorizontal: spacing.xl,
    borderRadius: radius['2xl'],
    overflow: 'hidden',
    backgroundColor: colors.primary,
  },
  heroOrbGold: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    top: -70,
    right: -50,
    backgroundColor: colors.gold300,
    opacity: 0.16,
  },
  heroOrbTeal: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    bottom: -80,
    left: -40,
    backgroundColor: colors.teal300,
    opacity: 0.14,
  },
  heroContent: {
    padding: spacing.xl,
    gap: spacing.sm + 2,
  },
  heroEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  heroButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  availability: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: spacing.xs,
  },
  statsCard: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 2,
  },
  statDivider: {
    borderRightWidth: 1,
    borderRightColor: colors.divider,
  },
  search: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
  },
  chips: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 980,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  tilePressable: {
    width: '100%',
  },
  tile: {
    flex: 1,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
    minHeight: 200,
  },
  tileTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  tileIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: {
    marginTop: 2,
  },
  tileSummary: {
    flexGrow: 1,
  },
  tileFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  tileFooterText: {
    flexShrink: 1,
  },
  tileArrow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goodToKnow: {
    marginTop: spacing['4xl'],
    gap: spacing.lg,
  },
  goodHeader: {
    paddingHorizontal: spacing.xl,
    gap: spacing.xs + 2,
  },
  infoList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
    gap: 3,
  },
  infoDescription: {
    marginTop: 1,
  },
});
