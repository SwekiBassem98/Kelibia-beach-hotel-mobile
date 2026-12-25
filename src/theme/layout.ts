import type { ViewStyle } from 'react-native';
import { palette } from './colors';

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 56,
  '6xl': 72,
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  '2xl': 34,
  '3xl': 42,
  pill: 999,
} as const;

export const screen = {
  padding: spacing.xl,
  paddingWide: spacing['2xl'],
  tabBarHeight: 64,
  maxContentWidth: 720,
} as const;

export const shadows = {
  none: {} as ViewStyle,
  soft: {
    shadowColor: palette.navy950,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  } as ViewStyle,
  card: {
    shadowColor: palette.navy950,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 6,
  } as ViewStyle,
  floating: {
    shadowColor: palette.navy950,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.18,
    shadowRadius: 32,
    elevation: 12,
  } as ViewStyle,
  gold: {
    shadowColor: palette.gold600,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 8,
  } as ViewStyle,
  tabBar: {
    shadowColor: palette.navy950,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 26,
    elevation: 14,
  } as ViewStyle,
} as const;

export type ShadowName = keyof typeof shadows;
