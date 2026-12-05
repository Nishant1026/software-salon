import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';

export default function CustomButton({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'gold' | 'secondary' | 'outline' | 'ghost'
  size = 'lg',         // 'lg' | 'md' | 'sm'
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  style,
  textStyle,
  accessibilityLabel,
}) {
  const isDisabled = disabled || loading;
  const isGradientPrimary = variant === 'primary' || variant === 'gold';

  const sizeStyle =
    size === 'sm' ? styles.sizeSm : size === 'md' ? styles.sizeMd : styles.sizeLg;

  const content = loading ? (
    <ActivityIndicator
      size="small"
      color={isGradientPrimary ? COLORS.ivoryOnDark : COLORS.textPrimary}
    />
  ) : (
    <View style={styles.contentRow}>
      {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}
      <Text
        style={[
          TYPOGRAPHY.button,
          isGradientPrimary ? styles.textPrimaryBtn : styles.textSecondaryBtn,
          size === 'sm' && styles.textSm,
          textStyle,
        ]}
      >
        {title}
      </Text>
      {rightIcon ? <View style={styles.iconSlot}>{rightIcon}</View> : null}
    </View>
  );

  if (isGradientPrimary) {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={({ pressed }) => [
          styles.gradientWrap,
          pressed && !isDisabled && styles.pressed,
          isDisabled && styles.disabled,
          style,
        ]}
      >
        <LinearGradient
          colors={[COLORS.accentGradientStart, COLORS.accentGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, sizeStyle, styles.gradientInner]}
        >
          {content}
        </LinearGradient>
      </Pressable>
    );
  }

  const containerVariantStyle =
    variant === 'secondary'
      ? styles.secondary
      : variant === 'outline'
      ? styles.outline
      : styles.ghost;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        sizeStyle,
        containerVariantStyle,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gradientWrap: {
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
    ...SHADOWS.glow,
  },
  gradientInner: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  base: {
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  sizeLg: {
    minHeight: 56,
    paddingHorizontal: SPACING.xl,
  },
  sizeMd: {
    minHeight: 48,
    paddingHorizontal: SPACING.lg,
  },
  sizeSm: {
    minHeight: 40,
    paddingHorizontal: SPACING.base,
  },
  secondary: {
    backgroundColor: COLORS.cardElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  outline: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.992 }],
  },
  disabled: {
    opacity: 0.45,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textPrimaryBtn: {
    color: COLORS.ivoryOnDark,
    fontWeight: '600',
  },
  textSecondaryBtn: {
    color: COLORS.textPrimary,
  },
  textSm: {
    fontSize: 13,
  },
});
