import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import AmbientBackdrop from '../../components/AmbientBackdrop';
import CustomButton from '../../components/CustomButton';
import Header from '../../components/Header';
import MobileModal from '../../components/MobileModal';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';
import { formatClockAfterMinutes, formatDurationLabel } from '../../utils/queueEngine';

const STEP_NODES = [0, 1, 2, 3, 4];
const RING_SIZE = 204;
const STROKE_WIDTH = 10;
const RING_RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * Frame 13 — Senior-grade Live Queue Tracker with true SVG vector ring gauge
 * and glowing 5-node progression timeline.
 */
export default function LiveQueueScreen({ navigation, route }) {
  const { entryId, salonId } = route.params || {};
  const {
    salons,
    queueEntries,
    getEntryTurnDetails,
    cancelQueueEntry,
    setAppMode,
  } = useSalonData();

  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const entry = queueEntries.find((q) => q.id === entryId);
  const salon = salons.find((s) => s.id === (entry?.salonId || salonId));

  if (!entry || !salon) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <AmbientBackdrop variant="subtle" />
        <View style={[styles.pad, { zIndex: 2 }]}>
          <Header title="Live Queue" onBack={() => navigation.goBack()} />
          <View style={styles.emptyCard}>
            <Text style={TYPOGRAPHY.h2}>Queue Entry Closed</Text>
            <CustomButton
              title="Back to Home"
              onPress={() => navigation.popToTop()}
              style={{ marginTop: 20, width: '100%' }}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const turnDetails = getEntryTurnDetails(entry);
  const aheadCount = turnDetails.aheadCount;
  const estWait = turnDetails.estimatedWaitMinutes;
  const isServing = entry.status === 'serving';
  const isCompleted = entry.status === 'completed';
  const isCancelled = entry.status === 'cancelled';

  const progress = isServing || isCompleted ? 1 : Math.max(0.28, 1 - aheadCount * 0.16);
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const activeNodeCount = isServing || isCompleted ? 5 : Math.max(2, 5 - aheadCount);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AmbientBackdrop variant="subtle" />
      <View style={[styles.pad, { zIndex: 2 }]}>
        <Header title="Live Queue" onBack={() => navigation.goBack()} />

        <View style={styles.centerStage}>
          <View style={styles.ringWrap}>
            <Svg width={RING_SIZE} height={RING_SIZE}>
              <Defs>
                <SvgGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor="#60A5FA" />
                  <Stop offset="0.5" stopColor="#3B82F6" />
                  <Stop offset="1" stopColor="#1D4ED8" />
                </SvgGradient>
              </Defs>
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth={STROKE_WIDTH}
                fill="rgba(16, 23, 39, 0.55)"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                stroke="url(#ringGrad)"
                strokeWidth={STROKE_WIDTH}
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
                transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
              />
            </Svg>

            <View style={styles.ringCenterText}>
              <Text style={styles.tokenCode}>{entry.tokenNumber}</Text>
              <Text style={styles.tokenSub}>Your Token</Text>
            </View>
          </View>

          <Text style={styles.aheadText}>
            {isServing
              ? 'It is your turn now!'
              : isCancelled
              ? 'Queue Entry Cancelled'
              : `${aheadCount} ${aheadCount === 1 ? 'customer' : 'customers'} ahead of you`}
          </Text>

          {!isCancelled && !isCompleted ? (
            <View style={styles.waitBlock}>
              <Text style={styles.waitCaption}>Est. Wait Time</Text>
              <Text style={styles.waitValue}>
                {isServing
                  ? 'Now'
                  : `~ ${formatDurationLabel(estWait)} (${turnDetails.expectedTurnClock})`}
              </Text>
            </View>
          ) : null}

          <View style={styles.timelineRow}>
            {STEP_NODES.map((node, idx) => {
              const filled = idx < activeNodeCount;
              return (
                <React.Fragment key={node}>
                  <View
                    style={[
                      styles.timelineDot,
                      filled ? styles.timelineDotActive : styles.timelineDotIdle,
                    ]}
                  />
                  {idx < STEP_NODES.length - 1 ? (
                    <View
                      style={[
                        styles.timelineLine,
                        idx < activeNodeCount - 1 && styles.timelineLineActive,
                      ]}
                    />
                  ) : null}
                </React.Fragment>
              );
            })}
          </View>

          <View style={styles.leavePill}>
            <Text style={styles.leavePillText}>
              {isServing
                ? 'Your chair is ready — head in now!'
                : isCancelled || isCompleted
                ? `${salon.name} • ${entry.serviceSummary}`
                : turnDetails.leaveHomeInMinutes === 0 || aheadCount <= 1
                ? 'Head to salon now — your turn is next!'
                : `Leave home around ${formatClockAfterMinutes(turnDetails.leaveHomeInMinutes)} (in ~${formatDurationLabel(turnDetails.leaveHomeInMinutes)})`}
            </Text>
          </View>
        </View>

        <View style={styles.bottomActions}>
          {!isCancelled && !isCompleted ? (
            <>
              <CustomButton
                title="View Salon Details"
                variant="secondary"
                onPress={() =>
                  navigation.navigate('SalonDetails', { salonId: salon.id })
                }
              />
              <CustomButton
                title="Cancel Queue"
                variant="outline"
                onPress={() => setConfirmCancelOpen(true)}
              />
            </>
          ) : (
            <CustomButton
              title="Back to Home"
              onPress={() => navigation.popToTop()}
            />
          )}
        </View>
      </View>

      <MobileModal
        visible={confirmCancelOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmCancelOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={TYPOGRAPHY.h2}>Cancel Queue?</Text>
            <Text style={[TYPOGRAPHY.bodySmall, { marginTop: 8, marginBottom: 20 }]}>
              Your token {entry.tokenNumber} at {salon.name} will be released.
            </Text>
            <View style={{ gap: 10 }}>
              <CustomButton
                title="Yes, Cancel Queue"
                onPress={() => {
                  cancelQueueEntry(entry.id);
                  setConfirmCancelOpen(false);
                }}
              />
              <CustomButton
                title="Keep Spot"
                variant="secondary"
                onPress={() => setConfirmCancelOpen(false)}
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
  pad: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    justifyContent: 'space-between',
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ringCenterText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenCode: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: 1,
  },
  tokenSub: {
    ...TYPOGRAPHY.caption,
    marginTop: 4,
  },
  aheadText: {
    ...TYPOGRAPHY.h3,
    marginTop: SPACING.xl,
    textAlign: 'center',
  },
  waitBlock: {
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  waitCaption: {
    ...TYPOGRAPHY.caption,
  },
  waitValue: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '86%',
    marginTop: SPACING.xl,
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 99,
  },
  timelineDotActive: {
    backgroundColor: COLORS.accentBright,
    ...SHADOWS.glow,
  },
  timelineDotIdle: {
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
  },
  timelineLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.border,
  },
  timelineLineActive: {
    backgroundColor: COLORS.accent,
  },
  leavePill: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.base,
    paddingVertical: 10,
  },
  leavePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accentLight,
    textAlign: 'center',
  },
  bottomActions: {
    gap: SPACING.sm + 2,
  },
  emptyCard: {
    marginTop: SPACING.xxl,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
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
});
