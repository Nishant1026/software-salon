import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { SALON_IMAGES } from '../data/mockSalons';

export default function ServiceCard({
  service,
  selected = false,
  onPress,
  selectable = true,
  thumbnail = null,
  rightSlot = null,
}) {
  const imageSource = thumbnail || SALON_IMAGES.urban;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={selectable ? 'checkbox' : 'button'}
      accessibilityState={selectable ? { checked: selected } : undefined}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && onPress && styles.pressed,
      ]}
    >
      <Image source={imageSource} style={styles.thumb} resizeMode="cover" />

      <View style={styles.leftContent}>
        <Text style={styles.name} numberOfLines={1}>
          {service.name}
        </Text>
        <Text style={styles.metaText}>
          ₹{service.price} • {service.duration} min
        </Text>
      </View>

      {rightSlot ? (
        rightSlot
      ) : selectable ? (
        <View style={[styles.checkBox, selected && styles.checkBoxSelected]}>
          {selected ? (
            <Ionicons name="checkmark" size={15} color={COLORS.ivoryOnDark} />
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.subtle,
  },
  cardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.cardElevated,
  },
  pressed: {
    opacity: 0.9,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSecondary,
  },
  leftContent: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
  },
  metaText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSecondary,
  },
  checkBoxSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
});
