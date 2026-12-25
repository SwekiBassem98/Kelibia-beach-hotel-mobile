import type { ExploreItem } from '@/types/content';

import { exactPrice, fromPrice, l, units } from './helpers';
import { hm } from '@/lib/time';

const demoNote = l(
  'Durées, soins et tarifs de démonstration. Réservez auprès du spa ou de la réception.',
  'Demo durations, treatments and prices. Book with the spa or reception.',
  'Durate, trattamenti e prezzi dimostrativi. Prenota alla spa o alla reception.',
);

const spaSchedule = [{ start: hm(9), end: hm(20) }];
const spaFacts = (booking: 'recommended' | 'required' = 'recommended') => [
  {
    id: 'booking',
    icon: 'calendar-outline' as const,
    label: l('Réservation', 'Booking', 'Prenotazione'),
    value:
      booking === 'required'
        ? l('Sur réservation', 'By reservation', 'Su prenotazione')
        : l('Recommandée', 'Recommended', 'Consigliata'),
  },
  {
    id: 'location',
    icon: 'location-outline' as const,
    label: l('Lieu', 'Where', 'Dove'),
    value: l('Centre spa & bien-être', 'Spa & wellness centre', 'Centro spa e benessere'),
  },
  {
    id: 'hours',
    icon: 'time-outline' as const,
    label: l('Ouverture', 'Opening', 'Apertura'),
    value: l('Tous les jours, 09:00 – 20:00', 'Daily, 09:00 – 20:00', 'Tutti i giorni, 09:00 – 20:00'),
  },
];

