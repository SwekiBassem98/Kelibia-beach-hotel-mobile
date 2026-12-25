import type { LocalizedText } from '@/types/content';

import { l } from './helpers';
import type { ImageKey } from './images';

export interface OnboardingSlide {
  id: string;
  image: ImageKey;
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
}

/** Four welcome slides shown before sign-in / guest entry. */
export const onboardingSlides: OnboardingSlide[] = [
  {
    id: 'welcome',
    image: 'sunrise',
    eyebrow: l('CAP BON · KELIBIA', 'CAP BON · KELIBIA', 'CAP BON · KELIBIA'),
    title: l(
      'Bienvenue au bord de la Méditerranée',
      'Welcome to the Mediterranean edge',
      'Benvenuto sul Mediterraneo',
    ),
    description: l(
      'Plage privée, piscines face au ciel et douceur tunisienne : votre séjour au Cap Bon Kelibia Beach Hotel & SPA commence ici.',
      'Private beach, sky-facing pools and Tunisian warmth: your stay at Cap Bon Kelibia Beach Hotel & SPA starts here.',
      'Spiaggia privata, piscine a cielo aperto e calore tunisino: il tuo soggiorno al Cap Bon Kelibia Beach Hotel & SPA inizia qui.',
    ),
  },
  {
    id: 'request',
    image: 'poolSea',
    eyebrow: l('TOUT SUR VOTRE TÉLÉPHONE', 'EVERYTHING IN YOUR POCKET', 'TUTTO NEL TUO TELEFONO'),
    title: l('Réservez, demandez, profitez', 'Book, request, enjoy', 'Prenota, richiedi, goditi'),
    description: l(
      'Une table, un soin, une serviette fraîche ou le room service : tout se demande en quelques gestes et se suit en temps réel.',
      'A table, a treatment, fresh towels or room service: request anything in a few taps and follow it in real time.',
      'Un tavolo, un trattamento, asciugamani freschi o il servizio in camera: tutto si richiede in pochi tocchi e si segue in tempo reale.',
    ),
  },
  {
    id: 'rhythm',
    image: 'hammam',
    eyebrow: l('À VOTRE RYTHME', 'AT YOUR OWN PACE', 'AL TUO RITMO'),
    title: l('Des journées qui vous ressemblent', 'Days designed around you', 'Giornate su misura per te'),
    description: l(
      'Massages au spa, transats face à la mer, activités pour les petits et les grands : composez chaque journée comme vous l’aimez.',
      'Spa rituals, sea-facing sunbeds, activities for young and old: shape every day exactly how you like it.',
      'Rituali spa, lettini fronte mare, attività per grandi e piccoli: costruisci ogni giornata come preferisci.',
    ),
  },
  {
    id: 'perfect',
    image: 'beachHero',
    eyebrow: l('VOTRE SÉJOUR', 'YOUR STAY', 'IL TUO SOGGIORNO'),
    title: l('Votre séjour parfait', 'Your perfect holiday', 'La tua vacanza perfetta'),
    description: l(
      'Connectez-vous pour retrouver votre séjour et vos demandes, ou explorez librement en invité.',
      'Sign in to pick up your stay and requests, or explore freely as a guest.',
      'Accedi per ritrovare il tuo soggiorno e le tue richieste, oppure esplora liberamente come ospite.',
    ),
  },
];
