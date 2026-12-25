import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { colors, typography, type TypographyVariant } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  children?: React.ReactNode;
}

/**
 * Typed text primitive: every string in the app goes through this component so
 * typography and colours stay consistent. Font scaling stays enabled by default.
 */
export function AppText({ variant = 'body', color = colors.textPrimary, align, style, children, ...rest }: AppTextProps) {
  return (
    <Text style={[styles.base, typography[variant], { color, textAlign: align }, style]} {...rest}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
