import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedToggle } from '@/components/AnimatedToggle';
import { AppText } from '@/components/AppText';
import { Badge, OpenStatusBadge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ExploreDetailSheet } from '@/components/ExploreDetailSheet';
import { FavoriteButton } from '@/components/FavoriteButton';
import { Reveal } from '@/components/Reveal';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ProfileSkeleton } from '@/components/Skeletons';
import { useToast } from '@/components/Toast';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { getExploreItem, hotel, images } from '@/data';
import { useContentLoader } from '@/hooks/useContentLoader';
import { useLocalized } from '@/hooks/useLocalized';
import { useSessionProfile } from '@/hooks/useSessionProfile';
import { supportedLanguages, useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { openUrl } from '@/lib/links';
import { countActiveRequests } from '@/lib/requestPresentation';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, gradients, motion, radius, shadows, spacing } from '@/theme';
import type { ExploreItem, Language } from '@/types/content';

const LANGUAGE_CODES: Record<Language, string> = { fr: 'FR', en: 'EN', it: 'IT' };

export default function ProfileScreen() {
  const t = useT();
  const { l } = useLocalized();
  const router = useRouter();
  const toast = useToast();
  const profile = useSessionProfile();
  const logout = useAuthStore((state) => state.logout);
  const requests = useRequestStore((state) => state.requests);
  const activeRequests = useMemo(() => countActiveRequests(requests), [requests]);
  const { width } = useWindowDimensions();
  const reduceMotion = Boolean(useReducedMotion());

  // Profile is the control centre for the demo error switch, so it only fails once
  // if the app was launched with the demo error already enabled (then Retry recovers).
  const [initialSimulateError] = useState(() => useAppStore.getState().simulateError);
  const [forcedReady, setForcedReady] = useState(false);
  const loader = useContentLoader(700, initialSimulateError && !forcedReady);

  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const favorites = useAppStore((state) => state.favorites);
  const clearFavorites = useAppStore((state) => state.clearFavorites);
  const hapticsEnabled = useAppStore((state) => state.hapticsEnabled);
  const setHapticsEnabled = useAppStore((state) => state.setHapticsEnabled);
  const simulateError = useAppStore((state) => state.simulateError);
  const setSimulateError = useAppStore((state) => state.setSimulateError);
  const setExploreCategory = useAppStore((state) => state.setExploreCategory);

  const [selectedFavorite, setSelectedFavorite] = useState<ExploreItem | null>(null);

  const favoriteItems = useMemo(
    () => favorites.map((id) => getExploreItem(id)).filter((item): item is ExploreItem => Boolean(item)),
    [favorites],
  );

  const handleRefresh = () => {
    haptics.tap();
    if (initialSimulateError && !forcedReady) setForcedReady(true);
    loader.refresh();
  };

  const handleRetry = () => {
    setForcedReady(true);
    loader.retry();
  };

  const openLink = async (url: string) => {
    const ok = await openUrl(url);
    if (!ok) toast.show({ title: t('profile.contact.linkError'), tone: 'warning' });
  };

  const chooseLanguage = (next: Language) => {
    if (next === language) return;
    setLanguage(next);
    haptics.select();
    toast.show({ title: t('languages.changed'), message: t('languages.sheetSubtitle') });
  };

  const clearAllFavorites = () => {
    if (favorites.length === 0) {
      toast.show({ title: t('profile.preferences.resetEmpty'), tone: 'info' });
      return;
    }
    clearFavorites();
    toast.show({ title: t('profile.preferences.resetDone'), tone: 'info' });
  };

  const handleSignOut = () => {
    haptics.press();
    logout();
    router.replace('/onboarding');
  };

  const openAccount = () => {
    haptics.tap();
    router.push({ pathname: '/auth', params: { mode: 'login' } });
  };

  if (loader.isLoading) {
    return <ProfileSkeleton />;
  }

  if (loader.isError) {
    return (
      <Screen statusBarStyle="dark" contentContainerStyle={styles.errorWrap}>
        <ErrorState onRetry={handleRetry} />
      </Screen>
    );
  }

  const favoriteCardWidth = Math.min(272, Math.max(236, width * 0.68));
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const { firstName, initials } = profile;

  const contactRows: { id: string; icon: React.ComponentProps<typeof Ionicons>['name']; label: string; url: string }[] = [
    { id: 'call', icon: 'call-outline', label: t('profile.contact.callReception'), url: `tel:${hotel.phone}` },
    { id: 'whatsapp', icon: 'logo-whatsapp', label: t('profile.contact.whatsapp'), url: hotel.whatsappUrl },
    { id: 'email-reception', icon: 'mail-outline', label: t('profile.contact.emailReception'), url: `mailto:${hotel.emails.reception}` },
    { id: 'email-sales', icon: 'briefcase-outline', label: t('profile.contact.emailSales'), url: `mailto:${hotel.emails.sales}` },
    { id: 'website', icon: 'globe-outline', label: t('profile.contact.website'), url: hotel.website },
  ];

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
        <ScreenHeader
          eyebrow={t('profile.eyebrow')}
          title={t('profile.title', { name: firstName })}
          subtitle={t('profile.subtitle')}
        />

        <View style={styles.stack}>
          {/* ── Guest stay card ─────────────────────────────── */}
          <Reveal delay={160} style={styles.padded}>
            <View style={[styles.guestCard, shadows.card]}>
              <LinearGradient
                colors={gradients.navyDeep}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.guestOrbOne} pointerEvents="none" />
              <View style={styles.guestOrbTwo} pointerEvents="none" />

              <View style={styles.guestTop}>
                <View style={styles.guestIdentity}>
                  <View style={styles.avatar}>
                    <AppText variant="h3" color={colors.textOnGold}>
                      {initials}
                    </AppText>
                  </View>
                  <View style={styles.guestNameCol}>
                    <AppText variant="title" color={colors.textOnDark}>
                      {profile.name}
                    </AppText>
                    <AppText variant="overline" color={colors.gold300} style={styles.tierText}>
                      {profile.tier}
                    </AppText>
                  </View>
                </View>
                {profile.isGuest ? null : <Badge label={profile.stayStatus} tone="gold" dot />}
              </View>

              {profile.isGuest ? (
                <>
                  <View style={styles.guestRoomRow}>
                    <View style={styles.guestRoomIcon}>
                      <Ionicons name="compass-outline" size={19} color={colors.gold300} />
                    </View>
                    <View style={styles.guestRoomText}>
                      <AppText variant="h2" color={colors.textOnDark}>
                        {t('profile.guestCard.title')}
                      </AppText>
                      <AppText variant="body" color={colors.textOnDarkMuted} style={styles.guestCardHint}>
                        {t('profile.guestCard.hint')}
                      </AppText>
                    </View>
                  </View>
                  <Button
                    label={t('profile.account.signIn')}
                    onPress={openAccount}
                    variant="gold"
                    size="md"
                    icon="log-in-outline"
                    fullWidth
                  />
                </>
              ) : (
                <>
              <View style={styles.guestRoomRow}>
                <View style={styles.guestRoomIcon}>
                  <Ionicons name="bed-outline" size={19} color={colors.gold300} />
                </View>
                <View style={styles.guestRoomText}>
                  <AppText variant="h2" color={colors.textOnDark}>
                    {profile.roomName}
                  </AppText>
                  <AppText variant="caption" color={colors.textOnDarkMuted}>
                    {t('profile.stay.roomValue', { number: profile.roomNumber })} · {profile.building}
                  </AppText>
                </View>
              </View>

              <View style={styles.guestDivider} />

              <View style={styles.factsGrid}>
                <GuestFact label={t('profile.stay.checkIn')} value={profile.checkIn} />
                <GuestFact label={t('profile.stay.checkOut')} value={profile.checkOut} />
                <GuestFact label={t('profile.stay.nights')} value={String(profile.nights)} />
                <GuestFact label={t('profile.stay.guests')} value={profile.guests} />
              </View>

              <View style={styles.boardRow}>
                <Ionicons name="restaurant-outline" size={15} color={colors.teal300} />
                <AppText variant="caption" color={colors.textOnDarkMuted}>
                  {t('profile.stay.board')} · {profile.board}
                </AppText>
                <AppText variant="caption" color={colors.textOnDarkFaint} style={styles.memberId}>
                  {t('profile.member.idLabel')} {profile.memberId}
                </AppText>
              </View>
                </>
              )}
            </View>
          </Reveal>

          {/* ── My requests shortcut ────────────────────────── */}
          <Reveal delay={80} style={styles.padded}>
            <Pressable
              onPress={() => {
                haptics.tap();
                router.push('/requests');
              }}
              accessibilityRole="button"
              accessibilityLabel={t('profile.requests.title')}
              style={({ pressed }) => [styles.requestsCard, shadows.soft, pressed && styles.pressed]}
            >
              <View style={styles.requestsIcon}>
                <Ionicons name="list-outline" size={21} color={colors.gold300} />
              </View>
              <View style={styles.requestsText}>
                <AppText variant="title" color={colors.textOnDark}>
                  {t('profile.requests.title')}
                </AppText>
                <AppText variant="caption" color={colors.textOnDarkMuted}>
                  {activeRequests > 0
                    ? t('profile.requests.active', { count: activeRequests })
                    : t('profile.requests.none')}
                </AppText>
              </View>
              {activeRequests > 0 ? <Badge label={String(activeRequests)} tone="gold" /> : null}
              <Ionicons name="chevron-forward" size={18} color={colors.gold300} />
            </Pressable>
          </Reveal>

          {/* ── Language ────────────────────────────────────── */}
          <View style={[styles.section, styles.padded]}>
            <Reveal>
              <SectionIntro
                eyebrow={t('profile.language.eyebrow')}
                title={t('profile.language.title')}
                subtitle={t('profile.language.subtitle')}
              />
            </Reveal>
            <View style={styles.languageRow}>
              {supportedLanguages.map((lang, index) => (
                <Reveal key={lang} delay={80 + index * 60} style={styles.languageCell}>
                  <LanguageCard
                    code={LANGUAGE_CODES[lang]}
                    label={t(`languages.${lang}`)}
                    currentLabel={t('languages.current')}
                    selected={lang === language}
                    accessibilityLabel={t('profile.language.select', { language: t(`languages.${lang}`) })}
                    onPress={() => chooseLanguage(lang)}
                  />
                </Reveal>
              ))}
            </View>
            <View style={styles.savedRow}>
              <Ionicons name="checkmark-circle-outline" size={15} color={colors.success} />
              <AppText variant="caption" color={colors.textMuted}>
                {t('profile.language.saved')}
              </AppText>
            </View>
          </View>

          {/* ── Preferences ─────────────────────────────────── */}
          <View style={[styles.section, styles.padded]}>
            <Reveal>
              <SectionIntro
                eyebrow={t('profile.preferences.eyebrow')}
                title={t('profile.preferences.title')}
              />
            </Reveal>
            <Reveal delay={80}>
              <View style={[styles.prefsCard, shadows.soft]}>
                <View style={styles.prefRow}>
                  <View style={styles.prefIcon}>
                    <Ionicons name="pulse-outline" size={19} color={colors.accentStrong} />
                  </View>
                  <View style={styles.prefText}>
                    <AppText variant="title">{t('profile.preferences.haptics')}</AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {t('profile.preferences.hapticsHint')}
                    </AppText>
                  </View>
                  <View style={styles.prefControl}>
                    <AnimatedToggle
                      value={hapticsEnabled}
                      onValueChange={setHapticsEnabled}
                      accessibilityLabel={t('profile.preferences.toggleHaptics')}
                    />
                    <AppText variant="caption" color={colors.textMuted}>
                      {t(hapticsEnabled ? 'profile.preferences.hapticsOn' : 'profile.preferences.hapticsOff')}
                    </AppText>
                  </View>
                </View>

                <View style={styles.prefDivider} />

                <View style={styles.prefRow}>
                  <View style={[styles.prefIcon, styles.prefIconTeal]}>
                    <Ionicons name="speedometer-outline" size={19} color={colors.tealStrong} />
                  </View>
                  <View style={styles.prefText}>
                    <AppText variant="title">{t('profile.preferences.motion')}</AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {t(
                        reduceMotion
                          ? 'profile.preferences.motionReduced'
                          : 'profile.preferences.motionFull',
                      )}{' '}
                      {t('profile.preferences.motionDevice')}
                    </AppText>
                  </View>
                  <Badge
                    label={t(
                      reduceMotion
                        ? 'profile.preferences.motionReducedBadge'
                        : 'profile.preferences.motionFullBadge',
                    )}
                    tone={reduceMotion ? 'teal' : 'neutral'}
                  />
                </View>

                <View style={styles.prefDivider} />

                <View style={styles.prefRow}>
                  <View style={[styles.prefIcon, styles.prefIconDanger]}>
                    <Ionicons name="cloud-offline-outline" size={19} color={colors.danger} />
                  </View>
                  <View style={styles.prefText}>
                    <AppText variant="title">{t('profile.preferences.demoError')}</AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {t('profile.preferences.demoErrorHint')}
                    </AppText>
                  </View>
                  <AnimatedToggle
                    value={simulateError}
                    onValueChange={setSimulateError}
                    accessibilityLabel={t('profile.preferences.toggleDemoError')}
                  />
                </View>

                <View style={styles.prefDivider} />

                <View style={styles.prefResetRow}>
                  <View style={styles.prefText}>
                    <AppText variant="title">{t('profile.preferences.resetFavorites')}</AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {t('profile.favorites.count', { count: favorites.length })}
                    </AppText>
                  </View>
                  <Button
                    label={t('profile.preferences.clearAction')}
                    onPress={clearAllFavorites}
                    variant="danger"
                    size="sm"
                    icon="trash-outline"
                    accessibilityLabel={t('profile.preferences.resetFavorites')}
                  />
                </View>
              </View>
            </Reveal>
          </View>

          {/* ── Account ─────────────────────────────────────── */}
          <View style={[styles.section, styles.padded]}>
            <Reveal>
              <SectionIntro
                eyebrow={t('profile.account.eyebrow')}
                title={t('profile.account.title')}
                subtitle={
                  profile.user
                    ? t('profile.account.signedInAs', { email: profile.user.email })
                    : t('profile.account.guestHint')
                }
              />
            </Reveal>
            <Reveal delay={80}>
              {profile.user ? (
                <Button
                  label={t('profile.account.signOut')}
                  onPress={handleSignOut}
                  variant="danger"
                  size="md"
                  icon="log-out-outline"
                  fullWidth
                />
              ) : (
                <Button
                  label={t('profile.account.signIn')}
                  onPress={openAccount}
                  variant="primary"
                  size="md"
                  icon="log-in-outline"
                  fullWidth
                />
              )}
            </Reveal>
          </View>

          {/* ── Favorites ───────────────────────────────────── */}
          <View style={styles.section}>
            <View style={styles.padded}>
              <Reveal>
                <SectionIntro
                  eyebrow={t('profile.favorites.eyebrow')}
                  title={t('profile.favorites.title')}
                  subtitle={
                    favoriteItems.length > 0
                      ? t('profile.favorites.count', { count: favoriteItems.length })
                      : undefined
                  }
                />
              </Reveal>
            </View>
            {favoriteItems.length === 0 ? (
              <EmptyState
                icon="heart-outline"
                title={t('profile.favorites.emptyTitle')}
                message={t('profile.favorites.emptyMessage')}
                actionLabel={t('profile.favorites.emptyCta')}
                onAction={() => {
                  setExploreCategory('all');
                  router.push('/explore');
                }}
              />
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.favoritesRow}
                decelerationRate="fast"
              >
                {favoriteItems.map((item, index) => (
                  <Reveal key={item.id} delay={60 + Math.min(index, motion.maxStagger) * 60}>
                    <Card
                      image={images[item.image]}
                      eyebrow={l(item.eyebrow)}
                      title={l(item.title)}
                      subtitle={l(item.summary)}
                      height={286}
                      style={{ width: favoriteCardWidth }}
                      badge={
                        item.schedule || item.alwaysOpen ? (
                          <OpenStatusBadge schedule={item.schedule} alwaysOpen={item.alwaysOpen} />
                        ) : (
                          <Badge label={t(`explore.categories.${item.category}`)} tone="dark" icon={item.icon} />
                        )
                      }
                      topRight={
                        <FavoriteButton
                          itemId={item.id}
                          title={l(item.title)}
                          size={36}
                        />
                      }
                      onPress={() => setSelectedFavorite(item)}
                    />
                  </Reveal>
                ))}
              </ScrollView>
            )}
          </View>

          {/* ── Contact & links ─────────────────────────────── */}
          <View style={[styles.section, styles.padded]}>
            <Reveal>
              <SectionIntro eyebrow={t('profile.contact.eyebrow')} title={t('profile.contact.title')} />
            </Reveal>
            <Reveal delay={80}>
              <Button
                label={t('profile.contact.bookStay')}
                onPress={() => {
                  void openLink(hotel.bookingUrl);
                }}
                variant="gold"
                size="lg"
                icon="calendar-outline"
                fullWidth
                haptic="press"
              />
              <View style={styles.bookHintRow}>
                <Ionicons name="shield-checkmark-outline" size={14} color={colors.accentStrong} />
                <AppText variant="caption" color={colors.textMuted}>
                  {t('profile.contact.bookHint')}
                </AppText>
              </View>
            </Reveal>

            <Reveal delay={140}>
              <View style={[styles.linksCard, shadows.soft]}>
                {contactRows.map((row, index) => (
                  <View key={row.id}>
                    <Pressable
                      onPress={() => {
                        haptics.tap();
                        void openLink(row.url);
                      }}
                      accessibilityRole="link"
                      accessibilityLabel={row.label}
                      style={({ pressed }) => [styles.linkRow, pressed && styles.linkRowPressed]}
                    >
                      <View style={styles.linkIcon}>
                        <Ionicons name={row.icon} size={18} color={colors.accentStrong} />
                      </View>
                      <AppText variant="label" style={styles.linkLabel} numberOfLines={2}>
                        {row.label}
                      </AppText>
                      <Ionicons name="chevron-forward" size={17} color={colors.textFaint} />
                    </Pressable>
                    {index < contactRows.length - 1 ? <View style={styles.linkDivider} /> : null}
                  </View>
                ))}

                <View style={styles.linkDivider} />
                <View style={styles.socialBlock}>
                  <AppText variant="captionMedium" color={colors.textMuted}>
                    {t('profile.contact.socialTitle')}
                  </AppText>
                  <View style={styles.socialRow}>
                    {hotel.socials.map((social) => (
                      <Pressable
                        key={social.id}
                        onPress={() => {
                          haptics.tap();
                          void openLink(social.url);
                        }}
                        accessibilityRole="link"
                        accessibilityLabel={`${t('profile.contact.socialTitle')} ${social.label}`}
                        style={({ pressed }) => [styles.socialButton, pressed && styles.pressed]}
                      >
                        <Ionicons name={social.icon} size={19} color={colors.gold300} />
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            </Reveal>
          </View>

          {/* ── About ───────────────────────────────────────── */}
          <View style={[styles.section, styles.padded]}>
            <Reveal>
              <SectionIntro eyebrow={t('profile.about.eyebrow')} title={t('profile.about.title')} />
            </Reveal>
            <Reveal delay={80}>
              <View style={[styles.aboutCard, shadows.soft]}>
                <AppText variant="body" color={colors.textSecondary}>
                  {t('profile.about.description')}
                </AppText>
                <View style={styles.demoNote}>
                  <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} style={styles.demoNoteIcon} />
                  <AppText variant="caption" color={colors.textMuted} style={styles.demoNoteText}>
                    {t('profile.about.demoNotice')}
                  </AppText>
                </View>
                <View style={styles.aboutFooter}>
                  <AppText variant="captionMedium" color={colors.accentStrong}>
                    {hotel.shortName}
                  </AppText>
                  <AppText variant="caption" color={colors.textFaint}>
                    {t('profile.about.version', { version })}
                  </AppText>
                </View>
              </View>
            </Reveal>
          </View>
        </View>
      </Screen>

      <ExploreDetailSheet item={selectedFavorite} onClose={() => setSelectedFavorite(null)} />
    </>
  );
}

