import LottieView from 'lottie-react-native';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

export interface SuccessLottieProps {
  size?: number;
}

/**
 * Gold check + ring drawn by Lottie on native platforms. Plays once whenever it
 * mounts (used inside the success toast so every confirmation feels celebratory).
 */
export function SuccessLottie({ size = 24 }: SuccessLottieProps) {
  return (
    <View style={{ width: size, height: size }}>
      <LottieView
        source={require('../../assets/lottie/success-check.json')}
        autoPlay
        loop={false}
        style={styles.lottie}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  lottie: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.transparent,
  },
});
