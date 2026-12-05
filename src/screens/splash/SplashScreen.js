import React from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AmbientBackdrop from '../../components/AmbientBackdrop';
import BrandLogo from '../../components/BrandLogo';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';

const SPLASH_PHOTO = require('../../../assets/images/splash-bg.jpg');

/**
 * Senior-grade Splash Screen with explicit native sizing & static frame-0
 * rendering (zero hidden Animated initial states or SVG backdrop stacking).
 */
export default function SplashScreen({ onFinish }) {
  const insets = useSafeAreaInsets();
  const windowDims = useWindowDimensions();

  const nativeSizeStyle =
    Platform.OS === 'web'
      ? null
      : {
          width: Math.max(windowDims.width, 320),
          height: Math.max(windowDims.height, 600),
        };

  return (
    <View style={[styles.root, nativeSizeStyle]}>
      <AmbientBackdrop variant="splash" />
      <Image
        source={SPLASH_PHOTO}
        style={styles.photoAtmosphere}
        resizeMode="cover"
        pointerEvents="none"
      />

      <Pressable
        onPress={onFinish}
        accessibilityRole="button"
        accessibilityLabel="SALON splash screen"
        style={[
          styles.safeArea,
          {
            paddingTop: Math.max(insets.top + SPACING.xl, SPACING.xl),
            paddingBottom: Math.max(insets.bottom + SPACING.xl, SPACING.xl),
          },
        ]}
      >
        <View style={styles.topSpacer} />

        <View style={styles.centerStage}>
          <BrandLogo size="lg" showTagline showCrest />
        </View>

        <View style={styles.bottomBadgeWrap}>
          <View style={styles.editionPill}>
            <View style={styles.goldDot} />
            <Text style={styles.editionText}>CURATED SALONS • LIVE QUEUE</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  photoAtmosphere: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.16,
    zIndex: 1,
  },
  safeArea: {
    flex: 1,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
  },
  topSpacer: {
    height: 24,
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBadgeWrap: {
    paddingBottom: SPACING.sm,
  },
  editionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(17, 25, 43, 0.85)',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.base,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  goldDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: COLORS.champagne,
  },
  editionText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
  },
});
