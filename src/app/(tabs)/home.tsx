import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Badge, OpenStatusBadge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ExploreDetailSheet } from '@/components/ExploreDetailSheet';
import { FavoriteButton } from '@/components/FavoriteButton';
import { GlassCard } from '@/components/GlassCard';
import { LanguageSheet } from '@/components/LanguageSheet';
import { PulseDot } from '@/components/PulseDot';
import { useRequestFlow } from '@/components/requests/RequestFlowProvider';
import { Reveal } from '@/components/Reveal';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { HomeSkeleton } from '@/components/Skeletons';
import { SmartImage } from '@/components/SmartImage';
import { ErrorState } from '@/components/states/ErrorState';
import { EmptyState } from '@/components/states/EmptyState';
import {
  diningVenues,
  excursions,
  hotel,
  images,
  rooms,
  todayEvents,
} from '@/data';
import { useContentLoader } from '@/hooks/useContentLoader';
import { useLocalized } from '@/hooks/useLocalized';
import { useNowMinutes } from '@/hooks/useNowMinutes';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import { useSessionProfile } from '@/hooks/useSessionProfile';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { countActiveRequests } from '@/lib/requestPresentation';
import { formatMinutes } from '@/lib/time';
import { useAppStore } from '@/store/useAppStore';
import { useRequestStore } from '@/store/useRequestStore';
import {
  colors,
  gradients,
  motion,
  radius,
  screen,
  shadows,
  spacing,
  type IconName,
} from '@/theme';
import type { ExploreItem, HotelEvent } from '@/types/content';

type EventStatus = 'live' | 'next' | 'done';

const STATUS_RANK: Record<EventStatus, number> = { live: 0, next: 1, done: 2 };

function eventStatus(event: HotelEvent, now: number): EventStatus {
  if (now >= event.start && now < event.end) return 'live';
  if (now < event.start) return 'next';
  return 'done';
}

