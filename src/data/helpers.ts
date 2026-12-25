import type { LocalizedText } from '@/types/content';

/** Shorthand for localized content: l(fr, en, it). */
export function l(fr: string, en: string, it: string): LocalizedText {
  return { fr, en, it };
}

export const units = {
  night: l('/ nuit', '/ night', '/ notte'),
  person: l('/ pers.', '/ person', '/ pers.'),
  session: l('/ soin', '/ treatment', '/ trattamento'),
  duo: l('/ duo', '/ duo', '/ duo'),
  access: l('/ accès', '/ access', '/ accesso'),
  halfDay: l('/ demi-journée', '/ half-day', '/ mezza giornata'),
  item: l('/ pièce', '/ item', '/ capo'),
  none: l('', '', ''),
} as const satisfies Record<string, LocalizedText>;

function withUnit(text: string, unit: LocalizedText | undefined, lang: keyof LocalizedText): string {
  const suffix = unit?.[lang];
  return suffix ? `${text} ${suffix}` : text;
}

/** "185 DT / nuit" · "TND 185 / night" · "185 TND / notte" */
export function exactPrice(amount: number, unit?: LocalizedText): LocalizedText {
  return {
    fr: withUnit(`${amount} DT`, unit, 'fr'),
    en: withUnit(`TND ${amount}`, unit, 'en'),
    it: withUnit(`${amount} TND`, unit, 'it'),
  };
}

/** "À partir de 185 DT / nuit" · "From TND 185 / night" · "Da 185 TND / notte" */
export function fromPrice(amount: number, unit?: LocalizedText): LocalizedText {
  return {
    fr: withUnit(`À partir de ${amount} DT`, unit, 'fr'),
    en: withUnit(`From TND ${amount}`, unit, 'en'),
    it: withUnit(`Da ${amount} TND`, unit, 'it'),
  };
}

export const freeAccess = l('Accès libre', 'Complimentary', 'Accesso libero');
