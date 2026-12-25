import type { ImageSourcePropType } from 'react-native';

// Assets keep the filenames assigned by scripts/fetch-images.sh. A few official
// URLs are mislabeled on the hotel site, so the keys below describe what each
// photo actually shows (verified visually) and are what the rest of the app uses.
import arcadeSrc from '../../assets/images/arcade.jpg';
import barTenderSrc from '../../assets/images/bar-jazz.jpg';
import beachHeroSrc from '../../assets/images/beach-access.jpg';
import beachWideSrc from '../../assets/images/resort-pool.jpg';
import beachShoreSrc from '../../assets/images/beach.jpg';
import camelsSrc from '../../assets/images/excursions-camels.jpg';
import diningCoupleSrc from '../../assets/images/restaurant-main.jpg';
import freshPastaSrc from '../../assets/images/fresh-pasta.jpg';
import gardenRoomSrc from '../../assets/images/room-classique.jpg';
import kidsClubSrc from '../../assets/images/kids.jpg';
import laFontaineSrc from '../../assets/images/la-fontaine.jpg';
import lobbyFrontDeskSrc from '../../assets/images/reception.jpg';
import lobbyLoungeSrc from '../../assets/images/hotel-exterior.jpg';
import lobbySeaLoungeSrc from '../../assets/images/hall-garden.jpg';
import logoFallbackSrc from '../../assets/images/placeholder-logo.png';
import logoFallbackDarkSrc from '../../assets/images/favicon.png';
import logoWhiteSrc from '../../assets/images/logo-white.png';
import mezzeSrc from '../../assets/images/mediterranean-dishes.jpg';
import mojitosSrc from '../../assets/images/pool-bar-cocktail.jpg';
import nightPoolSrc from '../../assets/images/pool-sea.jpg';
import padelCourtSrc from '../../assets/images/sports-courts.jpg';
import palmGardenSrc from '../../assets/images/garden.jpg';
import placeholderSrc from '../../assets/images/placeholder.jpg';
import poolDomeSrc from '../../assets/images/pool-indoor.jpg';
import poolOutdoorSrc from '../../assets/images/pool-outdoor.jpg';
import resortAerialSrc from '../../assets/images/resort-night.jpg';
import roomBlueSrc from '../../assets/images/room-suite.jpg';
import roomOrangeSrc from '../../assets/images/room-deluxe.jpg';
import roomsSeaViewSrc from '../../assets/images/rooms-view.jpg';
import shrimpPastaSrc from '../../assets/images/traditional-cuisine.jpg';
import showCookingSrc from '../../assets/images/show-cooking.jpg';
import spaDecorSrc from '../../assets/images/spa-area.jpg';
import hammamCoupleSrc from '../../assets/images/spa-massage.jpg';
import superiorRoomSrc from '../../assets/images/room-superior-terrace.jpg';
import superiorTerraceSrc from '../../assets/images/room-superior.jpg';
import sunriseSrc from '../../assets/images/beach-sunrise.jpg';
import terraceArchesSrc from '../../assets/images/garden-facade.jpg';
import wellnessRoomSrc from '../../assets/images/wellness-room.jpg';
import volleySrc from '../../assets/images/beach-volley.png';

