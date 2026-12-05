import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/CustomButton';
import { BackButton } from '../../components/Header';
import MobileModal from '../../components/MobileModal';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';
import { formatDurationLabel } from '../../utils/queueEngine';

/**
 * Clean Vendor Dashboard (Online + Offline Tracker):
 * - Shop Online / Offline status toggle
 * - Offline Customers counter (+ / - only, zero call buttons)
 * - Live Online Appointments & Queue list (automatically populated from customer bookings)
 */
export default function OwnerDashboardScreen({ navigation, onSwitchTab, onScroll }) {
  const {
    salons,
    queueEntries,
    bookings,
    activeOwnerSalonId,
    setActiveOwnerSalonId,
    logoutVendor,
    toggleSalonOpen,
    addWalkInCustomer,
    removeLastWaitingWalkIn,
    setAppMode,
  } = useSalonData();

  const [salonPickerOpen, setSalonPickerOpen] = useState(false);

  const salon = salons.find((s) => s.id === activeOwnerSalonId) || salons[0];

  const offlineWaitingCount = useMemo(
    () =>
      queueEntries.filter(
        (q) => q.salonId === salon.id && q.status === 'waiting' && !q.isCurrentUser
      ).length,
    [queueEntries, salon.id]
  );

  const onlineQueueItems = useMemo(
    () =>
      queueEntries.filter(
        (q) =>
          q.salonId === salon.id &&
          q.isCurrentUser &&
          (q.status === 'waiting' || q.status === 'serving')
      ),
    [queueEntries, salon.id]
  );

  const onlineBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.salonId === salon.id &&
          (b.status === 'upcoming' || b.status === 'confirmed')
      ),
    [bookings, salon.id]
  );

  const totalOnlineCount = onlineQueueItems.length + onlineBookings.length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {/* Minimal Top Header */}
        <View style={styles.topBar}>
          <BackButton
            onPress={() => (navigation?.goBack ? navigation.goBack() : setAppMode('customer'))}
            label="Exit vendor desk"
            style={styles.topBackBtn}
          />
          <Pressable
            onPress={() => setSalonPickerOpen(true)}
            style={styles.titleCol}
          >
            <Text style={styles.eyebrow}>VENDOR DASHBOARD</Text>
            <View style={styles.salonRow}>
              <Text style={styles.salonTitle} numberOfLines={1}>
                {salon.name}
              </Text>
              <Ionicons name="chevron-down" size={15} color={COLORS.champagne} />
            </View>
          </Pressable>

          <Pressable
            onPress={() => {
              logoutVendor();
              setAppMode('customer');
            }}
            style={styles.logoutBtn}
            accessibilityLabel="Sign out vendor"
          >
            <Ionicons name="log-out-outline" size={18} color={COLORS.textMuted} />
          </Pressable>
        </View>

        {/* 1. Shop Online / Offline Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusLeft}>
            <View
              style={[
                styles.liveDot,
                { backgroundColor: salon.isOpen ? COLORS.success : COLORS.error },
              ]}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.statusTitle}>
                {salon.isOpen ? 'Online • Visible to Customers' : 'Offline • Shop Closed'}
              </Text>
              <Text style={styles.statusSub}>
                {salon.isOpen
                  ? `${offlineWaitingCount} offline • ${totalOnlineCount} online • ~${formatDurationLabel(salon.estimatedWaitMinutes)} wait`
                  : 'Turn on to appear Online on Home'}
              </Text>
            </View>
          </View>
          <Switch
            value={salon.isOpen}
            onValueChange={() => toggleSalonOpen(salon.id)}
            trackColor={{ false: COLORS.border, true: COLORS.success }}
            thumbColor={COLORS.ivoryOnDark}
          />
        </View>

        {/* 2. Offline Customers Counter Card */}
        <View style={styles.offlineCard}>
          <Text style={styles.cardHeading}>Offline Customers</Text>
          <Text style={styles.cardSub}>
            Keep count of walk-in guests currently in your shop
          </Text>

          <View style={styles.stepperRow}>
            <Pressable
              onPress={() => removeLastWaitingWalkIn(salon.id)}
              disabled={offlineWaitingCount === 0}
              style={[
                styles.stepBtnMinus,
                offlineWaitingCount === 0 && styles.stepDisabled,
              ]}
            >
              <Ionicons name="remove" size={22} color={COLORS.textPrimary} />
            </Pressable>

            <View style={styles.countBox}>
              <Text style={styles.countNum}>{offlineWaitingCount}</Text>
              <Text style={styles.countLabel}>Offline Now</Text>
            </View>

            <Pressable
              onPress={() =>
                addWalkInCustomer(salon.id, {
                  customerName: `Offline Guest #${offlineWaitingCount + 1}`,
                  serviceName: salon.services?.[0]?.name || 'Haircut',
                  durationMinutes: salon.avgServiceDuration || 25,
                })
              }
              style={styles.stepBtnPlus}
            >
              <Ionicons name="add" size={24} color={COLORS.ivoryOnDark} />
            </Pressable>
          </View>
        </View>

        {/* 3. Business Menu & Service Pricing Strip */}
        <Pressable
          onPress={() => navigation.navigate('VendorBusinessSetup')}
          style={styles.menuSetupCard}
        >
          <View style={styles.menuSetupIcon}>
            <Ionicons name="pricetags-outline" size={18} color={COLORS.champagne} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuSetupTitle}>Business Details & Prices</Text>
            <Text style={styles.menuSetupSub}>
              {salon.services.length} services from ₹{salon.startingPrice} •{' '}
              {salon.subscriptionExpiryDate
                ? `1-Yr Plan till ${salon.subscriptionExpiryDate}`
                : '1-Yr Active'}
            </Text>
          </View>
          <Text style={styles.editLink}>Edit</Text>
        </Pressable>

        {/* 4. Online Appointments & Bookings Feed (Auto-Synced from App) */}
        <View style={styles.onlineCard}>
          <View style={styles.onlineHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardHeading}>
                Online Appointments ({totalOnlineCount})
              </Text>
              <Text style={styles.cardSub}>
                Customers who booked online via app
              </Text>
            </View>
            <Pressable onPress={() => onSwitchTab('Appointments')} hitSlop={8}>
              <Text style={styles.viewAllText}>See All</Text>
            </Pressable>
          </View>

          {totalOnlineCount === 0 ? (
            <View style={styles.emptyOnlineBox}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.textMuted} />
              <Text style={styles.emptyOnlineText}>
                No online appointments right now
              </Text>
            </View>
          ) : (
            <View style={styles.onlineList}>
              {onlineQueueItems.map((q) => (
                <View key={q.id} style={styles.onlineRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.guestName}>{q.customerName}</Text>
                    <Text style={styles.guestMeta}>
                      {q.serviceSummary} • Token {q.tokenNumber}
                    </Text>
                  </View>
                  <View style={styles.queueBadge}>
                    <Text style={styles.queueBadgeText}>Live Queue</Text>
                  </View>
                </View>
              ))}

              {onlineBookings.map((b) => (
                <View key={b.id} style={styles.onlineRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.guestName}>{b.customerName}</Text>
                    <Text style={styles.guestMeta}>
                      {b.serviceSummary} • {b.date}, {b.time}
                    </Text>
                  </View>
                  <View style={styles.bookedBadge}>
                    <Text style={styles.bookedBadgeText}>₹{b.totalPrice}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Switch Active Salon Modal */}
      <MobileModal
        visible={salonPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSalonPickerOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Your Salons</Text>
            {salons.map((item) => {
              const active = item.id === salon.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    setActiveOwnerSalonId(item.id);
                    setSalonPickerOpen(false);
                  }}
                  style={[styles.pickerRow, active && styles.pickerRowActive]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickerTitle}>{item.name}</Text>
                    <Text style={styles.pickerSub}>
                      {item.waitingCount} active • {item.isOpen ? 'Online' : 'Offline'}
                    </Text>
                  </View>
                  {active ? (
                    <Ionicons name="checkmark-circle" size={20} color={COLORS.accentBright} />
                  ) : null}
                </Pressable>
              );
            })}
            <CustomButton
              title="Close"
              variant="secondary"
              size="md"
              onPress={() => setSalonPickerOpen(false)}
              style={{ marginTop: SPACING.sm }}
            />
          </View>
        </View>
      </MobileModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: 96,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  topBackBtn: {
    marginRight: SPACING.sm + 2,
  },
  titleCol: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.3,
    color: COLORS.champagne,
  },
  salonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  salonTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
  },
  logoutBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.base,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
  },
  statusTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statusSub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  offlineCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  cardHeading: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
  },
  cardSub: {
    ...TYPOGRAPHY.caption,
    marginTop: 3,
    marginBottom: SPACING.md,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  stepBtnMinus: {
    flex: 1,
    height: 54,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: {
    opacity: 0.35,
  },
  countBox: {
    width: 96,
    alignItems: 'center',
  },
  countNum: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 40,
  },
  countLabel: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  stepBtnPlus: {
    flex: 1,
    height: 54,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuSetupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.25)',
    paddingHorizontal: SPACING.base,
    paddingVertical: 13,
    marginBottom: SPACING.base,
  },
  menuSetupIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.champagneSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuSetupTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  menuSetupSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  editLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.champagne,
  },
  onlineCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  onlineHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accentLight,
    marginTop: 2,
  },
  emptyOnlineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
  },
  emptyOnlineText: {
    ...TYPOGRAPHY.caption,
  },
  onlineList: {
    gap: 10,
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: 11,
  },
  guestName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  guestMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  queueBadge: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  queueBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.accentLight,
  },
  bookedBadge: {
    backgroundColor: COLORS.champagneSoft,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  bookedBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.champagne,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalTitle: {
    ...TYPOGRAPHY.h2,
    marginBottom: SPACING.md,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  pickerRowActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
  },
  pickerTitle: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '700',
  },
  pickerSub: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
});
