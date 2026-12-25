import type {
  ActivityPayload,
  BedTypeId,
  DeliveryPreference,
  HousekeepingItemId,
  MaintenanceCategoryId,
  MaintenanceUrgency,
  SunbedSessionId,
  SunbedZoneId,
  TimePreference,
} from '@/types/requests';
import type { IconName, LocalizedText } from '@/types/content';

import { l } from './helpers';
import type { ImageKey } from './images';

export interface SpaTreatment {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  durationMin: number;
  priceTnd: number;
  icon: IconName;
  tag?: LocalizedText;
}

export const spaTreatments: SpaTreatment[] = [
  {
    id: 'spa-relaxing',
    name: l('Massage relaxant', 'Relaxing massage', 'Massaggio rilassante'),
    description: l('Pressions douces pour relâcher les tensions.', 'Gentle pressure to release tension.', 'Pressioni delicate per sciogliere le tensioni.'),
    durationMin: 50,
    priceTnd: 140,
    icon: 'flower-outline',
  },
  {
    id: 'spa-draining',
    name: l('Massage drainant', 'Draining massage', 'Massaggio drenante'),
    description: l('Jambes légères et circulation stimulée.', 'Lighter legs and boosted circulation.', 'Gambe leggere e circolazione stimolata.'),
    durationMin: 60,
    priceTnd: 160,
    icon: 'water-outline',
  },
  {
    id: 'spa-toning',
    name: l('Massage tonifiant', 'Toning massage', 'Massaggio tonificante'),
    description: l('Gestes énergiques pour un corps réveillé.', 'Energetic strokes to wake up the body.', 'Manovre energiche per un corpo tonico.'),
    durationMin: 60,
    priceTnd: 160,
    icon: 'barbell-outline',
  },
  {
    id: 'spa-stones',
    name: l('Pierres chaudes', 'Hot stone massage', 'Massaggio con pietre calde'),
    description: l('Chaleur enveloppante et tension qui fond.', 'Enveloping warmth that melts tension away.', 'Calore avvolgente che scioglie le tensioni.'),
    durationMin: 80,
    priceTnd: 210,
    icon: 'flame-outline',
  },
  {
    id: 'spa-bespoke',
    name: l('Rituel sur mesure', 'Bespoke ritual', 'Rituale su misura'),
    description: l('Un soin composé avec vous, selon votre envie du jour.', 'A treatment crafted with you, for how you feel today.', 'Un trattamento creato con te, in base alla giornata.'),
    durationMin: 90,
    priceTnd: 240,
    icon: 'sparkles-outline',
    tag: l('Signature', 'Signature', 'Signature'),
  },
  {
    id: 'spa-hammam-duo',
    name: l('Rituel hammam en duo', 'Hammam ritual for two', 'Rituale hammam per due'),
    description: l('Hammam, gommage au savon noir et massage relaxant à deux.', 'Hammam, black-soap scrub and a relaxing massage for two.', 'Hammam, scrub al sapone nero e massaggio rilassante in coppia.'),
    durationMin: 90,
    priceTnd: 320,
    icon: 'heart-outline',
    tag: l('Duo', 'For two', 'Per due'),
  },
  {
    id: 'spa-circuit',
    name: l('Circuit bien-être', 'Wellness circuit', 'Percorso benessere'),
    description: l('Hammam, sauna, jacuzzi, piscine couverte et zone de repos.', 'Hammam, sauna, jacuzzi, indoor pool and relax zone.', 'Hammam, sauna, jacuzzi, piscina coperta e zona relax.'),
    durationMin: 120,
    priceTnd: 120,
    icon: 'water-outline',
  },
];

export interface CartProduct {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  priceTnd: number;
  icon: IconName;
}