function SectionIntro({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionIntro}>
      <AppText variant="overline" color={colors.accentStrong}>
        {eyebrow}
      </AppText>
      <AppText variant="h2">{title}</AppText>
      {subtitle ? (
        <AppText variant="body" color={colors.textSecondary}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

function GuestFact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.factCell}>
      <AppText variant="caption" color={colors.textOnDarkFaint}>
        {label}
      </AppText>
      <AppText variant="label" color={colors.textOnDark}>
        {value}
      </AppText>
    </View>
  );
}

interface LanguageCardProps {
  code: string;
  label: string;
  currentLabel: string;
  selected: boolean;
  accessibilityLabel: string;
  onPress: () => void;
}

function LanguageCard({ code, label, currentLabel, selected, accessibilityLabel, onPress }: LanguageCardProps) {
  const pressed = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.04 }],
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
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
      style={styles.languagePressable}
    >
      <Animated.View style={[styles.languageCard, selected && styles.languageCardSelected, animatedStyle]}>
        <View style={[styles.languageCode, selected && styles.languageCodeSelected]}>
          <AppText variant="overline" color={selected ? colors.textOnGold : colors.textSecondary}>
            {code}
          </AppText>
        </View>
        <AppText variant="label" align="center" numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {label}
        </AppText>
        {selected ? (
          <View style={styles.languageCheckRow}>
            <Ionicons name="checkmark-circle" size={13} color={colors.accentStrong} />
            <AppText variant="caption" color={colors.accentStrong} numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {currentLabel}
            </AppText>
          </View>
        ) : (
          <View style={styles.languageCheckSpacer} />
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  errorWrap: {
    justifyContent: 'center',
  },
  stack: {
    gap: spacing['3xl'] + 4,
  },
  padded: {
    paddingHorizontal: spacing.xl,
  },
  section: {
    gap: spacing.lg,
  },
  sectionIntro: {
    gap: spacing.xs + 2,
  },
  guestCard: {
    borderRadius: radius['2xl'],
    padding: spacing.xl,
    overflow: 'hidden',
    backgroundColor: colors.primary,
    gap: spacing.lg,
  },
  guestOrbOne: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -80,
    right: -50,
    backgroundColor: colors.gold300,
    opacity: 0.15,
  },
  guestOrbTwo: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    bottom: -70,
    left: -40,
    backgroundColor: colors.teal300,
    opacity: 0.12,
  },
  guestTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  guestIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexShrink: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.gold200,
  },
  guestNameCol: {
    flexShrink: 1,
    gap: 2,
  },
  tierText: {
    letterSpacing: 1.2,
  },
  guestRoomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  guestRoomIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  guestCardHint: {
    marginTop: 4,
  },
  guestRoomText: {
    flex: 1,
    gap: 2,
  },
  guestDivider: {
    height: 1,
    backgroundColor: colors.borderOnDark,
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.md,
  },
  factCell: {
    width: '50%',
    paddingRight: spacing.md,
    gap: 2,
  },
  boardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  memberId: {
    marginLeft: 'auto',
  },
  languageRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'stretch',
  },
  languageCell: {
    flex: 1,
  },
  languagePressable: {
    flex: 1,
  },
  languageCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    minHeight: 126,
  },
  languageCardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  languageCode: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  languageCodeSelected: {
    backgroundColor: colors.accent,
  },
  languageCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  languageCheckSpacer: {
    height: 18,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  prefsCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  prefIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  prefIconTeal: {
    backgroundColor: colors.tealSoft,
  },
  prefIconDanger: {
    backgroundColor: colors.dangerSoft,
  },
  prefText: {
    flex: 1,
    gap: 2,
  },
  prefControl: {
    alignItems: 'center',
    gap: 4,
  },
  prefDivider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  prefResetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  requestsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.gold500,
  },
  requestsIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  requestsText: {
    flex: 1,
    gap: 2,
  },
  favoritesRow: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  bookHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  linksCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
  },
  linkRowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  linkIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  linkLabel: {
    flex: 1,
  },
  linkDivider: {
    height: 1,
    marginLeft: spacing.lg + 38 + spacing.md,
    backgroundColor: colors.divider,
  },
  socialBlock: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  socialRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  socialButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  pressed: {
    opacity: 0.7,
  },
  aboutCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  demoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  demoNoteIcon: {
    marginTop: 1,
  },
  demoNoteText: {
    flex: 1,
  },
  aboutFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
});
