import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createInstance, type i18n as I18nInstance } from 'i18next';
import { useCallback } from 'react';
import { initReactI18next, useTranslation } from 'react-i18next';

import type { Language, LocalizedText } from '@/types/content';

import { en, type TranslationSchema } from './locales/en';
import { fr } from './locales/fr';
import { it } from './locales/it';

export const supportedLanguages: Language[] = ['fr', 'en', 'it'];
export const FALLBACK_LANGUAGE: Language = 'en';
export const LANGUAGE_STORAGE_KEY = '@kelibia-beach/language';

type PluralBase<K extends string> = K extends `${infer Base}_one`
  ? Base
  : K extends `${infer Base}_other`
    ? Base
    : never;

type NestedKeyOf<T> = T extends string
  ? never
  : {
      [K in keyof T & string]: T[K] extends string
        ? [PluralBase<K>] extends [never]
          ? K
          : PluralBase<K>
        : `${K}.${NestedKeyOf<T[K]>}`;
    }[keyof T & string];

/** Every dot-path key in the English source locale, e.g. "home.today.title". */
export type TranslationKey = NestedKeyOf<TranslationSchema>;

export type TranslateOptions = Record<string, string | number | undefined> & { count?: number };

export function isLanguage(value: string | null | undefined): value is Language {
  return value === 'fr' || value === 'en' || value === 'it';
}

export function normalizeLanguage(value: string | null | undefined): Language {
  const base = value?.toLowerCase().split('-')[0];
  return isLanguage(base) ? base : FALLBACK_LANGUAGE;
}

/** Device language via expo-localization, limited to fr / it / en (English fallback). */
export function detectDeviceLanguage(): Language {
  try {
    const locales = getLocales();
    for (const locale of locales) {
      const candidate = locale.languageCode?.toLowerCase();
      if (isLanguage(candidate)) return candidate;
      const tag = locale.languageTag?.toLowerCase().split('-')[0];
      if (isLanguage(tag)) return tag;
    }
  } catch {
    // Ignore detection failures and fall back to English.
  }
  return FALLBACK_LANGUAGE;
}

/** Reads the persisted language choice (if any). */
export async function loadStoredLanguage(): Promise<Language | null> {
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(stored) ? stored : null;
  } catch {
    return null;
  }
}

export async function storeLanguage(language: Language): Promise<void> {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Persisting the preference is best-effort; the app still switches instantly.
  }
}

export const resources = {
  fr: { translation: fr },
  en: { translation: en },
  it: { translation: it },
} as const;

/** Dedicated i18next instance (keeps the typed helper and hooks on one instance). */
export const i18n: I18nInstance = createInstance();

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: detectDeviceLanguage(),
    fallbackLng: FALLBACK_LANGUAGE,
    supportedLngs: supportedLanguages,
    interpolation: { escapeValue: false },
    returnNull: false,
    initAsync: false,
  });
}

/** Typed translation helper usable outside React (stores, helpers, tests). */
export function t(key: TranslationKey, options?: TranslateOptions): string {
  return i18n.t(key, options as never) as unknown as string;
}

/** Typed translation hook that re-renders whenever the language changes. */
export function useT(): (key: TranslationKey, options?: TranslateOptions) => string {
  const { i18n: instance } = useTranslation();
  return useCallback(
    (key: TranslationKey, options?: TranslateOptions) => instance.t(key, options as never) as unknown as string,
    [instance],
  );
}

/** Current UI language normalized to our supported set. */
export function currentLanguage(): Language {
  return normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);
}

/** Picks the active-language value from a LocalizedText field. */
export function localize(text: LocalizedText | undefined, language: Language = currentLanguage()): string {
  return text ? text[language] ?? text[FALLBACK_LANGUAGE] : '';
}