export default function HomeScreen() {
  const t = useT();
  const { l, language } = useLocalized();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const profile = useSessionProfile();
  const { openFlow } = useRequestFlow();
  const activeRequests = useRequestStore((state) => countActiveRequests(state.requests));
  const { height: windowHeight } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const now = useNowMinutes();
  const loader = useContentLoader(850);
  const setExploreCategory = useAppStore((state) => state.setExploreCategory);

  const [languageOpen, setLanguageOpen] = useState(false);
  const [selected, setSelected] = useState<ExploreItem | null>(null);

  useScreenStatusBar(loader.isError ? 'dark' : 'light');

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const heroImageStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return { transform: [{ scale: 1.05 }] };
    }
    const y = Math.max(scrollY.value, 0);
    return { transform: [{ translateY: y * 0.32 }, { scale: 1.06 }] };
  });

  const sortedEvents = useMemo(() => {
    return todayEvents
      .map((event) => ({ event, status: eventStatus(event, now) }))
      .sort((a, b) => {
        const rank = STATUS_RANK[a.status] - STATUS_RANK[b.status];
        if (rank !== 0) return rank;
        return a.status === 'done' ? b.event.end - a.event.end : a.event.start - b.event.start;
      })
      .slice(0, 4);
  }, [now]);

  if (loader.isLoading) {
    return <HomeSkeleton />;
  }

  if (loader.isError) {
    return (
      <Screen statusBarStyle="dark" contentContainerStyle={styles.errorWrap}>
        <ErrorState onRetry={loader.retry} />
      </Screen>
    );
  }

  const heroHeight = Math.min(630, Math.max(530, windowHeight * 0.68));
  const greetingKey =
    now < 12 * 60
      ? 'home.greetings.morning'
      : now < 18 * 60
        ? 'home.greetings.afternoon'
        : 'home.greetings.evening';
  const firstName = profile.firstName;

  const handleRefresh = () => {
    haptics.tap();
    loader.refresh();
  };

  const openCategory = (category: 'stay' | 'dining' | 'wellness' | 'excursions') => {
    setExploreCategory(category);
    router.push('/explore');
  };

  const quickActions: { id: string; label: string; icon: IconName; onPress: () => void }[] = [
    {
      id: 'table',
      label: t('home.quick.table'),
      icon: 'restaurant-outline',
      onPress: () => openFlow('restaurant'),
    },
    {
      id: 'spa',
      label: t('home.quick.spa'),
      icon: 'flower-outline',
      onPress: () => openFlow('spa'),
    },
    {
      id: 'room-service',
      label: t('home.quick.roomService'),
      icon: 'cart-outline',
      onPress: () => openFlow('roomService'),
    },
    {
      id: 'requests',
      label: t('home.quick.requests'),
      icon: 'list-outline',
      onPress: () => router.push('/requests'),
    },
  ];

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        style={styles.flex}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingBottom: screen.tabBarHeight + spacing['5xl'] + insets.bottom + 16 }}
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
        {/* ── Hero ─────────────────────────────────────────────── */}
        <View style={[styles.hero, { height: heroHeight }]}>
          <Animated.View style={[styles.heroImageWrap, heroImageStyle]}>
            <SmartImage
              source={images.sunrise}
              fallback={images.placeholder}
              style={styles.heroImage}
              tone="dark"
              accessibilityLabel={hotel.taglines[language]}
            />
          </Animated.View>
          <LinearGradient
            colors={gradients.heroScrimStrong}
            locations={[0, 0.42, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          <View style={[styles.heroInner, { paddingTop: insets.top + spacing.sm, paddingBottom: spacing['4xl'] }]}>
            <View style={styles.heroTopBar}>
              <Reveal direction="fade" timing>
                <Pressable
                  onLongPress={() => {
                    haptics.success();
                    router.push('/staff');
                  }}
                  delayLongPress={550}
                  accessibilityRole="image"
                  accessibilityLabel={hotel.shortName}
                  accessibilityHint={t('staff.footerHint')}
                >
                  <SmartImage
                    source={images.logoWhite}
                    fallback={images.logoFallback}
                    style={styles.logo}
                    resizeMode="contain"
                    placeholder={false}
                  />
                </Pressable>
              </Reveal>
              <Reveal direction="fade" timing delay={80}>
                <View style={styles.heroActions}>
                  <Pressable
                    onPress={() => {
                      haptics.tap();
                      router.push('/requests');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={t('a11y.openRequests')}
                    hitSlop={8}
                    style={({ pressed }) => [styles.glassCircle, pressed && styles.pressed]}
                  >
                    <Ionicons name="notifications-outline" size={19} color={colors.textOnDark} />
                    {activeRequests > 0 ? (
                      <View style={styles.requestBadge}>
                        <AppText variant="captionMedium" color={colors.textOnGold} style={styles.requestBadgeText}>
                          {activeRequests > 9 ? '9+' : activeRequests}
                        </AppText>
                      </View>
                    ) : (
                      <View style={styles.bellDot} />
                    )}
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      haptics.tap();
                      setLanguageOpen(true);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={t('a11y.openLanguage')}
                    hitSlop={8}
                    style={({ pressed }) => [styles.glassPill, pressed && styles.pressed]}
                  >
                    <Ionicons name="globe-outline" size={17} color={colors.gold300} />
                    <AppText variant="overline" color={colors.textOnDark}>
                      {language.toUpperCase()}
                    </AppText>
                  </Pressable>
                </View>
              </Reveal>
            </View>

            <View style={styles.heroBottom}>
              <Reveal delay={140}>
                <View style={styles.eyebrowRow}>
                  <View style={styles.goldRule} />
                  <AppText variant="overline" color={colors.gold300}>
                    {t('home.eyebrow')}
                  </AppText>
                </View>
              </Reveal>
              <Reveal delay={200} offset={26}>
                <AppText variant="display" color={colors.textOnDark} maxFontSizeMultiplier={1.4}>
                  {t('home.greeting', { greeting: t(greetingKey), name: firstName })}
                </AppText>
              </Reveal>
              <Reveal delay={290}>
                <AppText variant="quote" color={colors.gold200} maxFontSizeMultiplier={1.4}>
                  {t('home.tagline')}
                </AppText>
              </Reveal>
              <Reveal delay={360}>
                <View style={styles.heroPills}>
                  <HeroPill icon="sunny-outline" iconColor={colors.gold300} label={t('home.weather')} />
                  <HeroPill icon="water-outline" iconColor={colors.teal300} label={t('home.sea')} />
                </View>
              </Reveal>
            </View>
          </View>
        </View>

        {/* ── Content sheet overlapping the hero ──────────────── */}
        <View style={styles.sheet}>
          <Reveal delay={80} offset={18}>
            <GlassCard tone="light" intensity={60} style={[styles.stayCard, shadows.card]} padding={spacing.lg}>
              {profile.isGuest ? (
                <>
                  <View style={styles.stayTop}>
                    <View style={styles.stayInfo}>
                      <AppText variant="overline" color={colors.accentStrong}>
                        {t('home.stay.guestEyebrow')}
                      </AppText>
                      <AppText variant="h3">{t('home.stay.guestTitle')}</AppText>
                      <AppText variant="caption" color={colors.textSecondary} style={styles.guestStayHint}>
                        {t('home.stay.guestHint')}
                      </AppText>
                    </View>
                    <View style={styles.stayArrow}>
                      <Ionicons name="sparkles-outline" size={18} color={colors.gold300} />
                    </View>
                  </View>
                  <Button
                    label={t('auth.signIn')}
                    onPress={() => {
                      router.push({ pathname: '/auth', params: { mode: 'login' } });
                    }}
                    variant="primary"
                    size="sm"
                    icon="log-in-outline"
                    fullWidth
                    style={styles.guestStayButton}
                  />
                </>
              ) : (
                <>
                  <View style={styles.stayTop}>
                    <View style={styles.stayInfo}>
                      <AppText variant="overline" color={colors.accentStrong}>
                        {t('home.stay.label')}
                      </AppText>
                      <AppText variant="h3">{profile.roomName}</AppText>
                      <View style={styles.stayMetaRow}>
                        <Badge label={t('profile.stay.roomValue', { number: profile.roomNumber })} tone="gold" icon="key-outline" />
                        <AppText variant="caption" color={colors.textSecondary} style={styles.stayGuests}>
                          {profile.guests} · {t('home.stay.nights', { count: profile.nights })}
                        </AppText>
                      </View>
                    </View>
                    <Pressable
                      onPress={() => {
                        haptics.tap();
                        router.push('/profile');
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={t('home.stay.viewStay')}
                      hitSlop={8}
                      style={({ pressed }) => [styles.stayArrow, pressed && styles.pressed]}
                    >
                      <Ionicons name="arrow-forward" size={18} color={colors.gold300} />
                    </Pressable>
                  </View>
                  <View style={styles.stayDivider} />
                  <View style={styles.stayDates}>
                    <View style={styles.stayDateCol}>
                      <AppText variant="caption" color={colors.textMuted}>
                        {t('home.stay.checkIn')}
                      </AppText>
                      <AppText variant="label">{profile.checkIn}</AppText>
                    </View>
                    <View style={styles.stayDateRule} />
                    <View style={styles.stayDateCol}>
                      <AppText variant="caption" color={colors.textMuted}>
                        {t('home.stay.checkOut')}
                      </AppText>
                      <AppText variant="label">{profile.checkOut}</AppText>
                    </View>
                  </View>
                </>
              )}
            </GlassCard>
          </Reveal>

          {/* Quick actions */}
          <View style={styles.section}>
            <Reveal delay={120}>
              <AppText variant="overline" color={colors.textMuted} style={styles.quickTitle}>
                {t('home.quick.title')}
              </AppText>
            </Reveal>
            <View style={styles.quickRow}>
              {quickActions.map((action, index) => (
                <Reveal key={action.id} delay={150 + index * 65} offset={16} style={styles.quickCell}>
                  <QuickActionButton icon={action.icon} label={action.label} onPress={action.onPress} />
                </Reveal>
              ))}
            </View>
          </View>

          {/* Today at the hotel */}
          <View style={styles.section}>
            <Reveal>
              <SectionHeader
                eyebrow={t('home.today.eyebrow')}
                title={t('home.today.title')}
                subtitle={t('home.today.subtitle')}
              />
            </Reveal>
            {sortedEvents.length === 0 ? (
              <EmptyState
                icon="calendar-outline"
                title={t('home.today.emptyTitle')}
                message={t('home.today.emptyMessage')}
              />
            ) : (
              <View style={styles.eventsList}>
                {sortedEvents.map(({ event, status }, index) => (
                  <Reveal key={event.id} delay={80 + Math.min(index, motion.maxStagger) * 70}>
                    <EventCard event={event} status={status} />
                  </Reveal>
                ))}
              </View>
            )}
          </View>

          {/* Signature dining */}
          <View style={styles.section}>
            <Reveal>
              <SectionHeader
                eyebrow={t('home.dining.eyebrow')}
                title={t('home.dining.title')}
                subtitle={t('home.dining.subtitle')}
                actionLabel={t('home.dining.action')}
                onAction={() => openCategory('dining')}
              />
            </Reveal>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carousel}
              decelerationRate="fast"
            >
              {diningVenues.slice(0, 4).map((item, index) => (
                <Reveal key={item.id} delay={100 + Math.min(index, motion.maxStagger) * 65}>
                  <Card
                    image={images[item.image]}
                    eyebrow={l(item.eyebrow)}
                    title={l(item.title)}
                    subtitle={l(item.summary)}
                    height={304}
                    style={styles.carouselCard}
                    badge={<OpenStatusBadge schedule={item.schedule} alwaysOpen={item.alwaysOpen} />}
                    topRight={<FavoriteButton itemId={item.id} title={l(item.title)} />}
                    onPress={() => setSelected(item)}
                  />
                </Reveal>
              ))}
            </ScrollView>
          </View>

          {/* Rooms & suites */}
          <View style={styles.section}>
            <Reveal>
              <SectionHeader
                eyebrow={t('home.sanctuary.eyebrow')}
                title={t('home.sanctuary.title')}
                subtitle={t('home.sanctuary.subtitle')}
                actionLabel={t('home.sanctuary.cta')}
                onAction={() => openCategory('stay')}
              />
            </Reveal>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carousel}
              decelerationRate="fast"
            >
              {rooms.map((item, index) => (
                <Reveal key={item.id} delay={100 + Math.min(index, motion.maxStagger) * 65}>
                  <Card
                    image={images[item.image]}
                    eyebrow={l(item.eyebrow)}
                    title={l(item.title)}
                    subtitle={l(item.summary)}
                    height={320}
                    style={styles.carouselCard}
                    topRight={<FavoriteButton itemId={item.id} title={l(item.title)} />}
                    onPress={() => setSelected(item)}
                  />
                </Reveal>
              ))}
            </ScrollView>
          </View>

          {/* Discover Cap Bon */}
          <View style={styles.section}>
            <Reveal>
              <SectionHeader
                eyebrow={t('home.discover.eyebrow')}
                title={t('home.discover.title')}
                subtitle={t('home.discover.subtitle')}
                actionLabel={t('home.discover.cta')}
                onAction={() => openCategory('excursions')}
              />
            </Reveal>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carousel}
              decelerationRate="fast"
            >
              {excursions.map((item, index) => (
                <Reveal key={item.id} delay={100 + Math.min(index, motion.maxStagger) * 65}>
                  <Card
                    image={images[item.image]}
                    eyebrow={l(item.eyebrow)}
                    title={l(item.title)}
                    subtitle={l(item.summary)}
                    height={276}
                    style={styles.carouselCard}
                    topRight={<FavoriteButton itemId={item.id} title={l(item.title)} />}
                    onPress={() => setSelected(item)}
                  />
                </Reveal>
              ))}
            </ScrollView>
          </View>

          {/* Footer */}
          <Reveal direction="fade" timing>
            <View style={styles.footer}>
              <View style={styles.footerRule} />
              <AppText variant="h3" align="center" color={colors.primary}>
                {t('common.appName')}
              </AppText>
              <AppText variant="caption" align="center" color={colors.textSecondary}>
                {hotel.name}
              </AppText>
              <AppText variant="caption" align="center" color={colors.textMuted}>
                {hotel.address}
              </AppText>
              <AppText variant="caption" align="center" color={colors.textFaint} style={styles.footerNote}>
                {t('common.demoNotice')}
              </AppText>
            </View>
          </Reveal>
        </View>
      </Animated.ScrollView>

      <LanguageSheet visible={languageOpen} onClose={() => setLanguageOpen(false)} />
      <ExploreDetailSheet item={selected} onClose={() => setSelected(null)} />
    </View>
  );
}

interface HeroPillProps {
  icon: IconName;
  iconColor: string;
  label: string;
}

function HeroPill({ icon, iconColor, label }: HeroPillProps) {
  return (
    <View style={styles.heroPill}>
      <Ionicons name={icon} size={15} color={iconColor} />
      <AppText variant="captionMedium" color={colors.textOnDark} maxFontSizeMultiplier={1.35}>
        {label}
      </AppText>
    </View>
  );
}

interface QuickActionButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
}

