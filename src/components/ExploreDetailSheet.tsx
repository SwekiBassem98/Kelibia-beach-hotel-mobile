import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import { images, type ImageKey } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { formatSchedule } from '@/lib/time';
import { colors, motion, radius, spacing, type IconName } from '@/theme';
import type { ExploreHighlight, ExploreItem } from '@/types/content';
import type { FlowKind, FlowLaunchContext } from '@/types/requests';

import { AppText } from './AppText';
import { Badge, OpenStatusBadge } from './Badge';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { useRequestFlow } from '@/components/requests/RequestFlowProvider';

import { FavoriteButton } from './FavoriteButton';
import { Reveal } from './Reveal';
import { SmartImage } from './SmartImage';
import { useToast } from './Toast';

export interface ExploreDetailSheetProps {
  item: ExploreItem | null;
  onClose: () => void;
}

/** Rich detail sheet for every Explore item (room, table, ritual, experience, excursion). */
export function ExploreDetailSheet({ item, onClose }: ExploreDetailSheetProps) {
  const t = useT();
  const toast = useToast();
  const { openFlow } = useRequestFlow();
  const { l } = useLocalized();
  const { width: windowWidth } = useWindowDimensions();
  // Keep the last item rendered while the sheet animates out after `item` is cleared,
  // and reset the gallery selection when a different item is opened. Both are adjusted
  // during render (React's "derive from previous props" pattern) rather than in effects.
  const [lastItem, setLastItem] = useState<ExploreItem | null>(item);
  if (item && item !== lastItem) {
    setLastItem(item);
  }
  const shown = item ?? lastItem;

  const gallery = useMemo<ImageKey[]>(() => {
    if (!shown) return [];
    const keys = [shown.image, ...(shown.gallery ?? [])];
    return keys.filter((key, index) => keys.indexOf(key) === index);
  }, [shown]);

  const [activeImage, setActiveImage] = useState<ImageKey | null>(item?.image ?? null);
  const [activeFor, setActiveFor] = useState<string | null>(item?.id ?? null);
  if (shown && activeFor !== shown.id) {
    setActiveFor(shown.id);
    setActiveImage(shown.image);
  }

  const heroKey = activeImage ?? shown?.image ?? 'placeholder';
  const visible = Boolean(item);

  const handleRequest = () => {
    if (!shown) return;
    const target = getFlowTarget(shown);
    if (target) {
      // Let the detail sheet finish sliding out before the flow sheet slides in.
      onClose();
      const { kind, context } = target;
      setTimeout(() => openFlow(kind, context), 330);
      return;
    }
    const title = l(shown.title);
    onClose();
    toast.show({
      title: t('explore.requestSentTitle'),
      message: t('explore.requestSentMessage', { title }),
      tone: 'success',
    });
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      contentContainerStyle={styles.content}
      footer={
        shown ? (
          <View style={styles.footer}>
            <Button
              label={l(shown.cta)}
              onPress={handleRequest}
              variant="gold"
              size="lg"
              icon="sparkles-outline"
              fullWidth
              haptic="press"
            />
            <AppText variant="caption" color={colors.textMuted} align="center">
              {t('explore.detailCtaHint')}
            </AppText>
          </View>
        ) : null
      }
    >
      {shown ? (
        <>
          <Reveal direction="fade" timing>
            <SmartImage
              source={images[heroKey]}
              fallback={images.placeholder}
              style={[styles.hero, { height: Math.min(260, Math.max(200, windowWidth * 0.56)) }]}
              accessibilityLabel={l(shown.title)}
            />
          </Reveal>

          {gallery.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbsRow}
              style={styles.thumbsScroll}
            >
              {gallery.map((key, index) => (
                <Reveal key={key} delay={80 + index * 50}>
                  <Thumbnail
                    imageKey={key}
                    selected={key === heroKey}
                    onPress={() => {
                      haptics.select();
                      setActiveImage(key);
                    }}
                  />
                </Reveal>
              ))}
            </ScrollView>
          ) : null}

          <Reveal delay={60}>
            <View style={styles.badgeRow}>
              <Badge label={l(shown.eyebrow)} tone="teal" />
              <OpenStatusBadge schedule={shown.schedule} alwaysOpen={shown.alwaysOpen} />
            </View>
          </Reveal>

          <View style={styles.titleRow}>
            <Reveal delay={100} style={styles.titleCol}>
              <AppText variant="h1">{l(shown.title)}</AppText>
              <AppText variant="bodyMedium" color={colors.textSecondary} style={styles.summary}>
                {l(shown.summary)}
              </AppText>
            </Reveal>
            <Reveal delay={150} direction="fade">
              <FavoriteButton itemId={shown.id} title={l(shown.title)} size={44} />
            </Reveal>
          </View>

          {shown.price ? (
            <Reveal delay={170}>
              <View style={styles.priceRow}>
                <AppText variant="price" color={colors.primary}>
                  {l(shown.price)}
                </AppText>
              </View>
            </Reveal>
          ) : null}

          {shown.facts.length > 0 ? (
            <Reveal delay={200}>
              <View style={styles.factsGrid}>
                {shown.facts.map((fact) => (
                  <View key={fact.id} style={styles.factCell}>
                    <View style={styles.factIcon}>
                      <Ionicons name={fact.icon} size={16} color={colors.accentStrong} />
                    </View>
                    <View style={styles.factText}>
                      <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
                        {l(fact.label)}
                      </AppText>
                      <AppText variant="label" color={colors.textPrimary}>
                        {l(fact.value)}
                      </AppText>
                    </View>
                  </View>
                ))}
              </View>
            </Reveal>
          ) : null}

          {shown.schedule && shown.schedule.length > 0 ? (
            <Reveal delay={240}>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons name="time-outline" size={18} color={colors.tealStrong} />
                </View>
                <View style={styles.infoText}>
                  <AppText variant="captionMedium" color={colors.textMuted}>
                    {t('explore.hoursTitle')}
                  </AppText>
                  <AppText variant="bodyMedium">{formatSchedule(shown.schedule)}</AppText>
                </View>
              </View>
            </Reveal>
          ) : null}

          {shown.location ? (
            <Reveal delay={260}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, styles.infoIconGold]}>
                  <Ionicons name="location-outline" size={18} color={colors.gold700} />
                </View>
                <View style={styles.infoText}>
                  <AppText variant="captionMedium" color={colors.textMuted}>
                    {t('explore.locationTitle')}
                  </AppText>
                  <AppText variant="bodyMedium">{l(shown.location)}</AppText>
                </View>
              </View>
            </Reveal>
          ) : null}

          <Reveal delay={280}>
            <AppText variant="body" color={colors.textSecondary} style={styles.description}>
              {l(shown.description)}
            </AppText>
          </Reveal>

          {shown.highlights && shown.highlights.length > 0 ? (
            <View style={styles.highlights}>
              <Reveal delay={300}>
                <AppText variant="h3">{l(shown.highlightsTitle) || t('explore.highlightsTitle')}</AppText>
              </Reveal>
              <View style={styles.highlightList}>
                {shown.highlights.map((highlight, index) => (
                  <Reveal key={highlight.id} delay={330 + Math.min(index, 6) * 45}>
                    <HighlightRow highlight={highlight} last={index === (shown.highlights?.length ?? 0) - 1} />
                  </Reveal>
                ))}
              </View>
            </View>
          ) : null}

          {shown.note ? (
            <Reveal delay={360}>
              <View style={styles.note}>
                <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} style={styles.noteIcon} />
                <AppText variant="caption" color={colors.textMuted} style={styles.noteText}>
                  {l(shown.note)}
                </AppText>
              </View>
            </Reveal>
          ) : null}
        </>
      ) : null}
    </BottomSheet>
  );
}

