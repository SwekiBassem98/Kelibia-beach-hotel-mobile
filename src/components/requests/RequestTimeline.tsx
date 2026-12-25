import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { useLocalized } from '@/hooks/useLocalized';
import { useT } from '@/i18n';
import { formatClock } from '@/lib/dates';
import { STATUS_SEQUENCE, statusIndex } from '@/lib/requestPresentation';
import { colors, durations, easings, motion, spacing } from '@/theme';
import type { RequestStatus, RequestTimelineEntry } from '@/types/requests';

export interface RequestTimelineProps {
  status: RequestStatus;
  timeline: RequestTimelineEntry[];
}

/** Received → In progress → Done timeline that animates nodes and links on status changes. */
export function RequestTimeline({ status, timeline }: RequestTimelineProps) {
  const t = useT();
  const { language } = useLocalized();
  const current = statusIndex(status);
  const isDone = status === 'done';

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${t('requests.status.received')} → ${t('requests.status.in_progress')} → ${t('requests.status.done')}. ${t(`requests.status.${status}`)}`}
    >
      {STATUS_SEQUENCE.map((step, index) => {
        const reached = index <= current;
        const completed = index < current || (isDone && index === current);
        const active = index === current && !isDone;
        const entry = timeline.find((item) => item.status === step);
        const isFirst = index === 0;
        const isLast = index === STATUS_SEQUENCE.length - 1;

        return (
          <View key={step} style={styles.step}>
            <View style={styles.nodeRow}>
              <Link reached={isFirst ? true : index <= current} hidden={isFirst} />
              <Node reached={reached} completed={completed} active={active} />
              <Link reached={index < current || isDone} hidden={isLast} />
            </View>
            <AppText
              variant="captionMedium"
              color={reached ? colors.textPrimary : colors.textMuted}
              align="center"
              numberOfLines={2}
              style={styles.label}
            >
              {t(`requests.status.${step}`)}
            </AppText>
            <AppText variant="caption" color={colors.textMuted} align="center" style={styles.time}>
              {entry ? formatClock(entry.at, language) : ' '}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

function Link({ reached, hidden }: { reached: boolean; hidden: boolean }) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reached ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? reached
        ? 1
        : 0
      : withTiming(reached ? 1 : 0, { duration: durations.slow, easing: easings.emphasized });
  }, [progress, reached, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: hidden ? 0 : 1,
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.sand300, colors.accent]),
  }));

  return <Animated.View style={[styles.link, animatedStyle]} />;
}

function Node({ reached, completed, active }: { reached: boolean; completed: boolean; active: boolean }) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reached ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? reached
        ? 1
        : 0
      : withSpring(reached ? 1 : 0, motion.springs.snappy);
  }, [progress, reached, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.surface, colors.primary]),
    borderColor: interpolateColor(progress.value, [0, 1], [colors.borderStrong, active ? colors.gold500 : colors.primary]),
    transform: [{ scale: 0.92 + progress.value * 0.08 }],
  }));

  return (
    <Animated.View style={[styles.node, animatedStyle]}>
      {completed ? (
        <Ionicons name="checkmark" size={15} color={colors.gold300} />
      ) : active ? (
        <View style={styles.activeDot} />
      ) : (
        <View style={styles.idleDot} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  step: {
    flex: 1,
    alignItems: 'center',
  },
  nodeRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  link: {
    flex: 1,
    height: 2.5,
    borderRadius: 2,
  },
  node: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.gold300,
  },
  idleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textFaint,
  },
  label: {
    marginTop: spacing.xs + 2,
    fontSize: 11.5,
    lineHeight: 15,
  },
  time: {
    marginTop: 1,
    fontSize: 11,
    lineHeight: 14,
  },
});
