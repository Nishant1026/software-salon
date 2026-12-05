import { Platform } from 'react-native';

export const COLORS = {
  // 60% Neutral Midnight Obsidian Base
  background: '#070A12',
  // 30% Layered Tonal Surfaces
  surfaceSecondary: '#0F1626',
  card: '#11192B',
  cardElevated: '#172238',
  // Crisp High-Contrast Typography
  textPrimary: '#FFFFFF',         // Pure White Headings & Inputs
  textSecondary: '#CBD5E1',       // High-Legibility Slate 300 for body/subtitles
  textMuted: '#94A3B8',           // Slate 400 for secondary metadata
  // 10% Focused Accents — Royal Sapphire + Warm Champagne Luxury Touch
  accent: '#2563EB',
  accentGradientStart: '#3B82F6',
  accentGradientEnd: '#1D4ED8',
  accentBright: '#60A5FA',
  accentLight: '#93C5FD',
  accentSoft: 'rgba(37, 99, 235, 0.16)',
  accentBorder: 'rgba(96, 165, 250, 0.42)',
  champagne: '#E2C48D',           // Luxury Gold Accent for ratings & highlights
  champagneSoft: 'rgba(226, 196, 141, 0.14)',
  // Semantic Restraint
  liveRed: '#EF4444',
  starGold: '#F59E0B',
  success: '#22C55E',
  successSoft: 'rgba(34, 197, 94, 0.16)',
  error: '#F87171',
  errorSoft: 'rgba(248, 113, 113, 0.14)',
  // Specular Hairline Borders
  border: 'rgba(255, 255, 255, 0.10)',
  borderStrong: 'rgba(255, 255, 255, 0.20)',
  specularTop: 'rgba(255, 255, 255, 0.16)',
  charcoalPressed: '#1A2640',
  ivoryOnDark: '#FFFFFF',
  darkTextOnGold: '#FFFFFF',
  overlay: 'rgba(3, 5, 12, 0.82)',
  lightBlack: '#0A0F1C',
  lightBlackElevated: '#121A2D',
  lightBlackSoft: 'rgba(7, 10, 18, 0.84)',
  lightBlackBorder: 'rgba(255, 255, 255, 0.12)',
  lightBlackMutedText: '#94A3B8',
  studioBackdrop: '#04060B',
};

const DISPLAY_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
});

const BODY_FONT = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
});

export const FONTS = {
  display: DISPLAY_FONT,
  body: BODY_FONT,
};

export const TYPOGRAPHY = {
  hero: {
    fontFamily: BODY_FONT,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
    letterSpacing: -0.7,
    color: COLORS.textPrimary,
  },
  h1: {
    fontFamily: BODY_FONT,
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: COLORS.textPrimary,
  },
  h2: {
    fontFamily: BODY_FONT,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: COLORS.textPrimary,
  },
  h3: {
    fontFamily: BODY_FONT,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.2,
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontFamily: BODY_FONT,
    fontSize: 15.5,
    lineHeight: 23,
    fontWeight: '400',
    color: COLORS.textSecondary,
  },
  body: {
    fontFamily: BODY_FONT,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '400',
    color: COLORS.textPrimary,
  },
  bodyMedium: {
    fontFamily: BODY_FONT,
    fontSize: 15.5,
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  bodySmall: {
    fontFamily: BODY_FONT,
    fontSize: 14.5,
    lineHeight: 21,
    fontWeight: '400',
    color: COLORS.textSecondary,
  },
  label: {
    fontFamily: BODY_FONT,
    fontSize: 11.5,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: COLORS.textMuted,
  },
  caption: {
    fontFamily: BODY_FONT,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    color: COLORS.textMuted,
  },
  button: {
    fontFamily: BODY_FONT,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
};

export const SHADOWS = {
  subtle: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.30,
      shadowRadius: 14,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.30,
      shadowRadius: 14,
    },
  }),
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.40,
      shadowRadius: 24,
    },
    android: {
      elevation: 5,
    },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.40,
      shadowRadius: 24,
    },
  }),
  glow: Platform.select({
    ios: {
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.40,
      shadowRadius: 20,
    },
    android: {
      elevation: 6,
    },
    default: {
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.40,
      shadowRadius: 20,
    },
  }),
};

export const LAYOUT = {
  maxContentWidth: 480,
};
