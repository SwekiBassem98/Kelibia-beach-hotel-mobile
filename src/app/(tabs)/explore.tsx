import { useDeferredValue, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AnimatedList } from '@/components/AnimatedList';
import { AppText } from '@/components/AppText';
import { Badge, OpenStatusBadge } from '@/components/Badge';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ExploreDetailSheet } from '@/components/ExploreDetailSheet';
import { FavoriteButton } from '@/components/FavoriteButton';
import { Reveal } from '@/components/Reveal';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { ListSkeleton } from '@/components/Skeletons';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { exploreCategories, images, searchExploreItems, exploreItems } from '@/data';
import { useContentLoader } from '@/hooks/useContentLoader';
import { useLocalized } from '@/hooks/useLocalized';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useAppStore, type ExploreFilter } from '@/store/useAppStore';
import { colors, spacing } from '@/theme';
import type { ExploreItem } from '@/types/content';

export default function ExploreScreen() {
  const t = useT();
  const { l, language } = useLocalized();
  const { width } = useWindowDimensions();
  const loader = useContentLoader(750);
  const exploreCategory = useAppStore((state) => state.exploreCategory);
  const setExploreCategory = useAppStore((state) => state.setExploreCategory);

  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [selected, setSelected] = useState<ExploreItem | null>(null);

  const filtered = useMemo(() => {
    const byCategory =
      exploreCategory === 'all'
        ? exploreItems
        : exploreItems.filter((item) => item.category === exploreCategory);
    return searchExploreItems(byCategory, deferredQuery, language);
  }, [exploreCategory, deferredQuery, language]);

  const columns = width >= 780 ? 3 : 2;
  const cardWidth = Math.floor(
    (Math.min(width, 980) - spacing.xl * 2 - spacing.md * (columns - 1)) / columns,
  );

  const clearFilters = () => {
    haptics.tap();
    setQuery('');
    setExploreCategory('all');
  };

  const handleRefresh = () => {
    haptics.tap();
    loader.refresh();
  };

  if (loader.isLoading) {
    return <ListSkeleton cards={3} />;
  }

  if (loader.isError) {
    return (
      <Screen statusBarStyle="dark" contentContainerStyle={styles.errorWrap}>
        <ErrorState onRetry={loader.retry} />
      </Screen>
    );
  }

  const hasQuery = query.trim().length > 0;
  const filtersActive = hasQuery || exploreCategory !== 'all';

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
        <ScreenHeader eyebrow={t('explore.eyebrow')} title={t('explore.title')} subtitle={t('explore.subtitle')} />

        <Reveal delay={180}>
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder={t('explore.searchPlaceholder')}
            accessibilityLabel={t('explore.searchLabel')}
            style={styles.search}
          />
        </Reveal>

        <Reveal delay={240} direction="fade">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
            accessibilityLabel={t('explore.filtersLabel')}
          >
            {(['all', ...exploreCategories] as ExploreFilter[]).map((category) => (
              <Chip
                key={category}
                label={t(`explore.categories.${category}`)}
                selected={exploreCategory === category}
                onPress={() => setExploreCategory(category)}
              />
            ))}
          </ScrollView>
        </Reveal>

        <View style={styles.metaRow}>
          <Reveal delay={280} direction="fade">
            <AppText variant="captionMedium" color={colors.textMuted} accessibilityLiveRegion="polite">
              {t('explore.count', { count: filtered.length })}
            </AppText>
          </Reveal>
          {filtersActive && filtered.length > 0 ? (
            <Reveal delay={300} direction="fade">
              <AppText
                variant="captionMedium"
                color={colors.accentStrong}
                onPress={clearFilters}
                suppressHighlighting
                accessibilityRole="button"
                accessibilityLabel={t('explore.emptyAction')}
              >
                {t('explore.emptyAction')}
              </AppText>
            </Reveal>
          ) : null}
        </View>

        {filtered.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title={hasQuery ? t('explore.emptyTitle', { query: query.trim() }) : t('explore.emptyGenericTitle')}
            message={hasQuery ? t('explore.emptyMessage') : t('explore.emptyGenericMessage')}
            actionLabel={t('explore.emptyAction')}
            onAction={clearFilters}
          />
        ) : (
          <AnimatedList
            key={`${exploreCategory}-${columns}`}
            data={filtered}
            keyExtractor={(item) => item.id}
            initialDelay={260}
            stagger={55}
            style={[styles.grid, { maxWidth: Math.min(width, 980) }]}
            itemStyle={{ width: cardWidth }}
            renderItem={(item) => (
              <Card
                image={images[item.image]}
                eyebrow={l(item.eyebrow)}
                title={l(item.title)}
                subtitle={l(item.summary)}
                height={264}
                badge={
                  item.schedule || item.alwaysOpen ? (
                    <OpenStatusBadge schedule={item.schedule} alwaysOpen={item.alwaysOpen} />
                  ) : (
                    <Badge label={t(`explore.categories.${item.category}`)} tone="dark" icon={item.icon} />
                  )
                }
                topRight={<FavoriteButton itemId={item.id} title={l(item.title)} size={36} />}
                onPress={() => setSelected(item)}
                accessibilityLabel={t('explore.openDetails', { title: l(item.title) })}
              />
            )}
          />
        )}
      </Screen>

      <ExploreDetailSheet item={selected} onClose={() => setSelected(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  errorWrap: {
    justifyContent: 'center',
  },
  search: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.xs,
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
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
});
