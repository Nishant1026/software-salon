import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import Header from '../../components/Header';
import ScreenContainer from '../../components/ScreenContainer';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

const ANNUAL_PLANS = [
  {
    id: 'starter',
    label: '1-Year Partner Pass',
    price: 499,
    period: '/ 1 year',
    perks: '365 Days • Home Listing & Online Bookings',
  },
  {
    id: 'pro',
    label: 'Annual Pro Featured',
    price: 999,
    period: '/ 1 year',
    perks: '365 Days • Priority Home Slot & Featured Badge',
  },
];

const PAYMENT_METHODS = ['UPI', 'Card', 'NetBanking'];

export default function OwnerRegisterSalonScreen({ navigation }) {
  const { registerNewSalon, setAppMode } = useSalonData();

  const [selectedPlanId, setSelectedPlanId] = useState('starter');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [ownerName, setOwnerName] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const selectedPlan =
    ANNUAL_PLANS.find((p) => p.id === selectedPlanId) || ANNUAL_PLANS[0];

  function handlePayAndRegister() {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!ownerName.trim() || !name.trim() || !address.trim()) {
      setError('Please enter owner name, salon name, and shop address.');
      return;
    }
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    registerNewSalon({
      ownerName,
      name,
      address,
      phone,
      planLabel: selectedPlan.label,
      planPrice: selectedPlan.price,
      paymentMethod,
      autoSignIn: true,
      skipSetup: false,
    });
    setAppMode('owner');
    navigation.popToTop();
  }

  return (
    <ScreenContainer>
      <Header
        title="Annual Partner Listing"
        subtitle="1-Year Subscription"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.headerBlock}>
        <Text style={TYPOGRAPHY.label}>365-DAY PARTNER MEMBERSHIP</Text>
        <Text style={styles.heading}>Add Your Salon</Text>
        <Text style={styles.subtitle}>
          Select a 1-year subscription plan to activate your salon, then configure your service prices on the next step.
        </Text>
      </View>

      <Text style={styles.sectionLabel}>1. CHOOSE 1-YEAR SUBSCRIPTION</Text>
      <View style={styles.plansRow}>
        {ANNUAL_PLANS.map((plan) => {
          const active = plan.id === selectedPlanId;
          return (
            <Pressable
              key={plan.id}
              onPress={() => setSelectedPlanId(plan.id)}
              style={[styles.planCard, active && styles.planCardActive]}
            >
              <View style={styles.planTop}>
                <Text style={styles.planName}>{plan.label}</Text>
                {active ? (
                  <Ionicons name="checkmark-circle" size={18} color={COLORS.accentBright} />
                ) : null}
              </View>
              <Text style={styles.planPrice}>
                ₹{plan.price}
                <Text style={styles.planPeriod}> {plan.period}</Text>
              </Text>
              <Text style={styles.planPerks}>{plan.perks}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>2. PARTNER DETAILS</Text>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <CustomInput
          label="Owner Full Name"
          value={ownerName}
          onChangeText={(t) => {
            setOwnerName(t);
            if (error) setError('');
          }}
          placeholder="Aman Verma"
          autoCapitalize="words"
        />
        <CustomInput
          label="Salon Name"
          value={name}
          onChangeText={(t) => {
            setName(t);
            if (error) setError('');
          }}
          placeholder="Royal Fade Studio"
          autoCapitalize="words"
        />
        <CustomInput
          label="Locality & City"
          value={address}
          onChangeText={(t) => {
            setAddress(t);
            if (error) setError('');
          }}
          placeholder="Vijay Nagar, Indore"
          autoCapitalize="words"
        />
        <CustomInput
          label="Contact Mobile"
          value={phone}
          onChangeText={(t) => {
            setPhone(t);
            if (error) setError('');
          }}
          placeholder="98450 12345"
          keyboardType="phone-pad"
        />

        <Text style={styles.sectionLabel}>3. ANNUAL PAYMENT ({paymentMethod})</Text>
        <View style={styles.payRow}>
          {PAYMENT_METHODS.map((method) => {
            const active = paymentMethod === method;
            return (
              <Pressable
                key={method}
                onPress={() => setPaymentMethod(method)}
                style={[styles.payPill, active && styles.payPillActive]}
              >
                <Text style={[styles.payText, active && styles.payTextActive]}>
                  {method}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <CustomButton
          title={`Pay ₹${selectedPlan.price} (1 Year) & Continue`}
          onPress={handlePayAndRegister}
          style={{ marginTop: SPACING.md }}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  heading: {
    ...TYPOGRAPHY.h1,
    fontSize: 24,
    marginTop: 4,
  },
  subtitle: {
    ...TYPOGRAPHY.subtitle,
    marginTop: 4,
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.champagne,
    marginBottom: SPACING.sm,
  },
  plansRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: SPACING.base,
  },
  planCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  planCardActive: {
    backgroundColor: 'rgba(37, 99, 235, 0.14)',
    borderColor: COLORS.accentBright,
  },
  planTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  planPrice: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.champagne,
    marginTop: 4,
  },
  planPeriod: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  planPerks: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 6,
    lineHeight: 15,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  payRow: {
    flexDirection: 'row',
    gap: 8,
  },
  payPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  payPillActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accentBright,
  },
  payText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  payTextActive: {
    color: COLORS.accentLight,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    marginBottom: SPACING.sm,
  },
});
