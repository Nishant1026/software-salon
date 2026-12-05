import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { formatDurationLabel } from '../utils/queueEngine';
import CustomButton from './CustomButton';

export default function QueueStatusCard({
  waitingCount = 0,
  offlineWaitingCount = 0,
  onlineWaitingCount = 0,
  lastUpdated = 'Just now',
  servingCount = 0,
  estimatedWaitMinutes = 0,
  expectedTurnClock = '',
  leaveHomeInMinutes = 0,
  isOpen = true,
  isQueuePaused = false,
  activeToken = null,
  aheadCount = 0,
  alternativeInfo = null,
  onSelectAlternative,
  onReportCrowd,
  onJoinQueue,
  onBookAppointment,
  onViewToken,
  onCancelQueue,
}) {
  const canJoinQueue = isOpen && !isQueuePaused;

  if (activeToken) {
    return (
      <View style={[styles.card, styles.joinedCard]}>
        <View style={styles.headerRow}>
          <Text style={styles.eyebrow}>LIVE QUEUE STATUS</Text>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>IN QUEUE</Text>
          </View>
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCol}>
            <Text style={[styles.metricNum, { color: COLORS.accentLight }]}>
              {activeToken.tokenNumber}
            </Text>
            <Text style={styles.metricLbl}>Token</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricCol}>
            <Text style={styles.metricNum}>
              {activeToken.status === 'serving' ? '0' : aheadCount}
            </Text>
            <Text style={styles.metricLbl}>Ahead</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricCol}>
            <Text style={styles.metricNum}>
              {activeToken.status === 'serving'
                ? 'Now'
                : `~${formatDurationLabel(estimatedWaitMinutes)}`}
            </Text>
            <Text style={styles.metricLbl}>
              {expectedTurnClock ? `Turn ${expectedTurnClock}` : 'Est. Wait'}
            </Text>
          </View>
        </View>

        {activeToken.status === 'waiting' && leaveHomeInMinutes > 0 ? (
          <View style={styles.guidanceLine}>
            <Ionicons name="walk-outline" size={14} color={COLORS.champagne} />
            <Text style={styles.guidanceText}>
              Step out in ~{formatDurationLabel(leaveHomeInMinutes)} to arrive right on time
            </Text>
          </View>
        ) : null}

        <View style={styles.stackedActions}>
          <CustomButton
            title="Track Live Queue"
            variant="primary"
            size="md"
            onPress={onViewToken}
          />
          <CustomButton
            title="Cancel Queue"
            variant="outline"
            size="md"
            onPress={onCancelQueue}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>LIVE QUEUE STATUS</Text>
        <View style={styles.livePill}>
          <View
            style={[
              styles.liveDot,
              {
                backgroundColor: !isOpen
                  ? COLORS.error
                  : isQueuePaused
                  ? COLORS.starGold
                  : COLORS.success,
              },
            ]}
          />
          <Text style={styles.liveText}>
            {!isOpen ? 'CLOSED' : isQueuePaused ? 'PAUSED' : 'DEMO LIVE'}
          </Text>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metricCol}>
          <Text style={styles.metricNum}>{isOpen ? waitingCount : '--'}</Text>
          <Text style={styles.metricLbl}>Waiting</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricCol}>
          <Text style={styles.metricNum}>{isOpen ? servingCount : '--'}</Text>
          <Text style={styles.metricLbl}>Serving</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricCol}>
          <Text style={styles.metricNum}>
            {isOpen ? `~${formatDurationLabel(estimatedWaitMinutes)}` : '--'}
          </Text>
          <Text style={styles.metricLbl}>
            {isOpen && expectedTurnClock ? `Turn ~${expectedTurnClock}` : 'Est. Wait'}
          </Text>
        </View>
      </View>

      {alternativeInfo?.salon ? (
        <Pressable onPress={onSelectAlternative} style={styles.altHintRow}>
          <Ionicons name="flash-outline" size={14} color={COLORS.champagne} />
          <Text style={styles.altHintText} numberOfLines={1}>
            Faster nearby: {alternativeInfo.salon.name} (~
            {formatDurationLabel(alternativeInfo.salon.estimatedWaitMinutes)} wait
            {alternativeInfo.timeSavedMinutes > 0
              ? ` • Save ${alternativeInfo.timeSavedMinutes}m`
              : ''}
            )
          </Text>
          <Ionicons name="chevron-forward" size={14} color={COLORS.accentLight} />
        </Pressable>
      ) : null}

      <View style={styles.stackedActions}>
        <CustomButton
          title="Book Appointment"
          variant="primary"
          size="md"
          onPress={onBookAppointment}
        />
        <CustomButton
          title={isQueuePaused ? 'Queue Paused' : 'Join Queue'}
          variant="outline"
          size="md"
          disabled={!canJoinQueue}
          onPress={onJoinQueue}
        />
      </View>

      {isOpen ? (
        <View style={styles.crowdFooter}>
          <Text style={styles.breakdownText}>
            {offlineWaitingCount} offline walk-in + {onlineWaitingCount} app • {lastUpdated}
          </Text>
          {onReportCrowd ? (
            <View style={styles.reportRow}>
              <Text style={styles.reportPrompt}>At shop? Confirm rush:</Text>
              <View style={styles.reportPills}>
                {[
                  { key: 'free', label: 'Free' },
                  { key: 'moderate', label: 'Normal' },
                  { key: 'busy', label: 'Busy' },
                ].map((opt) => (
                  <Pressable
                    key={opt.key}
                    onPress={() => onReportCrowd(opt.key)}
                    style={styles.reportChip}
                  >
                    <Text style={styles.reportChipText}>{opt.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  joinedCard: {
    borderColor: COLORS.accentBorder,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  eyebrow: {
    ...TYPOGRAPHY.label,
    fontSize: 10.5,
    color: COLORS.textSecondary,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surfaceSecondary,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: COLORS.success,
  },
  liveText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  metricsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.md + 2,
    marginBottom: SPACING.base,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
  },
  metricNum: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  metricLbl: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    marginTop: 2,
  },
  stackedActions: {
    gap: SPACING.sm + 2,
  },
  guidanceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(226, 196, 141, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.25)',
  },
  guidanceText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.champagne,
  },
  altHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
  },
  altHintText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  crowdFooter: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  breakdownText: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  reportPrompt: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  reportPills: {
    flexDirection: 'row',
    gap: 6,
  },
  reportChip: {
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  reportChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.accentLight,
  },
});
