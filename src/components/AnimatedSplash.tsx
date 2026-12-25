import { LinearGradient } from 'expo-linear-gradient';
import { setStatusBarStyle } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/AppText';
import { SmartImage } from '@/components/SmartImage';
import { images } from '@/data';
import { useT } from '@/i18n';
import { colors, durations, easings, gradients, motion, spacing } from '@/theme';

export interface AnimatedSplashProps {
  onFinish: () => void;
}

const HOLD_MS = 1650;
const FADE_MS = 420;

/**
 * In-app launch splash layered over the native splash: navy gradient, slow gold
 * orbit rings, the Kelibia wordmark settling in with a spring, an expanding rule
 * and the tagline. Fades away to reveal the routed screen underneath.
 */
export function AnimatedSplash({ onFinish }: AnimatedSplashProps) {
  const t = useT();
  const reduceMotion = useReducedMotion();

  const logo = useSharedValue(0);
  const orbit = useSharedValue(0);
  const line = useSharedValue(0);
  const copy = useSharedValue(0);
  const container = useSharedValue(1);
  const spin = useSharedValue(0);

  useEffect(() => {
    setStatusBarStyle('light', true);
    let timer: ReturnType<typeof setTimeout>;
    if (reduceMotion) {
      logo.value = 1;
      orbit.value = 1;
      line.value = 1;
      copy.value = 1;
      timer = setTimeout(() => {
        container.value = 0;
        scheduleOnRN(onFinish);
      }, 850);
      return () => clearTimeout(timer);
    }

    logo.value = withDelay(90, withSpring(1, motion.springs.gentle));
    orbit.value = withDelay(40, withTiming(1, { duration: 1200, easing: easings.out }));
    line.value = withDelay(380, withTiming(1, { duration: 560, easing: easings.emphasized }));
    copy.value = withDelay(520, withTiming(1, { duration: 560, easing: easings.out }));
    spin.value = withRepeat(withTiming(360, { duration: 22000, easing: Easing.linear }), -1, false);

    timer = setTimeout(() => {
      container.value = withTiming(0, { duration: FADE_MS, easing: easings.inOut }, (finished) => {
        if (finished) scheduleOnRN(onFinish);
      });
    }, HOLD_MS);

    return () => clearTimeout(timer);
  }, [container, copy, line, logo, onFinish, orbit, reduceMotion, spin]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: container.value }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logo.value,
    transform: [{ translateY: (1 - logo.value) * 20 }, { scale: 0.9 + logo.value * 0.1 }],
  }));
  const orbitStyle = useAnimatedStyle(() => ({
    opacity: orbit.value * 0.55,
    transform: [{ rotate: `${spin.value}deg` }, { scale: 0.6 + orbit.value * 0.4 }],
  }));
  const orbitInnerStyle = useAnimatedStyle(() => ({
    opacity: orbit.value * 0.4,
    transform: [{ scale: 0.7 + orbit.value * 0.3 }],
  }));
  const lineStyle = useAnimatedStyle(() => ({
    opacity: line.value,
    transform: [{ scaleX: line.value }],
  }));
  const copyStyle = useAnimatedStyle(() => ({
    opacity: copy.value,
    transform: [{ translateY: (1 - copy.value) * 14 }],
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, containerStyle]}
      accessibilityLabel={t('common.appName')}
      accessibilityViewIsModal
    >
      <LinearGradient colors={gradients.navyDeep} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.glowGold} pointerEvents="none" />
      <View style={styles.glowTeal} pointerEvents="none" />

      <View style={styles.center}>
        <Animated.View style={[styles.orbit, orbitStyle]} pointerEvents="none">
          <View style={styles.orbitDot} />
        </Animated.View>
        <Animated.View style={[styles.orbitInner, orbitInnerStyle]} pointerEvents="none" />

        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <SmartImage
            source={images.logoWhite}
            fallback={images.logoFallback}
            style={styles.logo}
            resizeMode="contain"
            placeholder={false}
          />
        </Animated.View>

        <Animated.View style={[styles.rule, lineStyle]} />

        <Animated.View style={[styles.copy, copyStyle]}>
          <AppText variant="quote" color={colors.gold200} align="center" style={styles.tagline}>
            {t('home.tagline')}
          </AppText>
          <AppText variant="overline" color={colors.textOnDarkMuted} align="center" style={styles.eyebrow}>
            {t('home.eyebrow')}
          </AppText>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <AppText variant="caption" color={colors.textOnDarkFaint} align="center">
          {t('common.hotelName')}
        </AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9000,
    elevation: 100,
    backgroundColor: colors.navy950,
  },
  glowGold: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    top: -120,
    right: -110,
    backgroundColor: colors.gold300,
    opacity: 0.1,
  },
  glowTeal: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    bottom: -120,
    left: -100,
    backgroundColor: colors.teal500,
    opacity: 0.14,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['2xl'],
  },
  orbit: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 1,
    borderColor: colors.gold500,
  },
  orbitDot: {
    position: 'absolute',
    top: -4,
    left: 121,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold300,
  },
  orbitInner: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 250,
    height: 104,
    backgroundColor: colors.transparent,
    borderRadius: 0,
  },
  rule: {
    width: 56,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.gold500,
    marginTop: spacing.lg,
    transformOrigin: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  tagline: {
    maxWidth: 280,
  },
  eyebrow: {
    letterSpacing: 2.4,
  },
  footer: {
    position: 'absolute',
    left: spacing['2xl'],
    right: spacing['2xl'],
    bottom: 54,
  },
});

export const splashDurations = { hold: HOLD_MS, fade: FADE_MS, easing: durations.slow };