interface ThumbnailProps {
  imageKey: ImageKey;
  selected: boolean;
  onPress: () => void;
}

function Thumbnail({ imageKey, selected, onPress }: ThumbnailProps) {
  const scale = useSharedValue(1);
  const pop = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value * (1 + pop.value * 0.06) }],
    borderColor: selected ? colors.accent : colors.transparent,
  }));

  return (
    <Pressable
      onPress={() => {
        pop.value = withSequence(withSpring(1, motion.springs.bouncy), withSpring(0, motion.springs.smooth));
        onPress();
      }}
      onPressIn={() => {
        scale.value = withSpring(0.95, motion.springs.press);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Animated.View style={[styles.thumb, animatedStyle]}>
        <SmartImage source={images[imageKey]} fallback={images.placeholder} style={styles.thumbImage} />
      </Animated.View>
    </Pressable>
  );
}

function HighlightRow({ highlight, last }: { highlight: ExploreHighlight; last: boolean }) {
  const { l } = useLocalized();
  const icon: IconName = highlight.icon ?? 'checkmark-circle-outline';
  return (
    <View style={[styles.highlightRow, !last && styles.highlightDivider]}>
      <Ionicons name={icon} size={19} color={colors.accentStrong} style={styles.highlightIcon} />
      <View style={styles.highlightText}>
        <AppText variant="label" color={colors.textPrimary}>
          {l(highlight.title)}
        </AppText>
        {highlight.description ? (
          <AppText variant="caption" color={colors.textSecondary} style={styles.highlightDescription}>
            {l(highlight.description)}
          </AppText>
        ) : null}
      </View>
      {highlight.price ? (
        <AppText variant="label" color={colors.gold700} style={styles.highlightPrice} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {l(highlight.price)}
        </AppText>
      ) : null}
    </View>
  );
}

const SPA_TREATMENT_BY_EXPLORE_ID: Record<string, string> = {
  'spa-massages': 'spa-relaxing',
  'spa-circuit': 'spa-circuit',
  'spa-duo': 'spa-hammam-duo',
};

/** Dining and wellness items open their real booking flow; the rest keep the quick request toast. */
function getFlowTarget(item: ExploreItem): { kind: FlowKind; context: FlowLaunchContext } | null {
  if (item.category === 'dining') {
    return { kind: 'restaurant', context: { venueId: item.id } };
  }
  if (item.category === 'wellness') {
    const treatmentId = SPA_TREATMENT_BY_EXPLORE_ID[item.id];
    return { kind: 'spa', context: treatmentId ? { treatmentId } : {} };
  }
  return null;
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing['2xl'],
    gap: spacing.lg,
  },
  hero: {
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceMuted,
  },
  thumbsScroll: {
    marginTop: -spacing.sm,
  },
  thumbsRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    borderWidth: 2,
    padding: 2,
    backgroundColor: colors.surface,
  },
  thumbImage: {
    flex: 1,
    borderRadius: radius.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  titleCol: {
    flex: 1,
    gap: spacing.sm,
  },
  summary: {
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  factCell: {
    flexGrow: 1,
    flexBasis: '46%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  factIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  factText: {
    flex: 1,
    gap: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.tealSoft,
  },
  infoIconGold: {
    backgroundColor: colors.accentSoft,
  },
  infoText: {
    flex: 1,
    gap: 1,
  },
  description: {
    marginTop: spacing.xs,
  },
  highlights: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  highlightList: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  highlightDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  highlightIcon: {
    marginTop: 1,
    alignSelf: 'flex-start',
  },
  highlightText: {
    flex: 1,
    gap: 2,
  },
  highlightDescription: {
    marginTop: 1,
  },
  highlightPrice: {
    flexShrink: 0,
    textAlign: 'right',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  noteIcon: {
    marginTop: 1,
  },
  noteText: {
    flex: 1,
  },
  footer: {
    gap: spacing.sm,
  },
});
