import { Ionicons } from '@expo/vector-icons';
import { useEffect, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { SmartImage } from '@/components/SmartImage';
import { haptics } from '@/lib/haptics';
import { colors, durations, easings, motion, radius, spacing, type IconName } from '@/theme';

interface SelectionBase {
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

function useSelectionAnimation(selected: boolean) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(selected ? 1 : 0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    progress.value = reduceMotion
      ? selected
        ? 1
        : 0
      : withTiming(selected ? 1 : 0, { duration: durations.base, easing: easings.emphasized });
  }, [progress, reduceMotion, selected]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.surface, colors.surfaceElevated]),
    borderColor: interpolateColor(progress.value, [0, 1], [colors.border, colors.accent]),
    transform: [{ scale: (1 - pressed.value * 0.025) * (1 + progress.value * 0.01) }],
  }));

  const pressIn = () => {
    pressed.value = reduceMotion ? 0.5 : withSpring(1, motion.springs.press);
  };
  const pressOut = () => {
    pressed.value = reduceMotion ? 0 : withSpring(0, motion.springs.press);
  };

  return { animatedStyle, pressIn, pressOut };
}

export interface SelectableCardProps extends SelectionBase {
  title: string;
  description?: string;
  meta?: string;
  icon?: IconName;
  image?: ImageSourcePropType;
  badge?: string;
  accessibilityLabel?: string;
}

/** Rich row card for choosing a treatment, activity or delivery option. */
export function SelectableCard({
  title,
  description,
  meta,
  icon,
  image,
  badge,
  selected,
  onPress,
  disabled = false,
  style,
  accessibilityLabel,
}: SelectableCardProps) {
  const { animatedStyle, pressIn, pressOut } = useSelectionAnimation(selected);

  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      onPressIn={pressIn}
      onPressOut={pressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={accessibilityLabel ?? (description ? `${title}. ${description}` : title)}
      style={disabled && styles.disabled}
    >
      <Animated.View style={[styles.card, animatedStyle, style]}>
        {image ? (
          <SmartImage source={image} style={styles.thumb} />
        ) : icon ? (
          <View style={[styles.iconCircle, selected && styles.iconCircleSelected]}>
            <Ionicons name={icon} size={21} color={selected ? colors.gold300 : colors.accentStrong} />
          </View>
        ) : null}
        <View style={styles.cardText}>
          <View style={styles.titleRow}>
            <AppText variant="title" style={styles.title} numberOfLines={2}>
              {title}
            </AppText>
            {badge ? (
              <View style={styles.tag}>
                <AppText variant="captionMedium" color={colors.gold700} style={styles.tagText}>
                  {badge}
                </AppText>
              </View>
            ) : null}
          </View>
          {description ? (
            <AppText variant="caption" color={colors.textSecondary} numberOfLines={2}>
              {description}
            </AppText>
          ) : null}
          {meta ? (
            <AppText variant="captionMedium" color={colors.accentStrong} style={styles.meta}>
              {meta}
            </AppText>
          ) : null}
        </View>
        <View style={[styles.radio, selected && styles.radioSelected]}>
          {selected ? <Ionicons name="checkmark" size={15} color={colors.gold300} /> : null}
        </View>
      </Animated.View>
    </Pressable>
  );
}

export interface ChoiceTileProps extends SelectionBase {
  label: string;
  description?: string;
  icon?: IconName;
  centered?: boolean;
  children?: ReactNode;
}

/** Compact selectable tile for zones, preferences, categories and sessions. */
export function ChoiceTile({
  label,
  description,
  icon,
  selected,
  onPress,
  disabled = false,
  centered = false,
  style,
  children,
}: ChoiceTileProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(selected ? 1 : 0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    progress.value = reduceMotion
      ? selected
        ? 1
        : 0
      : withSpring(selected ? 1 : 0, motion.springs.snappy);
  }, [progress, reduceMotion, selected]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.surface, colors.primary]),
    borderColor: interpolateColor(progress.value, [0, 1], [colors.border, colors.primary]),
    transform: [{ scale: (1 - pressed.value * 0.03) * (1 + progress.value * 0.012) }],
  }));

  const labelColor = selected ? colors.textOnDark : colors.textPrimary;
  const descriptionColor = selected ? colors.textOnDarkMuted : colors.textSecondary;
  const iconColor = selected ? colors.gold300 : colors.accentStrong;

  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      onPressIn={() => {
        pressed.value = reduceMotion ? 0.5 : withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = reduceMotion ? 0 : withSpring(0, motion.springs.press);
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={description ? `${label}. ${description}` : label}
      style={[style, disabled && styles.disabled]}
    >
      <Animated.View style={[styles.tile, centered && styles.tileCentered, animatedStyle]}>
        {icon ? (
          <View
            style={[
              styles.tileIcon,
              centered && styles.tileIconCentered,
              {
                backgroundColor: selected
                  ? centered
                    ? colors.transparent
                    : colors.glassDark
                  : colors.accentSoft,
              },
            ]}
          >
            <Ionicons name={icon} size={20} color={iconColor} />
          </View>
        ) : null}
        <View style={[styles.tileText, centered && styles.tileTextCentered]}>
          <AppText variant="label" color={labelColor} numberOfLines={2} style={centered ? styles.centeredText : undefined}>
            {label}
          </AppText>
          {description ? (
            <AppText
              variant="caption"
              color={descriptionColor}
              numberOfLines={2}
              style={centered ? styles.centeredText : undefined}
            >
              {description}
            </AppText>
          ) : null}
        </View>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1.5,
  },
  disabled: {
    opacity: 0.45,
  },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: radius.lg,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  iconCircleSelected: {
    backgroundColor: colors.primary,
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    flexShrink: 1,
  },
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  tagText: {
    fontSize: 10.5,
    lineHeight: 14,
  },
  meta: {
    marginTop: 3,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tile: {
    minHeight: 74,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    gap: 6,
  },
  tileCentered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  tileIconCentered: {
    backgroundColor: colors.transparent,
  },
  tileText: {
    gap: 2,
  },
  tileTextCentered: {
    alignItems: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
});
