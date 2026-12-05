import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';

const SCREEN_GROUPS = [
  {
    section: 'Splash & Onboarding (4 Screens)',
    items: [
      { id: 'Splash', title: 'Splash Screen', subtitle: 'Brand reveal + aura backdrop', icon: 'sparkles-outline' },
      { id: 'Onboarding', title: 'Onboarding Slides (1–3)', subtitle: 'Full-bleed 3-step showcase', icon: 'images-outline' },
    ],
  },
  {
    section: 'Authentication Flow (5 Screens)',
    items: [
      { id: 'Login', title: 'Login Screen', subtitle: 'Email/phone & Google sign in', icon: 'log-in-outline' },
      { id: 'Signup', title: 'Create Account', subtitle: 'Full registration UI', icon: 'person-add-outline' },
      { id: 'OtpVerification', title: 'OTP Verification', subtitle: '6-digit security verification', icon: 'shield-checkmark-outline' },
      { id: 'ForgotPassword', title: 'Forgot Password', subtitle: 'Account recovery request', icon: 'help-circle-outline' },
      { id: 'ResetPassword', title: 'Reset Password', subtitle: 'New password setup', icon: 'key-outline' },
    ],
  },
  {
    section: 'Customer App (10 Screens)',
    items: [
      { id: 'CustomerHome', title: 'Customer Home', subtitle: 'Nearby salons, wait & budget filters', icon: 'home-outline' },
      { id: 'CustomerExplore', title: 'Explore Salons', subtitle: 'Search, filter & compare lines', icon: 'search-outline' },
      { id: 'SalonDetails', title: 'Salon Details', subtitle: 'Live waiting count, hours & reviews', icon: 'storefront-outline' },
      { id: 'ServiceSelection', title: 'Select Services', subtitle: 'Menu pricing, duration & slots', icon: 'cut-outline' },
      { id: 'BookingConfirmation', title: 'Booking Confirmed', subtitle: 'Confirmation receipt & booking ID', icon: 'checkmark-circle-outline' },
      { id: 'LiveQueue', title: 'Live Queue Tracker', subtitle: 'Real-time token ring & wait time', icon: 'time-outline' },
      { id: 'CustomerBookings', title: 'My Bookings', subtitle: 'Upcoming, completed & cancelled', icon: 'calendar-outline' },
      { id: 'CustomerFavorites', title: 'My Favorites', subtitle: 'Saved salons & quick re-book', icon: 'heart-outline' },
      { id: 'Notifications', title: 'Notifications', subtitle: 'Queue & booking updates', icon: 'notifications-outline' },
      { id: 'CustomerProfile', title: 'Customer Profile', subtitle: 'Account settings & mode switch', icon: 'person-outline' },
    ],
  },
  {
    section: 'Salon Owner Panel (5 Screens)',
    items: [
      { id: 'OwnerDashboard', title: 'Owner Dashboard', subtitle: 'KPIs, daily bookings chart & controls', icon: 'grid-outline' },
      { id: 'OwnerQueue', title: 'Queue Management', subtitle: 'Call next guest & add walk-ins', icon: 'people-outline' },
      { id: 'OwnerAppointments', title: 'Owner Appointments', subtitle: 'Manage scheduled bookings', icon: 'calendar-clear-outline' },
      { id: 'OwnerManage', title: 'Services, Staff & Profile', subtitle: 'Edit pricing, stylists & hours', icon: 'construct-outline' },
      { id: 'OwnerRegisterSalon', title: 'Register New Salon', subtitle: 'Multi-salon onboarding wizard', icon: 'add-circle-outline' },
    ],
  },
];

/**
 * Interactive UI Directory modal allowing instant 1-tap navigation
 * to every screen in the entire SALON mobile app directly from the APK.
 */
export default function ScreenShowcaseModal({
  visible,
  onClose,
  onSelectScreen,
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + SPACING.md, SPACING.xl) },
          ]}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>COMPLETE UI DIRECTORY</Text>
              <Text style={styles.title}>All App Screens (22 Views)</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {SCREEN_GROUPS.map((group) => (
              <View key={group.section} style={styles.groupBlock}>
                <Text style={styles.groupTitle}>{group.section}</Text>
                <View style={styles.groupCard}>
                  {group.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        onClose?.();
                        onSelectScreen?.(item.id);
                      }}
                      style={({ pressed }) => [
                        styles.row,
                        idx < group.items.length - 1 && styles.rowBorder,
                        pressed && styles.rowPressed,
                      ]}
                    >
                      <View style={styles.iconCircle}>
                        <Ionicons name={item.icon} size={18} color={COLORS.accentLight} />
                      </View>
                      <View style={styles.metaCol}>
                        <Text style={styles.rowTitle}>{item.title}</Text>
                        <Text style={styles.rowSub}>{item.subtitle}</Text>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={17}
                        color={COLORS.textMuted}
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 6, 14, 0.86)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: '#0A101E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
    color: COLORS.champagne,
  },
  title: {
    ...TYPOGRAPHY.h2,
    fontSize: 21,
    marginTop: 2,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: SPACING.lg,
  },
  groupBlock: {
    marginBottom: SPACING.lg,
  },
  groupTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.4,
    marginBottom: 8,
    marginLeft: 4,
  },
  groupCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.base,
    paddingVertical: 13,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rowPressed: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaCol: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  rowSub: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
