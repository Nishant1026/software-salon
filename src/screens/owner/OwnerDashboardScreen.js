import React, { useMemo, useState } from 'react';
import {
  Modal,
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
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';
import { formatDurationLabel } from '../../utils/queueEngine';

const CROWD_PRESETS = [
  { key: 'free', label: 'Free Now', countHint: '0 wait', color: COLORS.success },
  { key: 'moderate', label: '1–2 Wait', countHint: '~20m', color: COLORS.starGold },
  { key: 'busy', label: 'Full Rush', countHint: '4+ wait', color: COLORS.liveRed },
];

const QUICK_WALKIN_PRESETS = [
  { label: '+ Haircut', serviceName: 'Haircut', durationMinutes: 25 },
  { label: '+ Beard', serviceName: 'Beard Trim', durationMinutes: 15 },
  { label: '+ Color', serviceName: 'Hair Color', durationMinutes: 60 },
  { label: '+ Facial', serviceName: 'Facial', durationMinutes: 45 },
];

/**
 * Ultra-Easy Vendor Mobile Desk:
 * Solves the offline walk-in problem with 1-tap Crowd Presets (Free / 1-2 Wait / Full Rush),
 * giant +/- Offline Counter, Counter QR Self-Check-In Stand, Active Chairs toggle,
 * and Live Customer Preview sync.
 */
export default function OwnerDashboardScreen({ navigation, onSwitchTab, onOpenAllScreens }) {
  const {
    salons,
    queueEntries,
    bookings,
    activeOwnerSalonId,
    setActiveOwnerSalonId,
    toggleSalonOpen,
    toggleQueuePaused,
    toggleStaffAvailability,
    addWalkInCustomer,
    removeLastWaitingWalkIn,
    setQuickCrowdLevel,
    callNextCustomer,
    completeQueueService,
    setAppMode,
  } = useSalonData();

  const [salonPickerOpen, setSalonPickerOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrToast, setQrToast] = useState('');

  const salon = salons.find((s) => s.id === activeOwnerSalonId) || salons[0];

  const waitingEntries = useMemo(
    () =>
      queueEntries.filter(
        (q) => q.salonId === salon.id && q.status === 'waiting'
      ),
    [queueEntries, salon.id]
  );

  const servingEntries = useMemo(
    () =>
      queueEntries.filter(
        (q) => q.salonId === salon.id && q.status === 'serving'
      ),
    [queueEntries, salon.id]
  );

  const offlineWaitingCount = salon.offlineWaitingCount ?? waitingEntries.filter((q) => !q.isCurrentUser).length;
  const onlineWaitingCount = salon.onlineWaitingCount ?? waitingEntries.filter((q) => q.isCurrentUser).length;

  const todayAppointmentsCount = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.salonId === salon.id &&
          (b.status === 'upcoming' || b.status === 'confirmed')
      ).length,
    [bookings, salon.id]
  );

  const activePresetKey =
    offlineWaitingCount === 0
      ? 'free'
      : offlineWaitingCount <= 2
      ? 'moderate'
      : 'busy';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Clean Vendor Header */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => setSalonPickerOpen(true)}
            style={styles.greetingCol}
          >
            <Text style={styles.greetingEyebrow}>VENDOR SHOP DESK</Text>
            <Text style={styles.greeting}>Hello, Rohan</Text>
            <View style={styles.salonSubRow}>
              <Text style={styles.subText} numberOfLines={1}>
                {salon.name}
              </Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.champagne} />
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            {onOpenAllScreens ? (
              <Pressable
                onPress={onOpenAllScreens}
                style={styles.customerSwitchPill}
                accessibilityLabel="All App Screens"
              >
                <Ionicons name="grid-outline" size={14} color={COLORS.champagne} />
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => setAppMode('customer')}
              style={styles.customerSwitchPill}
            >
              <Ionicons name="person-outline" size={13} color={COLORS.accentLight} />
              <Text style={styles.customerSwitchText}>Customer</Text>
            </Pressable>
          </View>
        </View>

        {/* What App Customers See Right Now */}
        <View style={styles.customerPreviewBanner}>
          <View
            style={[
              styles.liveDot,
              { backgroundColor: salon.isOpen ? COLORS.success : COLORS.error },
            ]}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.previewBannerText}>
              Customers at home see:{' '}
              <Text style={styles.previewHighlight}>
                {salon.isOpen
                  ? `${salon.waitingCount} waiting • ~${formatDurationLabel(salon.estimatedWaitMinutes)} wait`
                  : 'Shop Closed'}
              </Text>
            </Text>
            <Text style={styles.previewSubText}>
              {offlineWaitingCount} offline walk-ins + {onlineWaitingCount} app bookings • {salon.lastUpdated}
            </Text>
          </View>
        </View>

        {/* PRIMARY CARD: 1-Second Crowd & Offline Walk-In Desk */}
        <View style={styles.walkInDeskCard}>
          <Text style={styles.deskEyebrow}>1-TAP OFFLINE SHOP UPDATE</Text>
          <Text style={styles.deskTitle}>How busy is your shop right now?</Text>
          <Text style={styles.deskSub}>
            For offline customers who came without the app—tap once so everyone sees real wait time.
          </Text>

          {/* 1-Tap Crowd Level Buttons */}
          <View style={styles.presetLevelRow}>
            {CROWD_PRESETS.map((item) => {
              const selected = activePresetKey === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setQuickCrowdLevel(salon.id, item.key)}
                  style={({ pressed }) => [
                    styles.levelPill,
                    selected && {
                      borderColor: item.color,
                      backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.levelDot, { backgroundColor: item.color }]} />
                  <Text style={styles.levelTitle}>{item.label}</Text>
                  <Text style={styles.levelHint}>{item.countHint}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Giant Thumb Stepper for Exact Offline Guests */}
          <View style={styles.stepperRow}>
            <Pressable
              onPress={() => removeLastWaitingWalkIn(salon.id)}
              disabled={offlineWaitingCount === 0}
              style={({ pressed }) => [
                styles.stepBtnMinus,
                offlineWaitingCount === 0 && styles.stepBtnDisabled,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="remove" size={20} color={COLORS.textPrimary} />
              <Text style={styles.stepBtnLabel}>1 Left</Text>
            </Pressable>

            <View style={styles.stepReadout}>
              <Text style={styles.stepReadoutNum}>{offlineWaitingCount}</Text>
              <Text style={styles.stepReadoutLbl}>Offline Waiting</Text>
            </View>

            <Pressable
              onPress={() =>
                addWalkInCustomer(salon.id, {
                  serviceName: salon.services[0]?.name || 'Haircut',
                  durationMinutes: salon.avgServiceDuration || 25,
                })
              }
              style={({ pressed }) => [
                styles.stepBtnPlus,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="add" size={20} color={COLORS.ivoryOnDark} />
              <Text style={styles.stepBtnPlusLabel}>1 Offline</Text>
            </Pressable>
          </View>

          {/* Quick Service Duration Presets */}
          <View style={styles.presetRow}>
            {QUICK_WALKIN_PRESETS.map((preset) => (
              <Pressable
                key={preset.serviceName}
                onPress={() =>
                  addWalkInCustomer(salon.id, {
                    serviceName: preset.serviceName,
                    durationMinutes: preset.durationMinutes,
                  })
                }
                style={({ pressed }) => [
                  styles.presetChip,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.presetChipText}>{preset.label}</Text>
                <Text style={styles.presetChipDur}>{preset.durationMinutes}m</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.deskActionRow}>
            <CustomButton
              title={waitingEntries.length > 0 ? 'Call Next Guest' : 'Queue Clear'}
              disabled={waitingEntries.length === 0}
              size="md"
              onPress={() => callNextCustomer(salon.id)}
              style={{ flex: 1 }}
            />
            {servingEntries[0] ? (
              <CustomButton
                title={`Finish ${servingEntries[0].tokenNumber}`}
                variant="outline"
                size="md"
                onPress={() => completeQueueService(salon.id, servingEntries[0].id)}
              />
            ) : null}
          </View>
        </View>

        {/* Zero-Effort Counter QR Stand (Walk-Ins Self-Check-In) */}
        <Pressable
          onPress={() => {
            setQrToast('');
            setQrModalOpen(true);
          }}
          style={({ pressed }) => [styles.qrBannerCard, pressed && styles.pressed]}
        >
          <View style={styles.qrIconBox}>
            <Ionicons name="qr-code-outline" size={24} color={COLORS.champagne} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.qrTitle}>Counter QR Check-In Stand</Text>
            <Text style={styles.qrSub}>
              Offline guests scan at your mirror/desk—adds walk-in count automatically!
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.accentLight} />
        </Pressable>

        {/* Compact 3-Metric Strip */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiNum}>{offlineWaitingCount}</Text>
            <Text style={styles.kpiLabel}>Offline</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={[styles.kpiNum, { color: COLORS.accentLight }]}>
              {onlineWaitingCount}
            </Text>
            <Text style={styles.kpiLabel}>App Queue</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiNum}>{todayAppointmentsCount}</Text>
            <Text style={styles.kpiLabel}>Booked</Text>
          </View>
        </View>

        {/* Active Barber Chairs */}
        <View style={styles.chairsCard}>
          <Text style={styles.sectionTitle}>
            Active Barber Chairs ({salon.activeStaffCount} on duty)
          </Text>
          <Text style={styles.chairsSub}>
            Tap a stylist if they step away—wait times recalculate automatically
          </Text>
          <View style={styles.chairsGrid}>
            {(salon.staff || []).map((stf) => (
              <Pressable
                key={stf.id}
                onPress={() => toggleStaffAvailability(salon.id, stf.id)}
                style={[
                  styles.chairChip,
                  stf.available ? styles.chairActive : styles.chairBreak,
                ]}
              >
                <View
                  style={[
                    styles.chairDot,
                    {
                      backgroundColor: stf.available ? COLORS.success : COLORS.starGold,
                    },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.chairName} numberOfLines={1}>
                    {stf.name}
                  </Text>
                  <Text style={styles.chairState}>
                    {stf.available ? 'Active Chair' : 'On Break'}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Shop Status Switches */}
        <View style={styles.statusCard}>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Shop Open for Customers</Text>
            <Switch
              value={salon.isOpen}
              onValueChange={() => toggleSalonOpen(salon.id)}
              trackColor={{ false: COLORS.surfaceSecondary, true: COLORS.success }}
              thumbColor={COLORS.ivoryOnDark}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Pause Online Queue Joins</Text>
            <Switch
              value={salon.isQueuePaused}
              onValueChange={() => toggleQueuePaused(salon.id)}
              trackColor={{ false: COLORS.surfaceSecondary, true: COLORS.accent }}
              thumbColor={COLORS.ivoryOnDark}
            />
          </View>
        </View>

        <CustomButton
          title="Open Detailed Queue List"
          onPress={() => navigation.navigate('OwnerQueue')}
          style={{ marginTop: SPACING.md }}
        />

        <View style={styles.secondaryRow}>
          <CustomButton
            title="Appointments"
            variant="outline"
            size="md"
            onPress={() => onSwitchTab('Appointments')}
            style={{ flex: 1 }}
          />
          <CustomButton
            title="Register Salon"
            variant="outline"
            size="md"
            onPress={() => navigation.navigate('OwnerRegisterSalon')}
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>

      {/* Salon Switcher Modal */}
      <Modal
        visible={salonPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSalonPickerOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={[TYPOGRAPHY.h2, { marginBottom: 12 }]}>Select Your Shop</Text>
            {salons.map((s) => {
              const active = s.id === salon.id;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => {
                    setActiveOwnerSalonId(s.id);
                    setSalonPickerOpen(false);
                  }}
                  style={[styles.pickerRow, active && styles.pickerRowActive]}
                >
                  <Text style={styles.pickerName}>{s.name}</Text>
                  {active ? (
                    <Ionicons name="checkmark" size={18} color={COLORS.accentLight} />
                  ) : null}
                </Pressable>
              );
            })}
            <CustomButton
              title="Register New Salon"
              size="md"
              onPress={() => {
                setSalonPickerOpen(false);
                navigation.navigate('OwnerRegisterSalon');
              }}
              style={{ marginTop: 12 }}
            />
          </View>
        </View>
      </Modal>

      {/* Shop Counter QR Kiosk Modal */}
      <Modal
        visible={qrModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setQrModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.deskEyebrow}>ZERO-EFFORT OFFLINE CHECK-IN</Text>
            <Text style={[TYPOGRAPHY.h2, { marginTop: 4 }]}>{salon.name}</Text>
            <Text style={[TYPOGRAPHY.bodySmall, { marginTop: 6, marginBottom: 16 }]}>
              Print or display this QR on your mirror/desk. Walk-in guests scan it in 2 seconds without downloading the app—auto-updating your live wait count.
            </Text>

            <View style={styles.qrFrame}>
              <Ionicons name="qr-code" size={112} color={COLORS.ivoryOnDark} />
              <Text style={styles.qrCodeLabel}>SCAN FOR LIVE TOKEN</Text>
            </View>

            {qrToast ? <Text style={styles.qrToast}>{qrToast}</Text> : null}

            <CustomButton
              title="Test Walk-In QR Self Check-In"
              size="md"
              onPress={() => {
                const entry = addWalkInCustomer(salon.id, {
                  customerName: 'QR Walk-In Guest',
                  serviceName: salon.services[0]?.name || 'Haircut',
                  durationMinutes: salon.avgServiceDuration || 25,
                });
                setQrToast(`Issued ${entry.tokenNumber} automatically!`);
              }}
            />
            <CustomButton
              title="Close"
              variant="ghost"
              size="sm"
              onPress={() => setQrModalOpen(false)}
              style={{ marginTop: 6 }}
            />
          </View>
        </View>
      </Modal>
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
    paddingBottom: SPACING.xxl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  greetingCol: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  greetingEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.champagne,
    marginBottom: 2,
  },
  greeting: {
    ...TYPOGRAPHY.h1,
    fontSize: 24,
  },
  salonSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  subText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerSwitchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  customerSwitchText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accentLight,
  },
  customerPreviewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(15, 22, 38, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.30)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: 11,
    marginBottom: SPACING.base,
  },
  liveDot: {
    width: 9,
    height: 9,
    borderRadius: 99,
  },
  previewBannerText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  previewHighlight: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  previewSubText: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  walkInDeskCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    ...SHADOWS.card,
  },
  deskEyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.champagne,
  },
  deskTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 19,
    marginTop: 3,
  },
  deskSub: {
    ...TYPOGRAPHY.caption,
    fontSize: 12.5,
    marginTop: 3,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  presetLevelRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.base,
  },
  levelPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  levelDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    marginBottom: 4,
  },
  levelTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  levelHint: {
    fontSize: 10.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    marginBottom: SPACING.md + 2,
  },
  stepBtnMinus: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: 50,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  stepBtnLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  stepReadout: {
    minWidth: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepReadoutNum: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  stepReadoutLbl: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  stepBtnPlus: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: 50,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.accent,
    borderWidth: 1,
    borderColor: COLORS.accentBright,
  },
  stepBtnPlusLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ivoryOnDark,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.base,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  presetChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  presetChipDur: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.champagne,
  },
  deskActionRow: {
    flexDirection: 'row',
    gap: SPACING.sm + 2,
  },
  pressed: {
    opacity: 0.8,
  },
  qrBannerCard: {
    marginTop: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: 'rgba(226, 196, 141, 0.08)',
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.26)',
  },
  qrIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(226, 196, 141, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 15.5,
    color: COLORS.champagne,
  },
  qrSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 17,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: SPACING.sm + 2,
    marginTop: SPACING.base,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kpiNum: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
  },
  kpiLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 11.5,
    marginTop: 2,
  },
  chairsCard: {
    marginTop: SPACING.base,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 15.5,
  },
  chairsSub: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  chairsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chairChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    minWidth: '47%',
    flexGrow: 1,
  },
  chairActive: {
    backgroundColor: 'rgba(34, 197, 94, 0.08)',
    borderColor: 'rgba(34, 197, 94, 0.28)',
  },
  chairBreak: {
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderColor: 'rgba(245, 158, 11, 0.28)',
  },
  chairDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  chairName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  chairState: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  statusCard: {
    marginTop: SPACING.base,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  toggleLabel: {
    ...TYPOGRAPHY.bodyMedium,
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    maxWidth: 380,
    width: '100%',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: 4,
  },
  pickerRowActive: {
    backgroundColor: COLORS.surfaceSecondary,
  },
  pickerName: {
    ...TYPOGRAPHY.bodyMedium,
  },
  qrFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.md,
  },
  qrCodeLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.champagne,
    marginTop: SPACING.sm,
  },
  qrToast: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.success,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
});
