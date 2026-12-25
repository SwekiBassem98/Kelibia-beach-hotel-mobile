import { MotiView } from 'moti';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { colors } from '@/theme';

export interface PulseDotProps {
  color?: string;
  size?: number;
}

/**
 * Live indicator built with Moti: a soft halo that breathes behind a solid dot.
 * Used for "Live now" events and the concierge availability pill.
 */
export function PulseDot({ color = colors.success, size = 8 }: PulseDotProps) {
  const reduceMotion = useReducedMotion();
  const halo = size * 2.4;

  return (
    <View style={{ width: halo, height: halo, alignItems: 'center', justifyContent: 'center' }}>
      {!reduceMotion ? (
        <MotiView
          from={{ opacity: 0.55, scale: 0.5 }}
          animate={{ opacity: 0, scale: 1.25 }}
          transition={{
            opacity: { type: 'timing', duration: 1500, loop: true, repeatReverse: false },
            scale: { type: 'timing', duration: 1500, loop: true, repeatReverse: false },
          }}
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size,
            backgroundColor: color,
          }}
        />
      ) : null}
      <View style={{ width: size, height: size, borderRadius: size, backgroundColor: color }} />
    </View>
  );
}
