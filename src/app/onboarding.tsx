import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Reveal } from '@/components/Reveal';
import { SmartImage } from '@/components/SmartImage';
import { useToast } from '@/components/Toast';
import { images, onboardingSlides, type OnboardingSlide } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { clamp } from '@/lib/validation';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { colors, gradients, radius, spacing } from '@/theme';
import type { Language } from '@/types/content';

const SLIDE_COUNT = onboardingSlides.length;
const NEXT_LANGUAGE: Record<Language, Language> = { fr: 'en', en: 'it', it: 'fr' };

export default function OnboardingScreen() {
  const t = useT();
  const { l, language } = useLocalized();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();

  const hasCompletedOnboarding = useAuthStore((state) => state.hasCompletedOnboarding);
  const continueAsGuest = useAuthStore((state) => state.continueAsGuest);
  const setLanguage = useAppStore((state) => state.setLanguage);

  useScreenStatusBar('light');

  const initialIndex = hasCompletedOnboarding ? SLIDE_COUNT - 1 : 0;
  const [index, setIndex] = useState(initialIndex);
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const scrollX = useSharedValue(initialIndex * width);

  const imageHeight = useMemo(
    () => Math.min(510, Math.max(296, height * (height < 720 ? 0.47 : 0.55))),
    [height],
  );
  const isLast = index === SLIDE_COUNT - 1;

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const next = clamp(Math.round(event.nativeEvent.contentOffset.x / width), 0, SLIDE_COUNT - 1);
      setIndex(next);
    },
    [width],
  );

  const goToSlide = (next: number) => {
    const target = clamp(next, 0, SLIDE_COUNT - 1);
    if (target === index) return;
    haptics.select();
    setIndex(target);
    listRef.current?.scrollToOffset({ offset: target * width, animated: !reduceMotion });
  };

  const enterAsGuest = () => {
    haptics.press();
    continueAsGuest();
    router.replace('/home');
  };

  const openAuth = (mode: 'login' | 'register') => {
    haptics.tap();
    router.push({ pathname: '/auth', params: { mode } });
  };

  const cycleLanguage = () => {
    const next = NEXT_LANGUAGE[language];
    setLanguage(next);
    haptics.select();
    toast.show({ title: t('languages.changed'), tone: 'info' });
  };

  return (
    <View style={styles.root}>
      {/* ── Image pager ─────────────────────────────────────── */}
      <View style={[styles.imageArea, { height: imageHeight }]}>
        <Animated.FlatList
          ref={listRef}
          data={onboardingSlides}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={handleMomentumEnd}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          renderItem={({ item }) => (
            <SlideImage slide={item} width={width} height={imageHeight} label={l(item.title)} />
          )}
        />
        <LinearGradient
          colors={gradients.onboardingFade}
          locations={[0, 0.5, 1]}
          style={[styles.imageFade, { height: Math.round(imageHeight * 0.34) }]}
          pointerEvents="none"
        />

        <View style={[styles.topBar, { top: insets.top + spacing.sm }]}>
          <SmartImage
            source={images.logoWhite}
            fallback={images.logoFallback}
            style={styles.logo}
            resizeMode="contain"
            placeholder={false}
            accessibilityLabel={t('common.appName')}
          />
          <Pressable
            onPress={cycleLanguage}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.openLanguage')}
            hitSlop={8}
            style={({ pressed }) => [styles.languagePill, pressed && styles.pressed]}
          >
            <Ionicons name="globe-outline" size={16} color={colors.gold300} />
            <AppText variant="overline" color={colors.textOnDark}>
              {language.toUpperCase()}
            </AppText>
          </Pressable>
        </View>

        <View style={styles.dots} pointerEvents="none">
          {onboardingSlides.map((slide, dotIndex) => (
            <Dot key={slide.id} index={dotIndex} scrollX={scrollX} width={width} />
          ))}
        </View>
      </View>

      {/* ── Copy + controls panel ───────────────────────────── */}
      <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.xs }]}>
        <View style={styles.copyArea}>
          {onboardingSlides.map((slide, copyIndex) => (
            <OnboardingCopy key={slide.id} slide={slide} index={copyIndex} scrollX={scrollX} width={width} />
          ))}
        </View>

        {isLast ? (
          <Reveal key="auth-actions" delay={70} offset={16} style={styles.actions}>
            <Button
              label={t('auth.signIn')}
              onPress={() => openAuth('login')}
              variant="gold"
              size="lg"
              icon="log-in-outline"
              fullWidth
              haptic="tap"
            />
            <Button
              label={t('auth.createAccount')}
              onPress={() => openAuth('register')}
              variant="secondary"
              size="lg"
              icon="person-add-outline"
              fullWidth
              haptic="tap"
            />
            <Pressable
              onPress={enterAsGuest}
              accessibilityRole="button"
              accessibilityLabel={t('auth.continueAsGuest')}
              hitSlop={8}
              style={({ pressed }) => [styles.guestButton, pressed && styles.pressed]}
            >
              <AppText variant="label" color={colors.textOnDarkMuted}>
                {t('auth.continueAsGuest')}
              </AppText>
              <Ionicons name="arrow-forward" size={15} color={colors.textOnDarkMuted} />
            </Pressable>
          </Reveal>
        ) : (
          <Reveal key="nav-actions" delay={70} offset={16} style={styles.navRow}>
            <Pressable
              onPress={enterAsGuest}
              accessibilityRole="button"
              accessibilityLabel={t('auth.skip')}
              hitSlop={12}
              style={({ pressed }) => [styles.skipButton, pressed && styles.pressed]}
            >
              <AppText variant="label" color={colors.textOnDarkMuted}>
                {t('auth.skip')}
              </AppText>
            </Pressable>
            <View style={styles.nextWrap}>
              <Button
                label={t('auth.next')}
                onPress={() => goToSlide(index + 1)}
                variant="gold"
                size="md"
                icon="arrow-forward"
                iconPosition="right"
                haptic="tap"
              />
            </View>
          </Reveal>
        )}
      </View>
    </View>
  );
}

