import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import { BackButton } from '../../components/Header';
import MobileModal from '../../components/MobileModal';
import ServiceCard from '../../components/ServiceCard';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

/**
 * Frame 20 — Owner Services / Staff / Salon Profile Manager.
 */
export default function OwnerManageScreen({ navigation, initialSection = 'services', onScroll }) {
  const {
    salons,
    activeOwnerSalonId,
    addSalonService,
    removeSalonService,
    addSalonStaff,
    toggleStaffAvailability,
    updateSalonProfile,
    setAppMode,
  } = useSalonData();

  const salon = salons.find((s) => s.id === activeOwnerSalonId) || salons[0];
  const [section, setSection] = useState(initialSection);

  const [serviceModal, setServiceModal] = useState(false);
  const [srvName, setSrvName] = useState('');
  const [srvPrice, setSrvPrice] = useState('');
  const [srvDuration, setSrvDuration] = useState('');

  const [staffModal, setStaffModal] = useState(false);
  const [stfName, setStfName] = useState('');
  const [stfRole, setStfRole] = useState('');
  const [stfSpec, setStfSpec] = useState('');

  const [salonName, setSalonName] = useState(salon.name);
  const [salonAddress, setSalonAddress] = useState(salon.address);
  const [salonHours, setSalonHours] = useState(salon.openingHours);
  const [salonPhone, setSalonPhone] = useState(salon.phone);
  const [savedNotice, setSavedNotice] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <BackButton
          onPress={() => (navigation?.goBack ? navigation.goBack() : setAppMode('customer'))}
          style={styles.backBtn}
        />
        <Text style={styles.title}>
          {section === 'services'
            ? 'Services'
            : section === 'staff'
            ? 'Staff'
            : 'Salon Profile'}
        </Text>
      </View>

      <View style={styles.tabsRow}>
        {[
          { id: 'services', label: 'Services' },
          { id: 'staff', label: 'Staff' },
          { id: 'profile', label: 'Profile' },
        ].map((t) => {
          const active = section === t.id;
          return (
            <Pressable
              key={t.id}
              onPress={() => setSection(t.id)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {section === 'services' ? (
          <>
            {salon.services.map((srv, idx) => (
              <ServiceCard
                key={srv.id}
                service={srv}
                selectable={false}
                thumbnail={salon.gallery[idx % salon.gallery.length]}
                rightSlot={
                  <Pressable
                    onPress={() => removeSalonService(salon.id, srv.id)}
                    hitSlop={10}
                  >
                    <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                  </Pressable>
                }
              />
            ))}
            <CustomButton
              title="Add Service"
              onPress={() => setServiceModal(true)}
              style={{ marginTop: SPACING.sm }}
            />
          </>
        ) : null}

        {section === 'staff' ? (
          <>
            {salon.staff.map((stf) => (
              <View key={stf.id} style={styles.itemCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{stf.name}</Text>
                  <Text style={styles.itemSub}>
                    {stf.role} • {stf.specialization}
                  </Text>
                </View>
                <Switch
                  value={stf.available}
                  onValueChange={() => toggleStaffAvailability(salon.id, stf.id)}
                  trackColor={{ false: COLORS.surfaceSecondary, true: COLORS.success }}
                />
              </View>
            ))}
            <CustomButton
              title="Add Staff Member"
              onPress={() => setStaffModal(true)}
              style={{ marginTop: SPACING.sm }}
            />
          </>
        ) : null}

        {section === 'profile' ? (
          <View style={styles.profileCard}>
            <View style={styles.subCard}>
              <View style={styles.subTopRow}>
                <Text style={styles.subLabel}>ANNUAL PARTNER SUBSCRIPTION</Text>
                <View style={styles.subActivePill}>
                  <Text style={styles.subActiveText}>
                    {salon.subscriptionStatus || 'Active'}
                  </Text>
                </View>
              </View>
              <Text style={styles.subPlanName}>
                {salon.registrationPlan || '1-Year Partner Pass'} • ₹{salon.registrationFeePaid || 499}/yr
              </Text>
              <Text style={styles.subValidity}>
                {salon.subscriptionStartDate && salon.subscriptionExpiryDate
                  ? `Valid ${salon.subscriptionStartDate} – ${salon.subscriptionExpiryDate}`
                  : '365-Day Partner Access Active'}
              </Text>
            </View>

            <Image
              source={salon.coverImage}
              style={styles.coverThumb}
              resizeMode="cover"
            />
            <CustomInput
              label="Salon Name"
              value={salonName}
              onChangeText={setSalonName}
              autoCapitalize="words"
            />
            <CustomInput
              label="Address"
              value={salonAddress}
              onChangeText={setSalonAddress}
              autoCapitalize="words"
            />
            <CustomInput
              label="Opening Hours"
              value={salonHours}
              onChangeText={setSalonHours}
            />
            <CustomInput
              label="Contact Phone"
              value={salonPhone}
              onChangeText={setSalonPhone}
              keyboardType="phone-pad"
            />

            {savedNotice ? (
              <Text style={styles.savedText}>Salon profile updated.</Text>
            ) : null}

            <CustomButton
              title="Save Salon Profile"
              onPress={() => {
                updateSalonProfile(salon.id, {
                  name: salonName.trim() || salon.name,
                  address: salonAddress.trim() || salon.address,
                  openingHours: salonHours.trim() || salon.openingHours,
                  phone: salonPhone.trim() || salon.phone,
                });
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 2000);
              }}
            />

            <CustomButton
              title="Register Another Salon"
              variant="outline"
              onPress={() => navigation.navigate('OwnerRegisterSalon')}
              style={{ marginTop: 10 }}
            />

            <CustomButton
              title="Switch to Customer App"
              variant="ghost"
              onPress={() => setAppMode('customer')}
              style={{ marginTop: 6 }}
            />
          </View>
        ) : null}
      </ScrollView>

      <MobileModal
        visible={serviceModal}
        transparent
        animationType="fade"
        onRequestClose={() => setServiceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={[TYPOGRAPHY.h2, { marginBottom: 14 }]}>Add Service</Text>
            <CustomInput
              label="Service Name"
              value={srvName}
              onChangeText={setSrvName}
              placeholder="e.g., Keratin Spa"
              autoCapitalize="words"
            />
            <CustomInput
              label="Price (₹)"
              value={srvPrice}
              onChangeText={setSrvPrice}
              placeholder="450"
              keyboardType="numeric"
            />
            <CustomInput
              label="Duration (minutes)"
              value={srvDuration}
              onChangeText={setSrvDuration}
              placeholder="30"
              keyboardType="numeric"
            />
            <View style={{ gap: 10 }}>
              <CustomButton
                title="Add Service"
                size="md"
                onPress={() => {
                  if (!srvName.trim()) return;
                  addSalonService(salon.id, {
                    name: srvName,
                    price: srvPrice,
                    duration: srvDuration,
                  });
                  setSrvName('');
                  setSrvPrice('');
                  setSrvDuration('');
                  setServiceModal(false);
                }}
              />
              <CustomButton
                title="Cancel"
                variant="ghost"
                size="sm"
                onPress={() => setServiceModal(false)}
              />
            </View>
          </View>
        </View>
      </MobileModal>

      <MobileModal
        visible={staffModal}
        transparent
        animationType="fade"
        onRequestClose={() => setStaffModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={[TYPOGRAPHY.h2, { marginBottom: 14 }]}>Add Stylist</Text>
            <CustomInput
              label="Stylist Name"
              value={stfName}
              onChangeText={setStfName}
              placeholder="e.g., Maya Kapoor"
              autoCapitalize="words"
            />
            <CustomInput
              label="Role"
              value={stfRole}
              onChangeText={setStfRole}
              placeholder="Senior Stylist"
              autoCapitalize="words"
            />
            <CustomInput
              label="Specialization"
              value={stfSpec}
              onChangeText={setStfSpec}
              placeholder="Hair Color & Cuts"
              autoCapitalize="words"
            />
            <View style={{ gap: 10 }}>
              <CustomButton
                title="Add Staff Member"
                size="md"
                onPress={() => {
                  if (!stfName.trim()) return;
                  addSalonStaff(salon.id, {
                    name: stfName,
                    role: stfRole,
                    specialization: stfSpec,
                  });
                  setStfName('');
                  setStfRole('');
                  setStfSpec('');
                  setStaffModal(false);
                }}
              />
              <CustomButton
                title="Cancel"
                variant="ghost"
                size="sm"
                onPress={() => setStaffModal(false)}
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
  tabsRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.pill,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
  },
  tabPillActive: {
    backgroundColor: COLORS.accent,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.ivoryOnDark,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.base,
    paddingBottom: 96,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  itemName: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
  },
  itemSub: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  profileCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  coverThumb: {
    width: '100%',
    height: 140,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.base,
  },
  subCard: {
    backgroundColor: COLORS.champagneSoft,
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.30)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.base,
  },
  subTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  subLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.champagne,
  },
  subActivePill: {
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  subActiveText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.success,
  },
  subPlanName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subValidity: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  savedText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontWeight: '600',
    marginBottom: SPACING.md,
    textAlign: 'center',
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
