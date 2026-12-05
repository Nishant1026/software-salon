import React, { useRef, useState } from 'react';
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
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { VectorLotus } from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const SLIDES = [
  {
    key: 'discover',
    step: '01',
    eyebrow: 'CURATED SALONS',
    heading: 'Your Perfect Salon,\nJust Around the Corner.',
    description:
      'Discover top-rated salons nearby, explore services, and find your signature chair.',
    cta: 'Next',
    image: require('../../../assets/images/onboarding-1-dark.jpg'),
  },
  {
    key: 'wait',
    step: '02',
    eyebrow: 'LIVE QUEUE CLARITY',
    heading: 'Skip the\nUnnecessary Waiting.',
    description:
      'Know how many guests are ahead and check estimated wait times before you arrive.',
    cta: 'Next',
    image: require('../../../assets/images/onboarding-2-dark.jpg'),
  },
  {
    key: 'style',
    step: '03',
    eyebrow: 'EFFORTLESS BOOKING',
    heading: 'Your Time.\nYour Style.',
    description:
      'Reserve your preferred stylist in seconds and enjoy a calm, unhurried salon visit.',
    cta: "Let's Explore",
    image: require('../../../assets/images/onboarding-3-dark.jpg'),
  },
];

/**
 * 10/10 Full-bleed luxury editorial onboarding.
 * Uses useSafeAreaInsets + zIndex/elevation on Android so Skip, <, dots, Next,
 * and Let's Explore are 100% responsive on real Android devices as well as Web.
 */
