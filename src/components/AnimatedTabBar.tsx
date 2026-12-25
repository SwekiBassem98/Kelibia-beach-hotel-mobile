import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { useT, type TranslationKey } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { colors, fonts, motion, radius, screen, shadows, spacing, type IconName } from '@/theme';

interface TabMeta {
  labelKey: TranslationKey;
  icon: IconName;
  activeIcon: IconName;
}

const TAB_META: Record<string, TabMeta> = {
  home: { labelKey: 'tabs.home', icon: 'home-outline', activeIcon: 'home' },
  explore: { labelKey: 'tabs.explore', icon: 'compass-outline', activeIcon: 'compass' },
  services: { labelKey: 'tabs.services', icon: 'sparkles-outline', activeIcon: 'sparkles' },
  map: { labelKey: 'tabs.map', icon: 'map-outline', activeIcon: 'map' },
  profile: { labelKey: 'tabs.profile', icon: 'person-outline', activeIcon: 'person' },
};

const FALLBACK_META: TabMeta = { labelKey: 'tabs.home', icon: 'ellipse-outline', activeIcon: 'ellipse' };

/** Floating glass tab bar with a spring-animated active pill, icon pop and haptics. */
export function AnimatedTabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const bottomOffset = Math.max(insets.bottom, spacing.md);

  return (
    <View pointerEvents="box-none" style={[styles.host, { bottom: bottomOffset }]}>
      <View style={[styles.bar, shadows.tabBar]}>
        <BlurView intensity={70} tint="light" style={StyleSheet.absoluteFill} pointerEvents="none" />
        <View style={styles.row}>
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const meta = TAB_META[route.name] ?? FALLBACK_META;
            const onPress = () => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                haptics.tap();
                navigateToTab(route.key);
              } else if (focused) {
                haptics.tap();
              }
            };
            const onLongPress = () => {
              emitter.emit({ type: 'tabLongPress', target: route.key });
            };

            return (
              <TabButton
                key={route.key}
                focused={focused}
                meta={meta}
                onPress={onPress}
                onLongPress={onLongPress}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

interface TabButtonProps {
  focused: boolean;
  meta: TabMeta;
  onPress: () => void;
  onLongPress: () => void;
}

function TabButton({ focused, meta, onPress, onLongPress }: TabButtonProps) {
  const t = useT();
  const label = t(meta.labelKey);
  const reduceMotion = useReducedMotion();
  const active = useSharedValue(focused ? 1 : 0);
  const pressed = useSharedValue(0);
  const pop = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      active.value = focused ? 1 : 0;
      pop.value = 0;
      return;
    }
    if (focused) {
      active.value = withSpring(1, motion.springs.gentle);
      pop.value = withSequence(withSpring(1, motion.springs.bouncy), withSpring(0, motion.springs.smooth));
    } else {
      active.value = withSpring(0, motion.springs.gentle);
    }
  }, [focused, active, pop, reduceMotion]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: active.value,
    transform: [{ scale: 0.88 + active.value * 0.12 }],
  }));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.05 + pop.value * 0.08 }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        pressed.value = reduceMotion ? 1 : withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = reduceMotion ? 0 : withSpring(0, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      style={styles.tabPressable}
    >
      <Animated.View style={[styles.tabPill, pillStyle]} pointerEvents="none" />
      <Animated.View style={[styles.tabContent, contentStyle]}>
        <Ionicons
          name={focused ? meta.activeIcon : meta.icon}
          size={21}
          color={focused ? colors.gold300 : colors.textMuted}
        />
        <Animated.Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.25}
          style={[styles.label, { color: focused ? colors.textOnDark : colors.textMuted }]}
        >
          {label}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    zIndex: 50,
    elevation: 20,
  },
  bar: {
    width: '100%',
    maxWidth: 560,
    height: screen.tabBarHeight + 8,
    borderRadius: radius['2xl'],
    overflow: 'hidden',
    backgroundColor: colors.glassLightStrong,
    borderWidth: 1,
    borderColor: colors.glassBorderLight,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm - 2,
    paddingVertical: spacing.sm - 2,
    gap: 2,
  },
  tabPressable: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 2,
  },
  label: {
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    lineHeight: 13,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
});
