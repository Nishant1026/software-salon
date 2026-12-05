import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BookingCard from '../../components/BookingCard';
import CustomButton from '../../components/CustomButton';
import EmptyState from '../../components/EmptyState';
import { BackButton } from '../../components/Header';
import MobileModal from '../../components/MobileModal';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';
import { SALON_IMAGES, TIME_SLOTS } from '../../data/mockSalons';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const RESCHEDULE_DATES = ['Today', 'Tomorrow', 'Sat, 6 Dec', 'Sun, 7 Dec'];

export default function BookingsScreen({ navigation, onSwitchTab, onScroll }) {
  const {
    salons,
    bookings,
    activeUserQueueEntry,
    getQueueAheadCount,
    getEstimatedWaitForEntry,
    cancelBooking,
    rescheduleBooking,
  } = useSalonData();

  const [activeTab, setActiveTab] = useState('upcoming');
  const [detailBooking, setDetailBooking] = useState(null);
  const [directionsSalon, setDirectionsSalon] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('Tomorrow');
  const [newTime, setNewTime] = useState(TIME_SLOTS[3]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (activeTab === 'upcoming') {
        return b.status === 'upcoming' || b.status === 'confirmed';
      }
      return b.status === activeTab;
    });
  }, [bookings, activeTab]);

  const activeQueueSalon = activeUserQueueEntry
    ? salons.find((s) => s.id === activeUserQueueEntry.salonId)
    : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <BackButton
          onPress={() => (navigation?.goBack ? navigation.goBack() : onSwitchTab?.('Home'))}
          style={styles.backBtn}
        />
        <View style={styles.headerTextCol}>
          <Text style={TYPOGRAPHY.label}>SCHEDULE & QUEUE</Text>
          <Text style={styles.title}>My Bookings</Text>
        </View>
      </View>

      <View style={styles.tabsBar}>
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {activeTab === 'upcoming' && activeUserQueueEntry && activeQueueSalon ? (
          <Pressable
            onPress={() =>
              navigation.navigate('LiveQueue', {
                entryId: activeUserQueueEntry.id,
                salonId: activeUserQueueEntry.salonId,
              })
            }
            style={styles.queueCard}
          >
            <View style={styles.queueLeft}>
              <Text style={styles.queueEyebrow}>LIVE QUEUE TOKEN</Text>
              <Text style={styles.queueToken}>
                {activeUserQueueEntry.tokenNumber} • {activeQueueSalon.name}
              </Text>
              <Text style={styles.queueMeta}>
                {activeUserQueueEntry.status === 'serving'
                  ? 'Serving now'
                  : `${getQueueAheadCount(activeUserQueueEntry)} ahead • Est. ~${getEstimatedWaitForEntry(activeUserQueueEntry)} min`}
              </Text>
            </View>
            <View style={styles.trackPill}>
              <Text style={styles.trackPillText}>Track</Text>
            </View>
          </Pressable>
        ) : null}

        {filteredBookings.length === 0 ? (
          <EmptyState
            iconName="calendar-outline"
            title={`No ${activeTab} bookings`}
            description="Explore salons nearby to book an appointment or join a live queue."
            actionTitle="Explore Salons"
            onAction={() => onSwitchTab('Explore')}
          />
        ) : (
          filteredBookings.map((booking) => {
            const salon = salons.find((s) => s.id === booking.salonId);
            return (
              <BookingCard
                key={booking.id}
                booking={booking}
                salonImage={salon?.coverImage || SALON_IMAGES.urban}
                onViewDetails={() => setDetailBooking(booking)}
                onDirections={() =>
                  setDirectionsSalon(salon || { name: booking.salonName, address: 'Bengaluru', distanceKm: 1.2 })
                }
                onReschedule={() => {
                  setRescheduleTarget(booking);
                  setNewDate(RESCHEDULE_DATES[1]);
                  setNewTime(TIME_SLOTS[3]);
                }}
                onCancel={() => cancelBooking(booking.id)}
                onBookAgain={() =>
                  navigation.navigate('ServiceSelection', {
                    salonId: booking.salonId,
                    initialMode: 'appointment',
                    preselectedServiceIds: booking.serviceIds || [],
                  })
                }
              />
            );
          })
        )}
      </ScrollView>

      {/* Booking Details Modal */}
      <MobileModal
        visible={Boolean(detailBooking)}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailBooking(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={TYPOGRAPHY.h2}>Booking Details</Text>
              <Pressable onPress={() => setDetailBooking(null)} hitSlop={10}>
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </Pressable>
            </View>
            {detailBooking ? (
              <View style={styles.detailList}>
                <Text style={styles.detailRow}>ID: {detailBooking.id}</Text>
                <Text style={styles.detailRow}>Salon: {detailBooking.salonName}</Text>
                <Text style={styles.detailRow}>Services: {detailBooking.serviceSummary}</Text>
                <Text style={styles.detailRow}>Stylist: {detailBooking.staffName}</Text>
                <Text style={styles.detailRow}>
                  Schedule: {detailBooking.date} at {detailBooking.time}
                </Text>
                <Text style={styles.detailRow}>
                  Total: ₹{detailBooking.totalPrice} ({detailBooking.totalDuration} min)
                </Text>
                <Text style={styles.detailRow}>
                  Status: {detailBooking.status.toUpperCase()}
                </Text>
              </View>
            ) : null}
            <CustomButton
              title="Close"
              variant="secondary"
              size="md"
              onPress={() => setDetailBooking(null)}
            />
          </View>
        </View>
      </MobileModal>

      {/* Reschedule Modal */}
      <MobileModal
        visible={Boolean(rescheduleTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setRescheduleTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={TYPOGRAPHY.h2}>Reschedule Visit</Text>
            <Text style={[TYPOGRAPHY.caption, { marginTop: 4, marginBottom: 14 }]}>
              {rescheduleTarget?.salonName} • {rescheduleTarget?.id}
            </Text>

            <Text style={styles.modalLabel}>DATE</Text>
            <View style={styles.modalChips}>
              {RESCHEDULE_DATES.map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setNewDate(d)}
                  style={[styles.mChip, newDate === d && styles.mChipActive]}
                >
                  <Text style={[styles.mChipText, newDate === d && styles.mChipTextActive]}>
                    {d}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.modalLabel}>TIME</Text>
            <View style={styles.modalChips}>
              {TIME_SLOTS.slice(0, 6).map((t) => (
                <Pressable
                  key={t}
                  onPress={() => setNewTime(t)}
                  style={[styles.mChip, newTime === t && styles.mChipActive]}
                >
                  <Text style={[styles.mChipText, newTime === t && styles.mChipTextActive]}>
                    {t}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={{ gap: 10, marginTop: 18 }}>
              <CustomButton
                title="Confirm New Time"
                size="md"
                onPress={() => {
                  rescheduleBooking(rescheduleTarget.id, newDate, newTime);
                  setRescheduleTarget(null);
                }}
              />
              <CustomButton
                title="Cancel"
                variant="ghost"
                size="sm"
                onPress={() => setRescheduleTarget(null)}
              />
            </View>
          </View>
        </View>
      </MobileModal>

      {/* Directions Modal */}
      <MobileModal
        visible={Boolean(directionsSalon)}
        transparent
        animationType="fade"
        onRequestClose={() => setDirectionsSalon(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={TYPOGRAPHY.h2}>Directions Preview</Text>
            <Text style={[TYPOGRAPHY.bodyMedium, { marginTop: 10 }]}>
              {directionsSalon?.name}
            </Text>
            <Text style={[TYPOGRAPHY.bodySmall, { marginTop: 4 }]}>
              {directionsSalon?.address}
            </Text>
            <Text style={[TYPOGRAPHY.caption, { marginTop: 8, marginBottom: 16 }]}>
              Estimated distance: {directionsSalon?.distanceKm} km from your selected area.
            </Text>
            <CustomButton
              title="Done"
              variant="secondary"
              size="md"
              onPress={() => setDirectionsSalon(null)}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  backBtn: {
    marginRight: SPACING.sm + 2,
  },
  headerTextCol: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.h1,
    fontSize: 26,
    marginTop: 2,
  },
  tabsBar: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.lg,
    padding: 4,
    gap: 4,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  tabPillActive: {
    backgroundColor: COLORS.accent,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.darkTextOnGold,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.base,
    paddingBottom: 96,
  },
  queueCard: {
    backgroundColor: COLORS.lightBlack,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    ...SHADOWS.card,
  },
  queueLeft: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  queueEyebrow: {
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: '700',
    color: COLORS.accent,
  },
  queueToken: {
    ...TYPOGRAPHY.h3,
    fontSize: 15,
    color: COLORS.ivoryOnDark,
    marginTop: 2,
  },
  queueMeta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.lightBlackMutedText,
    marginTop: 2,
  },
  trackPill: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  trackPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.lightBlack,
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
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  detailList: {
    gap: 8,
    marginBottom: SPACING.lg,
  },
  detailRow: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
  },
  modalLabel: {
    ...TYPOGRAPHY.label,
    fontSize: 10,
    marginTop: 8,
    marginBottom: 8,
  },
  modalChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  mChip: {
    backgroundColor: COLORS.surfaceSecondary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  mChipActive: {
    backgroundColor: COLORS.accent,
  },
  mChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  mChipTextActive: {
    color: COLORS.darkTextOnGold,
    fontWeight: '700',
  },
});
