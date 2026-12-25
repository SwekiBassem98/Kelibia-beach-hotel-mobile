import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { detectDeviceLanguage, i18n } from '@/i18n';
import type { ExploreCategory, Language } from '@/types/content';

export type ExploreFilter = 'all' | ExploreCategory;

interface AppState {
  language: Language;
  favorites: string[];
  hapticsEnabled: boolean;
  /** Demo switch: forces Home, Explore, Services and Map into their error state. */
  simulateError: boolean;
  hasHydrated: boolean;
  /** Shared filter so Home quick actions can open Explore on the right category. */
  exploreCategory: ExploreFilter;
  setExploreCategory: (category: ExploreFilter) => void;
  setLanguage: (language: Language) => void;
  toggleFavorite: (id: string) => boolean;
  clearFavorites: () => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setSimulateError: (enabled: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: detectDeviceLanguage(),
      favorites: [],
      hapticsEnabled: true,
      simulateError: false,
      hasHydrated: false,
      exploreCategory: 'all',
      setExploreCategory: (exploreCategory) => set({ exploreCategory }),
      setLanguage: (language) => {
        if (i18n.language !== language) {
          void i18n.changeLanguage(language);
        }
        set({ language });
      },
      toggleFavorite: (id) => {
        const exists = get().favorites.includes(id);
        set({
          favorites: exists ? get().favorites.filter((item) => item !== id) : [id, ...get().favorites],
        });
        return !exists;
      },
      clearFavorites: () => set({ favorites: [] }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setSimulateError: (simulateError) => set({ simulateError }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: 'kelibia-beach-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        language: state.language,
        favorites: state.favorites,
        hapticsEnabled: state.hapticsEnabled,
        simulateError: state.simulateError,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          state?.setHasHydrated(true);
          return;
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);
