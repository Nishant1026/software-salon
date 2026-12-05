import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/CustomButton';
import MobileModal from '../../components/MobileModal';
import QueueStatusCard from '../../components/QueueStatusCard';
import ServiceCard from '../../components/ServiceCard';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

/**
 * Frame 10 — Salon Details matching Midnight Navy wireframe.
 */
export default function SalonDetailsScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { salonId } = route.params || {};
  const {
    salons,
    favoriteIds,
    toggleFavorite,
    recordRecentlyViewed,
    getActiveUserQueueForSalon,
    getEntryTurnDetails,
    getBetterAlternative,
    submitCustomerCrowdReport,
    cancelQueueEntry,
  } = useSalonData();

  const salon = salons.find((s) => s.id === salonId) || salons[0];
  const [activeTab, setActiveTab] = useState('about'); // 'about' | 'services' | 'reviews'
  const [previewImage, setPreviewImage] = useState(null);
  const [contactModal, setContactModal] = useState(false);

  useEffect(() => {
    if (salon?.id) {
      recordRecentlyViewed(salon.id);
    }
  }, [salon?.id]);

  if (!salon) return null;

  const isFavorite = favoriteIds.includes(salon.id);
  const activeToken = getActiveUserQueueForSalon(salon.id);
  const turnDetails = activeToken ? getEntryTurnDetails(activeToken) : null;
  const aheadCount = turnDetails ? turnDetails.aheadCount : 0;
  const userWaitEstimate = turnDetails
    ? turnDetails.estimatedWaitMinutes
    : salon.estimatedWaitMinutes;
  const expectedTurnClock = turnDetails
    ? turnDetails.expectedTurnClock
    : salon.expectedTurnClock;
  const leaveHomeInMinutes = turnDetails
    ? turnDetails.leaveHomeInMinutes
    : salon.leaveHomeInMinutes;
  const alternativeInfo = !activeToken ? getBetterAlternative(salon.id) : null;

  function openServiceSelection(mode, preselectedServiceIds = []) {
    navigation.navigate('ServiceSelection', {
      salonId: salon.id,
      initialMode: mode,
      preselectedServiceIds,
    });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top Cover Photo with Back & Heart/Share Icons */}
        <View style={styles.coverWrap}>
          <Image source={salon.coverImage} style={styles.coverImage} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(7, 10, 18, 0.35)', 'rgba(7, 10, 18, 0.05)', 'rgba(7, 10, 18, 0.95)']}
            locations={[0, 0.45, 1]}
            style={styles.coverScrim}
          />

          <View
            style={[
              styles.overlayTopBar,
              { paddingTop: Math.max(insets.top + SPACING.xs, SPACING.md) },
            ]}
          >
            <Pressable
              onPress={() => navigation.goBack()}
              hitSlop={10}
              style={styles.overlayIconBtn}
            >
              <Ionicons name="chevron-back" size={20} color={COLORS.ivoryOnDark} />
            </Pressable>

            <View style={styles.overlayRight}>
              <Pressable
                onPress={() => toggleFavorite(salon.id)}
                hitSlop={10}
                style={styles.overlayIconBtn}
              >
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={18}
                  color={isFavorite ? COLORS.liveRed : COLORS.ivoryOnDark}
                />
              </Pressable>
              <Pressable
                onPress={() => setContactModal(true)}
                hitSlop={10}
                style={styles.overlayIconBtn}
              >
                <Ionicons name="share-outline" size={18} color={COLORS.ivoryOnDark} />
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {/* Salon Identity Block */}
          <Text style={styles.salonName}>{salon.name}</Text>
          <View style={styles.metaLine}>
            <Ionicons name="star" size={13} color={COLORS.starGold} />
            <Text style={styles.metaPrimary}>
              {salon.rating.toFixed(1)} ({salon.reviewCount} reviews) • {salon.distanceKm} km
            </Text>
          </View>
          <View style={styles.statusLine}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: salon.isOpen ? COLORS.success : COLORS.error },
              ]}
            />
            <Text style={styles.statusText}>
              {salon.isOpen
                ? `Open • ${salon.openingHours}`
                : `Closed • ${salon.openingHours}`}
            </Text>
          </View>

          {/* Live Queue Status Card */}
          <View style={{ marginTop: SPACING.base }}>
            <QueueStatusCard
              waitingCount={salon.waitingCount}
              offlineWaitingCount={salon.offlineWaitingCount}
              onlineWaitingCount={salon.onlineWaitingCount}
              lastUpdated={salon.lastUpdated}
              servingCount={salon.servingCount}
              estimatedWaitMinutes={userWaitEstimate}
              expectedTurnClock={expectedTurnClock}
              leaveHomeInMinutes={leaveHomeInMinutes}
              isOpen={salon.isOpen}
              isQueuePaused={salon.isQueuePaused}
              activeToken={activeToken}
              aheadCount={aheadCount}
              alternativeInfo={alternativeInfo}
              onReportCrowd={(level) => submitCustomerCrowdReport(salon.id, level)}
              onSelectAlternative={() => {
                if (alternativeInfo?.salon) {
                  navigation.replace('SalonDetails', {
                    salonId: alternativeInfo.salon.id,
                  });
                }
              }}
              onJoinQueue={() => openServiceSelection('queue')}
              onBookAppointment={() => openServiceSelection('appointment')}
              onViewToken={() =>
                navigation.navigate('LiveQueue', {
                  entryId: activeToken?.id,
                  salonId: salon.id,
                })
              }
              onCancelQueue={() => {
                if (activeToken) cancelQueueEntry(activeToken.id);
              }}
            />
          </View>

          {/* Bottom Underline Tabs: About | Services | Reviews */}
          <View style={styles.tabsBar}>
            {[
              { id: 'about', label: 'About' },
              { id: 'services', label: 'Services' },
              { id: 'reviews', label: 'Reviews' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  style={[styles.tabItem, active && styles.tabItemActive]}
                >
                  <Text
                    style={[styles.tabText, active && styles.tabTextActive]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {activeTab === 'about' ? (
            <View style={styles.tabBody}>
              <Text style={styles.desc}>{salon.description}</Text>

              <View style={styles.infoBox}>
                <View style={styles.infoLine}>
                  <Ionicons name="location-outline" size={16} color={COLORS.accentLight} />
                  <Text style={styles.infoText}>{salon.address}</Text>
                </View>
                <View style={styles.infoLine}>
                  <Ionicons name="call-outline" size={16} color={COLORS.accentLight} />
                  <Text style={styles.infoText}>{salon.phone}</Text>
                </View>
              </View>

              <Text style={styles.subHeading}>PHOTO GALLERY</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.galleryRow}
              >
                {salon.gallery.map((img, idx) => (
                  <Pressable
                    key={`gal-${idx}`}
                    onPress={() => setPreviewImage(img)}
                    style={styles.galleryThumbWrap}
                  >
                    <Image source={img} style={styles.galleryThumb} resizeMode="cover" />
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={styles.subHeading}>STYLISTS</Text>
              {salon.staff.map((member) => (
                <View key={member.id} style={styles.staffCard}>
                  <View style={styles.staffAvatar}>
                    <Text style={styles.staffInitials}>
                      {member.name
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.staffName}>{member.name}</Text>
                    <Text style={styles.staffRole}>
                      {member.role} • {member.specialization}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.availBadge,
                      {
                        color: member.available
                          ? COLORS.success
                          : COLORS.textSecondary,
                      },
                    ]}
                  >
                    {member.available ? 'Available' : 'Off Duty'}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {activeTab === 'services' ? (
            <View style={styles.tabBody}>
              {salon.services.map((srv, idx) => (
                <ServiceCard
                  key={srv.id}
                  service={srv}
                  selectable={false}
                  thumbnail={salon.gallery[idx % salon.gallery.length]}
                  onPress={() => openServiceSelection('appointment', [srv.id])}
                  rightSlot={
                    <View style={styles.selectPill}>
                      <Text style={styles.selectPillText}>Select</Text>
                    </View>
                  }
                />
              ))}
            </View>
          ) : null}

          {activeTab === 'reviews' ? (
            <View style={styles.tabBody}>
              {salon.reviews.length === 0 ? (
                <Text style={TYPOGRAPHY.bodySmall}>No reviews yet.</Text>
              ) : (
                salon.reviews.map((rev) => (
                  <View key={rev.id} style={styles.reviewCard}>
                    <View style={styles.reviewTop}>
                      <Text style={styles.reviewAuthor}>{rev.author}</Text>
                      <View style={styles.reviewStars}>
                        <Ionicons name="star" size={12} color={COLORS.starGold} />
                        <Text style={styles.reviewRating}>{rev.rating}</Text>
                        <Text style={styles.reviewDate}>• {rev.date}</Text>
                      </View>
                    </View>
                    <Text style={styles.reviewComment}>{rev.comment}</Text>
                  </View>
                ))
              )}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <MobileModal
        visible={Boolean(previewImage)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewImage(null)}
      >
        <Pressable
          style={styles.galleryModalBg}
          onPress={() => setPreviewImage(null)}
        >
          {previewImage ? (
            <Image
              source={previewImage}
              style={styles.galleryModalImage}
              resizeMode="contain"
            />
          ) : null}
        </Pressable>
      </MobileModal>

      <MobileModal
        visible={contactModal}
        transparent
        animationType="fade"
        onRequestClose={() => setContactModal(false)}
      >
        <View style={styles.contactModalOverlay}>
          <View style={styles.contactModalCard}>
            <Text style={TYPOGRAPHY.h2}>{salon.name}</Text>
            <Text style={[TYPOGRAPHY.bodySmall, { marginTop: 8 }]}>
              {salon.address}
            </Text>
            <Text style={[TYPOGRAPHY.bodySmall, { marginTop: 4, marginBottom: 16 }]}>
              Phone: {salon.phone}
            </Text>
            <CustomButton
              title="Close"
              variant="secondary"
              size="md"
              onPress={() => setContactModal(false)}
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
    paddingBottom: SPACING.xxl,
  },
  coverWrap: {
    height: 230,
    width: '100%',
    backgroundColor: COLORS.card,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 11, 22, 0.25)',
  },
  overlayTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    zIndex: 20,
  },
  overlayRight: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  overlayIconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(6, 11, 22, 0.65)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.base,
  },
  salonName: {
    ...TYPOGRAPHY.h1,
    fontSize: 24,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  metaPrimary: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
  },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
  },
  statusText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  tabsBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginTop: SPACING.xl,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: COLORS.accent,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.textPrimary,
  },
  tabBody: {
    paddingTop: SPACING.base,
  },
  desc: {
    ...TYPOGRAPHY.bodySmall,
    lineHeight: 20,
  },
  infoBox: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  infoText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    flex: 1,
  },
  subHeading: {
    ...TYPOGRAPHY.label,
    fontSize: 10.5,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  galleryRow: {
    gap: SPACING.md,
  },
  galleryThumbWrap: {
    width: 120,
    height: 88,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  galleryThumb: {
    width: '100%',
    height: '100%',
  },
  staffCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm + 2,
    gap: SPACING.md,
  },
  staffAvatar: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
  },
  staffInitials: {
    color: COLORS.accentLight,
    fontWeight: '700',
    fontSize: 13,
  },
  staffName: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
  },
  staffRole: {
    ...TYPOGRAPHY.caption,
  },
  availBadge: {
    fontSize: 11,
    fontWeight: '700',
  },
  selectPill: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  selectPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.accentLight,
  },
  reviewCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  reviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  reviewAuthor: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
  },
  reviewStars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reviewRating: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  reviewDate: {
    ...TYPOGRAPHY.caption,
  },
  reviewComment: {
    ...TYPOGRAPHY.bodySmall,
    lineHeight: 19,
  },
  galleryModalBg: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  galleryModalImage: {
    width: '100%',
    height: '70%',
    borderRadius: RADIUS.lg,
  },
  contactModalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  contactModalCard: {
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
