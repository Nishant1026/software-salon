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
import CustomInput from '../../components/CustomInput';
import EmptyState from '../../components/EmptyState';
import Header from '../../components/Header';
import MobileModal from '../../components/MobileModal';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

/**
 * Frame 19 — Queue Management matching Midnight Navy wireframe.
 */
export default function OwnerQueueScreen({ navigation }) {
  const {
    salons,
    queueEntries,
    activeOwnerSalonId,
    callNextCustomer,
    startQueueService,
    completeQueueService,
    cancelQueueEntry,
    addWalkInCustomer,
  } = useSalonData();

  const salon = salons.find((s) => s.id === activeOwnerSalonId) || salons[0];

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState(
    salon.services[0]?.id || ''
  );

  const activeQueue = useMemo(
    () =>
      queueEntries.filter(
        (q) =>
          q.salonId === salon.id &&
          (q.status === 'serving' || q.status === 'waiting')
      ),
    [queueEntries, salon.id]
  );

  const waitingCount = activeQueue.filter((q) => q.status === 'waiting').length;

  function handleAddWalkIn() {
    const service =
      salon.services.find((s) => s.id === selectedServiceId) || salon.services[0];
    addWalkInCustomer(salon.id, {
      customerName: guestName || 'Walk-In Guest',
      serviceName: service?.name || 'Haircut',
      durationMinutes: service?.duration || 25,
    });
    setGuestName('');
    setWalkInOpen(false);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.headerPad}>
        <Header
          title="Queue Management"
          subtitle={salon.name}
          onBack={navigation?.goBack}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {activeQueue.length === 0 ? (
          <EmptyState
            iconName="people-outline"
            title="Queue is clear"
            description="Add a walk-in guest or wait for customers to join."
          />
        ) : (
          activeQueue.map((entry) => {
            const isServing = entry.status === 'serving';
            return (
              <View
                key={entry.id}
                style={[styles.entryCard, isServing && styles.entryCardServing]}
              >
                <View style={styles.entryRow}>
                  <View style={styles.leftRow}>
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: isServing
                            ? COLORS.success
                            : COLORS.textSecondary,
                        },
                      ]}
                    />
                    <View>
                      <Text style={styles.tokenText}>{entry.tokenNumber}</Text>
                      <Text style={styles.subMeta}>
                        {entry.customerName} • {entry.serviceSummary}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.stateLabel,
                      isServing && { color: COLORS.success, fontWeight: '700' },
                    ]}
                  >
                    {isServing ? 'Serving' : 'Waiting'}
                  </Text>
                </View>

                <View style={styles.entryActions}>
                  {!isServing ? (
                    <CustomButton
                      title="Start"
                      size="sm"
                      variant="secondary"
                      onPress={() => startQueueService(salon.id, entry.id)}
                    />
                  ) : null}
                  <CustomButton
                    title="Complete"
                    size="sm"
                    variant="primary"
                    onPress={() => completeQueueService(salon.id, entry.id)}
                  />
                  <CustomButton
                    title="Cancel"
                    size="sm"
                    variant="ghost"
                    textStyle={{ color: COLORS.error }}
                    onPress={() => cancelQueueEntry(entry.id)}
                  />
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <View style={styles.bottomActions}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <CustomButton
            title="Call Next"
            disabled={waitingCount === 0}
            onPress={() => callNextCustomer(salon.id)}
            style={{ flex: 1 }}
          />
          <CustomButton
            title="+1 Quick Walk-In"
            variant="secondary"
            onPress={() =>
              addWalkInCustomer(salon.id, {
                serviceName: salon.services[0]?.name || 'Haircut',
                durationMinutes: salon.avgServiceDuration || 25,
              })
            }
            style={{ flex: 1 }}
          />
        </View>
        <CustomButton
          title="Add Walk-In With Service"
          variant="outline"
          size="md"
          onPress={() => {
            setSelectedServiceId(salon.services[0]?.id || '');
            setWalkInOpen(true);
          }}
        />
      </View>

      <MobileModal
        visible={walkInOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setWalkInOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={[TYPOGRAPHY.h2, { marginBottom: 12 }]}>
              Add Walk-In Customer
            </Text>
            <CustomInput
              label="Guest Name"
              value={guestName}
              onChangeText={setGuestName}
              placeholder="e.g., Rahul Sharma"
              autoCapitalize="words"
            />
            <Text style={styles.selectLbl}>QUICK SERVICE PICK (NAME OPTIONAL)</Text>
            <View style={styles.srvChips}>
              {salon.services.map((srv) => {
                const active = srv.id === selectedServiceId;
                return (
                  <Pressable
                    key={srv.id}
                    onPress={() => setSelectedServiceId(srv.id)}
                    style={[styles.srvChip, active && styles.srvChipActive]}
                  >
                    <Text
                      style={[
                        styles.srvChipText,
                        active && styles.srvChipTextActive,
                      ]}
                    >
                      {srv.name} (₹{srv.price})
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ gap: 10, marginTop: 14 }}>
              <CustomButton title="Issue Token" size="md" onPress={handleAddWalkIn} />
              <CustomButton
                title="Cancel"
                variant="ghost"
                size="sm"
                onPress={() => setWalkInOpen(false)}
              />
            </View>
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
  headerPad: {
    paddingHorizontal: SPACING.lg,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xl,
  },
  entryCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  entryCardServing: {
    borderColor: COLORS.success,
    backgroundColor: 'rgba(34, 197, 94, 0.08)',
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
  },
  tokenText: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
  },
  subMeta: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  stateLabel: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  entryActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: SPACING.md,
    paddingTop: SPACING.sm + 2,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bottomActions: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.sm + 2,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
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
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectLbl: {
    ...TYPOGRAPHY.label,
    fontSize: 10,
    marginBottom: 8,
  },
  srvChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  srvChip: {
    backgroundColor: COLORS.surfaceSecondary,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  srvChipActive: {
    backgroundColor: COLORS.accent,
  },
  srvChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  srvChipTextActive: {
    color: COLORS.ivoryOnDark,
  },
});
