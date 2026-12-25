import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ReturnKeyTypeOptions,
  type StyleProp,
  type TextStyle,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { haptics } from '@/lib/haptics';
import { colors, durations, easings, fonts, radius, spacing, type IconName } from '@/theme';

export interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string | null;
  icon?: IconName;
  secureTextEntry?: boolean;
  onToggleSecure?: () => void;
  toggleSecureLabel?: string;
  multiline?: boolean;
  maxLength?: number;
  showCounter?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Premium text field: animated focus ring, inline error with a soft shake, optional
 * secure toggle and character counter. Used by auth, notes and maintenance forms.
 */
export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  icon,
  secureTextEntry = false,
  onToggleSecure,
  toggleSecureLabel,
  multiline = false,
  maxLength,
  showCounter = false,
  keyboardType,
  autoCapitalize = 'sentences',
  autoComplete,
  textContentType,
  returnKeyType,
  onSubmitEditing,
  style,
  testID,
}: FormFieldProps) {
  const reduceMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const focus = useSharedValue(0);
  const shake = useSharedValue(0);

  useEffect(() => {
    if (!error) return;
    if (reduceMotion) {
      shake.value = 0;
      return;
    }
    shake.value = withSequence(
      withTiming(-5, { duration: 45, easing: easings.out }),
      withTiming(5, { duration: 60, easing: easings.inOut }),
      withTiming(-3, { duration: 55, easing: easings.inOut }),
      withTiming(0, { duration: 50, easing: easings.out }),
    );
  }, [error, reduceMotion, shake]);

  const handleFocus = () => {
    setFocused(true);
    focus.value = reduceMotion ? 1 : withTiming(1, { duration: durations.fast, easing: easings.standard });
  };
  const handleBlur = () => {
    setFocused(false);
    focus.value = reduceMotion ? 0 : withTiming(0, { duration: durations.fast, easing: easings.standard });
  };

  const hasError = Boolean(error);
  const idleBorder = hasError ? colors.danger : colors.border;
  const activeBorder = hasError ? colors.danger : colors.accent;

  const fieldStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(focus.value, [0, 1], [idleBorder, activeBorder]),
    transform: [{ translateX: shake.value }],
  }));

  const counterVisible = showCounter && typeof maxLength === 'number';

  return (
    <View style={style}>
      <AppText variant="captionMedium" color={colors.textSecondary} style={styles.label}>
        {label}
      </AppText>
      <Animated.View style={[styles.field, multiline && styles.fieldMultiline, fieldStyle]}>
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={focused || hasError ? colors.accentStrong : colors.textMuted}
            style={multiline ? styles.iconMultiline : undefined}
          />
        ) : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          maxLength={maxLength}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          autoComplete={autoComplete}
          textContentType={textContentType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          accessibilityLabel={label}
          accessibilityState={{ disabled: false }}
          selectionColor={colors.accent}
          cursorColor={colors.accentStrong}
          style={[styles.input, multiline && styles.inputMultiline, Platform.OS === 'web' ? styles.inputWeb : null]}
          testID={testID}
        />
        {onToggleSecure ? (
          <Pressable
            onPress={() => {
              haptics.tap();
              onToggleSecure();
            }}
            accessibilityRole="button"
            accessibilityLabel={toggleSecureLabel}
            hitSlop={10}
            style={styles.eye}
          >
            <Ionicons name={secureTextEntry ? 'eye-outline' : 'eye-off-outline'} size={19} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </Animated.View>
      {hasError || counterVisible ? (
        <View style={styles.footerRow}>
          {hasError ? (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle-outline" size={14} color={colors.danger} />
              <AppText variant="caption" color={colors.danger} style={styles.errorText}>
                {error}
              </AppText>
            </View>
          ) : (
            <View />
          )}
          {counterVisible ? (
            <AppText
              variant="caption"
              color={value.length >= (maxLength ?? 0) ? colors.warning : colors.textMuted}
              style={styles.counter}
            >
              {value.length}/{maxLength}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 6,
    marginLeft: 2,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 54,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
  },
  fieldMultiline: {
    alignItems: 'flex-start',
    paddingTop: spacing.md,
    minHeight: 112,
  },
  iconMultiline: {
    marginTop: 2,
  },
  input: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  inputWeb: {
    outlineWidth: 0,
  } as TextStyle,
  inputMultiline: {
    minHeight: 92,
    paddingTop: 0,
    textAlignVertical: 'top',
  },
  eye: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: 6,
    paddingHorizontal: 2,
  },
  errorRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
  },
  errorText: {
    flex: 1,
  },
  counter: {
    marginLeft: 'auto',
  },
});
