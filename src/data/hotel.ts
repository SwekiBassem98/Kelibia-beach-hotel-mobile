import type { IconName, InfoItem, LocalizedText } from '@/types/content';

/** Real hotel facts sourced from docs/hotel-data.md. */
export const hotel = {
  name: 'Cap Bon Kelibia Beach Hotel & SPA',
  shortName: 'Kelibia Beach',
  stars: 4,
  roomCount: 251,
  address: 'Plage el Mansoura, Kelibia 8090 BP106, Tunisia',
  coordinates: { latitude: 36.8565, longitude: 11.1261 },
  phone: '+21672277777',
  phoneDisplay: '+216 72 277 777',
  whatsapp: '+21656044064',
  whatsappUrl: 'https://wa.me/21656044064',
  emails: {
    reception: 'reception@kelibiabeachhotel.com',
    sales: 'salesmanager@kelibiabeachhotel.com',
  },
  website: 'https://www.kelibiabeachhotel.com/fr/',
  bookingUrl: 'https://secure.visioni.info/kelibiabeachhotel.com/book/booking/index.php',
  socials: [
    { id: 'facebook', label: 'Facebook', url: 'https://facebook.com/kelibiabeachhotel', icon: 'logo-facebook' as const },
    { id: 'instagram', label: 'Instagram', url: 'https://instagram.com/kelibiabeachhotel', icon: 'logo-instagram' as const },
    {
      id: 'tripadvisor',
      label: 'Tripadvisor',
      url: 'https://www.tripadvisor.com/Search?q=Cap%20Bon%20Kelibia%20Beach%20Hotel',
      icon: 'globe-outline' as const,
    },
  ],
  timezone: 'GMT+1',
  /** Quick facts shown on the Services and Profile tabs. */
  stats: [
    { id: 'stars', value: '4★', label: { fr: 'Hôtel beachfront', en: 'Beachfront hotel', it: 'Hotel fronte mare' } },
    { id: 'rooms', value: '251', label: { fr: 'Chambres & suites', en: 'Rooms & suites', it: 'Camere e suite' } },
    { id: 'beach', value: '3', label: { fr: 'Piscines extérieures', en: 'Outdoor pools', it: 'Piscine esterne' } },
    { id: 'dining', value: '3+3', label: { fr: 'Restaurants & bars', en: 'Restaurants & bars', it: 'Ristoranti e bar' } },
  ] satisfies { id: string; value: string; label: LocalizedText }[],
  taglines: {
    fr: 'Plongez dans une oasis de détente',
    en: 'Slip into an oasis of calm',
    it: 'Immergiti in un’oasi di relax',
  } satisfies LocalizedText,
  intro: {
    fr: 'Sur la plus belle plage de la Méditerranée, au cœur du Cap Bon.',
    en: 'On the most beautiful beach of the Mediterranean, in the heart of Cap Bon.',
    it: 'Sulla spiaggia più bella del Mediterraneo, nel cuore del Cap Bon.',
  } satisfies LocalizedText,
} as const;

// Mock guest-facing "good to know" content. Passport notice, pets and timezone are real.
export const goodToKnow: InfoItem[] = [
  {
    id: 'checkin',
    icon: 'time-outline',
    title: { fr: 'Arrivée & départ', en: 'Check-in & check-out', it: 'Check-in e check-out' },
    description: {
      fr: 'Arrivée à partir de 14h00, départ jusqu’à 12h00. La réception est ouverte 24h/24.',
      en: 'Check-in from 2:00 pm, check-out until 12:00 noon. Reception is open 24/7.',
      it: 'Check-in dalle 14:00, check-out entro le 12:00. La reception è aperta 24 ore su 24.',
    },
  },
  {
    id: 'passport',
    icon: 'card-outline',
    title: { fr: 'Passeport obligatoire', en: 'Passport required', it: 'Passaporto obbligatorio' },
    description: {
      fr: 'Depuis le 1ᵉʳ janvier 2025, l’entrée en Tunisie exige un passeport valide au moins 3 mois. La carte d’identité n’est plus acceptée.',
      en: 'Since 1 January 2025, entering Tunisia requires a passport valid for at least 3 months. ID cards are no longer accepted.',
      it: 'Dal 1° gennaio 2025, per entrare in Tunisia serve un passaporto valido per almeno 3 mesi. La carta d’identità non è più accettata.',
    },
  },
  {
    id: 'pets',
    icon: 'paw-outline',
    title: { fr: 'Animaux non admis', en: 'No pets allowed', it: 'Animali non ammessi' },
    description: {
      fr: 'Pour le confort de tous, les animaux de compagnie ne sont pas acceptés dans l’hôtel.',
      en: 'For everyone’s comfort, pets are not allowed at the hotel.',
      it: 'Per il comfort di tutti, gli animali domestici non sono ammessi in hotel.',
    },
  },
  {
    id: 'timezone',
    icon: 'globe-outline',
    title: { fr: 'Fuseau horaire', en: 'Time zone', it: 'Fuso orario' },
    description: {
      fr: 'La Tunisie est sur le fuseau GMT+1 toute l’année.',
      en: 'Tunisia stays on GMT+1 all year round.',
      it: 'La Tunisia resta sul fuso GMT+1 tutto l’anno.',
    },
  },
  {
    id: 'wifi',
    icon: 'wifi-outline',
    title: { fr: 'Wi-Fi haut débit offert', en: 'Complimentary high-speed Wi-Fi', it: 'Wi-Fi ad alta velocità gratuito' },
    description: {
      fr: 'Connexion gratuite dans les chambres et tous les espaces communs.',
      en: 'Free connection in all rooms and shared spaces.',
      it: 'Connessione gratuita nelle camere e in tutti gli spazi comuni.',
    },
  },
] satisfies (InfoItem & { icon: IconName })[];