export const wellness: ExploreItem[] = [
  {
    id: 'spa-massages',
    category: 'wellness',
    icon: 'flower-outline',
    title: l('Massages & soins', 'Massages & treatments', 'Massaggi e trattamenti'),
    eyebrow: l('Spa & bien-être', 'Spa & wellness', 'Spa e benessere'),
    summary: l(
      'Relaxants, drainants, tonifiants ou aux pierres chaudes : un soin pour chaque besoin.',
      'Relaxing, draining, toning or hot stone: a treatment for every need.',
      'Rilassanti, drenanti, tonificanti o con pietre calde: un trattamento per ogni esigenza.',
    ),
    description: l(
      'Nos thérapeutes composent avec vous le soin qui vous ressemble : pressions douces pour relâcher les tensions, gestes plus appuyés pour tonifier, ou un rituel sur mesure. Chaque séance se termine par un temps de repos au calme.',
      'Our therapists design the treatment that suits you: gentle pressure to release tension, firmer strokes to tone, or a bespoke ritual. Every session ends with a quiet rest.',
      'I nostri terapisti costruiscono con voi il trattamento più adatto: pressioni delicate per sciogliere le tensioni, manovre più decise per tonificare o un rituale su misura. Ogni seduta si chiude con un momento di riposo.',
    ),
    image: 'wellnessRoom',
    gallery: ['wellnessRoom', 'hammam', 'poolDome'],
    price: fromPrice(140, units.session),
    schedule: spaSchedule,
    facts: spaFacts(),
    highlightsTitle: l('Nos soins', 'Our treatments', 'I nostri trattamenti'),
    highlights: [
      { id: 'relaxing', title: l('Massage relaxant', 'Relaxing massage', 'Massaggio rilassante'), description: l('50 min · pressions douces', '50 min · gentle pressure', '50 min · pressioni delicate'), price: exactPrice(140) },
      { id: 'draining', title: l('Massage drainant', 'Draining massage', 'Massaggio drenante'), description: l('60 min · jambes légères', '60 min · light legs', '60 min · gambe leggere'), price: exactPrice(160) },
      { id: 'toning', title: l('Massage tonifiant', 'Toning massage', 'Massaggio tonificante'), description: l('60 min · énergisant', '60 min · energising', '60 min · energizzante'), price: exactPrice(160) },
      { id: 'stones', title: l('Pierres chaudes', 'Hot stone massage', 'Massaggio con pietre calde'), description: l('80 min · chaleur enveloppante', '80 min · enveloping warmth', '80 min · calore avvolgente'), price: exactPrice(210) },
      { id: 'custom', title: l('Rituel sur mesure', 'Bespoke ritual', 'Rituale su misura'), description: l('90 min · selon votre envie', '90 min · tailored to you', '90 min · su misura'), price: exactPrice(240) },
    ],
    note: demoNote,
    cta: l('Réserver un soin', 'Book a treatment', 'Prenota un trattamento'),
    location: l('Centre spa & bien-être', 'Spa & wellness centre', 'Centro spa e benessere'),
    featured: true,
  },
  {
    id: 'spa-circuit',
    category: 'wellness',
    icon: 'water-outline',
    title: l('Circuit bien-être', 'Wellness circuit', 'Percorso benessere'),
    eyebrow: l('Hammam · Sauna · Jacuzzi', 'Hammam · Sauna · Jacuzzi', 'Hammam · Sauna · Jacuzzi'),
    summary: l(
      'Hammam, sauna, jacuzzi, piscine couverte sous coupole et zone de repos.',
      'Hammam, sauna, jacuzzi, indoor pool under its glass dome and a relax zone.',
      'Hammam, sauna, jacuzzi, piscina coperta sotto la cupola e zona relax.',
    ),
    description: l(
      'Un parcours en cinq temps pour ralentir : la chaleur du hammam, le sauna, les bulles du jacuzzi, la piscine couverte sous sa coupole de verre, puis la zone de repos. Prévoyez deux heures rien qu’à vous.',
      'A five-step journey to slow down: the hammam’s warmth, the sauna, the jacuzzi bubbles, the indoor pool beneath its glass dome, then the relax zone. Allow two hours just for yourself.',
      'Un percorso in cinque tappe per rallentare: il calore dell’hammam, la sauna, le bolle della jacuzzi, la piscina coperta sotto la cupola di vetro e la zona relax. Concedetevi due ore tutte per voi.',
    ),
    image: 'hammam',
    gallery: ['hammam', 'poolDome', 'spaCourtyard'],
    price: exactPrice(120, units.access),
    schedule: spaSchedule,
    facts: spaFacts('recommended'),
    highlightsTitle: l('Le parcours', 'The journey', 'Il percorso'),
    highlights: [
      { id: 'hammam', icon: 'flame-outline', title: l('Hammam traditionnel', 'Traditional hammam', 'Hammam tradizionale'), description: l('20 min · gommage en option', '20 min · scrub optional', '20 min · scrub opzionale') },
      { id: 'sauna', icon: 'sunny-outline', title: l('Sauna', 'Sauna', 'Sauna'), description: l('15 min · détente musculaire', '15 min · muscle recovery', '15 min · relax muscolare') },
      { id: 'jacuzzi', icon: 'water-outline', title: l('Jacuzzi', 'Jacuzzi', 'Jacuzzi'), description: l('15 min · bassins extérieurs', '15 min · outdoor pools', '15 min · piscine esterne') },
      { id: 'pool', icon: 'water-outline', title: l('Piscine couverte sous coupole', 'Indoor pool under the dome', 'Piscina coperta sotto la cupola'), description: l('Accès illimité pendant le circuit', 'Unlimited access during your circuit', 'Accesso illimitato durante il percorso') },
      { id: 'relax', icon: 'leaf-outline', title: l('Zone de repos', 'Relax zone', 'Zona relax'), description: l('Thé et infusion offerts', 'Complimentary tea & infusion', 'Tè e infusi in omaggio') },
    ],
    note: demoNote,
    cta: l('Réserver le circuit', 'Book the circuit', 'Prenota il percorso'),
    location: l('Centre spa & bien-être', 'Spa & wellness centre', 'Centro spa e benessere'),
    featured: true,
  },
  {
    id: 'spa-beaute',
    category: 'wellness',
    icon: 'sparkles-outline',
    title: l('Beauté & coiffure', 'Beauty & hair', 'Bellezza e capelli'),
    eyebrow: l('Institut beauté', 'Beauty salon', 'Istituto di bellezza'),
    summary: l(
      'Épilation, manucure, pédicure, maquillage et coiffure avec nos expertes.',
      'Waxing, manicure, pedicure, make-up and hair with our specialists.',
      'Ceretta, manicure, pedicure, trucco e parrucchiere con le nostre esperte.',
    ),
    description: l(
      'Un moment pour soi avant un dîner ou une journée à la plage : épilation douce, manucure et pédicure soignées, maquillage lumineux et coiffure. Les rendez-vous se prennent à l’avance auprès du spa.',
      'A moment for yourself before dinner or a beach day: gentle waxing, meticulous manicure and pedicure, luminous make-up and hair styling. Please book in advance with the spa.',
      'Un momento per sé prima di una cena o di una giornata al mare: ceretta delicata, manicure e pedicure curate, trucco luminoso e piega. Gli appuntamenti si prenotano in anticipo alla spa.',
    ),
    image: 'spaCourtyard',
    gallery: ['spaCourtyard', 'wellnessRoom'],
    price: fromPrice(25),
    schedule: spaSchedule,
    facts: spaFacts('recommended'),
    highlightsTitle: l('Nos prestations', 'Our services', 'I nostri servizi'),
    highlights: [
      { id: 'waxing', title: l('Épilation cire douce', 'Gentle waxing', 'Ceretta delicata'), price: l('Dès 25 DT', 'From TND 25', 'Da 25 TND') },
      { id: 'manicure', title: l('Manucure & vernis', 'Manicure & polish', 'Manicure e smalto'), price: exactPrice(35) },
      { id: 'pedicure', title: l('Pédicure complète', 'Full pedicure', 'Pedicure completa'), price: exactPrice(45) },
      { id: 'makeup', title: l('Maquillage journée ou soirée', 'Day or evening make-up', 'Trucco giorno o sera'), price: fromPrice(50) },
      { id: 'hair', title: l('Coiffure & brushing', 'Hair styling & blow-dry', 'Piega e acconciatura'), price: fromPrice(40) },
    ],
    note: demoNote,
    cta: l('Prendre rendez-vous', 'Book an appointment', 'Prenota un appuntamento'),
    location: l('Institut beauté, centre spa', 'Beauty salon, spa centre', 'Istituto di bellezza, centro spa'),
    featured: false,
  },
  {
    id: 'spa-duo',
    category: 'wellness',
    icon: 'heart-outline',
    title: l('Rituel hammam en duo', 'Hammam ritual for two', 'Rituale hammam per due'),
    eyebrow: l('Expérience à deux', 'Experience for two', 'Esperienza per due'),
    summary: l(
      '90 minutes à deux : hammam, gommage au savon noir et massage relaxant.',
      '90 minutes for two: hammam, black-soap scrub and a relaxing massage.',
      '90 minuti in due: hammam, scrub al sapone nero e massaggio rilassante.',
    ),
    description: l(
      'Une parenthèse partagée : hammam traditionnel, gommage au savon noir et à l’eau de rose, puis massage relaxant en duo. Thé à la menthe et douceurs servis dans la zone de repos.',
      'A shared interlude: traditional hammam, black-soap and rose-water scrub, then a relaxing massage side by side. Mint tea and sweet bites served in the relax zone.',
      'Una parentesi condivisa: hammam tradizionale, scrub al sapone nero e acqua di rose, poi massaggio rilassante in coppia. Tè alla menta e dolcetti serviti nella zona relax.',
    ),
    image: 'hammam',
    gallery: ['hammam', 'poolDome'],
    price: exactPrice(320, units.duo),
    schedule: spaSchedule,
    facts: spaFacts('required'),
    highlightsTitle: l('Le rituel', 'The ritual', 'Il rituale'),
    highlights: [
      { id: 'hammam', title: l('Hammam traditionnel', 'Traditional hammam', 'Hammam tradizionale'), description: l('25 min', '25 min', '25 min') },
      { id: 'scrub', title: l('Gommage savon noir & eau de rose', 'Black-soap & rose-water scrub', 'Scrub sapone nero e acqua di rose'), description: l('20 min', '20 min', '20 min') },
      { id: 'massage', title: l('Massage relaxant en duo', 'Relaxing massage for two', 'Massaggio rilassante in coppia'), description: l('45 min', '45 min', '45 min') },
      { id: 'tea', icon: 'cafe-outline', title: l('Thé à la menthe & douceurs', 'Mint tea & sweet bites', 'Tè alla menta e dolcetti') },
    ],
    note: demoNote,
    cta: l('Réserver le rituel duo', 'Book the duo ritual', 'Prenota il rituale per due'),
    location: l('Centre spa & bien-être', 'Spa & wellness centre', 'Centro spa e benessere'),
    featured: false,
  },
];
