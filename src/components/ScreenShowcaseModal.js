import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MobileModal from './MobileModal';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';

const SCREEN_GROUPS = [
  {
    section: 'WELCOME EXPERIENCE',
    items: [
      { id: 'Splash', title: 'App Launch', subtitle: 'Signature brand arrival screen', icon: 'sparkles-outline' },
      { id: 'Onboarding', title: 'Welcome Highlights', subtitle: 'Guided 3-step product walkthrough', icon: 'images-outline' },
    ],
  },
  {
    section: 'ACCOUNT & SECURITY',
    items: [
      { id: 'Login', title: 'Member Sign In', subtitle: 'Quick access with email, mobile or Google', icon: 'log-in-outline' },
      { id: 'Signup', title: 'Create Account', subtitle: 'New member profile registration', icon: 'person-add-outline' },
      { id: 'OtpVerification', title: 'Mobile Verification', subtitle: '6-digit SMS security verification', icon: 'shield-checkmark-outline' },
      { id: 'ForgotPassword', title: 'Recover Access', subtitle: 'Request a password reset code', icon: 'help-circle-outline' },
      { id: 'ResetPassword', title: 'Set New Password', subtitle: 'Update your account credentials', icon: 'key-outline' },
    ],
  },
  {
    section: 'CUSTOMER EXPERIENCE',
    items: [
      { id: 'CustomerHome', title: 'Salon Home', subtitle: 'Nearby salons, live crowds & wait times', icon: 'home-outline' },
      { id: 'CustomerExplore', title: 'Discover Salons', subtitle: 'Search, filter & compare wait lines', icon: 'search-outline' },
      { id: 'SalonDetails', title: 'Salon Profile', subtitle: 'Live queue status, services & reviews', icon: 'storefront-outline' },
      { id: 'ServiceSelection', title: 'Choose Services', subtitle: 'Pick treatments, stylist & time slot', icon: 'cut-outline' },
      { id: 'BookingConfirmation', title: 'Booking Confirmed', subtitle: 'Appointment receipt & booking pass', icon: 'checkmark-circle-outline' },
      { id: 'LiveQueue', title: 'Live Queue Pass', subtitle: 'Real-time token tracker & arrival timing', icon: 'time-outline' },
      { id: 'CustomerBookings', title: 'My Appointments', subtitle: 'Upcoming, completed & past visits', icon: 'calendar-outline' },
      { id: 'CustomerFavorites', title: 'Saved Salons', subtitle: 'Your favorite studios for fast rebooking', icon: 'heart-outline' },
      { id: 'Notifications', title: 'Activity Alerts', subtitle: 'Turn reminders & booking updates', icon: 'notifications-outline' },
      { id: 'CustomerProfile', title: 'Account Settings', subtitle: 'Manage profile & Partner Desk access', icon: 'person-outline' },
    ],
  },
  {
    section: 'PARTNER SALON DESK',
    items: [
      { id: 'OwnerDashboard', title: 'Partner Dashboard', subtitle: 'Live shop status, walk-ins & app bookings', icon: 'grid-outline' },
      { id: 'OwnerQueue', title: 'Queue Overview', subtitle: 'Track active walk-in & app guests', icon: 'people-outline' },
      { id: 'OwnerAppointments', title: 'Partner Bookings', subtitle: 'View scheduled online appointments', icon: 'calendar-clear-outline' },
      { id: 'OwnerManage', title: 'Menu & Studio', subtitle: 'Update services, prices & studio hours', icon: 'construct-outline' },
      { id: 'OwnerRegisterSalon', title: 'Partner Onboarding', subtitle: 'Register your salon with 1-year plan', icon: 'add-circle-outline' },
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
  const { width, height } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width > 540;
  const webOverlayHeight = isDesktopWeb
    ? Math.min(Math.max(height - 28, 720), 896)
    : height;
  const webSheetHeight = Math.max(webOverlayHeight - 36, 480);

  const sheetBody = (
    <View
      style={[
        styles.overlay,
        Platform.OS === 'web' && { height: webOverlayHeight },
      ]}
    >
      <Pressable
        style={styles.backdropTapStrip}
        onPress={onClose}
        accessibilityLabel="Close All App Screens"
      />
      <View
        style={[
          styles.sheet,
          Platform.OS === 'web' && { height: webSheetHeight },
          { paddingBottom: Math.max(insets.bottom + SPACING.md, SPACING.lg) },
        ]}
      >
        <View style={styles.header}>
          <View style={{ flex: 1, paddingRight: SPACING.sm }}>
            <Text style={styles.eyebrow}>QUICK NAVIGATION</Text>
            <Text style={styles.title} numberOfLines={1}>
              App Sections
            </Text>
          </View>
          <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={COLORS.textPrimary} />
          </Pressable>
        </View>

        <ScrollView
          style={[
            styles.scrollView,
            Platform.OS === 'web' && styles.webScrollFix,
          ]}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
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
  );

  // Render inline inside MobileStageWrapper on Web so it stays inside the 430px phone frame
  if (Platform.OS === 'web') {
    if (!visible) return null;
    return (
      <View style={[styles.webFrameOverlay, { height: webOverlayHeight }]}>
        {sheetBody}
      </View>
    );
  }

  return (
    <MobileModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {sheetBody}
    </MobileModal>
  );
}

const styles = StyleSheet.create({
  webFrameOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    maxWidth: 430,
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
    zIndex: 100,
  },
  overlay: {
    flex: 1,
    minHeight: 0,
    maxWidth: 430,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: 'rgba(3, 6, 14, 0.86)',
  },
  backdropTapStrip: {
    height: 36,
    width: '100%',
  },
  sheet: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
    backgroundColor: '#0A101E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  scrollView: {
    flex: 1,
    minHeight: 0,
  },
  webScrollFix: {
    overflowY: 'auto',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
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
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.champagne,
    letterSpacing: 1.2,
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
    fontSize: 15.5,
    fontWeight: '600',
    letterSpacing: -0.1,
    color: COLORS.textPrimary,
  },
  rowSub: {
    fontSize: 12.5,
    lineHeight: 17,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
