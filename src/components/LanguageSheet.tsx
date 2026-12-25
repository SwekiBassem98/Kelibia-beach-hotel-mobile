import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { supportedLanguages, useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { colors, motion, radius, spacing } from '@/theme';
import type { Language } from '@/types/content';

import { AppText } from './AppText';
import { BottomSheet } from './BottomSheet';
import { Reveal } from './Reveal';
import { useToast } from './Toast';

export interface LanguageSheetProps {
  visible: boolean;
  onClose: () => void;
}

/** Language picker sheet shared by the Home header and the Profile tab. */
export function LanguageSheet({ visible, onClose }: LanguageSheetProps) {
  const t = useT();
  const toast = useToast();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);

  const select = (next: Language) => {
    if (next === language) {
      onClose();
      return;
    }
    setLanguage(next);
    haptics.select();
    onClose();
    toast.show({ title: t('languages.changed'), message: t('languages.sheetSubtitle') });
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} scroll={false}>
      <View style={styles.heading}>
        <AppText variant="h2">{t('languages.sheetTitle')}</AppText>
        <AppText variant="body" color={colors.textSecondary}>
          {t('languages.sheetSubtitle')}
        </AppText>
      </View>
      <View style={styles.options}>
        {supportedLanguages.map((lang, index) => (
          <Reveal key={lang} delay={90 + index * 60}>
            <LanguageOption
              language={lang}
              label={t(`languages.${lang}`)}
              selected={lang === language}
              currentLabel={t('languages.current')}
              onPress={() => select(lang)}
            />
          </Reveal>
        ))}
      </View>
    </BottomSheet>
  );
}

interface LanguageOptionProps {
  language: Language;
  label: string;
  selected: boolean;
  currentLabel: string;
  onPress: () => void;
}

const LANGUAGE_BADGES: Record<Language, string> = {
  fr: 'FR',
  en: 'EN',
  it: 'IT',
};

function LanguageOption({ language, label, selected, currentLabel, onPress }: LanguageOptionProps) {
  const pressed = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.02 }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        pressed.value = withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={styles.optionPressable}
    >
      <Animated.View style={[styles.option, selected && styles.optionSelected, animatedStyle]}>
        <View style={[styles.codeBadge, selected && styles.codeBadgeSelected]}>
          <AppText variant="overline" color={selected ? colors.textOnGold : colors.textSecondary}>
            {LANGUAGE_BADGES[language]}
          </AppText>
        </View>
        <View style={styles.optionText}>
          <AppText variant="title">
            {label}
          </AppText>
          {selected ? (
            <AppText variant="caption" color={colors.accentStrong}>
              {currentLabel}
            </AppText>
          ) : null}
        </View>
        <View style={[styles.check, selected && styles.checkSelected]}>
          {selected ? <Ionicons name="checkmark" size={17} color={colors.gold300} /> : null}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  options: {
    gap: spacing.md,
  },
  optionPressable: {
    borderRadius: radius.xl,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  codeBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  codeBadgeSelected: {
    backgroundColor: colors.accent,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
