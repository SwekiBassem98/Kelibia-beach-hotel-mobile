import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { colors, durations, easings, motion, radius, shadows, spacing } from '@/theme';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Sticky footer rendered below the scrollable content (e.g. primary CTA). */
  footer?: ReactNode;
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Changing this key scrolls the sheet body back to the top (e.g. on step change). */
  scrollKey?: string | number;
  testID?: string;
}

/**
 * Hand-rolled bottom sheet: dimmed scrim, timed entrance on the UI thread,
 * drag-to-dismiss handle gesture and a scrollable body. It keeps itself mounted
 * through the closing animation via a `closing` flag (no state updates inside
 * effects beyond the animation-completion callback), respects reduced motion by
 * mounting/unmounting instantly, and pads for the bottom safe-area inset.
 */
export function BottomSheet({
  visible,
  onClose,
  children,
  footer,
  scroll = true,
  contentContainerStyle,
  scrollKey,
  testID,
}: BottomSheetProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { height: windowHeight } = useWindowDimensions();

  // Derived-from-props state: start the closing phase the moment `visible` flips false.
  const [closing, setClosing] = useState(false);
  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    setClosing(!visible);
  }
  const mounted = visible || (closing && !reduceMotion);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const progress = useSharedValue(0);
  const dragY = useSharedValue(0);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollKey]);
  const sheetHeight = useSharedValue(Math.max(windowHeight * 0.72, 1));

  /* eslint-disable react-hooks/immutability -- Reanimated shared values are mutable refs by design; `dragY` is written by the pan worklet and reset once the close animation completes. */
  useEffect(() => {
    if (!mounted) return;
    if (visible) {
      dragY.value = 0;
      if (reduceMotion) {
        progress.value = 1;
        return;
      }
      progress.value = 0;
      progress.value = withTiming(1, { duration: durations.base + 40, easing: easings.emphasized });
      return;
    }
    progress.value = withTiming(0, { duration: durations.fast, easing: easings.in }, (finished) => {
      if (finished) {
        dragY.value = 0;
        scheduleOnRN(setClosing, false);
      }
    });
  }, [mounted, visible, progress, dragY, reduceMotion]);

  const panGesture = usePanGesture({
    activeOffsetY: 6,
    failOffsetX: [-28, 28],
    onUpdate: (event) => {
      'worklet';
      dragY.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      'worklet';
      if (event.canceled) {
        dragY.value = withSpring(0, motion.springs.sheet);
        return;
      }
      if (dragY.value > 110 || event.velocityY > 950) {
        scheduleOnRN(onClose);
      } else {
        dragY.value = withSpring(0, motion.springs.sheet);
      }
    },
  });
  /* eslint-enable react-hooks/immutability */

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.value + (1 - progress.value) * sheetHeight.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const handleLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height;
    if (next > 0) sheetHeight.value = next;
  };

  const handleClose = () => {
    haptics.tap();
    onClose();
  };

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={styles.root} testID={testID}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.closeSheet')}
          />
        </Animated.View>

        <Animated.View
          onLayout={handleLayout}
          style={[styles.sheet, shadows.floating, { paddingBottom: Math.max(insets.bottom, spacing.lg) }, sheetStyle]}
          accessibilityViewIsModal
          accessibilityRole="none"
        >
          <View style={styles.topBar}>
            <GestureDetector gesture={panGesture}>
              <View style={styles.handleHitArea} accessible={false}>
                <View style={styles.handle} />
              </View>
            </GestureDetector>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              hitSlop={10}
              style={({ pressed }) => [styles.closeButton, pressed && styles.closeButtonPressed]}
            >
              <Ionicons name="close" size={19} color={colors.textPrimary} />
            </Pressable>
          </View>

          {scroll ? (
            <ScrollView
              ref={scrollRef}
              style={styles.scroll}
              contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
              showsVerticalScrollIndicator={false}
              bounces
              overScrollMode="never"
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.scrollContent, styles.staticContent, contentContainerStyle]}>{children}</View>
          )}

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    backgroundColor: colors.scrim,
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.background,
    borderTopLeftRadius: radius['3xl'],
    borderTopRightRadius: radius['3xl'],
    borderTopWidth: 1,
    borderColor: colors.glassBorderLight,
    overflow: 'hidden',
  },
  topBar: {
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleHitArea: {
    width: 120,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.sand400,
  },
  closeButton: {
    position: 'absolute',
    right: spacing.lg,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  closeButtonPressed: {
    opacity: 0.65,
  },
  scroll: {
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  staticContent: {
    flexShrink: 1,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.background,
  },
});
