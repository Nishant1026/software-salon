import React from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/theme';

export const MOBILE_FRAME_WIDTH = 430;

/**
 * Full-bleed on mobile devices (Android/iOS). On desktop browsers, presents the
 * mobile app centered inside a 430px titanium-bezel mobile showcase.
 */
export default function MobileStageWrapper({ children }) {
  const { width, height } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width > 540;

  if (!isDesktopWeb) {
    return <View style={styles.nativeContainer}>{children}</View>;
  }

  const frameHeight = Math.min(Math.max(height - 28, 720), 896);

  return (
    <LinearGradient
      colors={['#03050A', '#080E1B', '#04060C']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.studioStage}
    >
      <View
        style={[
          styles.deviceOuterBezel,
          {
            width: MOBILE_FRAME_WIDTH + 6,
            height: frameHeight + 6,
          },
        ]}
      >
        <View
          style={[
            styles.deviceShell,
            {
              width: MOBILE_FRAME_WIDTH,
              height: frameHeight,
            },
          ]}
        >
          {children}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  nativeContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  studioStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  deviceOuterBezel: {
    borderRadius: 38,
    padding: 3,
    backgroundColor: '#141B29',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 28 },
    shadowOpacity: 0.65,
    shadowRadius: 56,
  },
  deviceShell: {
    borderRadius: 35,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
  },
});
