import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';

export function BackButton({ onPress, label = 'Go back', style }) {
  if (!onPress) return null;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.backButton,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ionicons
        name="chevron-back"
        size={20}
        color={COLORS.textPrimary}
      />
    </Pressable>
  );
}

export default function Header({
  title,
  subtitle,
  onBack,
  rightAction = null,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftSlot}>
        <BackButton onPress={onBack} />
      </View>

      <View style={styles.centerSlot}>
        {title ? (
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.rightSlot}>{rightAction}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingVertical: SPACING.xs,
  },
  leftSlot: {
    width: 44,
    alignItems: 'flex-start',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
  },
  rightSlot: {
    minWidth: 44,
    alignItems: 'flex-end',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 1,
  },
});
