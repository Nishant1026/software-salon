import React, { useEffect, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import EmptyState from '../../components/EmptyState';
import { BackButton } from '../../components/Header';
import SalonCard from '../../components/SalonCard';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';
import { SALON_CATEGORIES } from '../../data/mockSalons';

const FILTER_PILLS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open Now' },
  { id: 'rating', label: 'Top Rated' },
  { id: 'nearest', label: 'Nearest' },
  { id: 'shortestWait', label: 'Shortest Wait' },
  { id: 'lowestPrice', label: 'Lowest Price' },
];

export default function ExploreScreen({ navigation, routeParams, onScroll }) {
  const { salons, favoriteIds, toggleFavorite } = useSalonData();

  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState(
    routeParams?.initialCategory || 'all'
  );

  useEffect(() => {
    if (routeParams?.initialCategory) {
      setSelectedCategory(routeParams.initialCategory);
    }
    if (routeParams?.initialSort) {
      setActiveFilter(routeParams.initialSort);
    }
  }, [routeParams]);

  const filteredSalons = useMemo(() => {
    const q = query.trim().toLowerCase();

    let list = salons.filter((salon) => {
      if (activeFilter === 'open' && !salon.isOpen) return false;
      if (selectedCategory !== 'all') {
        const hasCat =
          salon.categories.includes(selectedCategory) ||
          salon.services.some((srv) => srv.category === selectedCategory);
        if (!hasCat) return false;
      }
      if (q) {
        const matchesName = salon.name.toLowerCase().includes(q);
        const matchesAddress = salon.address.toLowerCase().includes(q);
        const matchesCat = salon.categories.some((c) => c.toLowerCase().includes(q));
        const matchesService = salon.services.some((s) =>
          s.name.toLowerCase().includes(q)
        );
        if (!matchesName && !matchesAddress && !matchesCat && !matchesService) {
          return false;
        }
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (activeFilter === 'rating') return b.rating - a.rating;
      if (activeFilter === 'lowestPrice') return a.startingPrice - b.startingPrice;
      if (activeFilter === 'shortestWait') {
        if (!a.isOpen && b.isOpen) return 1;
        if (a.isOpen && !b.isOpen) return -1;
        return a.estimatedWaitMinutes - b.estimatedWaitMinutes;
      }
      return a.distanceKm - b.distanceKm;
    });

    return list;
  }, [salons, query, activeFilter, selectedCategory]);

  function resetFilters() {
    setQuery('');
    setActiveFilter('all');
    setSelectedCategory('all');
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Search Bar matching Frame 9 */}
      <View style={styles.searchRow}>
        <BackButton onPress={() => navigation?.goBack?.()} />
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search Salons"
            placeholderTextColor={COLORS.textSecondary}
            style={styles.searchInput}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Filter Pills: All | Open Now | Top Rated ... */}
      <View style={styles.filtersBlock}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {FILTER_PILLS.map((pill) => {
            const active = activeFilter === pill.id;
            return (
              <Pressable
                key={pill.id}
                onPress={() => setActiveFilter(pill.id)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {pill.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {SALON_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={[styles.catChip, active && styles.catChipActive]}
              >
                <Text
                  style={[
                    styles.catChipText,
                    active && styles.catChipTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.resultsScroll}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {filteredSalons.length === 0 ? (
          <EmptyState
            iconName="search-outline"
            title="No salons match"
            description="Try another search keyword or reset your active filters."
            actionTitle="Reset Filters"
            onAction={resetFilters}
          />
        ) : (
          filteredSalons.map((salon) => (
            <SalonCard
              key={salon.id}
              salon={salon}
              variant="horizontal"
              isFavorite={favoriteIds.includes(salon.id)}
              onToggleFavorite={() => toggleFavorite(salon.id)}
              onPress={() =>
                navigation.navigate('SalonDetails', { salonId: salon.id })
              }
            />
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
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.base,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    paddingVertical: SPACING.sm,
    ...Platform.select({
      web: { outlineStyle: 'none' },
      default: {},
    }),
  },
  filtersBlock: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  chipsRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  filterChip: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.base,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  filterChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.ivoryOnDark,
  },
  catChip: {
    backgroundColor: COLORS.surfaceSecondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  catChipActive: {
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  catChipTextActive: {
    color: COLORS.accentLight,
  },
  resultsScroll: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.base,
    paddingBottom: 96,
  },
});
