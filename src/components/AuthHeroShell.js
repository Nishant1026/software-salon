import React from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AmbientBackdrop from './AmbientBackdrop';
import { VectorLotus } from './BrandLogo';
import { COLORS, LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';

const DEFAULT_HERO_PHOTO = require('../../assets/images/splash-bg.jpg');

/**
 * Shared architectural shell for all Authentication & Verification screens.
 * Uses pure RN background + direct ScrollView sizing for 100% parity between
 * Web and native Android devices.
 */
export default function AuthHeroShell({
  eyebrow,
  title,
  subtitle,
  onBack,
  heroImage = DEFAULT_HERO_PHOTO,
  compactHero = false,
  footer = null,
  children,
}) {
  const insets = useSafeAreaInsets();
  const windowDims = useWindowDimensions();

  const nativeRootStyle =
    Platform.OS === 'web'
      ? null
      : {
          width: Math.max(windowDims.width, 320),
          height: Math.max(windowDims.height, 600),
        };

  return (
    <View style={[styles.root, nativeRootStyle]}>
      <AmbientBackdrop variant="splash" />

      <View style={styles.heroPhotoWrap} pointerEvents="none">
        <Image
          source={heroImage}
          style={styles.heroPhoto}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['rgba(7, 10, 18, 0.25)', 'rgba(7, 10, 18, 0.78)', '#070A12']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          locations={[0, 0.55, 1]}
          style={styles.photoFade}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { minHeight: Math.max(windowDims.height, 640) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.topSafe, { paddingTop: Math.max(insets.top, SPACING.sm) }]}>
          <View style={styles.topBar}>
            {onBack ? (
              <Pressable
                onPress={onBack}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={({ pressed }) => [
                  styles.glassIconBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="chevron-back" size={20} color={COLORS.textPrimary} />
              </Pressable>
            ) : (
              <View style={styles.topSpacer} />
            )}

            <View style={styles.brandChip}>
              <VectorLotus width={16} height={11} />
              <Text style={styles.brandChipText}>SALON</Text>
            </View>
          </View>

          <View style={[styles.heroCopy, compactHero && styles.heroCopyCompact]}>
            <View style={styles.eyebrowRow}>
              <View style={styles.goldAccentRule} />
              <Text style={styles.eyebrow}>{eyebrow}</Text>
            </View>
            <Text style={[styles.title, compactHero && styles.titleCompact]}>
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
        </View>

        <View
          style={[
            styles.sheetSurface,
            { paddingBottom: Math.max(insets.bottom + SPACING.md, SPACING.xl) },
          ]}
        >
          <View style={styles.sheetInner}>
            <View style={styles.formBody}>{children}</View>
            {footer ? <View style={styles.footerSlot}>{footer}</View> : null}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#070A12',
  },
  heroPhotoWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 320,
    zIndex: 1,
    overflow: 'hidden',
  },
  heroPhoto: {
    width: '100%',
    height: '100%',
    opacity: 0.34,
  },
  photoFade: {
    ...StyleSheet.absoluteFillObject,
  },
  scroll: {
    flex: 1,
    zIndex: 10,
  },
  scrollContent: {
    flexGrow: 1,
  },
  topSafe: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  topSpacer: {
    width: 40,
    height: 40,
  },
  glassIconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(6, 9, 17, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(6, 9, 17, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  brandChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 2.2,
    color: COLORS.textPrimary,
  },
  pressed: {
    opacity: 0.78,
  },
  heroCopy: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
  },
  heroCopyCompact: {
    paddingTop: SPACING.md + 4,
    paddingBottom: SPACING.lg,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: SPACING.sm + 2,
  },
  goldAccentRule: {
    width: 22,
    height: 2,
    borderRadius: 2,
    backgroundColor: COLORS.champagne,
  },
  eyebrow: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: COLORS.champagne,
  },
  title: {
    ...TYPOGRAPHY.hero,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.7,
    color: COLORS.textPrimary,
  },
  titleCompact: {
    fontSize: 29,
    lineHeight: 35,
  },
  subtitle: {
    ...TYPOGRAPHY.subtitle,
    fontSize: 16,
    lineHeight: 24,
    color: '#CBD5E1',
    marginTop: 8,
    maxWidth: 340,
  },
  sheetSurface: {
    flexGrow: 1,
    backgroundColor: '#0B1120',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingTop: SPACING.xl + 2,
    paddingHorizontal: SPACING.xl,
  },
  sheetInner: {
    flexGrow: 1,
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  formBody: {
    width: '100%',
  },
  footerSlot: {
    paddingTop: SPACING.xl,
    alignItems: 'center',
  },
});
