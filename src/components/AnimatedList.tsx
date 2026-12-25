import type { ReactElement } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { motion } from '@/theme';

import { Reveal } from './Reveal';

export interface AnimatedListProps<T> {
  data: readonly T[];
  keyExtractor: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactElement;
  /** Delay between items in ms (defaults to the shared motion token). */
  stagger?: number;
  /** Delay before the first item enters in ms. */
  initialDelay?: number;
  /** Entrance direction for every item. */
  direction?: 'up' | 'down' | 'left' | 'right' | 'fade';
  offset?: number;
  style?: StyleProp<ViewStyle>;
  itemStyle?: StyleProp<ViewStyle>;
}

/**
 * Staggered entrance list for curated content. Each item fades + rises on the UI
 * thread; once past `maxStagger` steps, the remaining items enter together so long
 * lists never feel slow. Reduced-motion users get the final layout immediately.
 */
export function AnimatedList<T>({
  data,
  keyExtractor,
  renderItem,
  stagger = motion.stagger,
  initialDelay = 0,
  direction = 'up',
  offset,
  style,
  itemStyle,
}: AnimatedListProps<T>) {
  return (
    <View style={style}>
      {data.map((item, index) => (
        <Reveal
          key={keyExtractor(item, index)}
          delay={initialDelay + Math.min(index, motion.maxStagger) * stagger}
          direction={direction}
          offset={offset}
          style={itemStyle}
        >
          {renderItem(item, index)}
        </Reveal>
      ))}
    </View>
  );
}
