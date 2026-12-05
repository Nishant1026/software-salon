import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AmbientBackdrop from '../../components/AmbientBackdrop';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import { BackButton } from '../../components/Header';
import MobileModal from '../../components/MobileModal';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';
import { SALON_IMAGES } from '../../data/mockSalons';

/**
 * Frame 16 — Customer Profile matching Midnight Navy wireframe.
 */
export default function ProfileScreen({
  navigation,
  onSwitchTab,
  onOpenAllScreens,
  onOpenAuthPreview,
  onReplayOnboarding,
  onScroll,
}) {
  const { customerProfile, setCustomerProfile, setAppMode } = useSalonData();

  const [editOpen, setEditOpen] = useState(false);
  const [nameInput, setNameInput] = useState(customerProfile.name);
  const [emailInput, setEmailInput] = useState(customerProfile.email);
  const [phoneInput, setPhoneInput] = useState(customerProfile.phone);
  const [infoModal, setInfoModal] = useState(null);

  const menuItems = [
    {
      icon: 'calendar-outline',
      label: 'My Bookings',
      onPress: () => onSwitchTab('Bookings'),
    },
    {
      icon: 'heart-outline',
      label: 'Favorites',
      onPress: () => onSwitchTab('Favorites'),
    },
    {
      icon: 'notifications-outline',
      label: 'Notifications',
      onPress: () => navigation.navigate('Notifications'),
    },
    {
      icon: 'help-circle-outline',
      label: 'Help & Support',
      onPress: () => setInfoModal('help'),
    },
    {
      icon: 'settings-outline',
      label: 'Settings & Edit Profile',
      onPress: () => {
        setNameInput(customerProfile.name);
        setEmailInput(customerProfile.email);
        setPhoneInput(customerProfile.phone);
        setEditOpen(true);
      },
    },
    {
      icon: 'briefcase-outline',
      label: 'Salon Owner Panel',
      onPress: () => setAppMode('owner'),
    },
    ...(onOpenAllScreens
      ? [
          {
            icon: 'grid-outline',
            label: 'Quick Navigation',
            onPress: onOpenAllScreens,
          },
        ]
      : []),
    {
      icon: 'sparkles-outline',
      label: 'Replay Splash & Onboarding',
      onPress: onReplayOnboarding,
    },
  ];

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
        {/* Top Back Bar & Centered Profile Header with Real Photo Avatar */}
        <View style={styles.topBackRow}>
          <BackButton
            onPress={() => (navigation?.goBack ? navigation.goBack() : onSwitchTab?.('Home'))}
          />
        </View>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Image
              source={SALON_IMAGES.experience}
              style={styles.avatarImg}
              resizeMode="cover"
            />
          </View>
          <Text style={styles.userName}>{customerProfile.name}</Text>
          <Text style={styles.userMeta}>{customerProfile.email}</Text>
        </View>

        <View style={styles.menuCard}>
          {menuItems.map((item, idx) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={[
                styles.menuRow,
                idx < menuItems.length - 1 && styles.menuBorder,
              ]}
            >
              <View style={styles.menuLeft}>
                <Ionicons name={item.icon} size={19} color={COLORS.textSecondary} />
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
            </Pressable>
          ))}

          <Pressable onPress={onOpenAuthPreview} style={styles.logoutRow}>
            <View style={styles.menuLeft}>
              <Ionicons name="log-out-outline" size={19} color={COLORS.error} />
              <Text style={styles.logoutLabel}>Logout / Auth Screens</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>

      <MobileModal
        visible={editOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setEditOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={[TYPOGRAPHY.h2, { marginBottom: 14 }]}>Edit Profile</Text>
            <CustomInput
              label="Full Name"
              value={nameInput}
              onChangeText={setNameInput}
              autoCapitalize="words"
            />
            <CustomInput
              label="Email"
              value={emailInput}
              onChangeText={setEmailInput}
              keyboardType="email-address"
            />
            <CustomInput
              label="Phone"
              value={phoneInput}
              onChangeText={setPhoneInput}
              keyboardType="phone-pad"
            />
            <View style={{ gap: 10 }}>
              <CustomButton
                title="Save Changes"
                size="md"
                onPress={() => {
                  setCustomerProfile({
                    name: nameInput.trim() || customerProfile.name,
                    email: emailInput.trim() || customerProfile.email,
                    phone: phoneInput.trim() || customerProfile.phone,
                  });
                  setEditOpen(false);
                }}
              />
              <CustomButton
                title="Cancel"
                variant="ghost"
                size="sm"
                onPress={() => setEditOpen(false)}
              />
            </View>
          </View>
        </View>
      </MobileModal>

      <MobileModal
        visible={Boolean(infoModal)}
        transparent
        animationType="fade"
        onRequestClose={() => setInfoModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={TYPOGRAPHY.h2}>Help & Support</Text>
            <Text style={[TYPOGRAPHY.bodySmall, { marginTop: 10, marginBottom: 18 }]}>
              Need help with an appointment or live queue token? Contact support@salon.demo.
            </Text>
            <CustomButton
              title="Close"
              variant="secondary"
              size="md"
              onPress={() => setInfoModal(null)}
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
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: 96,
  },
  topBackRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: SPACING.xs,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cardElevated,
    borderWidth: 2,
    borderColor: COLORS.accentBright,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  userName: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
  },
  userMeta: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14,
    marginTop: 3,
  },
  menuCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.subtle,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  menuLabel: {
    ...TYPOGRAPHY.bodyMedium,
    fontSize: 14,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  logoutLabel: {
    ...TYPOGRAPHY.bodyMedium,
    fontSize: 14,
    color: COLORS.error,
    fontWeight: '600',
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
});
