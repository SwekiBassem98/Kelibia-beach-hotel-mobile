import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Reveal } from '@/components/Reveal';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { colors, durations, easings, radius, spacing } from '@/theme';

export interface FlowHeaderProps {
  /** Zero-based current step. */
  step: number;
  total: number;
  title: string;
  subtitle?: string;
  onBack?: () => void;
}

/** Back button, segmented fluid progress bar and animated title for multi-step flows. */
export function FlowHeader({ step, total, title, subtitle, onBack }: FlowHeaderProps) {
  const t = useT();
  const showProgress = total > 1;

  return (
    <View style={styles.wrap}>
      {showProgress ? (
        <>
      <View style={styles.topRow}>
        {onBack ? (
          <Pressable
            onPress={() => {
              haptics.tap();
              onBack();
            }}
            accessibilityRole="button"
            accessibilityLabel={t('flows.back')}
            hitSlop={8}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          >
            <Ionicons name="arrow-back" size={18} color={colors.textPrimary} />
          </Pressable>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
        <AppText variant="captionMedium" color={colors.textMuted}>
          {t('flows.stepOf', { current: Math.min(step + 1, total), total })}
        </AppText>
        <View style={styles.backPlaceholder} />
      </View>

      <View style={styles.segments} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: Math.max(total, 1) }).map((_, index) => (
          <Segment key={index} filled={index <= step} active={index === step} />
        ))}
      </View>
        </>
      ) : null}

      <Reveal key={`${title}-${step}`} offset={14} direction="up">
        <AppText variant="h2">{title}</AppText>
      </Reveal>
      {subtitle ? (
        <Reveal key={`${subtitle}-${step}`} delay={50} offset={12}>
          <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
            {subtitle}
          </AppText>
        </Reveal>
      ) : null}
    </View>
  );
}

function Segment({ filled, active }: { filled: boolean; active: boolean }) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(filled ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? filled
        ? 1
        : 0
      : withTiming(filled ? 1 : 0, { duration: durations.slow, easing: easings.emphasized });
  }, [filled, progress, reduceMotion]);

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));

  return (
    <View style={styles.segment}>
      <Animated.View
        style={[
          styles.segmentFill,
          { backgroundColor: active ? colors.accent : colors.primary },
          fillStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backPlaceholder: {
    width: 38,
    height: 38,
  },
  pressed: {
    opacity: 0.65,
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: spacing.sm,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  segmentFill: {
    flex: 1,
    borderRadius: radius.pill,
    transformOrigin: 'left',
  },
  subtitle: {
    marginTop: 4,
  },
});
