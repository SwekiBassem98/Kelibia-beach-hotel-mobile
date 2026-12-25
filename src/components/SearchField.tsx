import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { colors, durations, easings, fonts, radius, spacing } from '@/theme';

export interface SearchFieldProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  onClear?: () => void;
}

/** Rounded search field whose border and fill cross-fade on focus (UI thread). */
export function SearchField({ value, onChangeText, placeholder, accessibilityLabel, style, onClear }: SearchFieldProps) {
  const t = useT();
  const [focused, setFocused] = useState(false);
  const focus = useSharedValue(0);

  const handleFocus = () => {
    setFocused(true);
    focus.value = withTiming(1, { duration: durations.fast, easing: easings.standard });
  };
  const handleBlur = () => {
    setFocused(false);
    focus.value = withTiming(0, { duration: durations.fast, easing: easings.standard });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(focus.value, [0, 1], [colors.border, colors.accent]),
    backgroundColor: interpolateColor(focus.value, [0, 1], [colors.surface, colors.surfaceElevated]),
  }));

  const handleClear = () => {
    haptics.tap();
    onChangeText('');
    onClear?.();
  };

  return (
    <Animated.View style={[styles.container, animatedStyle, style]}>
      <Ionicons name="search-outline" size={19} color={focused ? colors.accentStrong : colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={accessibilityLabel}
        style={[styles.input, Platform.OS === 'web' ? styles.inputWeb : null]}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        selectionColor={colors.accent}
        cursorColor={colors.accentStrong}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={handleClear}
          accessibilityRole="button"
          accessibilityLabel={t('explore.clearSearch')}
          hitSlop={10}
          style={styles.clear}
        >
          <Ionicons name="close-circle" size={20} color={colors.textMuted} />
        </Pressable>
      ) : (
        <View style={styles.clearSpacer} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  inputWeb: {
    outlineWidth: 0,
  } as TextStyle,
  clear: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearSpacer: {
    width: 4,
  },
});
