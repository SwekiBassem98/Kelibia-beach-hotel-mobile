import { palette } from './colors';

/** All multi-stop gradients live here so components never inline raw color stops. */
export const gradients = {
  heroScrim: ['rgba(6,22,43,0)', 'rgba(6,22,43,0.28)', 'rgba(6,22,43,0.92)'] as const,
  heroScrimStrong: ['rgba(6,22,43,0.55)', 'rgba(6,22,43,0.12)', 'rgba(6,22,43,0.94)'] as const,
  heroTop: ['rgba(6,22,43,0.7)', 'rgba(6,22,43,0)'] as const,
  cardScrim: ['rgba(6,22,43,0)', 'rgba(6,22,43,0.1)', 'rgba(6,22,43,0.84)'] as const,
  cardScrimSoft: ['rgba(6,22,43,0)', 'rgba(6,22,43,0.06)', 'rgba(6,22,43,0.66)'] as const,
  navy: [palette.navy900, palette.navy800, palette.teal700] as const,
  navyDeep: [palette.navy950, palette.navy900, palette.navy800] as const,
  navyGlass: [palette.navy800, palette.teal700] as const,
  gold: [palette.gold300, palette.gold500] as const,
  goldSoft: [palette.gold100, palette.sand100] as const,
  teal: [palette.teal500, palette.teal700] as const,
  tealSoft: [palette.teal100, palette.sand50] as const,
  sand: [palette.sand50, palette.sand200] as const,
  sunrise: [palette.gold300, palette.coral500, palette.navy800] as const,
  mapSea: [palette.teal300, palette.teal600, palette.teal700] as const,
  mapShore: [palette.gold100, palette.sand200, palette.palm100] as const,
  buttonGold: [palette.gold300, palette.gold500] as const,
  buttonNavy: [palette.navy800, palette.navy900] as const,
  skeleton: [palette.sand200, palette.sand50, palette.sand200] as const,
  skeletonDark: ['rgba(250,247,242,0.1)', 'rgba(250,247,242,0.26)', 'rgba(250,247,242,0.1)'] as const,
  sheetHandle: ['rgba(11,37,69,0.28)', 'rgba(11,37,69,0.12)'] as const,
  onboardingFade: ['rgba(6,22,43,0)', 'rgba(6,22,43,0.5)', palette.navy950] as const,
  authHero: ['rgba(6,22,43,0.15)', 'rgba(6,22,43,0.55)', palette.navy950] as const,
} as const;

export type GradientName = keyof typeof gradients;
