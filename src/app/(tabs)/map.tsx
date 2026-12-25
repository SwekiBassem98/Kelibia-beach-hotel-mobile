import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedList } from '@/components/AnimatedList';
import { AppText } from '@/components/AppText';
import { Badge, OpenStatusBadge } from '@/components/Badge';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Reveal } from '@/components/Reveal';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SmartImage } from '@/components/SmartImage';
import { MapSkeleton } from '@/components/Skeletons';
import { useToast } from '@/components/Toast';
import { ErrorState } from '@/components/states/ErrorState';
import { hotel, images, mapFilters, mapSpots, nearbyPlaces, type MapFilter } from '@/data';
import { useContentLoader } from '@/hooks/useContentLoader';
import { useLocalized } from '@/hooks/useLocalized';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { openMapCoordinates } from '@/lib/links';
import {
  colors,
  easings,
  gradients,
  motion,
  radius,
  shadows,
  spacing,
} from '@/theme';
import type { MapSpot, NearbyPlace } from '@/types/content';

const PALMS = [
  { left: '73%', top: '49%', size: 20 },
  { left: '68%', top: '57%', size: 15 },
  { left: '77%', top: '70%', size: 22 },
  { left: '63%', top: '84%', size: 16 },
  { left: '13%', top: '42%', size: 17 },
  { left: '21%', top: '39%', size: 13 },
  { left: '4%', top: '70%', size: 18 },
  { left: '95%', top: '54%', size: 15 },
] as const;

const WINDOWS = [0, 1, 2, 3, 4, 5] as const;

