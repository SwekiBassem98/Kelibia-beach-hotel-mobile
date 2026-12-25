import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Reveal } from '@/components/Reveal';
import { colors, radius, spacing } from '@/theme';

/** Inline validation message shared by every flow step. */
export function FlowError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <Reveal timing direction="fade" offset={6}>
      <View style={styles.box} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <Ionicons name="alert-circle" size={16} color={colors.danger} style={styles.icon} />
        <AppText variant="captionMedium" color={colors.danger} style={styles.text}>
          {message}
        </AppText>
      </View>
    </Reveal>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  icon: {
    marginTop: 1,
  },
  text: {
    flex: 1,
  },
});
