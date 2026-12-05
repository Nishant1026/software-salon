import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AmbientBackdrop from '../../components/AmbientBackdrop';
import MobileModal from '../../components/MobileModal';
import SalonCard from '../../components/SalonCard';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';
import { LOCATIONS, SALON_CATEGORIES, SALON_IMAGES } from '../../data/mockSalons';
import { formatDurationLabel } from '../../utils/queueEngine';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning,';
  if (hour < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

function CategoryIcon({ cat }) {
  if (cat.pack === 'mci') {
    return (
      <MaterialCommunityIcons
        name={cat.icon}
        size={24}
        color={COLORS.accentLight}
      />
    );
  }
  return <Ionicons name={cat.icon} size={23} color={COLORS.accentLight} />;
}

export default function HomeScreen({ navigation, onSwitchTab, onOpenAllScreens, onScroll }) {
  const {
    customerProfile,
    selectedLocation,
    setSelectedLocation,
    salons,
    favoriteIds,
    recentlyViewedIds,
    unreadNotificationsCount,
    activeUserQueueEntry,
    getEntryTurnDetails,
    toggleFavorite,
    setAppMode,
  } = useSalonData();

  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [quickFilter, setQuickFilter] = useState('nearby'); // 'nearby' | 'shortest' | 'budget' | 'top'

  const popularSalons = useMemo(
    () => salons.filter((s) => s.featuredTags?.includes('Popular Near You')),
    [salons]
  );

  const nearbySalons = useMemo(() => {
    const openSalons = salons.filter((s) => s.isOpen);
    if (quickFilter === 'shortest') {
      return [...openSalons].sort((a, b) => a.waitingCount - b.waitingCount);
    }
    if (quickFilter === 'budget') {
      return [...salons].sort((a, b) => a.startingPrice - b.startingPrice);
    }
    if (quickFilter === 'top') {
      return [...salons].sort((a, b) => b.rating - a.rating);
    }
    return [...salons].sort((a, b) => {
      if (a.isNewPartner && !b.isNewPartner) return -1;
      if (!a.isNewPartner && b.isNewPartner) return 1;
      return a.distanceKm - b.distanceKm;
    });
  }, [salons, quickFilter]);

  const topRatedSalons = useMemo(
    () => [...salons].sort((a, b) => b.rating - a.rating).slice(0, 4),
    [salons]
  );

  const recentlyViewedSalons = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => salons.find((s) => s.id === id))
        .filter(Boolean),
    [recentlyViewedIds, salons]
  );

  const activeQueueSalon = activeUserQueueEntry
    ? salons.find((s) => s.id === activeUserQueueEntry.salonId)
    : null;
  const activeQueueTurn = activeUserQueueEntry
    ? getEntryTurnDetails(activeUserQueueEntry)
    : null;

  const categories = useMemo(
    () => SALON_CATEGORIES.filter((c) => c.id !== 'all'),
    []
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AmbientBackdrop variant="subtle" />

      <ScrollView
        style={{ flex: 1, zIndex: 2 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {/* Executive Greeting & Avatar Header */}
        <View style={styles.topHeader}>
          <View style={styles.greetingCol}>
            <Text style={styles.greetingSmall}>{getTimeGreeting().toUpperCase()}</Text>
            <Text style={styles.customerName} numberOfLines={1}>
              {customerProfile.name}
            </Text>
          </View>

          <View style={styles.rightHeaderIcons}>
            <Pressable
              onPress={() => navigation.navigate('Notifications')}
              style={styles.bellCircle}
              accessibilityLabel="Notifications"
            >
              <Ionicons
                name="notifications-outline"
                size={21}
                color={COLORS.textPrimary}
              />
              {unreadNotificationsCount > 0 ? (
                <View style={styles.notifDot} />
              ) : null}
            </Pressable>

            <Pressable
              onPress={() => onSwitchTab('Profile')}
              style={styles.avatarRing}
              accessibilityRole="button"
              accessibilityLabel="Profile"
            >
              <Image
                source={SALON_IMAGES.experience}
                style={styles.avatarPhoto}
                resizeMode="cover"
              />
            </Pressable>
          </View>
        </View>

        {/* Balanced Location + Mode Utility Strip */}
        <View style={styles.utilityBar}>
          <Pressable
            onPress={() => setLocationModalVisible(true)}
            style={styles.locationPill}
          >
            <Ionicons name="location" size={14} color={COLORS.champagne} />
            <Text style={styles.locationText} numberOfLines={1}>
              {selectedLocation}
            </Text>
            <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
          </Pressable>

          <View style={styles.utilityRightPills}>
            {onOpenAllScreens ? (
              <Pressable
                onPress={onOpenAllScreens}
                style={styles.allViewsPill}
                accessibilityLabel="All App Screens"
              >
                <Ionicons name="grid-outline" size={13} color={COLORS.champagne} />
                <Text style={styles.allViewsText}>All Views</Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => setAppMode('owner')}
              style={styles.ownerSwitchPill}
            >
              <Ionicons name="briefcase-outline" size={13} color={COLORS.accentLight} />
              <Text style={styles.ownerSwitchText}>Owner</Text>
            </Pressable>
          </View>
        </View>

        {/* Tactile 56px Search Input Trigger */}
        <Pressable
          onPress={() => onSwitchTab('Explore')}
          style={styles.searchBox}
          accessibilityRole="search"
        >
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
          <Text style={styles.searchPlaceholder}>
            Search salons, haircuts, facials...
          </Text>
          <LinearGradient
            colors={[COLORS.accentGradientStart, COLORS.accentGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.filterBadge}
          >
            <Ionicons name="options-outline" size={18} color={COLORS.ivoryOnDark} />
          </LinearGradient>
        </Pressable>

        {/* Circular Real-Icon Category Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {categories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => onSwitchTab('Explore', { initialCategory: cat.id })}
              style={styles.categoryChip}
            >
              <View style={styles.categoryIconCircle}>
                <CategoryIcon cat={cat} />
              </View>
              <Text style={styles.categoryLabel} numberOfLines={1}>
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Active Live Queue Tracker Card */}
        {activeUserQueueEntry && activeQueueSalon ? (
          <Pressable
            onPress={() =>
              navigation.navigate('LiveQueue', {
                entryId: activeUserQueueEntry.id,
                salonId: activeUserQueueEntry.salonId,
              })
            }
            style={styles.activeQueueBanner}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.activeLiveText}>
                ACTIVE QUEUE • TOKEN {activeUserQueueEntry.tokenNumber}
              </Text>
              <Text style={styles.activeQueueTitle}>{activeQueueSalon.name}</Text>
              <Text style={styles.activeQueueSub}>
                {activeUserQueueEntry.status === 'serving'
                  ? 'It is your turn now — head in!'
                  : activeQueueTurn?.leaveHomeInMinutes === 0 || (activeQueueTurn?.aheadCount ?? 0) <= 1
                  ? `${activeQueueTurn?.aheadCount ?? 0} ahead • Head to salon now!`
                  : `${activeQueueTurn?.aheadCount ?? 0} ahead • Leave in ${formatDurationLabel(activeQueueTurn?.leaveHomeInMinutes)} (Turn ${activeQueueTurn?.expectedTurnClock ?? ''})`}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={COLORS.accentLight} />
          </Pressable>
        ) : null}

        {/* Popular Near You — Hero Featured Card */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Near You</Text>
          <Pressable
            onPress={() => onSwitchTab('Explore')}
            style={styles.seeAllRow}
          >
            <Text style={styles.seeAllText}>See All</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.accentLight} />
          </Pressable>
        </View>

        <View style={styles.heroWrap}>
          {popularSalons[0] ? (
            <SalonCard
              salon={popularSalons[0]}
              variant="featured"
              isFavorite={favoriteIds.includes(popularSalons[0].id)}
              onToggleFavorite={() => toggleFavorite(popularSalons[0].id)}
              onPress={() =>
                navigation.navigate('SalonDetails', { salonId: popularSalons[0].id })
              }
            />
          ) : null}
        </View>

        {/* Nearby Salons with Live Shortest-Line & Budget Comparison Filters */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Compare Nearby Salons</Text>
            <Text style={styles.sectionSubtitle}>
              Choose by live crowd, wait time, or your budget
            </Text>
          </View>
          <Pressable onPress={() => onSwitchTab('Explore')}>
            <Text style={styles.seeAllText}>All</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickFilterRow}
        >
          {[
            { id: 'nearby', label: 'Nearest' },
            { id: 'shortest', label: 'Shortest Line' },
            { id: 'budget', label: 'Lowest Price' },
            { id: 'top', label: 'Top Rated' },
          ].map((item) => {
            const active = quickFilter === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setQuickFilter(item.id)}
                style={[styles.qFilterPill, active && styles.qFilterPillActive]}
              >
                <Text
                  style={[
                    styles.qFilterText,
                    active && styles.qFilterTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.listPad}>
          {nearbySalons.map((salon) => (
            <SalonCard
              key={`near-${salon.id}`}
              salon={salon}
              variant="horizontal"
              isFavorite={favoriteIds.includes(salon.id)}
              onToggleFavorite={() => toggleFavorite(salon.id)}
              onPress={() =>
                navigation.navigate('SalonDetails', { salonId: salon.id })
              }
            />
          ))}
        </View>

        {/* Top Rated Salons */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top Rated Salons</Text>
          <Pressable onPress={() => onSwitchTab('Explore', { initialSort: 'rating' })}>
            <Text style={styles.seeAllText}>Top Rated</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.miniStrip}
        >
          {topRatedSalons.map((salon) => (
            <Pressable
              key={`top-${salon.id}`}
              onPress={() =>
                navigation.navigate('SalonDetails', { salonId: salon.id })
              }
              style={styles.miniCard}
            >
              <Image source={salon.coverImage} style={styles.miniImage} resizeMode="cover" />
              <View style={styles.miniBody}>
                <Text style={styles.miniName} numberOfLines={1}>
                  {salon.name}
                </Text>
                <View style={styles.miniMeta}>
                  <Ionicons name="star" size={13} color={COLORS.starGold} />
                  <Text style={styles.miniMetaText}>
                    {salon.rating} • {salon.waitingCount} waiting
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {recentlyViewedSalons.length > 0 ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Viewed</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.miniStrip}
            >
              {recentlyViewedSalons.map((salon) => (
                <Pressable
                  key={`recent-${salon.id}`}
                  onPress={() =>
                    navigation.navigate('SalonDetails', { salonId: salon.id })
                  }
                  style={styles.miniCard}
                >
                  <Image source={salon.coverImage} style={styles.miniImage} resizeMode="cover" />
                  <View style={styles.miniBody}>
                    <Text style={styles.miniName} numberOfLines={1}>
                      {salon.name}
                    </Text>
                    <Text style={styles.miniMetaText}>
                      {salon.isOpen
                        ? `Est. ~${salon.estimatedWaitMinutes} min wait`
                        : 'Currently Closed'}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : null}
      </ScrollView>

      <MobileModal
        visible={locationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLocationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={TYPOGRAPHY.h2}>Select Location</Text>
              <Pressable onPress={() => setLocationModalVisible(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </Pressable>
            </View>
            {LOCATIONS.map((loc) => {
              const active = loc === selectedLocation;
              return (
                <Pressable
                  key={loc}
                  onPress={() => {
                    setSelectedLocation(loc);
                    setLocationModalVisible(false);
                  }}
                  style={[styles.locationOption, active && styles.locationOptionActive]}
                >
                  <Ionicons
                    name="location-outline"
                    size={19}
                    color={active ? COLORS.accentLight : COLORS.textSecondary}
                  />
                  <Text style={styles.locationOptionText}>{loc}</Text>
                  {active ? (
                    <Ionicons name="checkmark" size={19} color={COLORS.accentLight} />
                  ) : null}
                </Pressable>
              );
            })}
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
    paddingBottom: 96,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm + 2,
  },
  greetingCol: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  greetingSmall: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.champagne,
  },
  customerName: {
    ...TYPOGRAPHY.h1,
    fontSize: 26,
    lineHeight: 32,
    marginTop: 2,
  },
  utilityBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md + 2,
    gap: SPACING.sm,
  },
  utilityRightPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 22, 38, 0.90)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    maxWidth: 150,
  },
  allViewsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(226, 196, 141, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.28)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  allViewsText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.champagne,
  },
  ownerSwitchPill: {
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
  ownerSwitchText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accentLight,
  },
  rightHeaderIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  bellCircle: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(15, 22, 38, 0.90)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: COLORS.liveRed,
  },
  avatarRing: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: COLORS.accentBright,
    overflow: 'hidden',
    backgroundColor: COLORS.cardElevated,
  },
  avatarPhoto: {
    width: '100%',
    height: '100%',
  },
  searchBox: {
    marginHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 22, 38, 0.90)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingLeft: SPACING.base,
    paddingRight: 8,
    minHeight: 56,
    gap: SPACING.sm + 2,
    ...SHADOWS.subtle,
  },
  searchPlaceholder: {
    ...TYPOGRAPHY.bodySmall,
    flex: 1,
    fontSize: 15,
    color: COLORS.textMuted,
  },
  filterBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesRow: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    gap: SPACING.md + 2,
  },
  categoryChip: {
    alignItems: 'center',
    width: 68,
  },
  categoryIconCircle: {
    width: 62,
    height: 62,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(17, 25, 43, 0.90)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    ...SHADOWS.subtle,
  },
  categoryLabel: {
    fontSize: 12.5,
    fontWeight: '500',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  activeQueueBanner: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: COLORS.cardElevated,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    ...SHADOWS.card,
  },
  activeLiveText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.accentLight,
  },
  activeQueueTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
    marginTop: 2,
  },
  activeQueueSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13.5,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
  },
  sectionSubtitle: {
    ...TYPOGRAPHY.caption,
    fontSize: 13,
    marginTop: 2,
  },
  quickFilterRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  qFilterPill: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  qFilterPillActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  qFilterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  qFilterTextActive: {
    color: COLORS.ivoryOnDark,
  },
  seeAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.accentLight,
    fontWeight: '600',
  },
  heroWrap: {
    paddingHorizontal: SPACING.lg,
  },
  listPad: {
    paddingHorizontal: SPACING.lg,
  },
  miniStrip: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  miniCard: {
    width: 192,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  miniImage: {
    width: '100%',
    height: 112,
  },
  miniBody: {
    padding: SPACING.md,
  },
  miniName: {
    ...TYPOGRAPHY.bodyMedium,
    fontSize: 15,
    fontWeight: '600',
  },
  miniMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  miniMetaText: {
    ...TYPOGRAPHY.caption,
    fontSize: 12.5,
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
    maxWidth: 390,
    width: '100%',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: 4,
  },
  locationOptionActive: {
    backgroundColor: COLORS.surfaceSecondary,
  },
  locationOptionText: {
    ...TYPOGRAPHY.body,
    flex: 1,
  },
});