export default function MapScreen() {
  const t = useT();
  const { l } = useLocalized();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const loader = useContentLoader(750);

  const [filter, setFilter] = useState<MapFilter>('all');
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>('spot-beach');
  const [selectedNearby, setSelectedNearby] = useState<NearbyPlace | null>(null);
  const [lastNearby, setLastNearby] = useState<NearbyPlace | null>(null);

  const visibleSpots = useMemo(() => {
    if (filter === 'nearby') return [];
    if (filter === 'all') return mapSpots;
    return mapSpots.filter((spot) => spot.category === filter);
  }, [filter]);

  const selectedSpot = useMemo(
    () => visibleSpots.find((spot) => spot.id === selectedSpotId) ?? null,
    [visibleSpots, selectedSpotId],
  );

  const mapHeight = Math.min(440, Math.max(378, width * 0.96));

  const chooseFilter = (next: MapFilter) => {
    setFilter(next);
    if (next === 'nearby') {
      setSelectedSpotId(null);
      return;
    }
    const nextSpots = next === 'all' ? mapSpots : mapSpots.filter((spot) => spot.category === next);
    if (!nextSpots.some((spot) => spot.id === selectedSpotId)) {
      setSelectedSpotId(nextSpots[0]?.id ?? null);
    }
  };

  const handleRefresh = () => {
    haptics.tap();
    loader.refresh();
  };

  if (loader.isLoading) {
    return <MapSkeleton />;
  }

  if (loader.isError) {
    return (
      <Screen statusBarStyle="dark" contentContainerStyle={styles.errorWrap}>
        <ErrorState onRetry={loader.retry} />
      </Screen>
    );
  }

  const openSpotInMaps = async () => {
    const ok = await openMapCoordinates(hotel.coordinates.latitude, hotel.coordinates.longitude);
    if (!ok) toast.show({ title: t('services.linkError'), tone: 'warning' });
  };

  const nearbyShown = selectedNearby ?? lastNearby;

  const openNearbyInMaps = async (place: NearbyPlace) => {
    const ok = await openMapCoordinates(place.coordinates.latitude, place.coordinates.longitude);
    if (!ok) toast.show({ title: t('services.linkError'), tone: 'warning' });
  };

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
        <ScreenHeader eyebrow={t('map.eyebrow')} title={t('map.title')} subtitle={t('map.subtitle')} />

        <Reveal delay={160} direction="fade">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
            accessibilityLabel={t('map.filtersLabel')}
          >
            {mapFilters.map((item) => (
              <Chip
                key={item}
                label={t(`map.filters.${item}`)}
                selected={filter === item}
                onPress={() => chooseFilter(item)}
              />
            ))}
          </ScrollView>
        </Reveal>

        {/* Illustrated resort map */}
        <Reveal delay={220}>
          <View
            style={[styles.mapFrame, shadows.card, { height: mapHeight }]}
            accessibilityLabel={t('map.mapLabel')}
          >
            <LinearGradient
              colors={gradients.mapSea}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={StyleSheet.absoluteFill}
            />

            {/* Sea shimmer lines */}
            <View style={[styles.wave, { top: '7%', left: '8%', width: '22%' }]} pointerEvents="none" />
            <View style={[styles.wave, { top: '13%', left: '56%', width: '28%' }]} pointerEvents="none" />
            <View style={[styles.wave, { top: '19%', left: '26%', width: '18%' }]} pointerEvents="none" />

            {/* Land masses */}
            <View style={styles.beachStrip} pointerEvents="none" />
            <View style={styles.land} pointerEvents="none" />
            <View style={styles.grassPatch} pointerEvents="none" />
            <View style={styles.pathVertical} pointerEvents="none" />
            <View style={styles.pathHorizontal} pointerEvents="none" />
            <View style={styles.pathDiagonal} pointerEvents="none" />
            <View style={styles.poolDeck} pointerEvents="none" />
            <View style={styles.poolWater} pointerEvents="none" />
            <View style={styles.poolSmall} pointerEvents="none" />
            <View style={styles.poolBridge} pointerEvents="none" />

            <View style={styles.spaDome} pointerEvents="none">
              <View style={styles.spaDomeInner} />
            </View>

            <View style={styles.mainBuilding} pointerEvents="none">
              <View style={styles.windowsRow}>
                {WINDOWS.map((item) => (
                  <View key={item} style={styles.window} />
                ))}
              </View>
            </View>
            <View style={styles.buildingWing} pointerEvents="none" />
            <View style={styles.theatreBlock} pointerEvents="none" />
            <View style={styles.court} pointerEvents="none">
              <View style={styles.courtLine} />
            </View>

            {PALMS.map((palm, index) => (
              <View
                key={index}
                pointerEvents="none"
                style={[
                  styles.palm,
                  { left: palm.left, top: palm.top, width: palm.size, height: palm.size, borderRadius: palm.size / 2 },
                ]}
              />
            ))}

            {/* Count pill + compass */}
            <View style={styles.mapCount} pointerEvents="none">
              <Ionicons name="location" size={13} color={colors.accentStrong} />
              <AppText variant="captionMedium" color={colors.textPrimary} maxFontSizeMultiplier={1.3}>
                {t('map.pinCount', { count: visibleSpots.length })}
              </AppText>
            </View>
            <View style={styles.compass} pointerEvents="none">
              <Ionicons name="navigate" size={17} color={colors.gold700} />
            </View>

            {/* Pins */}
            {visibleSpots.map((spot, index) => (
              <MapPin
                key={spot.id}
                spot={spot}
                index={index}
                selected={spot.id === selectedSpotId}
                onPress={() => {
                  haptics.tap();
                  setSelectedSpotId(spot.id);
                }}
              />
            ))}

            {visibleSpots.length === 0 ? (
              <View style={styles.offMapOverlay} pointerEvents="box-none">
                <Reveal timing direction="fade">
                  <View style={[styles.offMapCard, shadows.floating]}>
                    <View style={styles.offMapIcon}>
                      <Ionicons name="map-outline" size={22} color={colors.accentStrong} />
                    </View>
                    <AppText variant="h3" align="center">
                      {t('map.offMapTitle')}
                    </AppText>
                    <AppText variant="caption" color={colors.textSecondary} align="center">
                      {t('map.offMapMessage')}
                    </AppText>
                    <Button
                      label={t('map.showResort')}
                      onPress={() => chooseFilter('all')}
                      variant="primary"
                      size="sm"
                      icon="arrow-back-outline"
                    />
                  </View>
                </Reveal>
              </View>
            ) : null}
          </View>
        </Reveal>

        {/* Selected place card */}
        {selectedSpot ? (
          <Reveal key={selectedSpot.id} delay={40} style={styles.spotCardWrap}>
            <View style={[styles.spotCard, shadows.card]}>
              <SmartImage
                source={images[selectedSpot.image]}
                fallback={images.placeholder}
                style={styles.spotImage}
                accessibilityLabel={l(selectedSpot.title)}
              />
              <View style={styles.spotBody}>
                <View style={styles.spotTopRow}>
                  <AppText variant="overline" color={colors.accentStrong}>
                    {t('map.selectedEyebrow')}
                  </AppText>
                  <OpenStatusBadge schedule={selectedSpot.schedule} alwaysOpen={selectedSpot.alwaysOpen} />
                </View>
                <AppText variant="h3">{l(selectedSpot.title)}</AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {l(selectedSpot.description)}
                </AppText>
                <View style={styles.spotFooter}>
                  <View style={styles.walkPill}>
                    <Ionicons name="walk-outline" size={16} color={colors.accentStrong} />
                    <AppText variant="captionMedium" color={colors.textSecondary}>
                      {t('common.walk', { count: selectedSpot.walkMinutes })}
                    </AppText>
                  </View>
                  <Button
                    label={t('map.openInMaps')}
                    onPress={() => {
                      void openSpotInMaps();
                    }}
                    variant="primary"
                    size="sm"
                    icon="navigate-outline"
                    haptic="tap"
                  />
                </View>
              </View>
            </View>
          </Reveal>
        ) : null}

        {/* Nearby escapes */}
        <View style={styles.nearbySection}>
          <Reveal>
            <View style={styles.nearbyHeader}>
              <AppText variant="overline" color={colors.accentStrong}>
                {t('map.nearby.eyebrow')}
              </AppText>
              <AppText variant="h2">{t('map.nearby.title')}</AppText>
              <AppText variant="body" color={colors.textSecondary}>
                {t('map.nearby.subtitle')}
              </AppText>
            </View>
          </Reveal>
          <AnimatedList
            data={nearbyPlaces}
            keyExtractor={(place) => place.id}
            initialDelay={80}
            stagger={70}
            style={styles.nearbyList}
            renderItem={(place) => (
              <NearbyCard
                place={place}
                title={l(place.title)}
                summary={l(place.summary)}
                meta={`${t('map.km', { value: place.distanceKm })} · ${t('map.minDrive', { count: place.driveMinutes })}`}
                onPress={() => {
                  haptics.tap();
                  setSelectedNearby(place);
                  setLastNearby(place);
                }}
              />
            )}
          />
        </View>
      </Screen>

      {/* Nearby detail sheet */}
      <BottomSheet
        visible={Boolean(selectedNearby)}
        onClose={() => setSelectedNearby(null)}
        contentContainerStyle={styles.sheetContent}
        footer={
          nearbyShown ? (
            <Button
              label={t('map.nearbyDetail.mapsCta')}
              onPress={() => {
                void openNearbyInMaps(nearbyShown);
              }}
              variant="gold"
              size="lg"
              icon="navigate-outline"
              fullWidth
              haptic="press"
            />
          ) : null
        }
      >
        {nearbyShown ? (
          <>
            <Reveal direction="fade" timing>
              <SmartImage
                source={images[nearbyShown.image]}
                fallback={images.placeholder}
                style={styles.sheetHero}
                accessibilityLabel={l(nearbyShown.title)}
              />
            </Reveal>
            <Reveal delay={70}>
              <View style={styles.sheetBadges}>
                <Badge
                  label={t('map.km', { value: nearbyShown.distanceKm })}
                  tone="teal"
                  icon="navigate-outline"
                />
                <Badge
                  label={t('map.minDrive', { count: nearbyShown.driveMinutes })}
                  tone="gold"
                  icon="car-outline"
                />
              </View>
            </Reveal>
            <Reveal delay={110}>
              <AppText variant="h1">{l(nearbyShown.title)}</AppText>
            </Reveal>
            <Reveal delay={150}>
              <AppText variant="bodyMedium" color={colors.textSecondary}>
                {l(nearbyShown.summary)}
              </AppText>
            </Reveal>
            <Reveal delay={190}>
              <AppText variant="body" color={colors.textSecondary}>
                {l(nearbyShown.description)}
              </AppText>
            </Reveal>
            <Reveal delay={230}>
              <View style={styles.highlightsBlock}>
                <AppText variant="h3">{t('map.nearbyDetail.highlightsTitle')}</AppText>
                <View style={styles.highlightsCard}>
                  {nearbyShown.highlights.map((highlight, index) => (
                    <View
                      key={index}
                      style={[styles.highlightRow, index < nearbyShown.highlights.length - 1 && styles.highlightDivider]}
                    >
                      <Ionicons name="checkmark-circle" size={19} color={colors.accentStrong} />
                      <AppText variant="body" color={colors.textSecondary} style={styles.highlightText}>
                        {l(highlight)}
                      </AppText>
                    </View>
                  ))}
                </View>
              </View>
            </Reveal>
            <View style={styles.sheetStatsRow}>
              <View style={styles.sheetStat}>
                <AppText variant="captionMedium" color={colors.textMuted}>
                  {t('map.nearbyDetail.distance')}
                </AppText>
                <AppText variant="title">{t('map.km', { value: nearbyShown.distanceKm })}</AppText>
              </View>
              <View style={styles.sheetStatRule} />
              <View style={styles.sheetStat}>
                <AppText variant="captionMedium" color={colors.textMuted}>
                  {t('map.nearbyDetail.drive')}
                </AppText>
                <AppText variant="title">{t('map.minDrive', { count: nearbyShown.driveMinutes })}</AppText>
              </View>
            </View>
          </>
        ) : null}
      </BottomSheet>
    </>
  );
}

