import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomButton from '../../components/CustomButton';
import EmptyState from '../../components/EmptyState';
import { BackButton } from '../../components/Header';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function OwnerAppointmentsScreen({ navigation, onScroll }) {
  const { salons, bookings, activeOwnerSalonId, updateBookingStatus, setAppMode } =
    useSalonData();
  const [activeTab, setActiveTab] = useState('upcoming');

  const salon = salons.find((s) => s.id === activeOwnerSalonId) || salons[0];

  const filtered = useMemo(() => {
    return bookings
      .filter((b) => b.salonId === salon.id)
      .filter((b) => {
        if (activeTab === 'upcoming') {
          return b.status === 'upcoming' || b.status === 'confirmed';
        }
        return b.status === activeTab;
      });
  }, [bookings, salon.id, activeTab]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <BackButton
          onPress={() => (navigation?.goBack ? navigation.goBack() : setAppMode('customer'))}
          style={styles.backBtn}
        />
        <View style={styles.headerTextCol}>
          <Text style={TYPOGRAPHY.label}>{salon.name}</Text>
          <Text style={styles.title}>Appointments</Text>
        </View>
      </View>

      <View style={styles.tabsRow}>
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <Pressable
              key={t.id}
              onPress={() => setActiveTab(t.id)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {t.label}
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
        {filtered.length === 0 ? (
          <EmptyState
            iconName="calendar-outline"
            title={`No ${activeTab} appointments`}
            description="Customer bookings for this salon appear here."
          />
        ) : (
          filtered.map((booking) => (
            <View key={booking.id} style={styles.card}>
              <View style={styles.topRow}>
                <View>
                  <Text style={styles.customerName}>{booking.customerName}</Text>
                  <Text style={styles.metaText}>
                    {booking.date} • {booking.time} • {booking.id}
                  </Text>
                </View>
                <Text style={styles.price}>₹{booking.totalPrice}</Text>
              </View>

              <Text style={styles.serviceText}>
                {booking.serviceSummary} ({booking.staffName})
              </Text>

              {activeTab === 'upcoming' ? (
                <View style={styles.actionsRow}>
                  {booking.status === 'upcoming' ? (
                    <CustomButton
                      title="Confirm"
                      size="sm"
                      variant="secondary"
                      onPress={() => updateBookingStatus(booking.id, 'confirmed')}
                    />
                  ) : null}
                  <CustomButton
                    title="Complete"
                    size="sm"
                    variant="primary"
                    onPress={() => updateBookingStatus(booking.id, 'completed')}
                  />
                  <CustomButton
                    title="Cancel"
                    size="sm"
                    variant="ghost"
                    textStyle={{ color: COLORS.error }}
                    onPress={() => updateBookingStatus(booking.id, 'cancelled')}
                  />
                </View>
              ) : null}
            </View>
          ))
        )}
      </ScrollView>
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
    fontSize: 24,
    marginTop: 2,
  },
  tabsRow: {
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
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.subtle,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  customerName: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
  },
  metaText: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  price: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
  },
  serviceText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: SPACING.md,
    paddingTop: SPACING.sm + 2,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
