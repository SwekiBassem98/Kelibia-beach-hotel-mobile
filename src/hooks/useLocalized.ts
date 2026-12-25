import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { normalizeLanguage } from '@/i18n';
import type { Language, LocalizedText } from '@/types/content';

/**
 * Returns the active language and a picker for LocalizedText content.
 * Subscribes to i18next so every screen re-renders when the guest changes language.
 */
export function useLocalized(): {
  language: Language;
  l: (text: LocalizedText | undefined) => string;
} {
  const { i18n } = useTranslation();
  const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);
  const l = useCallback((text: LocalizedText | undefined) => (text ? text[language] : ''), [language]);
  return { language, l };
}