export const minibarProducts: CartProduct[] = [
  { id: 'mb-water', name: l('Eau minérale 50 cl', 'Mineral water 50 cl', 'Acqua minerale 50 cl'), description: l('Fraîche, plate', 'Chilled, still', 'Fresca, naturale'), priceTnd: 3, icon: 'water-outline' },
  { id: 'mb-sparkling', name: l('Eau pétillante 33 cl', 'Sparkling water 33 cl', 'Acqua frizzante 33 cl'), description: l('Bulles fines', 'Fine bubbles', 'Bollicine fini'), priceTnd: 4, icon: 'water-outline' },
  { id: 'mb-orange', name: l('Jus d’orange pressé', 'Fresh orange juice', 'Spremuta d’arancia'), description: l('25 cl, pressé minute', '25 cl, freshly squeezed', '25 cl, appena spremuta'), priceTnd: 6, icon: 'nutrition-outline' },
  { id: 'mb-cola', name: l('Cola bien frais', 'Chilled cola', 'Cola ben fredda'), description: l('33 cl', '33 cl', '33 cl'), priceTnd: 5, icon: 'cafe-outline' },
  { id: 'mb-beer', name: l('Bière locale', 'Local beer', 'Birra locale'), description: l('33 cl, brassée en Tunisie', '33 cl, brewed in Tunisia', '33 cl, prodotta in Tunisia'), priceTnd: 8, icon: 'beer-outline' },
  { id: 'mb-wine', name: l('Demi-bouteille de vin rouge', 'Half bottle of red wine', 'Mezza bottiglia di rosso'), description: l('Vin tunisien, 37,5 cl', 'Tunisian wine, 37.5 cl', 'Vino tunisino, 37,5 cl'), priceTnd: 18, icon: 'wine-outline' },
  { id: 'mb-nuts', name: l('Amandes grillées & olives', 'Roasted almonds & olives', 'Mandorle tostate e olive'), description: l('À partager', 'To share', 'Da condividere'), priceTnd: 9, icon: 'leaf-outline' },
  { id: 'mb-chocolate', name: l('Chocolat noir 70 %', 'Dark chocolate 70%', 'Cioccolato fondente 70%'), description: l('Tablette 80 g', '80 g bar', 'Tavoletta 80 g'), priceTnd: 6, icon: 'gift-outline' },
  { id: 'mb-chips', name: l('Chips de pomme de terre', 'Potato crisps', 'Patatine croccanti'), description: l('Sachet 90 g', '90 g bag', 'Sacchetto 90 g'), priceTnd: 5, icon: 'fast-food-outline' },
  { id: 'mb-espresso', name: l('Capsules café expresso', 'Espresso capsules', 'Capsule di caffè espresso'), description: l('Lot de 4', 'Set of 4', 'Set da 4'), priceTnd: 4, icon: 'cafe-outline' },
];

export type MenuCategoryId = 'starters' | 'mains' | 'desserts' | 'drinks';

export const menuCategories: MenuCategoryId[] = ['starters', 'mains', 'desserts', 'drinks'];

export interface MenuProduct extends CartProduct {
  category: MenuCategoryId;
}

