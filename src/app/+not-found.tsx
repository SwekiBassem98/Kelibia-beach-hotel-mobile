import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Reveal } from '@/components/Reveal';
import { Screen } from '@/components/Screen';
import { useT } from '@/i18n';
import { colors, spacing } from '@/theme';

export default function NotFoundScreen() {
  const t = useT();
  const router = useRouter();

  return (
    <Screen contentContainerStyle={styles.screen}>
      <Reveal>
        <View style={styles.medallion}>
          <View style={styles.ring} />
          <Ionicons name="compass-outline" size={40} color={colors.accentStrong} />
        </View>
      </Reveal>
      <Reveal delay={80}>
        <AppText variant="overline" color={colors.accentStrong} align="center">
          {t('notFound.eyebrow')}
        </AppText>
      </Reveal>
      <Reveal delay={140}>
        <AppText variant="h1" align="center">
          {t('notFound.title')}
        </AppText>
      </Reveal>
      <Reveal delay={200}>
        <AppText variant="body" color={colors.textSecondary} align="center">
          {t('notFound.message')}
        </AppText>
      </Reveal>
      <Reveal delay={280}>
        <Button label={t('notFound.cta')} onPress={() => router.replace('/')} icon="home-outline" variant="gold" />
      </Reveal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['2xl'],
    gap: spacing.md,
  },
  medallion: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
    marginBottom: spacing.md,
  },
  ring: {
    position: 'absolute',
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
  },
});
