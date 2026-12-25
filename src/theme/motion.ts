import { Easing } from 'react-native-reanimated';

/** Shared motion tokens. Use these instead of ad-hoc durations, springs or curves. */
export const durations = {
  instant: 90,
  fast: 180,
  base: 280,
  slow: 460,
  slower: 680,
  ambient: 2400,
} as const;

export const springs = {
  gentle: { damping: 20, stiffness: 130, mass: 0.9 },
  smooth: { damping: 24, stiffness: 180, mass: 1 },
  snappy: { damping: 17, stiffness: 240, mass: 0.8 },
  bouncy: { damping: 11, stiffness: 220, mass: 0.8 },
  sheet: { damping: 28, stiffness: 230, mass: 0.9 },
  press: { damping: 18, stiffness: 320, mass: 0.7 },
} as const;

export const easings = {
  standard: Easing.bezier(0.22, 1, 0.36, 1),
  emphasized: Easing.bezier(0.16, 1, 0.3, 1),
  out: Easing.out(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  in: Easing.in(Easing.quad),
} as const;

export const motion = {
  durations,
  springs,
  easings,
  /** Delay between staggered list items. */
  stagger: 65,
  /** Maximum stagger steps before items enter together. */
  maxStagger: 8,
  /** Default rise distance for entrance animations. */
  entranceOffset: 22,
} as const;
