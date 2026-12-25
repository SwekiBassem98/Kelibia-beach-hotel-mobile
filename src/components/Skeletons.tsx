import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/theme';

import { Skeleton, SkeletonCard } from './Skeleton';

/** Loading skeleton matching the Home layout: hero, quick actions, cards. */
export function HomeSkeleton() {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.fill} accessibilityLabel="Loading" accessibilityRole="progressbar">
      <View style={styles.hero}>
        <Skeleton tone="dark" radius={0} style={StyleSheet.absoluteFill} height={460} />
        <View style={[styles.heroContent, { paddingTop: insets.top + spacing.lg }]}>
          <View style={styles.heroTop}>
            <Skeleton tone="dark" width={120} height={24} radius={radius.pill} />
            <Skeleton tone="dark" width={40} height={40} radius={radius.pill} />
          </View>
          <View style={styles.heroBottom}>
            <Skeleton tone="dark" width={130} height={12} />
            <Skeleton tone="dark" width="82%" height={34} radius={radius.sm} />
            <Skeleton tone="dark" width="64%" height={34} radius={radius.sm} />
            <Skeleton tone="dark" width="72%" height={14} />
          </View>
        </View>
      </View>
      <View style={styles.body}>
        <Skeleton width={150} height={20} radius={radius.sm} />
        <View style={styles.quickRow}>
          {[0, 1, 2, 3].map((item) => (
            <View key={item} style={styles.quickItem}>
              <Skeleton width={54} height={54} radius={27} />
              <Skeleton width={52} height={10} />
            </View>
          ))}
        </View>
        <Skeleton width={190} height={26} radius={radius.sm} />
        <SkeletonCard />
      </View>
    </View>
  );
}

/** Loading skeleton for Explore and Services style screens. */
export function ListSkeleton({ cards = 2, grid = false }: { cards?: number; grid?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.xl }]} accessibilityLabel="Loading" accessibilityRole="progressbar">
      <View style={styles.headerBlock}>
        <Skeleton width={118} height={11} />
        <Skeleton width="72%" height={32} radius={radius.sm} />
        <Skeleton width="92%" height={13} />
        <Skeleton width="58%" height={13} />
      </View>
      <Skeleton height={52} radius={radius.pill} />
      <View style={styles.chipRow}>
        <Skeleton width={78} height={40} radius={radius.pill} />
        <Skeleton width={96} height={40} radius={radius.pill} />
        <Skeleton width={86} height={40} radius={radius.pill} />
        <Skeleton width={64} height={40} radius={radius.pill} />
      </View>
      {grid ? (
        <View style={styles.gallery}>
          {Array.from({ length: cards }).map((_, index) => (
            <View key={index} style={styles.galleryCard}>
              <Skeleton height={72} radius={radius.lg} />
              <Skeleton width="64%" height={15} />
              <Skeleton width="92%" height={11} />
              <Skeleton width="48%" height={11} />
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.stack}>
          {Array.from({ length: cards }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </View>
      )}
    </View>
  );
}

/** Loading skeleton for the Map tab: header, chips, illustrated map and detail card. */
export function MapSkeleton() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.xl }]} accessibilityLabel="Loading" accessibilityRole="progressbar">
      <View style={styles.headerBlock}>
        <Skeleton width={126} height={11} />
        <Skeleton width="78%" height={32} radius={radius.sm} />
        <Skeleton width="94%" height={13} />
        <Skeleton width="62%" height={13} />
      </View>
      <View style={styles.chipRow}>
        <Skeleton width={62} height={40} radius={radius.pill} />
        <Skeleton width={84} height={40} radius={radius.pill} />
        <Skeleton width={118} height={40} radius={radius.pill} />
        <Skeleton width={92} height={40} radius={radius.pill} />
      </View>
      <Skeleton height={382} radius={radius['2xl']} />
      <View style={styles.detailCard}>
        <Skeleton width={96} height={54} radius={radius.lg} />
        <View style={styles.detailText}>
          <Skeleton width="62%" height={16} />
          <Skeleton width="94%" height={12} />
          <Skeleton width="76%" height={12} />
        </View>
      </View>
    </View>
  );
}

/** Loading skeleton for the Profile tab. */
export function ProfileSkeleton() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.xl }]} accessibilityLabel="Loading" accessibilityRole="progressbar">
      <View style={styles.headerBlock}>
        <Skeleton width={96} height={11} />
        <Skeleton width="66%" height={32} radius={radius.sm} />
        <Skeleton width="90%" height={13} />
      </View>
      <View style={styles.profileCard}>
        <View style={styles.profileTop}>
          <Skeleton tone="dark" width={64} height={64} radius={32} />
          <View style={styles.detailText}>
            <Skeleton tone="dark" width="64%" height={18} />
            <Skeleton tone="dark" width="46%" height={12} />
          </View>
        </View>
        <Skeleton tone="dark" height={1} />
        <View style={styles.statRow}>
          {[0, 1, 2].map((item) => (
            <View key={item} style={styles.statItem}>
              <Skeleton tone="dark" width={42} height={10} />
              <Skeleton tone="dark" width={64} height={16} />
            </View>
          ))}
        </View>
      </View>
      {[0, 1].map((item) => (
        <View key={item} style={styles.listCard}>
          <Skeleton width={44} height={44} radius={22} />
          <View style={styles.detailText}>
            <Skeleton width="52%" height={15} />
            <Skeleton width="88%" height={11} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    height: 460,
    backgroundColor: colors.surfaceNavy,
    overflow: 'hidden',
  },
  heroContent: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['6xl'],
    justifyContent: 'space-between',
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroBottom: {
    gap: spacing.md,
  },
  body: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.lg,
  },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  quickItem: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  headerBlock: {
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    overflow: 'hidden',
  },
  stack: {
    gap: spacing.lg,
  },
  gallery: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  galleryCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
  },
  detailCard: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  detailText: {
    flex: 1,
    gap: spacing.sm,
  },
  profileCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceNavy,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    gap: spacing.sm,
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
});
