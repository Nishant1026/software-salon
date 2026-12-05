import React, { useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/CustomButton';
import EmptyState from '../../components/EmptyState';
import { BackButton } from '../../components/Header';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

/**
 * Frame 15 — My Favorites matching Midnight Navy wireframe.
 */
export default function FavoritesScreen({ navigation, onSwitchTab, onScroll }) {
  const { salons, favoriteIds, toggleFavorite } = useSalonData();

  const favoriteSalons = useMemo(
    () => salons.filter((s) => favoriteIds.includes(s.id)),
    [salons, favoriteIds]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <BackButton
          onPress={() => (navigation?.goBack ? navigation.goBack() : onSwitchTab?.('Home'))}
          style={styles.backBtn}
        />
        <Text style={styles.title}>My Favorites</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {favoriteSalons.length === 0 ? (
          <EmptyState
            iconName="heart-outline"
            title="No saved salons yet"
            description="Tap the heart icon on any salon to save it here."
            actionTitle="Explore Salons"
            onAction={() => onSwitchTab('Explore')}
          />
        ) : (
          favoriteSalons.map((salon) => (
            <Pressable
              key={salon.id}
              onPress={() =>
                navigation.navigate('SalonDetails', { salonId: salon.id })
              }
              style={styles.card}
            >
              <View style={styles.topRow}>
                <Image
                  source={salon.coverImage}
                  style={styles.image}
                  resizeMode="cover"
                />

                <View style={styles.infoCol}>
                  <View style={styles.titleLine}>
                    <Text style={styles.name} numberOfLines={1}>
                      {salon.name}
                    </Text>
                    <Pressable
                      onPress={() => toggleFavorite(salon.id)}
                      hitSlop={10}
                    >
                      <Ionicons name="heart" size={19} color={COLORS.liveRed} />
                    </Pressable>
                  </View>

                  <View style={styles.metaRow}>
                    <Ionicons name="star" size={12} color={COLORS.starGold} />
                    <Text style={styles.metaText}>
                      {salon.rating} • {salon.distanceKm} km
                    </Text>
                  </View>

                  <View style={styles.queueRow}>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: salon.isOpen
                            ? COLORS.success
                            : COLORS.error,
                        },
                      ]}
                    />
                    <Text style={styles.queueText}>
                      {salon.isOpen
                        ? `${salon.waitingCount} waiting • ${salon.estimatedWaitMinutes} min`
                        : 'Closed'}
                    </Text>
                  </View>
                </View>
              </View>

              <CustomButton
                title="Book Now"
                size="md"
                onPress={() =>
                  navigation.navigate('ServiceSelection', {
                    salonId: salon.id,
                    initialMode: 'appointment',
                  })
                }
              />
            </Pressable>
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
  title: {
    ...TYPOGRAPHY.h1,
    fontSize: 24,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 96,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.subtle,
  },
  topRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'center',
  },
  image: {
    width: 74,
    height: 74,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSecondary,
  },
  infoCol: {
    flex: 1,
    gap: 4,
  },
  titleLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  name: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  queueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 99,
  },
  queueText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11.5,
  },
});