const SlideImage = memo(function SlideImage({
  slide,
  width,
  height,
  label,
}: {
  slide: OnboardingSlide;
  width: number;
  height: number;
  label: string;
}) {
  return (
    <View style={{ width, height }}>
      <SmartImage
        source={images[slide.image]}
        fallback={images.placeholder}
        style={{ width, height, borderRadius: 0 }}
        tone="dark"
        accessibilityLabel={label}
      />
      <LinearGradient
        colors={gradients.heroTop}
        style={[styles.imageTopScrim, { height: 120 }]}
        pointerEvents="none"
      />
    </View>
  );
});

function Dot({ index, scrollX, width }: { index: number; scrollX: SharedValue<number>; width: number }) {
  const animatedStyle = useAnimatedStyle(() => {
    const input = [(index - 1) * width, index * width, (index + 1) * width];
    return {
      width: interpolate(scrollX.value, input, [8, 28, 8], Extrapolation.CLAMP),
      opacity: interpolate(scrollX.value, input, [0.45, 1, 0.45], Extrapolation.CLAMP),
    };
  });
  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

function OnboardingCopy({
  slide,
  index,
  scrollX,
  width,
}: {
  slide: OnboardingSlide;
  index: number;
  scrollX: SharedValue<number>;
  width: number;
}) {
  const { l } = useLocalized();

  const animatedStyle = useAnimatedStyle(() => {
    const position = (scrollX.value - index * width) / width;
    const distance = Math.min(1, Math.abs(position));
    return {
      opacity: 1 - Math.min(1, distance * 1.35),
      transform: [{ translateY: distance * 20 }, { scale: 1 - distance * 0.03 }],
    };
  });

  return (
    <Animated.View style={[styles.copy, animatedStyle]} pointerEvents="none">
      <View style={styles.eyebrowRow}>
        <View style={styles.eyebrowRule} />
        <AppText variant="overline" color={colors.gold300} style={styles.eyebrow}>
          {l(slide.eyebrow)}
        </AppText>
      </View>
      <AppText variant="h1" color={colors.textOnDark} style={styles.title} maxFontSizeMultiplier={1.35}>
        {l(slide.title)}
      </AppText>
      <AppText variant="body" color={colors.textOnDarkMuted} style={styles.description} maxFontSizeMultiplier={1.45}>
        {l(slide.description)}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.navy950,
  },
  imageArea: {
    width: '100%',
    backgroundColor: colors.navy950,
  },
  imageTopScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  imageFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  topBar: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    width: 112,
    height: 46,
    backgroundColor: colors.transparent,
    borderRadius: 0,
  },
  languagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  pressed: {
    opacity: 0.7,
  },
  dots: {
    position: 'absolute',
    bottom: spacing['2xl'] + 4,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold300,
  },
  panel: {
    flex: 1,
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing.md,
    backgroundColor: colors.navy950,
  },
  copyArea: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
    paddingBottom: spacing.md,
  },
  copy: {
    position: 'absolute',
    left: 0,
    right: 0,
    gap: spacing.sm + 2,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  eyebrowRule: {
    width: 22,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.gold300,
  },
  eyebrow: {
    flexShrink: 1,
  },
  title: {
    fontSize: 32,
    lineHeight: 37,
  },
  description: {
    marginTop: 2,
  },
  actions: {
    gap: spacing.sm + 2,
    paddingBottom: spacing.xs,
  },
  guestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.md,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.xs,
  },
  skipButton: {
    paddingVertical: spacing.md,
    paddingRight: spacing.lg,
  },
  nextWrap: {
    flexDirection: 'row',
  },
});
