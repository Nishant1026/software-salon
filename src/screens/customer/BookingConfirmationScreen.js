import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AmbientBackdrop from '../../components/AmbientBackdrop';
import CustomButton from '../../components/CustomButton';
import Header from '../../components/Header';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

/**
 * Frame 12 — Booking Confirmed! matching Midnight Navy wireframe.
 */
export default function BookingConfirmationScreen({ navigation, route, onSwitchTab }) {
  const { bookingId } = route.params || {};
  const { bookings } = useSalonData();
  const booking = bookings.find((b) => b.id === bookingId) || bookings[0];

  if (!booking) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AmbientBackdrop variant="subtle" />
      <View style={[styles.pad, { zIndex: 2 }]}>
        <Header onBack={() => navigation.popToTop()} />

        <View style={styles.centerContent}>
          <View style={styles.checkGlowRing}>
            <LinearGradient
              colors={[COLORS.accentGradientStart, COLORS.accentGradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.checkCircle}
            >
              <Ionicons name="checkmark" size={30} color={COLORS.ivoryOnDark} />
            </LinearGradient>
          </View>

          <Text style={styles.title}>Booking Confirmed!</Text>
          <Text style={styles.subtitle}>
            Your appointment has been{'\n'}successfully booked.
          </Text>

          <View style={styles.summaryCard}>
            <View style={styles.row}>
              <Text style={styles.label}>Booking ID</Text>
              <Text style={styles.valueBold}>{booking.id}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Salon</Text>
              <Text style={styles.value}>{booking.salonName}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Service</Text>
              <Text style={styles.value}>{booking.serviceSummary}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Date & Time</Text>
              <Text style={styles.value}>
                {booking.date} • {booking.time}
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <CustomButton
              title="View Booking"
              onPress={() => {
                navigation.popToTop();
                onSwitchTab('Bookings');
              }}
            />
            <Pressable
              onPress={() => {
                navigation.popToTop();
                onSwitchTab('Home');
              }}
              style={styles.goHomeBtn}
            >
              <Text style={styles.goHomeText}>Go to Home</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  pad: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: SPACING.xl,
  },
  checkGlowRing: {
    width: 82,
    height: 82,
    borderRadius: 999,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  checkCircle: {
    width: 60,
    height: 60,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.glow,
  },
  title: {
    ...TYPOGRAPHY.h1,
    fontSize: 25,
    textAlign: 'center',
  },
  subtitle: {
    ...TYPOGRAPHY.subtitle,
    textAlign: 'center',
    marginTop: 6,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.xl,
    gap: SPACING.md,
  },
  row: {
    gap: 2,
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
  },
  valueBold: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  value: {
    ...TYPOGRAPHY.bodyMedium,
    fontSize: 14,
  },
  actions: {
    width: '100%',
    marginTop: SPACING.xl,
    gap: SPACING.md,
  },
  goHomeBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  goHomeText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
});