interface MapPinProps {
  spot: MapSpot;
  index: number;
  selected: boolean;
  onPress: () => void;
}

function MapPin({ spot, index, selected, onPress }: MapPinProps) {
  const t = useT();
  const { l } = useLocalized();
  const reduceMotion = useReducedMotion();
  const enter = useSharedValue(reduceMotion ? 1 : 0);
  const active = useSharedValue(selected ? 1 : 0);
  const halo = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      enter.value = 1;
      return;
    }
    enter.value = withDelay(
      Math.min(index, 10) * 35,
      withSpring(1, motion.springs.bouncy),
    );
  }, [enter, index, reduceMotion]);

  useEffect(() => {
    active.value = withSpring(selected ? 1 : 0, motion.springs.snappy);
  }, [active, selected]);

  useEffect(() => {
    if (selected && !reduceMotion) {
      halo.value = 0;
      halo.value = withRepeat(withTiming(1, { duration: 1600, easing: easings.out }), -1, false);
    } else {
      cancelAnimation(halo);
      halo.value = 0;
    }
    return () => cancelAnimation(halo);
  }, [halo, reduceMotion, selected]);

  const pinStyle = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ scale: enter.value * (0.94 + active.value * 0.2) }],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: (1 - halo.value) * 0.6,
    transform: [{ scale: 1 + halo.value * 1.4 }],
  }));

  return (
    <View
      style={[
        styles.pinWrap,
        { left: `${spot.position.x}%`, top: `${spot.position.y}%` },
        selected ? styles.pinWrapSelected : null,
      ]}
    >
      <Animated.View style={[styles.pinHalo, haloStyle]} pointerEvents="none" />
      <Animated.View style={pinStyle}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          accessibilityLabel={t('map.pinLabel', { title: l(spot.title), minutes: spot.walkMinutes })}
          hitSlop={8}
          style={[styles.pin, selected && styles.pinSelected]}
        >
          <Ionicons name={spot.icon} size={16} color={selected ? colors.gold300 : colors.primary} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

interface NearbyCardProps {
  place: NearbyPlace;
  title: string;
  summary: string;
  meta: string;
  onPress: () => void;
}

function NearbyCard({ place, title, summary, meta, onPress }: NearbyCardProps) {
  const pressed = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.025 }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        pressed.value = withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${summary}`}
    >
      <Animated.View style={[styles.nearbyCard, shadows.soft, animatedStyle]}>
        <SmartImage
          source={images[place.image]}
          fallback={images.placeholder}
          style={styles.nearbyImage}
          accessibilityLabel={title}
        />
        <View style={styles.nearbyBody}>
          <AppText variant="captionMedium" color={colors.accentStrong} numberOfLines={1}>
            {meta}
          </AppText>
          <AppText variant="title" numberOfLines={1}>
            {title}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={2}>
            {summary}
          </AppText>
        </View>
        <View style={styles.nearbyArrow}>
          <Ionicons name="chevron-forward" size={17} color={colors.gold300} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  errorWrap: {
    justifyContent: 'center',
  },
  chips: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  mapFrame: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.sm,
    borderRadius: radius['2xl'],
    overflow: 'hidden',
    backgroundColor: colors.mapSea,
    borderWidth: 1,
    borderColor: colors.border,
  },
  wave: {
    position: 'absolute',
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.glassLight,
    opacity: 0.45,
  },
  beachStrip: {
    position: 'absolute',
    left: '-4%',
    right: '-4%',
    top: '27%',
    height: '11%',
    backgroundColor: colors.mapSand,
    borderRadius: 120,
    transform: [{ rotate: '-2deg' }],
  },
  land: {
    position: 'absolute',
    left: '-8%',
    right: '-8%',
    top: '35%',
    bottom: '-12%',
    backgroundColor: colors.mapGrass,
    borderTopLeftRadius: 150,
    borderTopRightRadius: 70,
  },
  grassPatch: {
    position: 'absolute',
    right: '-6%',
    bottom: '-8%',
    width: '58%',
    height: '58%',
    backgroundColor: colors.mapGrassDeep,
    borderRadius: 160,
    opacity: 0.85,
  },
  pathVertical: {
    position: 'absolute',
    left: '47%',
    top: '34%',
    bottom: 0,
    width: 12,
    backgroundColor: colors.mapPath,
    opacity: 0.85,
  },
  pathHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '60%',
    height: 12,
    backgroundColor: colors.mapPath,
    opacity: 0.82,
  },
  pathDiagonal: {
    position: 'absolute',
    left: '4%',
    top: '37%',
    width: '58%',
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.mapPath,
    opacity: 0.62,
    transform: [{ rotate: '23deg' }],
  },
  poolDeck: {
    position: 'absolute',
    left: '21%',
    top: '42%',
    width: '35%',
    height: '18%',
    borderRadius: 46,
    backgroundColor: colors.mapSand,
    borderWidth: 2,
    borderColor: colors.mapPath,
    transform: [{ rotate: '-6deg' }],
  },
  poolWater: {
    position: 'absolute',
    left: '23%',
    top: '44%',
    width: '31%',
    height: '14%',
    borderRadius: 38,
    backgroundColor: colors.mapPool,
    borderWidth: 2,
    borderColor: colors.mapPath,
    transform: [{ rotate: '-6deg' }],
  },
  poolSmall: {
    position: 'absolute',
    left: '56%',
    top: '45%',
    width: '10%',
    height: '8%',
    borderRadius: 30,
    backgroundColor: colors.mapPool,
    borderWidth: 2,
    borderColor: colors.mapPath,
  },
  poolBridge: {
    position: 'absolute',
    left: '42%',
    top: '46%',
    width: 34,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.mapPath,
    transform: [{ rotate: '-24deg' }],
  },
  spaDome: {
    position: 'absolute',
    left: '75%',
    top: '37%',
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.mapBuilding,
    borderWidth: 4,
    borderColor: colors.mapRoof,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  spaDomeInner: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.mapPool,
    borderWidth: 2,
    borderColor: colors.mapPath,
  },
  mainBuilding: {
    position: 'absolute',
    left: '29%',
    top: '71%',
    width: '38%',
    height: '13%',
    borderRadius: 14,
    backgroundColor: colors.mapBuilding,
    borderWidth: 2,
    borderColor: colors.mapRoof,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-2deg' }],
    ...shadows.soft,
  },
  windowsRow: {
    flexDirection: 'row',
    gap: 9,
  },
  window: {
    width: 8,
    height: 12,
    borderRadius: 2,
    backgroundColor: colors.mapRoof,
    opacity: 0.75,
  },
  buildingWing: {
    position: 'absolute',
    left: '9%',
    top: '73%',
    width: '17%',
    height: '11%',
    borderRadius: 12,
    backgroundColor: colors.mapBuilding,
    borderWidth: 2,
    borderColor: colors.mapRoof,
    transform: [{ rotate: '7deg' }],
    ...shadows.soft,
  },
  theatreBlock: {
    position: 'absolute',
    left: '74%',
    top: '80%',
    width: '17%',
    height: '10%',
    borderRadius: 12,
    backgroundColor: colors.mapBuilding,
    borderWidth: 2,
    borderColor: colors.mapRoof,
    ...shadows.soft,
  },
  court: {
    position: 'absolute',
    left: '5%',
    top: '53%',
    width: '18%',
    height: '14%',
    borderRadius: 10,
    backgroundColor: colors.tealSoft,
    borderWidth: 2,
    borderColor: colors.mapPath,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-6deg' }],
  },
  courtLine: {
    width: 2,
    height: '76%',
    backgroundColor: colors.mapPath,
    opacity: 0.9,
  },
  palm: {
    position: 'absolute',
    backgroundColor: colors.palm500,
    opacity: 0.68,
    borderWidth: 2,
    borderColor: colors.palm600,
  },
  mapCount: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.glassLightStrong,
    borderWidth: 1,
    borderColor: colors.glassBorderLight,
  },
  compass: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassLightStrong,
    borderWidth: 1,
    borderColor: colors.glassBorderLight,
  },
  pinWrap: {
    position: 'absolute',
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  pinWrapSelected: {
    zIndex: 6,
  },
  pinHalo: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: colors.gold500,
  },
  pin: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    ...shadows.card,
  },
  pinSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.gold300,
  },
  offMapOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.overlaySoft,
  },
  offMapCard: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.glassLightStrong,
    borderWidth: 1,
    borderColor: colors.glassBorderLight,
    maxWidth: 320,
  },
  offMapIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  spotCardWrap: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
  },
  spotCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  spotImage: {
    height: 158,
    borderRadius: 0,
  },
  spotBody: {
    padding: spacing.lg,
    gap: spacing.xs + 3,
  },
  spotTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  spotFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  walkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  nearbySection: {
    marginTop: spacing['4xl'],
    gap: spacing.lg,
  },
  nearbyHeader: {
    paddingHorizontal: spacing.xl,
    gap: spacing.xs + 2,
  },
  nearbyList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  nearbyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nearbyImage: {
    width: 88,
    height: 88,
    borderRadius: radius.lg,
  },
  nearbyBody: {
    flex: 1,
    gap: 3,
  },
  nearbyArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  sheetContent: {
    paddingBottom: spacing['2xl'],
    gap: spacing.md,
  },
  sheetHero: {
    height: 196,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceMuted,
  },
  sheetBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  highlightsBlock: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  highlightsCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  highlightDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  highlightText: {
    flex: 1,
  },
  sheetStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.xs,
  },
  sheetStat: {
    flex: 1,
    gap: 2,
    alignItems: 'center',
  },
  sheetStatRule: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.divider,
  },
});