export const roomServiceMenu: MenuProduct[] = [
  { id: 'rs-mezze', category: 'starters', name: l('Planche de mezze', 'Mezze board', 'Tagliere di mezze'), description: l('Houmous, labneh, tomates, olives', 'Hummus, labneh, tomatoes, olives', 'Hummus, labneh, pomodori, olive'), priceTnd: 24, icon: 'leaf-outline' },
  { id: 'rs-octopus', category: 'starters', name: l('Salade de poulpe grillé', 'Grilled octopus salad', 'Insalata di polpo grigliato'), description: l('Citron confit, huile d’olive', 'Preserved lemon, olive oil', 'Limone confit, olio d’oliva'), priceTnd: 34, icon: 'fish-outline' },
  { id: 'rs-pasta', category: 'mains', name: l('Pâtes fraîches aux crevettes', 'Prawn fresh pasta', 'Pasta fresca ai gamberi'), description: l('Tomates cerises, basilic', 'Cherry tomatoes, basil', 'Pomodorini, basilico'), priceTnd: 42, icon: 'restaurant-outline' },
  { id: 'rs-bream', category: 'mains', name: l('Filet de dorade grillé', 'Grilled sea bream fillet', 'Filetto di orata alla griglia'), description: l('Légumes de saison, citron', 'Seasonal vegetables, lemon', 'Verdure di stagione, limone'), priceTnd: 58, icon: 'fish-outline' },
  { id: 'rs-club', category: 'mains', name: l('Club sandwich & frites', 'Club sandwich & fries', 'Club sandwich e patatine'), description: l('Poulet fermier, bacon de dinde', 'Free-range chicken, turkey bacon', 'Pollo ruspante, bacon di tacchino'), priceTnd: 26, icon: 'fast-food-outline' },
  { id: 'rs-pizza', category: 'mains', name: l('Pizza Margherita', 'Margherita pizza', 'Pizza Margherita'), description: l('Mozzarella fior di latte, basilic', 'Fior di latte mozzarella, basil', 'Mozzarella fior di latte, basilico'), priceTnd: 24, icon: 'pizza-outline' },
  { id: 'rs-couscous', category: 'mains', name: l('Couscous d’agneau du Cap Bon', 'Cap Bon lamb couscous', 'Cuscus di agnello del Cap Bon'), description: l('Semoule fine, légumes mijotés', 'Fine semolina, slow-cooked vegetables', 'Semola fine, verdure stufate'), priceTnd: 46, icon: 'restaurant-outline' },
  { id: 'rs-tiramisu', category: 'desserts', name: l('Tiramisu maison', 'Homemade tiramisu', 'Tiramisù della casa'), description: l('Mascarpone, café tunisien', 'Mascarpone, Tunisian coffee', 'Mascarpone, caffè tunisino'), priceTnd: 16, icon: 'cafe-outline' },
  { id: 'rs-fondant', category: 'desserts', name: l('Fondant au chocolat', 'Chocolate fondant', 'Fondente al cioccolato'), description: l('Cœur coulant, framboises', 'Molten centre, raspberries', 'Cuore morbido, lamponi'), priceTnd: 18, icon: 'ice-cream-outline' },
  { id: 'rs-fruit', category: 'desserts', name: l('Salade de fruits frais', 'Fresh fruit salad', 'Macedonia di frutta fresca'), description: l('Fruits de saison du Cap Bon', 'Seasonal Cap Bon fruit', 'Frutta di stagione del Cap Bon'), priceTnd: 14, icon: 'nutrition-outline' },
  { id: 'rs-lemonade', category: 'drinks', name: l('Citronnade à la menthe', 'Mint lemonade', 'Limonata alla menta'), description: l('33 cl, pressée minute', '33 cl, freshly squeezed', '33 cl, appena spremuta'), priceTnd: 9, icon: 'cafe-outline' },
  { id: 'rs-water', category: 'drinks', name: l('Eau minérale 1 L', 'Mineral water 1 L', 'Acqua minerale 1 L'), description: l('Plate ou pétillante', 'Still or sparkling', 'Naturale o frizzante'), priceTnd: 4, icon: 'water-outline' },
  { id: 'rs-beer', category: 'drinks', name: l('Bière locale', 'Local beer', 'Birra locale'), description: l('33 cl, bien fraîche', '33 cl, ice cold', '33 cl, ben fredda'), priceTnd: 10, icon: 'beer-outline' },
  { id: 'rs-espresso', category: 'drinks', name: l('Café expresso', 'Espresso', 'Caffè espresso'), description: l('Torréfaction tunisienne', 'Tunisian roast', 'Tostatura tunisina'), priceTnd: 4, icon: 'cafe-outline' },
];

export interface HousekeepingProduct {
  id: HousekeepingItemId;
  name: LocalizedText;
  description: LocalizedText;
  icon: IconName;
  max: number;
  /** Single-item requests (sheet change) behave like a toggle. */
  single?: boolean;
}

