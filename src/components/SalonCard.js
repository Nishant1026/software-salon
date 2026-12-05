import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { formatDurationLabel } from '../utils/queueEngine';

function getCrowdStatus(waitingCount, isOpen) {
  if (!isOpen) return { label: 'Closed', color: COLORS.error, bg: 'rgba(248, 113, 113, 0.14)' };
  if (waitingCount === 0) return { label: 'No Wait', color: COLORS.success, bg: 'rgba(34, 197, 94, 0.14)' };
  if (waitingCount <= 2) return { label: 'Low Crowd', color: COLORS.success, bg: 'rgba(34, 197, 94, 0.14)' };
  if (waitingCount <= 4) return { label: 'Moderate', color: COLORS.starGold, bg: 'rgba(245, 158, 11, 0.14)' };
  return { label: 'Busy', color: COLORS.liveRed, bg: 'rgba(239, 68, 68, 0.16)' };
}

export default function SalonCard({
  salon,
  isFavorite = false,
  onPress,
  onToggleFavorite,
  variant = 'featured', // 'featured' | 'horizontal'
  style,
}) {
  const isHorizontal = variant === 'horizontal';
  const crowd = getCrowdStatus(salon.waitingCount, salon.isOpen);
  const offlineCount = salon.offlineWaitingCount ?? 0;
  const onlineCount = salon.onlineWaitingCount ?? 0;

  if (isHorizontal) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Open ${salon.name}`}
        style={({ pressed }) => [
          styles.rowCard,
          pressed && styles.pressed,
          style,
        ]}
      >
        <View style={styles.rowThumbWrap}>
          <Image source={salon.coverImage} style={styles.rowImage} resizeMode="cover" />
          {salon.isOpen ? (
            <View style={styles.thumbLiveBadge}>
              <View style={styles.liveDotTiny} />
              <Text style={styles.thumbLiveText}>LIVE</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.rowBody}>
          <View style={styles.rowTop}>
            <Text style={styles.rowName} numberOfLines={1}>
              {salon.name}
            </Text>
            <View style={styles.rowPriceChip}>
              <Text style={styles.rowPriceText}>From ₹{salon.startingPrice}</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <Ionicons name="star" size={13} color={COLORS.champagne} />
            <Text style={styles.metaPrimary}>{salon.rating.toFixed(1)}</Text>
            <Text style={styles.metaSep}>•</Text>
            <Text style={styles.metaSecondary}>{salon.distanceKm} km</Text>
            <Text style={styles.metaSep}>•</Text>
            <Text
              style={[
                styles.metaSecondary,
                { color: salon.isOpen ? COLORS.success : COLORS.error, fontWeight: '600' },
              ]}
              numberOfLines={1}
            >
              {salon.isOpen ? 'Online' : 'Offline'}
            </Text>
            {salon.isNewPartner ? (
              <>
                <Text style={styles.metaSep}>•</Text>
                <Text style={{ fontSize: 10.5, fontWeight: '800', color: COLORS.champagne }}>
                  NEW
                </Text>
              </>
            ) : null}
          </View>

          <View style={styles.rowBottomLine}>
            <View style={[styles.crowdPill, { backgroundColor: crowd.bg }]}>
              <View style={[styles.dot, { backgroundColor: crowd.color }]} />
              <Text style={[styles.crowdPillText, { color: crowd.color }]} numberOfLines={1}>
                {salon.isOpen
                  ? `${salon.waitingCount} wait (Off ${offlineCount} • App ${onlineCount}) • ~${formatDurationLabel(salon.estimatedWaitMinutes)}`
                  : `Offline • Opens ${salon.openingHours.split('–')[0]}`}
              </Text>
            </View>

            {onToggleFavorite ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation?.();
                  onToggleFavorite();
                }}
                hitSlop={10}
                style={styles.rowHeart}
              >
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={19}
                  color={isFavorite ? COLORS.liveRed : COLORS.textMuted}
                />
              </Pressable>
            ) : null}
          </View>
        </View>
      </Pressable>
    );
  }

  // Hero Featured Card (Home Screen)
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${salon.name}`}
      style={({ pressed }) => [
        styles.heroCard,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Image source={salon.coverImage} style={styles.heroImage} resizeMode="cover" />
      <LinearGradient
        colors={[
          'rgba(6, 9, 17, 0.35)',
          'rgba(6, 9, 17, 0.14)',
          'rgba(6, 9, 17, 0.84)',
          '#060911',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        locations={[0, 0.34, 0.72, 1]}
        style={styles.heroScrim}
      />

      <View style={styles.heroTopRow}>
        {onToggleFavorite ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onToggleFavorite();
            }}
            hitSlop={10}
            style={styles.heartGlass}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={18}
              color={isFavorite ? COLORS.liveRed : COLORS.textPrimary}
            />
          </Pressable>
        ) : <View />}

        {salon.isOpen ? (
          <View style={styles.heroLiveGlass}>
            <View style={styles.liveDotPulse} />
            <Text style={styles.heroLiveText}>LIVE QUEUE</Text>
          </View>
        ) : (
          <View style={styles.closedGlass}>
            <Text style={styles.heroLiveText}>CLOSED</Text>
          </View>
        )}
      </View>

      <View style={styles.heroBottomInfo}>
        <Text style={styles.heroName} numberOfLines={1}>
          {salon.name}
        </Text>

        <View style={styles.heroMetaLine}>
          <Ionicons name="star" size={14} color={COLORS.champagne} />
          <Text style={styles.metaPrimary}>{salon.rating.toFixed(1)}</Text>
          <Text style={styles.metaSep}>•</Text>
          <Text style={styles.heroMetaText}>{salon.distanceKm} km away</Text>
          <Text style={styles.metaSep}>•</Text>
          <Text style={styles.heroPriceHighlight}>From ₹{salon.startingPrice}</Text>
        </View>

        <View style={[styles.heroQueueStrip, { borderColor: 'rgba(255, 255, 255, 0.12)' }]}>
          <View style={[styles.dot, { backgroundColor: crowd.color }]} />
          <Text style={styles.heroWaitText} numberOfLines={1}>
            {salon.isOpen
              ? `${salon.waitingCount} wait (Off ${offlineCount} • App ${onlineCount}) • ~${formatDurationLabel(salon.estimatedWaitMinutes)}`
              : `Offline • Opens ${salon.openingHours.split('–')[0]}`}
          </Text>
          <Ionicons name="arrow-forward" size={14} color={COLORS.accentLight} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.992 }],
  },
  heroCard: {
    height: 236,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    justifyContent: 'space-between',
    padding: SPACING.base + 2,
    ...SHADOWS.card,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    ...StyleSheet.absoluteFillObject,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heartGlass: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(6, 9, 17, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLiveGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(6, 9, 17, 0.68)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  liveDotPulse: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: COLORS.liveRed,
  },
  heroLiveText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.ivoryOnDark,
  },
  closedGlass: {
    backgroundColor: 'rgba(6, 9, 17, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  heroBottomInfo: {
    gap: 6,
  },
  heroName: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
    letterSpacing: -0.3,
    color: COLORS.ivoryOnDark,
  },
  heroMetaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  heroMetaText: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#CBD5E1',
  },
  heroPriceHighlight: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.champagne,
  },
  heroQueueStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    backgroundColor: 'rgba(13, 21, 38, 0.86)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
  },
  heroWaitText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.ivoryOnDark,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 22, 38, 0.92)',
    borderRadius: 20,
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    marginBottom: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.subtle,
  },
  rowThumbWrap: {
    position: 'relative',
    width: 86,
    height: 86,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  rowImage: {
    width: '100%',
    height: '100%',
  },
  thumbLiveBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(6, 9, 17, 0.82)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
  },
  liveDotTiny: {
    width: 5,
    height: 5,
    borderRadius: 99,
    backgroundColor: COLORS.liveRed,
  },
  thumbLiveText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: COLORS.ivoryOnDark,
  },
  rowBody: {
    flex: 1,
    gap: 6,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowName: {
    ...TYPOGRAPHY.h3,
    fontSize: 16.5,
    flex: 1,
  },
  rowPriceChip: {
    backgroundColor: 'rgba(226, 196, 141, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.30)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  rowPriceText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.champagne,
  },
  rowBottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  crowdPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    flexShrink: 1,
  },
  crowdPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  rowHeart: {
    padding: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
  },
  metaPrimary: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  metaSep: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  metaSecondary: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 99,
  },
});