function QuickActionButton({ icon, label, onPress }: QuickActionButtonProps) {
  const pressed = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.08 }, { translateY: pressed.value * 2 }],
  }));

  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      onPressIn={() => {
        pressed.value = withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.quickAction}
    >
      <Animated.View style={[styles.quickCircle, shadows.soft, animatedStyle]}>
        <Ionicons name={icon} size={23} color={colors.primary} />
        <View style={styles.quickDot} />
      </Animated.View>
      <AppText
        variant="captionMedium"
        color={colors.textSecondary}
        align="center"
        numberOfLines={2}
        maxFontSizeMultiplier={1.4}
        style={styles.quickLabel}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

interface EventCardProps {
  event: HotelEvent;
  status: EventStatus;
}

function EventCard({ event, status }: EventCardProps) {
  const t = useT();
  const { l } = useLocalized();
  const isDone = status === 'done';

  return (
    <View style={[styles.eventCard, status === 'live' && styles.eventCardLive, isDone && styles.eventCardDone]}>
      <View style={styles.eventTimeCol}>
        <AppText variant="price" color={isDone ? colors.textMuted : colors.primary}>
          {formatMinutes(event.start)}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {formatMinutes(event.end)}
        </AppText>
        <View style={[styles.eventRail, status === 'live' && styles.eventRailLive]} />
      </View>
      <View style={styles.eventBody}>
        <View style={styles.eventHeader}>
          <View style={styles.eventTitleRow}>
            {status === 'live' ? <PulseDot color={colors.success} size={7} /> : null}
            <AppText variant="title" style={styles.eventTitle} color={isDone ? colors.textSecondary : colors.textPrimary}>
              {l(event.title)}
            </AppText>
          </View>
          {status === 'live' ? (
            <Badge label={t('home.today.live')} tone="open" dot />
          ) : status === 'next' ? (
            <Badge label={t('home.today.next')} tone="teal" />
          ) : (
            <Badge label={t('home.today.done')} tone="neutral" />
          )}
        </View>
        <View style={styles.eventLocationRow}>
          <Ionicons name="location-outline" size={13} color={colors.accentStrong} />
          <AppText variant="captionMedium" color={colors.accentStrong} style={styles.eventLocation}>
            {l(event.location)}
          </AppText>
        </View>
        <AppText variant="caption" color={colors.textSecondary} style={styles.eventDescription}>
          {l(event.description)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  errorWrap: {
    justifyContent: 'center',
  },
  hero: {
    overflow: 'hidden',
    backgroundColor: colors.surfaceNavy,
  },
  heroImageWrap: {
    position: 'absolute',
    top: -70,
    left: 0,
    right: 0,
    bottom: -70,
  },
  heroImage: {
    flex: 1,
    borderRadius: 0,
  },
  heroInner: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    width: 118,
    height: 48,
    backgroundColor: colors.transparent,
    borderRadius: 0,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
  glassPill: {
    height: 42,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.gold300,
  },
  requestBadge: {
    position: 'absolute',
    top: 1,
    right: 1,
    minWidth: 19,
    height: 19,
    paddingHorizontal: 4,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.surfaceNavy,
  },
  requestBadgeText: {
    fontSize: 10,
    lineHeight: 13,
  },
  pressed: {
    opacity: 0.72,
  },
  heroBottom: {
    gap: spacing.sm + 2,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  goldRule: {
    width: 24,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.gold300,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  sheet: {
    marginTop: -spacing['2xl'],
    borderTopLeftRadius: radius['3xl'],
    borderTopRightRadius: radius['3xl'],
    backgroundColor: colors.background,
    paddingTop: spacing.xl,
    paddingBottom: spacing['3xl'],
    gap: spacing['4xl'],
  },
  stayCard: {
    marginHorizontal: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  stayTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  stayInfo: {
    flex: 1,
    gap: 5,
  },
  stayMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: 4,
  },
  stayGuests: {
    flexShrink: 1,
  },
  guestStayHint: {
    marginTop: 4,
  },
  guestStayButton: {
    marginTop: spacing.md,
  },
  stayArrow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  stayDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  stayDates: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stayDateCol: {
    flex: 1,
    gap: 2,
  },
  stayDateRule: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.divider,
  },
  section: {
    gap: spacing.lg,
  },
  quickTitle: {
    paddingHorizontal: spacing.xl,
  },
  quickRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  quickCell: {
    flex: 1,
  },
  quickAction: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  quickCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  quickLabel: {
    minHeight: 34,
  },
  eventsList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  eventCard: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  eventCardLive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  eventCardDone: {
    backgroundColor: colors.surfaceMuted,
    shadowOpacity: 0,
    elevation: 0,
  },
  eventTimeCol: {
    width: 54,
    alignItems: 'flex-start',
    gap: 1,
  },
  eventRail: {
    width: 3,
    flex: 1,
    minHeight: 18,
    borderRadius: 2,
    marginTop: spacing.xs,
    backgroundColor: colors.sand300,
  },
  eventRailLive: {
    backgroundColor: colors.success,
  },
  eventBody: {
    flex: 1,
    gap: 5,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  eventTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eventTitle: {
    flexShrink: 1,
  },
  eventLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eventLocation: {
    flexShrink: 1,
  },
  eventDescription: {
    marginTop: 2,
  },
  carousel: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  carouselCard: {
    width: 284,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: spacing['2xl'],
    gap: 4,
  },
  footerRule: {
    width: 40,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.accent,
    marginBottom: spacing.sm,
  },
  footerNote: {
    marginTop: spacing.sm,
    maxWidth: 300,
  },
});