export const housekeepingItems: HousekeepingProduct[] = [
  { id: 'towels', name: l('Serviettes de bain', 'Fresh towels', 'Asciugamani freschi'), description: l('Moelleuses, supplémentaires', 'Extra soft bath towels', 'Morbidi, in più'), icon: 'layers-outline', max: 6 },
  { id: 'robe', name: l('Peignoir', 'Bathrobe', 'Accappatoio'), description: l('Chaud, à votre taille', 'Warm, in your size', 'Caldo, nella tua taglia'), icon: 'shirt-outline', max: 2 },
  { id: 'pillows', name: l('Oreillers', 'Pillows', 'Cuscini'), description: l('Fermes ou moelleux', 'Firm or soft', 'Rigidi o morbidi'), icon: 'cloud-outline', max: 4 },
  { id: 'sheets', name: l('Changement de draps', 'Change bed sheets', 'Cambio lenzuola'), description: l('Lit refait avec du linge frais', 'Bed remade with fresh linen', 'Letto rifatto con biancheria fresca'), icon: 'bed-outline', max: 1, single: true },
];

export const housekeepingTimes: TimePreference[] = ['now', 'morning', 'evening', 'turndown'];

export interface MaintenanceCategory {
  id: MaintenanceCategoryId;
  name: LocalizedText;
  description: LocalizedText;
  icon: IconName;
}

export const maintenanceCategories: MaintenanceCategory[] = [
  { id: 'plumbing', name: l('Plomberie', 'Plumbing', 'Idraulica'), description: l('Fuite, douche, lavabo, WC', 'Leak, shower, sink, toilet', 'Perdita, doccia, lavandino, WC'), icon: 'water-outline' },
  { id: 'airConditioning', name: l('Climatisation', 'Air conditioning', 'Aria condizionata'), description: l('Ne refroidit pas, bruit', 'Not cooling, noisy', 'Non raffredda, rumore'), icon: 'snow-outline' },
  { id: 'electricity', name: l('Électricité & lumières', 'Electricity & lights', 'Elettricità e luci'), description: l('Prise, ampoule, interrupteur', 'Socket, bulb, switch', 'Presa, lampadina, interruttore'), icon: 'flash-outline' },
  { id: 'tvWifi', name: l('TV & Wi-Fi', 'TV & Wi-Fi', 'TV e Wi-Fi'), description: l('Chaînes, connexion, mot de passe', 'Channels, connection, password', 'Canali, connessione, password'), icon: 'tv-outline' },
  { id: 'lock', name: l('Porte & serrure', 'Door & lock', 'Porta e serratura'), description: l('Carte bloquée, serrure difficile', 'Blocked card, stiff lock', 'Carta bloccata, serratura dura'), icon: 'key-outline' },
  { id: 'other', name: l('Autre', 'Something else', 'Altro'), description: l('Décrivez le problème ci-dessous', 'Describe the issue below', 'Descrivi il problema qui sotto'), icon: 'construct-outline' },
];

export const maintenanceUrgencies: MaintenanceUrgency[] = ['standard', 'urgent'];
export const maintenanceVisitTimes: Exclude<TimePreference, 'turndown'>[] = ['now', 'morning', 'afternoon', 'evening'];

export interface SunbedZoneOption {
  id: SunbedZoneId;
  name: LocalizedText;
  description: LocalizedText;
  image: ImageKey;
  icon: IconName;
}

export const sunbedZones: SunbedZoneOption[] = [
  {
    id: 'pool',
    name: l('Piscine', 'Poolside', 'Bordo piscina'),
    description: l('Transats autour des trois bassins, à deux pas du Pool Bar.', 'Sunbeds around the three pools, steps from the Pool Bar.', 'Lettini attorno alle tre piscine, a due passi dal Bar Piscina.'),
    image: 'poolSea',
    icon: 'water-outline',
  },
  {
    id: 'beach',
    name: l('Plage privée', 'Private beach', 'Spiaggia privata'),
    description: l('Face à la mer, sur le sable fin de La Monsourah.', 'Facing the sea on the fine sand of La Monsourah.', 'Fronte mare sulla sabbia fine di La Monsourah.'),
    image: 'beachHero',
    icon: 'umbrella-outline',
  },
];

export interface BedTypeOption {
  id: BedTypeId;
  name: LocalizedText;
  description: LocalizedText;
  capacity: number;
  priceTnd: number;
  icon: IconName;
}

