import { t } from '@/i18n';
import type { Language } from '@/types/content';

const INTL_LOCALES: Record<Language, string> = {
  fr: 'fr-FR',
  en: 'en-GB',
  it: 'it-IT',
};

export function intlLocale(language: Language): string {
  return INTL_LOCALES[language];
}

export function capitalize(text: string): string {
  return text.length > 0 ? text.charAt(0).toLocaleUpperCase() + text.slice(1) : text;
}

/** Local calendar day as YYYY-MM-DD (never UTC-shifted). */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDaysKey(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export interface DateOption {
  key: string;
  weekday: string;
  day: string;
  month: string;
}

/** Rolling strip of days starting today, formatted for the active language. */
export function buildDateRange(days: number, language: Language, from: Date = new Date()): DateOption[] {
  const locale = INTL_LOCALES[language];
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'short' });
  const options: DateOption[] = [];
  for (let index = 0; index < days; index += 1) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + index);
    options.push({
      key: toDateKey(date),
      weekday: capitalize(weekdayFormat.format(date).replace(/\.$/, '')),
      day: String(date.getDate()),
      month: capitalize(monthFormat.format(date).replace(/\.$/, '')),
    });
  }
  return options;
}

export function formatDateLong(key: string, language: Language): string {
  try {
    const formatted = new Intl.DateTimeFormat(INTL_LOCALES[language], {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(parseDateKey(key));
    return capitalize(formatted);
  } catch {
    return key;
  }
}

export function formatDateShort(key: string, language: Language): string {
  try {
    const formatted = new Intl.DateTimeFormat(INTL_LOCALES[language], {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(parseDateKey(key));
    return formatted.replace(/\./g, '');
  } catch {
    return key;
  }
}

export function formatClock(timestamp: number, language: Language): string {
  return new Intl.DateTimeFormat(INTL_LOCALES[language], { hour: '2-digit', minute: '2-digit' }).format(
    new Date(timestamp),
  );
}

/** "Just now" / "4 min ago" / "2 h ago" / clock time, localized with i18n keys. */
export function formatRelativeTime(timestamp: number, language: Language, now: number = Date.now()): string {
  const diff = Math.max(0, now - timestamp);
  if (diff < 45000) return t('requests.relative.justNow');
  if (diff < 3600000) return t('requests.relative.minutesAgo', { count: Math.floor(diff / 60000) });
  if (diff < 86400000) return t('requests.relative.hoursAgo', { count: Math.floor(diff / 3600000) });
  return formatClock(timestamp, language);
}