export default function OnboardingScreen({ onReplaySplash, onComplete }) {
  const { completeOnboarding } = useAuth();
  const insets = useSafeAreaInsets();
  const windowDims = useWindowDimensions();
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [webStageSize, setWebStageSize] = useState({ width: 430, height: 840 });

  const frameWidth =
    Platform.OS === 'web' ? webStageSize.width : Math.max(windowDims.width, 320);
  const frameHeight =
    Platform.OS === 'web' ? webStageSize.height : Math.max(windowDims.height, 600);

  const currentSlide = SLIDES[activeIndex];
  const isLastSlide = activeIndex === SLIDES.length - 1;
  const bottomInset = Math.max(insets.bottom, SPACING.md);

  function finishOnboarding() {
    completeOnboarding();
    onComplete?.();
  }

  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(index, SLIDES.length - 1));
    setActiveIndex(clamped);
    scrollRef.current?.scrollTo({
      x: clamped * frameWidth,
      animated: true,
    });
  }

  function handleNext() {
    if (isLastSlide) {
      finishOnboarding();
      return;
    }
    goToSlide(activeIndex + 1);
  }

  function syncIndexFromOffset(event) {
    if (!frameWidth) return;
    const offsetX = event.nativeEvent.contentOffset.x;
    const nextIndex = Math.round(offsetX / frameWidth);
    if (nextIndex >= 0 && nextIndex < SLIDES.length && nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
    }
  }

  return (
    <View
      style={styles.root}
      onLayout={(event) => {
        if (Platform.OS !== 'web') return;
        const { width, height } = event.nativeEvent.layout;
        if (width > 0 && height > 0) {
          setWebStageSize({ width, height });
        }
      }}
    >
      {/* Full-bleed swipeable photography slides */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={syncIndexFromOffset}
        onScrollEndDrag={syncIndexFromOffset}
        scrollEventThrottle={16}
        style={styles.pager}
      >
        {SLIDES.map((slide) => (
          <View
            key={slide.key}
            style={[
              styles.slide,
              { width: frameWidth, height: frameHeight },
            ]}
          >
            <Image
              source={slide.image}
              style={styles.fullBleedImage}
              resizeMode="cover"
            />

            {/* Multi-stop cinematic bottom-up gradient dissolve */}
            <LinearGradient
              colors={[
                'rgba(5, 8, 15, 0.48)',
                'rgba(5, 8, 15, 0.00)',
                'rgba(5, 8, 15, 0.45)',
                'rgba(5, 8, 15, 0.90)',
                '#060911',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              locations={[0, 0.26, 0.50, 0.72, 1]}
              style={styles.scrim}
            />

            {/* Bottom-anchored editorial copy */}
            <View style={[styles.copyBlock, { paddingBottom: 96 + bottomInset }]}>
              <View style={styles.eyebrowRow}>
                <View style={styles.goldAccentRule} />
                <Text style={styles.eyebrow}>
                  {slide.step}  {slide.eyebrow}
                </Text>
              </View>

              <Text style={styles.heading}>{slide.heading}</Text>
              <Text style={styles.description}>{slide.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Top floating bar */}
      <View
        style={[styles.topOverlay, { paddingTop: insets.top + SPACING.md }]}
        pointerEvents="box-none"
      >
        <View style={styles.topBar} pointerEvents="box-none">
          <Pressable
            onPress={() => {
              if (activeIndex > 0) {
                goToSlide(activeIndex - 1);
              } else {
                onReplaySplash?.();
              }
            }}
            hitSlop={12}
            style={({ pressed }) => [
              styles.glassIconBtn,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="chevron-back" size={20} color={COLORS.textPrimary} />
          </Pressable>

          {!isLastSlide ? (
            <Pressable
              onPress={finishOnboarding}
              hitSlop={12}
              style={({ pressed }) => [
                styles.skipPill,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={finishOnboarding}
              hitSlop={12}
              style={({ pressed }) => [
                styles.brandChip,
                pressed && styles.pressed,
              ]}
            >
              <VectorLotus width={16} height={11} idPrefix="onboard-badge" />
              <Text style={styles.brandChipText}>SALON</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Bottom pinned action bar: Pagination on Left + Tactile Gradient CTA on Right */}
      <View
        style={[styles.bottomActionOverlay, { paddingBottom: bottomInset + SPACING.sm }]}
        pointerEvents="box-none"
      >
        <View style={styles.actionRow} pointerEvents="box-none">
          <View style={styles.paginationRow}>
            {SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <Pressable
                  key={slide.key}
                  onPress={() => goToSlide(idx)}
                  hitSlop={12}
                >
                  <View style={[styles.pageDot, isActive && styles.dotActive]} />
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={handleNext}
            accessibilityRole="button"
            accessibilityLabel={currentSlide.cta}
            style={({ pressed }) => [
              styles.ctaWrap,
              pressed && styles.ctaPressed,
            ]}
          >
            <LinearGradient
              colors={[COLORS.accentGradientStart, COLORS.accentGradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>{currentSlide.cta}</Text>
              <View style={styles.arrowCircle}>
                <Ionicons
                  name="arrow-forward"
                  size={16}
                  color={COLORS.ivoryOnDark}
                />
              </View>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#060911',
  },
  pager: {
    flex: 1,
  },
  slide: {
    position: 'relative',
    justifyContent: 'flex-end',
  },
  fullBleedImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  copyBlock: {
    paddingHorizontal: SPACING.xl,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: SPACING.md,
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
  heading: {
    ...TYPOGRAPHY.hero,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.7,
    marginBottom: SPACING.md,
  },
  description: {
    ...TYPOGRAPHY.subtitle,
    fontSize: 16,
    lineHeight: 24,
    color: '#CBD5E1',
    maxWidth: 350,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  glassIconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(6, 9, 17, 0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipPill: {
    backgroundColor: 'rgba(6, 9, 17, 0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  skipText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(6, 9, 17, 0.58)',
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
  bottomActionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pageDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  dotActive: {
    width: 28,
    height: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentBright,
  },
  ctaWrap: {
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
    ...SHADOWS.glow,
  },
  ctaPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 24,
    paddingRight: 8,
    minHeight: 54,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.ivoryOnDark,
    letterSpacing: 0.2,
  },
  arrowCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
