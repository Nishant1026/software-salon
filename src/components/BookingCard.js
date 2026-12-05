import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import CustomButton from './CustomButton';

export default function BookingCard({
  booking,
  salonImage,
  onViewDetails,
  onBookAgain,
}) {
  const isDone = booking.status === 'completed' || booking.status === 'cancelled';

  return (
    <View style={styles.card}>
      <Pressable onPress={onViewDetails} style={styles.topSection}>
        <Image source={salonImage} style={styles.thumbnail} resizeMode="cover" />

        <View style={styles.infoCol}>
          <Text style={styles.salonName} numberOfLines={1}>
            {booking.salonName}
          </Text>
          <Text style={styles.servicesText} numberOfLines={1}>
            {booking.serviceSummary}
          </Text>
          <Text style={styles.metaText}>
            {booking.date} • {booking.time}
          </Text>
          <Text style={styles.bookingId}>{booking.id}</Text>
        </View>
      </Pressable>

      <CustomButton
        title={isDone && onBookAgain ? 'Book Again' : 'View Details'}
        variant={isDone ? 'primary' : 'outline'}
        size="md"
        onPress={isDone && onBookAgain ? onBookAgain : onViewDetails}
        style={styles.fullBtn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.subtle,
  },
  topSection: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'center',
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSecondary,
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  salonName: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
  },
  servicesText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
  },
  metaText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11.5,
  },
  bookingId: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.accentLight,
    fontWeight: '600',
  },
  fullBtn: {
    width: '100%',
  },
});
