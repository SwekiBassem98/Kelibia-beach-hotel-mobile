import type { ReactElement, ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import { colors, screen, spacing } from '@/theme';

export interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  /** Extra style for the scroll content (or inner view when scroll=false). */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** RefreshControl element for pull-to-refresh. */
  refreshControl?: ReactElement;
  /** Leave room for the floating tab bar at the bottom (default true). */
  tabBarSpacing?: boolean;
  statusBarStyle?: 'light' | 'dark';
}

/**
 * Shared screen scaffold: off-white canvas, top safe area, tab-bar-aware bottom
 * padding and status-bar syncing on focus. Screens with custom heroes (Home, Map)
 * compose their own layout and simply reuse the same tokens.
 */
export function Screen({
  children,
  scroll = true,
  contentContainerStyle,
  refreshControl,
  tabBarSpacing = true,
  statusBarStyle = 'dark',
}: ScreenProps) {
  useScreenStatusBar(statusBarStyle);
  const bottomPadding = tabBarSpacing ? screen.tabBarHeight + spacing['5xl'] : spacing['4xl'];

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.safe}>
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }, contentContainerStyle]}
            showsVerticalScrollIndicator={false}
            contentInsetAdjustmentBehavior="never"
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            refreshControl={refreshControl}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, contentContainerStyle]}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
