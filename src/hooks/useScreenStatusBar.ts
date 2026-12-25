import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';

/** Sets the status bar style whenever a tab gains focus (Home = light, others = dark). */
export function useScreenStatusBar(style: 'light' | 'dark'): void {
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(style, true);
    }, [style]),
  );
}