export const images = {
  /** Golden sunrise over the Mediterranean (Home hero). */
  sunrise: sunriseSrc as ImageSourcePropType,
  /** Wide white-sand beach and turquoise water. */
  beachHero: beachHeroSrc as ImageSourcePropType,
  /** White-sand shoreline with shallow turquoise water. */
  beachBoardwalk: beachShoreSrc as ImageSourcePropType,
  beachWide: beachWideSrc as ImageSourcePropType,
  /** Outdoor pool with the white hotel facade behind it. */
  poolSea: poolOutdoorSrc as ImageSourcePropType,
  poolHotel: poolOutdoorSrc as ImageSourcePropType,
  /** Daytime aerial view of the pools, gardens and buildings. */
  resortPool: resortAerialSrc as ImageSourcePropType,
  /** Indoor pool under its dome, lit up at night. */
  resortNight: nightPoolSrc as ImageSourcePropType,
  /** Indoor pool under the glass dome in daylight. */
  poolDome: poolDomeSrc as ImageSourcePropType,
  /** Couple relaxing in the hammam. */
  hammam: hammamCoupleSrc as ImageSourcePropType,
  /** Twin treatment room in the spa. */
  wellnessRoom: wellnessRoomSrc as ImageSourcePropType,
  /** Tunisian spa decor: painting, baskets and woven rug. */
  spaCourtyard: spaDecorSrc as ImageSourcePropType,
  /** Palm-lined Mediterranean garden with the hotel behind. */
  palmGarden: palmGardenSrc as ImageSourcePropType,
  /** Lobby lounge opening onto the garden. */
  lobbySeaLounge: lobbySeaLoungeSrc as ImageSourcePropType,
  /** Warm lobby lounge with a vase centrepiece. */
  lobbyLounge: lobbyLoungeSrc as ImageSourcePropType,
  /** Reception desk with the team. */
  lobbyFrontDesk: lobbyFrontDeskSrc as ImageSourcePropType,
  /** Sea view framed by the room curtains. */
  roomsCorridor: roomsSeaViewSrc as ImageSourcePropType,
  /** Garden-view room opening onto the lawn. */
  roomGarden: gardenRoomSrc as ImageSourcePropType,
  /** Deluxe twin room with side sea view. */
  roomOrange: roomOrangeSrc as ImageSourcePropType,
  /** Blue-and-white suite lounge with a sea-view arch. */
  roomBlue: roomBlueSrc as ImageSourcePropType,
  /** Superior king room with front sea view. */
  superiorRoom: superiorRoomSrc as ImageSourcePropType,
  /** Glass of wine on the Superior sea-view terrace. */
  superiorTerrace: superiorTerraceSrc as ImageSourcePropType,
  /** La Fontaine: couple toasting at a candlelit table. */
  diningCouple: diningCoupleSrc as ImageSourcePropType,
  /** La Fontaine restaurant dining room with its fountain. */
  terraceRestaurant: laFontaineSrc as ImageSourcePropType,
  laFontaine: laFontaineSrc as ImageSourcePropType,
  /** Beachfront terrace tables facing the sea. */
  terraceSea: arcadeSrc as ImageSourcePropType,
  /** Arched colonnade framing the sea and garden. */
  terraceArches: terraceArchesSrc as ImageSourcePropType,
  terraceArchesAlt: arcadeSrc as ImageSourcePropType,
  /** Bartender mixing a cocktail at the bar. */
  barTender: barTenderSrc as ImageSourcePropType,
  /** Two mojitos beside the pool. */
  mojitos: mojitosSrc as ImageSourcePropType,
  /** Prawn pasta. */
  shrimpPasta: shrimpPastaSrc as ImageSourcePropType,
  /** Fresh ravioli plated on a floured table. */
  freshPasta: freshPastaSrc as ImageSourcePropType,
  /** Mediterranean mezze close-up. */
  mezze: mezzeSrc as ImageSourcePropType,
  /** Football / basketball court framed by palms. */
  padelCourt: padelCourtSrc as ImageSourcePropType,
  /** Beach volleyball at sunset. */
  beachVolley: volleySrc as ImageSourcePropType,
  /** Kids painting at the mini-club. */
  kidsClub: kidsClubSrc as ImageSourcePropType,
  /** Chef at the show-cooking station. */
  showCooking: showCookingSrc as ImageSourcePropType,
  /** Camels on the white-sand beach. */
  camels: camelsSrc as ImageSourcePropType,
  /** Official white hotel logo (use over dark imagery). */
  logoWhite: logoWhiteSrc as ImageSourcePropType,
  /** Circular gold monogram fallback. */
  logoFallback: logoFallbackSrc as ImageSourcePropType,
  /** Fallback emblem for light backgrounds. */
  logoFallbackDark: logoFallbackDarkSrc as ImageSourcePropType,
  /** Generated Mediterranean placeholder. */
  placeholder: placeholderSrc as ImageSourcePropType,
} as const;

export type ImageKey = keyof typeof images;

export function getImage(key: ImageKey | undefined): ImageSourcePropType {
  return key ? images[key] : images.placeholder;
}
