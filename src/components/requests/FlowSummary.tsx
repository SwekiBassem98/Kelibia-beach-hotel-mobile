import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

export interface FlowSummaryRow {
  label: string;
  value: string;
}

export interface FlowSummaryProps {
  title?: string;
  rows: FlowSummaryRow[];
  total?: FlowSummaryRow;
}

/** Compact recap card used on the final step of multi-step flows. */
export function FlowSummary({ title, rows, total }: FlowSummaryProps) {
  return (
    <View style={styles.card}>
      {title ? (
        <AppText variant="overline" color={colors.accentStrong}>
          {title}
        </AppText>
      ) : null}
      <View style={styles.rows}>
        {rows.map((row, index) => (
          <View key={`${row.label}-${index}`} style={styles.row}>
            <AppText variant="caption" color={colors.textMuted} style={styles.label}>
              {row.label}
            </AppText>
            <AppText variant="label" style={styles.value}>
              {row.value}
            </AppText>
          </View>
        ))}
      </View>
      {total ? (
        <>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <AppText variant="title">{total.label}</AppText>
            <AppText variant="price" color={colors.primary}>
              {total.value}
            </AppText>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  rows: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  label: {
    flex: 0.9,
    paddingTop: 1,
  },
  value: {
    flex: 1.1,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
