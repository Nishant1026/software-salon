import React, { useState } from 'react';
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
import AmbientBackdrop from '../../components/AmbientBackdrop';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import Header from '../../components/Header';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

/**
 * Executive Business Details & Service Pricing Setup Page:
 * Clean editorial hierarchy, balanced 1-line service rows, fixed-width price inputs,
 * and multiline salon description box matching the Midnight Obsidian design system.
 */
export default function VendorBusinessSetupScreen({
  navigation,
  salon: propSalon,
  isFirstSetup = false,
  onSwitchTab,
}) {
  const {
    salons,
    activeOwnerSalonId,
    completeVendorSetup,
    logoutVendor,
    setAppMode,
  } = useSalonData();

  const salon =
    propSalon || salons.find((s) => s.id === activeOwnerSalonId) || salons[0];

  const [tagline, setTagline] = useState(
    salon?.tagline || 'Precision Haircuts, Beard & Grooming'
  );
  const [description, setDescription] = useState(
    salon?.description ||
      'Verified partner salon offering live wait-time visibility and online appointments.'
  );
  const [openingHours, setOpeningHours] = useState(
    salon?.openingHours || '10:00 AM – 09:00 PM'
  );
  const [services, setServices] = useState(() =>
    (salon?.services || []).map((s) => ({
      ...s,
      priceStr: String(s.price || 200),
      durationStr: String(s.duration || 25),
    }))
  );

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDuration, setNewDuration] = useState('30');
  const [error, setError] = useState('');

  function handleUpdateServiceField(index, field, val) {
    setServices((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: val } : item))
    );
  }

  function handleRemoveService(index) {
    if (services.length <= 1) {
      setError('Keep at least 1 service listed for customers.');
      return;
    }
    setServices((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleAddService() {
    const priceNum = Number(newPrice);
    if (!newName.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
      setError('Enter a service name and valid price (₹).');
      return;
    }
    setError('');
    setServices((prev) => [
      ...prev,
      {
        id: `srv-${Date.now()}`,
        name: newName.trim(),
        category: 'Haircut',
        price: priceNum,
        priceStr: String(priceNum),
        duration: Number(newDuration) || 30,
        durationStr: String(Number(newDuration) || 30),
        popular: false,
        description: 'Custom salon service.',
      },
    ]);
    setNewName('');
    setNewPrice('');
  }

  function handleSaveAndOpen() {
    const invalidService = services.find(
      (s) => !s.name?.trim() || !Number.isFinite(Number(s.priceStr)) || Number(s.priceStr) <= 0
    );
    if (invalidService) {
      setError(`Please enter a valid price (₹) for "${invalidService.name || 'Service'}".`);
      return;
    }

    const normalized = services.map((s) => ({
      ...s,
      price: Number(s.priceStr),
      duration: Number(s.durationStr) || 25,
    }));

    completeVendorSetup(salon.id, {
      tagline,
      description,
      openingHours,
      services: normalized,
    });

    setAppMode('owner');
    onSwitchTab?.('Dashboard');
    if (!isFirstSetup && navigation?.goBack) {
      navigation.goBack();
    } else {
      navigation?.popToTop?.();
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AmbientBackdrop variant="subtle" />

      <ScrollView
        style={{ flex: 1, zIndex: 2 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <Header
          title="Business & Pricing"
          subtitle={salon?.name}
          onBack={() => {
            if (!isFirstSetup && navigation?.goBack) {
              navigation.goBack();
            } else {
              logoutVendor();
              setAppMode('customer');
            }
          }}
        />

        <View style={styles.heroBlock}>
          <View style={styles.stepPill}>
            <Ionicons name="sparkles" size={12} color={COLORS.champagne} />
            <Text style={styles.stepPillText}>
              {isFirstSetup ? 'STEP 2 • BUSINESS SETUP' : 'MANAGE SHOP MENU'}
            </Text>
          </View>
          <Text style={styles.heading}>Set Details & Prices</Text>
          <Text style={styles.subtitle}>
            Configure your service rates, timings, and shop summary visible on Customer Home.
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={15} color={COLORS.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Card 1: Business Info */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.sectionIconBox}>
              <Ionicons name="storefront-outline" size={16} color={COLORS.champagne} />
            </View>
            <Text style={styles.cardTitle}>Business Information</Text>
          </View>

          <CustomInput
            label="Salon Tagline"
            value={tagline}
            onChangeText={setTagline}
            placeholder="Unisex Hair, Beard & Grooming Studio"
            leftIconName="ribbon-outline"
          />

          <CustomInput
            label="Opening Hours"
            value={openingHours}
            onChangeText={setOpeningHours}
            placeholder="10:00 AM – 09:00 PM"
            leftIconName="time-outline"
          />

          <CustomInput
            label="About Your Salon"
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your specialties & hygiene standards"
            leftIconName="document-text-outline"
            multiline
            numberOfLines={3}
            containerStyle={{ marginBottom: 0 }}
          />
        </View>

        {/* Card 2: Service Menu & Prices */}
        <View style={styles.card}>
          <View style={styles.cardHeaderSplit}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.sectionIconBox}>
                <Ionicons name="pricetags-outline" size={16} color={COLORS.accentBright} />
              </View>
              <Text style={styles.cardTitle}>Service Menu & Prices</Text>
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{services.length} Listed</Text>
            </View>
          </View>

          <Text style={styles.cardSub}>
            Adjust your rate card or add new services anytime.
          </Text>

          <View style={styles.servicesList}>
            {services.map((srv, idx) => (
              <View key={srv.id || idx} style={styles.serviceRow}>
                <View style={styles.serviceInfoCol}>
                  <Text style={styles.serviceName} numberOfLines={2}>
                    {srv.name}
                  </Text>
                  <View style={styles.durationRow}>
                    <Ionicons name="time-outline" size={12} color={COLORS.textMuted} />
                    <Text style={styles.serviceMeta}>{srv.durationStr} min</Text>
                  </View>
                </View>

                <View style={styles.rowRightControls}>
                  <View style={styles.priceBoxWrap}>
                    <Text style={styles.rupeePrefix}>₹</Text>
                    <TextInput
                      value={srv.priceStr}
                      onChangeText={(val) => {
                        setError('');
                        handleUpdateServiceField(idx, 'priceStr', val.replace(/\D/g, ''));
                      }}
                      placeholder="200"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="number-pad"
                      selectTextOnFocus
                      maxLength={5}
                      style={styles.priceInput}
                      accessibilityLabel={`${srv.name} price`}
                    />
                  </View>

                  <Pressable
                    onPress={() => handleRemoveService(idx)}
                    hitSlop={8}
                    style={styles.trashBtn}
                    accessibilityLabel={`Remove ${srv.name}`}
                  >
                    <Ionicons name="trash-outline" size={16} color={COLORS.error} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>

          {/* Add Custom Service Box */}
          <View style={styles.addServiceBlock}>
            <Text style={styles.addHeading}>Add Custom Service</Text>
            <View style={styles.addInputsRow}>
              <View style={{ flex: 1.55 }}>
                <Text style={styles.miniLabel}>Service Name</Text>
                <TextInput
                  value={newName}
                  onChangeText={setNewName}
                  placeholder="e.g., Keratin Spa"
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.inlineInput}
                />
              </View>
              <View style={{ flex: 0.9 }}>
                <Text style={styles.miniLabel}>Price (₹)</Text>
                <TextInput
                  value={newPrice}
                  onChangeText={(t) => setNewPrice(t.replace(/\D/g, ''))}
                  placeholder="499"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  style={styles.inlineInput}
                />
              </View>
              <View style={{ flex: 0.65 }}>
                <Text style={styles.miniLabel}>Mins</Text>
                <TextInput
                  value={newDuration}
                  onChangeText={(t) => setNewDuration(t.replace(/\D/g, ''))}
                  placeholder="30"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  style={styles.inlineInput}
                />
              </View>
            </View>
            <CustomButton
              title="+ Add Service to Menu"
              variant="secondary"
              size="sm"
              onPress={handleAddService}
              style={{ marginTop: SPACING.md }}
            />
          </View>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={15} color={COLORS.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <CustomButton
          title="Save & Open Dashboard"
          onPress={handleSaveAndOpen}
          rightIcon={<Ionicons name="checkmark-circle" size={18} color={COLORS.ivoryOnDark} />}
          style={styles.submitBtn}
        />
      </ScrollView>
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
    paddingBottom: SPACING.xxl,
  },
  heroBlock: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: COLORS.champagneSoft,
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.28)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: SPACING.sm,
  },
  stepPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: COLORS.champagne,
  },
  heading: {
    ...TYPOGRAPHY.h1,
    fontSize: 27,
    lineHeight: 33,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 5,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.errorSoft,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginBottom: SPACING.md,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.error,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  cardHeaderSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: SPACING.md,
  },
  sectionIconBox: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
  },
  countBadge: {
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: SPACING.md,
  },
  countBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.accentLight,
  },
  cardSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    marginBottom: SPACING.md,
  },
  servicesList: {
    gap: 10,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: 12,
  },
  serviceInfoCol: {
    flex: 1,
    paddingRight: SPACING.sm + 2,
  },
  serviceName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  serviceMeta: {
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  rowRightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  priceBoxWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 102,
    height: 42,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    paddingHorizontal: 10,
  },
  rupeePrefix: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.champagne,
    marginRight: 5,
  },
  priceInput: {
    width: 64,
    minWidth: 0,
    height: 40,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    paddingHorizontal: 2,
    paddingVertical: 0,
    textAlign: 'left',
    ...Platform.select({
      web: { outlineStyle: 'none' },
      default: {},
    }),
  },
  trashBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(248, 113, 113, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addServiceBlock: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addHeading: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.accentLight,
    marginBottom: SPACING.sm + 2,
  },
  addInputsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  miniLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 5,
  },
  inlineInput: {
    width: '100%',
    minWidth: 0,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
    fontSize: 14,
    paddingHorizontal: 11,
    height: 44,
    ...Platform.select({
      web: { outlineStyle: 'none' },
      default: {},
    }),
  },
  submitBtn: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
});