export const bedTypes: BedTypeOption[] = [
  {
    id: 'sunbed',
    name: l('Transat', 'Sunbed', 'Lettino'),
    description: l('Pour 2 personnes · offert', 'For 2 guests · complimentary', 'Per 2 ospiti · gratuito'),
    capacity: 2,
    priceTnd: 0,
    icon: 'sunny-outline',
  },
  {
    id: 'daybed',
    name: l('Lit de jour', 'Daybed', 'Daybed'),
    description: l('Pour 4 personnes · cocon privé', 'For 4 guests · private cocoon', 'Per 4 ospiti · angolo privato'),
    capacity: 4,
    priceTnd: 40,
    icon: 'bed-outline',
  },
];

export interface SunbedSessionOption {
  id: SunbedSessionId;
  name: LocalizedText;
  time: LocalizedText;
  icon: IconName;
}

export const sunbedSessions: SunbedSessionOption[] = [
  { id: 'morning', name: l('Matinée', 'Morning', 'Mattina'), time: l('09:00 – 13:00', '09:00 – 13:00', '09:00 – 13:00'), icon: 'sunny-outline' },
  { id: 'afternoon', name: l('Après-midi', 'Afternoon', 'Pomeriggio'), time: l('14:00 – 18:00', '14:00 – 18:00', '14:00 – 18:00'), icon: 'partly-sunny-outline' },
  { id: 'fullDay', name: l('Journée complète', 'Full day', 'Giornata intera'), time: l('09:00 – 18:00', '09:00 – 18:00', '09:00 – 18:00'), icon: 'infinite-outline' },
];

export interface BookableActivity {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  icon: IconName;
  image: ImageKey;
  priceTnd: number;
  durationMin: number;
  slots: string[];
  location: LocalizedText;
}

export const bookableActivities: BookableActivity[] = [
  {
    id: 'act-aquagym',
    name: l('Aquagym au grand bassin', 'Aqua fitness in the main pool', 'Aquagym nella piscina grande'),
    description: l('45 minutes toniques en musique, tous niveaux.', '45 energetic minutes with music, all levels.', '45 minuti tonici con musica, tutti i livelli.'),
    icon: 'water-outline',
    image: 'poolSea',
    priceTnd: 0,
    durationMin: 45,
    slots: ['10:30'],
    location: l('Piscine extérieure', 'Outdoor pool', 'Piscina esterna'),
  },
  {
    id: 'act-volley',
    name: l('Tournoi de beach-volley', 'Beach volley tournament', 'Torneo di beach volley'),
    description: l('Équipes tirées au sort sur le sable, bonne humeur garantie.', 'Random teams on the sand, good vibes guaranteed.', 'Squadre sorteggiate sulla sabbia, buon umore garantito.'),
    icon: 'trophy-outline',
    image: 'beachVolley',
    priceTnd: 0,
    durationMin: 90,
    slots: ['16:00'],
    location: l('Plage privée', 'Private beach', 'Spiaggia privata'),
  },
  {
    id: 'act-tennis',
    name: l('Court de tennis', 'Tennis court', 'Campo da tennis'),
    description: l('Une heure de jeu, raquettes et balles prêtées.', 'One hour of play, rackets and balls on loan.', 'Un’ora di gioco, racchette e palline in prestito.'),
    icon: 'tennisball-outline',
    image: 'padelCourt',
    priceTnd: 0,
    durationMin: 60,
    slots: ['09:00', '10:00', '11:00', '15:00', '16:00', '17:00'],
    location: l('Complexe sportif', 'Sports complex', 'Complesso sportivo'),
  },
  {
    id: 'act-canoe',
    name: l('Canoë au promontoire', 'Canoe along the headland', 'Canoa lungo il promontorio'),
    description: l('30 minutes accompagnées le long de La Monsourah.', '30 guided minutes along La Monsourah.', '30 minuti guidati lungo La Monsourah.'),
    icon: 'boat-outline',
    image: 'beachBoardwalk',
    priceTnd: 40,
    durationMin: 30,
    slots: ['09:30', '11:00', '15:00'],
    location: l('Base nautique', 'Water-sports base', 'Base nautica'),
  },
  {
    id: 'act-windsurf',
    name: l('Initiation planche à voile', 'Windsurf initiation', 'Avviamento al windsurf'),
    description: l('Une heure avec un moniteur, matériel fourni.', 'One hour with an instructor, gear provided.', 'Un’ora con un istruttore, attrezzatura inclusa.'),
    icon: 'flag-outline',
    image: 'beachHero',
    priceTnd: 65,
    durationMin: 60,
    slots: ['10:00', '14:00'],
    location: l('Base nautique', 'Water-sports base', 'Base nautica'),
  },
  {
    id: 'act-sunset',
    name: l('Sortie côtière au coucher du soleil', 'Sunset coastal outing', 'Uscita costiera al tramonto'),
    description: l('Une heure en petit groupe face au soleil couchant.', 'One hour in a small group facing the setting sun.', 'Un’ora in piccolo gruppo davanti al tramonto.'),
    icon: 'sunny-outline',
    image: 'sunrise',
    priceTnd: 55,
    durationMin: 60,
    slots: ['17:00'],
    location: l('Base nautique', 'Water-sports base', 'Base nautica'),
  },
  {
    id: 'act-kids',
    name: l('Atelier peinture des enfants', 'Kids’ painting workshop', 'Laboratorio di pittura per bambini'),
    description: l('Création encadrée par l’équipe d’animation, tabliers fournis.', 'Arts and crafts with the animation team, aprons provided.', 'Attività creativa con il team animazione, grembiuli inclusi.'),
    icon: 'color-palette-outline',
    image: 'kidsClub',
    priceTnd: 0,
    durationMin: 60,
    slots: ['10:00', '15:30'],
    location: l('Jardin des enfants', 'Kids’ garden', 'Giardino dei bambini'),
  },
];

