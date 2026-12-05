import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import EmptyState from '../../components/EmptyState';
import Header from '../../components/Header';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

const ICON_MAP = {
  confirmed: { name: 'checkmark-circle', color: COLORS.accentLight },
  queue: { name: 'people', color: COLORS.accentLight },
  reminder: { name: 'alarm', color: COLORS.accentLight },
  turn: { name: 'sparkles', color: COLORS.success },
  cancelled: { name: 'close-circle', color: COLORS.error },
  completed: { name: 'ribbon', color: COLORS.accentLight },
};

/**
 * Frame 17 — Notifications matching Midnight Navy wireframe.
 */
export default function NotificationsScreen({ navigation }) {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useSalonData();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.headerPad}>
        <Header
          title="Notifications"
          onBack={() => navigation.goBack()}
          rightAction={
            unreadNotificationsCount > 0 ? (
              <Pressable onPress={markAllNotificationsRead} hitSlop={8}>
                <Text style={styles.markAllText}>Mark read</Text>
              </Pressable>
            ) : null
          }
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {notifications.length === 0 ? (
          <EmptyState
            iconName="notifications-outline"
            title="All caught up"
            description="Booking confirmations and live queue updates appear here."
          />
        ) : (
          notifications.map((item) => {
            const icon = ICON_MAP[item.type] || ICON_MAP.queue;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  markNotificationRead(item.id);
                  if (item.salonId) {
                    navigation.navigate('SalonDetails', { salonId: item.salonId });
                  }
                }}
                style={[styles.card, !item.read && styles.cardUnread]}
              >
                <View style={styles.iconCircle}>
                  <Ionicons name={icon.name} size={19} color={icon.color} />
                </View>

                <View style={styles.body}>
                  <View style={styles.topRow}>
                    <Text style={styles.title} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.time}>{item.time}</Text>
                  </View>
                  <Text style={styles.message}>{item.body}</Text>
                </View>
              </Pressable>
            );
          })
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
  headerPad: {
    paddingHorizontal: SPACING.lg,
  },
  markAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accentLight,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    gap: SPACING.md,
    alignItems: 'center',
  },
  cardUnread: {
    borderColor: COLORS.accentBorder,
    backgroundColor: COLORS.cardElevated,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  title: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
    flex: 1,
  },
  time: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
  },
  message: {
    ...TYPOGRAPHY.bodySmall,
    marginTop: 3,
    lineHeight: 18,
  },
});
