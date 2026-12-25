import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { colors, motion, shadows } from '@/theme';

export interface FavoriteButtonProps {
  itemId: string;
  title: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Frosted circular heart. Toggles the persisted favorites list, fires a spring
 * "pop" on the UI thread and uses a light success haptic when saving.
 */
export function FavoriteButton({ itemId, title, size = 40, style }: FavoriteButtonProps) {
  const t = useT();
  const isFavorite = useAppStore((state) => state.favorites.includes(itemId));
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const scale = useSharedValue(1);
  const bounce = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value * (1 + bounce.value * 0.28) }, { rotate: `${bounce.value * -8}deg` }],
  }));

  const handlePress = () => {
    const added = toggleFavorite(itemId);
    if (!reduceMotion) {
      bounce.value = withSequence(withSpring(1, motion.springs.bouncy), withSpring(0, motion.springs.smooth));
    }
    if (added) haptics.success();
    else haptics.tap();
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => {
        scale.value = reduceMotion ? 1 : withSpring(0.88, motion.springs.press);
      }}
      onPressOut={() => {
        scale.value = reduceMotion ? 1 : withSpring(1, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityLabel={t(isFavorite ? 'explore.favoriteRemove' : 'explore.favoriteAdd', { title })}
      accessibilityState={{ selected: isFavorite }}
      hitSlop={8}
      style={style}
    >
      <Animated.View
        style={[
          styles.button,
          shadows.soft,
          { width: size, height: size, borderRadius: size / 2 },
          animatedStyle,
        ]}
      >
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={size * 0.48}
          color={isFavorite ? colors.danger : colors.textPrimary}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassLightStrong,
    borderWidth: 1,
    borderColor: colors.glassBorderLight,
  },
});