export interface TimePreferenceOption {
  id: TimePreference;
  name: LocalizedText;
  icon: IconName;
}

export const timePreferenceOptions: TimePreferenceOption[] = [
  { id: 'now', name: l('Dès que possible', 'As soon as possible', 'Il prima possibile'), icon: 'flash-outline' },
  { id: 'morning', name: l('Dans la matinée', 'In the morning', 'In mattinata'), icon: 'sunny-outline' },
  { id: 'afternoon', name: l('Dans l’après-midi', 'In the afternoon', 'Nel pomeriggio'), icon: 'partly-sunny-outline' },
  { id: 'evening', name: l('En soirée', 'In the evening', 'In serata'), icon: 'moon-outline' },
  { id: 'turndown', name: l('Pendant le service de couverture', 'At turndown service', 'Durante il servizio serale'), icon: 'bed-outline' },
];

export const deliveryOptions: { id: DeliveryPreference; name: LocalizedText; description: LocalizedText; icon: IconName }[] = [
  { id: 'asap', name: l('Dès que possible', 'As soon as possible', 'Il prima possibile'), description: l('Environ 25 à 35 minutes', 'About 25 to 35 minutes', 'Circa 25-35 minuti'), icon: 'flash-outline' },
  { id: 'in30', name: l('Dans 30 minutes', 'In 30 minutes', 'Tra 30 minuti'), description: l('Nous préparons votre plateau', 'We will prepare your tray', 'Prepariamo il tuo vassoio'), icon: 'time-outline' },
  { id: 'in60', name: l('Dans 60 minutes', 'In 60 minutes', 'Tra 60 minuti'), description: l('Le temps de prendre votre temps', 'Time to take your time', 'Il tempo di prendersela comoda'), icon: 'hourglass-outline' },
];

export const maintenanceUrgencyOptions: {
  id: MaintenanceUrgency;
  name: LocalizedText;
  description: LocalizedText;
  icon: IconName;
}[] = [
  {
    id: 'standard',
    name: l('Standard', 'Standard', 'Standard'),
    description: l('Nous passons dès que possible', 'We come as soon as we can', 'Passiamo appena possibile'),
    icon: 'time-outline',
  },
  {
    id: 'urgent',
    name: l('Urgent', 'Urgent', 'Urgente'),
    description: l('Priorité maximale', 'Top priority', 'Massima priorità'),
    icon: 'alert-circle-outline',
  },
];

/** Payload helpers keep the flows free of loose strings. */
export type { ActivityPayload };
