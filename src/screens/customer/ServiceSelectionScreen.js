import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomButton from '../../components/CustomButton';
import Header from '../../components/Header';
import ServiceCard from '../../components/ServiceCard';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';
import { TIME_SLOTS } from '../../data/mockSalons';

function buildUpcomingDates() {
  const labels = [];
  const base = new Date();
  for (let i = 0; i < 4; i += 1) {
    if (i === 0) {
      labels.push('Today');
    } else if (i === 1) {
      labels.push('Tomorrow');
    } else {
      const d = new Date(base.getTime() + i * 86400000);
      labels.push(
        d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      );
    }
  }
  return labels;
}

const DATES = buildUpcomingDates();

/**
 * Frame 11 — Select Services with bottom "Total: ₹200 | Next" bar
 * and clean step 2 for Stylist, Date & Time confirmation.
 */
export default function ServiceSelectionScreen({ navigation, route }) {
  const {
    salonId,
    initialMode = 'appointment',
    preselectedServiceIds = [],
  } = route.params || {};

  const {
    salons,
    createAppointment,
    joinQueue,
    getBookingConflict,
  } = useSalonData();
  const salon = salons.find((s) => s.id === salonId) || salons[0];

  const [step, setStep] = useState(1); // 1: Select Services, 2: Stylist & Time Slot
  const [mode, setMode] = useState(initialMode);
  const [selectedIds, setSelectedIds] = useState(
    preselectedServiceIds.length > 0
      ? preselectedServiceIds
      : salon?.services[0]
      ? [salon.services[0].id]
      : []
  );
  const [selectedStaff, setSelectedStaff] = useState('Any Available Stylist');
  const [selectedDate, setSelectedDate] = useState(DATES[0]);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[0]);

  const selectedServices = useMemo(
    () => (salon?.services || []).filter((s) => selectedIds.includes(s.id)),
    [salon, selectedIds]
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.duration, 0),
    [selectedServices]
  );

  function toggleService(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const slotConflict = useMemo(
    () =>
      mode === 'appointment'
        ? getBookingConflict({
            salonId: salon?.id,
            date: selectedDate,
            time: selectedTime,
          })
        : null,
    [mode, getBookingConflict, salon?.id, selectedDate, selectedTime]
  );

  function handleConfirm() {
    if (selectedServices.length === 0) return;

    if (mode === 'queue') {
      const entry = joinQueue({
        salonId: salon.id,
        selectedServices,
        staffName: selectedStaff,
        replaceExisting: true,
      });
      if (!entry) return;
      navigation.replace('LiveQueue', {
        entryId: entry.id,
        salonId: salon.id,
      });
    } else {
      if (slotConflict) return;
      const booking = createAppointment({
        salonId: salon.id,
        selectedServices,
        staffName: selectedStaff,
        date: selectedDate,
        time: selectedTime,
      });
      navigation.replace('BookingConfirmation', {
        bookingId: booking.id,
      });
    }
  }

  if (!salon) return null;

  const canQueue = salon.isOpen && !salon.isQueuePaused;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.headerPad}>
        <Header
          title={step === 1 ? 'Select Services' : 'Choose Time & Staff'}
          onBack={() => {
            if (step === 2) {
              setStep(1);
            } else {
              navigation.goBack();
            }
          }}
        />
      </View>

      {step === 1 ? (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {salon.services.map((srv, idx) => (
              <ServiceCard
                key={srv.id}
                service={srv}
                selected={selectedIds.includes(srv.id)}
                thumbnail={salon.gallery[idx % salon.gallery.length]}
                onPress={() => toggleService(srv.id)}
              />
            ))}
          </ScrollView>

          <View style={styles.bottomSplitBar}>
            <View>
              <Text style={styles.totalLabel}>Total: ₹{totalPrice}</Text>
              <Text style={styles.totalSub}>{totalDuration} min</Text>
            </View>
            <CustomButton
              title={mode === 'queue' ? 'Join Queue' : 'Next'}
              size="md"
              disabled={selectedServices.length === 0}
              onPress={() => {
                if (mode === 'queue') {
                  handleConfirm();
                } else {
                  setStep(2);
                }
              }}
              style={{ minWidth: 130 }}
            />
          </View>
        </>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.modeRow}>
              <Pressable
                onPress={() => setMode('appointment')}
                style={[
                  styles.modePill,
                  mode === 'appointment' && styles.modePillActive,
                ]}
              >
                <Text
                  style={[
                    styles.modeText,
                    mode === 'appointment' && styles.modeTextActive,
                  ]}
                >
                  Appointment
                </Text>
              </Pressable>
              <Pressable
                onPress={() => canQueue && setMode('queue')}
                style={[
                  styles.modePill,
                  mode === 'queue' && styles.modePillActive,
                ]}
              >
                <Text
                  style={[
                    styles.modeText,
                    mode === 'queue' && styles.modeTextActive,
                  ]}
                >
                  {canQueue ? 'Live Queue' : 'Queue Paused'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.sectionLabel}>PREFERRED STYLIST</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {[
                'Any Available Stylist',
                ...salon.staff.filter((s) => s.available).map((s) => s.name),
              ].map((name) => {
                const active = selectedStaff === name;
                return (
                  <Pressable
                    key={name}
                    onPress={() => setSelectedStaff(name)}
                    style={[styles.choiceChip, active && styles.choiceChipActive]}
                  >
                    <Text
                      style={[
                        styles.choiceText,
                        active && styles.choiceTextActive,
                      ]}
                    >
                      {name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionLabel}>SELECT DATE</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {DATES.map((d) => {
                const active = selectedDate === d;
                return (
                  <Pressable
                    key={d}
                    onPress={() => setSelectedDate(d)}
                    style={[styles.choiceChip, active && styles.choiceChipActive]}
                  >
                    <Text
                      style={[
                        styles.choiceText,
                        active && styles.choiceTextActive,
                      ]}
                    >
                      {d}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionLabel}>AVAILABLE SLOTS</Text>
            <View style={styles.slotsGrid}>
              {TIME_SLOTS.map((slot) => {
                const active = selectedTime === slot;
                const taken = Boolean(
                  getBookingConflict({
                    salonId: salon.id,
                    date: selectedDate,
                    time: slot,
                  })
                );
                return (
                  <Pressable
                    key={slot}
                    disabled={taken}
                    onPress={() => setSelectedTime(slot)}
                    style={[
                      styles.slotPill,
                      active && styles.slotPillActive,
                      taken && { opacity: 0.35 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.slotText,
                        active && styles.slotTextActive,
                      ]}
                    >
                      {taken ? `${slot} (Booked)` : slot}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.bottomSplitBar}>
            <View>
              <Text style={styles.totalLabel}>Total: ₹{totalPrice}</Text>
              <Text style={styles.totalSub}>{totalDuration} min</Text>
            </View>
            <CustomButton
              title={slotConflict ? 'Slot Already Booked' : 'Confirm Booking'}
              size="md"
              disabled={Boolean(slotConflict)}
              onPress={handleConfirm}
              style={{ minWidth: 160 }}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerPad: {
    paddingHorizontal: SPACING.lg,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
  bottomSplitBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  totalLabel: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
  },
  totalSub: {
    ...TYPOGRAPHY.caption,
  },
  modeRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.pill,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modePill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
  },
  modePillActive: {
    backgroundColor: COLORS.accent,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modeTextActive: {
    color: COLORS.ivoryOnDark,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    fontSize: 10.5,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  chipsRow: {
    gap: SPACING.sm,
  },
  choiceChip: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.base,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  choiceChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  choiceText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  choiceTextActive: {
    color: COLORS.ivoryOnDark,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  slotPill: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  slotPillActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  slotText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  slotTextActive: {
    color: COLORS.ivoryOnDark,
  },
});
