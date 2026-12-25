import type { HotelEvent } from '@/types/content';

import { l } from './helpers';
import { hm } from '@/lib/time';

/** Today's animation programme — mock schedule, aligned with the real facilities. */
export const todayEvents: HotelEvent[] = [
  {
    id: 'ev-breakfast',
    start: hm(7),
    end: hm(10),
    icon: 'cafe-outline',
    title: l('Petit-déjeuner buffet', 'Buffet breakfast', 'Colazione a buffet'),
    location: l('Restaurant Central', 'Restaurant Central', 'Ristorante Centrale'),
    description: l(
      'Viennoiseries, fruits de saison, œufs préparés minute et coin healthy.',
      'Pastries, seasonal fruit, eggs cooked to order and a healthy corner.',
      'Cornetti, frutta di stagione, uova preparate al momento e angolo healthy.',
    ),
  },
  {
    id: 'ev-aquagym',
    start: hm(10, 30),
    end: hm(11, 15),
    icon: 'water-outline',
    title: l('Aquagym au grand bassin', 'Aqua fitness in the main pool', 'Aquagym nella piscina grande'),
    location: l('Piscine extérieure', 'Outdoor pool', 'Piscina esterna'),
    description: l(
      '45 minutes toniques en musique, encadrées par le coach de l’hôtel. Ouvert à tous les niveaux.',
      '45 energetic minutes with music, led by the hotel coach. All levels welcome.',
      '45 minuti tonici con musica, guidati dal coach dell’hotel. Aperti a tutti i livelli.',
    ),
  },
  {
    id: 'ev-lunch',
    start: hm(12, 30),
    end: hm(14, 30),
    icon: 'restaurant-outline',
    title: l('Déjeuner les pieds dans le sable', 'Lunch with your toes in the sand', 'Pranzo con i piedi nella sabbia'),
    location: l('Vista Mare', 'Vista Mare', 'Vista Mare'),
    description: l(
      'Pêche du jour, pâtes fraîches et grillades face à la Méditerranée.',
      'Catch of the day, fresh pasta and grills facing the Mediterranean.',
      'Pescato del giorno, pasta fresca e grigliate di fronte al Mediterraneo.',
    ),
  },
  {
    id: 'ev-volley',
    start: hm(16),
    end: hm(17, 30),
    icon: 'football-outline',
    title: l('Tournoi de beach-volley', 'Beach volley tournament', 'Torneo di beach volley'),
    location: l('Plage privée', 'Private beach', 'Spiaggia privata'),
    description: l(
      'Équipes tirées au sort, bonne humeur garantie. Inscription sur place.',
      'Teams drawn at random, good vibes guaranteed. Sign up on the beach.',
      'Squadre sorteggiate, buon umore garantito. Iscrizioni in spiaggia.',
    ),
  },
  {
    id: 'ev-cooking',
    start: hm(19),
    end: hm(19, 45),
    icon: 'flame-outline',
    title: l('Show cooking du chef', 'Chef’s show cooking', 'Show cooking dello chef'),
    location: l('Restaurant Central', 'Restaurant Central', 'Ristorante Centrale'),
    description: l(
      'Le chef prépare devant vous la spécialité du soir : pâtes fraîches, poisson ou légumes flambés.',
      'The chef prepares tonight’s speciality in front of you: fresh pasta, fish or flambéed vegetables.',
      'Lo chef prepara davanti a voi la specialità della sera: pasta fresca, pesce o verdure flambé.',
    ),
  },
  {
    id: 'ev-jazz',
    start: hm(20, 30),
    end: hm(22, 30),
    icon: 'musical-notes-outline',
    title: l('Soirée live au Pool Bar', 'Live evening at the Pool Bar', 'Serata live al Bar Piscina'),
    location: l('Pool Bar', 'Pool Bar', 'Bar Piscina'),
    description: l(
      'Un trio acoustique reprend les grands standards sous les lumières des bassins.',
      'An acoustic trio plays the great standards under the pool lights.',
      'Un trio acustico reinterpreta i grandi classici sotto le luci delle piscine.',
    ),
  },
  {
    id: 'ev-show',
    start: hm(21, 30),
    end: hm(22, 30),
    icon: 'film-outline',
    title: l('Spectacle « Nuits du Cap Bon »', 'Show “Nights of Cap Bon”', 'Spettacolo “Notti del Cap Bon”'),
    location: l('Théâtre couvert', 'Covered theatre', 'Teatro coperto'),
    description: l(
      'Danse, musique et lumière : une création de la troupe de l’hôtel à ne pas manquer.',
      'Dance, music and light: a hotel-company creation not to be missed.',
      'Danza, musica e luce: una creazione della compagnia dell’hotel da non perdere.',
    ),
  },
];
