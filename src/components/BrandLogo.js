import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, FONTS, SPACING } from '../constants/theme';

/**
 * Crisp 5-petal Lotus crest using solid vector fills (zero gradient defs)
 * for 100% consistent rendering across Android Fabric, iOS, and Web.
 */
export function VectorLotus({ width = 56, height = 38 }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 64 44" fill="none">
      {/* Outer left & right petals */}
      <Path
        d="M27 37C17 37 8 31 4 21C13 21 22 26 27 37Z"
        fill="#2563EB"
        fillOpacity={0.72}
      />
      <Path
        d="M37 37C47 37 56 31 60 21C51 21 42 26 37 37Z"
        fill="#2563EB"
        fillOpacity={0.72}
      />

      {/* Inner left & right petals */}
      <Path
        d="M30 37C21 33 16 22 17 11C25 14 30 24 30 37Z"
        fill="#60A5FA"
        fillOpacity={0.92}
      />
      <Path
        d="M34 37C43 33 48 22 47 11C39 14 34 24 34 37Z"
        fill="#60A5FA"
        fillOpacity={0.92}
      />

      {/* Center upright crown petal */}
      <Path
        d="M32 4C26.5 13.5 26 26.5 32 38C38 26.5 37.5 13.5 32 4Z"
        fill="#E0F2FE"
      />

      {/* Delicate base arc */}
      <Path
        d="M20 40C25 38.5 39 38.5 44 40"
        stroke="#93C5FD"
        strokeOpacity={0.55}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function BrandLogo({
  size = 'md',
  showTagline = false,
  showCrest = true,
}) {
  const isLarge = size === 'lg';
  const isSmall = size === 'sm';

  const svgW = isLarge ? 78 : isSmall ? 42 : 58;
  const svgH = isLarge ? 52 : isSmall ? 28 : 38;

  return (
    <View style={styles.container}>
      {showCrest ? (
        <View style={[styles.crestWrap, isSmall && { marginBottom: 4 }]}>
          <VectorLotus width={svgW} height={svgH} />
        </View>
      ) : null}
      <Text
        style={[
          styles.wordmark,
          isLarge && styles.wordmarkLarge,
          isSmall && styles.wordmarkSmall,
        ]}
      >
        SALON
      </Text>
      {showTagline ? (
        <Text style={styles.tagline}>Look Good. Feel Great.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  crestWrap: {
    marginBottom: SPACING.sm,
  },
  wordmark: {
    fontFamily: FONTS.display,
    fontSize: 24,
    letterSpacing: 8,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  wordmarkLarge: {
    fontSize: 38,
    letterSpacing: 12,
  },
  wordmarkSmall: {
    fontSize: 17,
    letterSpacing: 5,
  },
  tagline: {
    marginTop: SPACING.sm + 2,
    fontFamily: FONTS.body,
    fontSize: 14,
    letterSpacing: 0.5,
    fontWeight: '400',
    color: COLORS.textSecondary,
  },
});
