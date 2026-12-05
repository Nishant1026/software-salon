import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import Header from '../../components/Header';
import ScreenContainer from '../../components/ScreenContainer';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

export default function OwnerRegisterSalonScreen({ navigation }) {
  const { registerNewSalon } = useSalonData();

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [openingHours, setOpeningHours] = useState('10:00 AM – 09:00 PM');
  const [initialServiceName, setInitialServiceName] = useState('Signature Haircut');
  const [initialServicePrice, setInitialServicePrice] = useState('300');
  const [initialStaffName, setInitialStaffName] = useState('');
  const [error, setError] = useState('');

  function handleRegister() {
    if (!name.trim() || !address.trim()) {
      setError('Please enter your salon name and street address.');
      return;
    }

    registerNewSalon({
      name,
      tagline,
      address,
      phone,
      openingHours,
      initialServiceName,
      initialServicePrice,
      initialStaffName,
    });
    navigation.goBack();
  }

  return (
    <ScreenContainer>
      <Header
        title="Register Salon"
        subtitle="Partner Onboarding"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.headerBlock}>
        <Text style={TYPOGRAPHY.label}>MULTI-SALON PLATFORM</Text>
        <Text style={styles.heading}>Add Your Salon</Text>
        <Text style={styles.subtitle}>
          Publish your salon profile, initial service, and live queue workspace.
        </Text>
      </View>

      <View style={styles.card}>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <CustomInput
          label="Salon Name"
          value={name}
          onChangeText={(t) => {
            setName(t);
            if (error) setError('');
          }}
          placeholder="e.g., Maison Ivory Studio"
          autoCapitalize="words"
        />
        <CustomInput
          label="Tagline"
          value={tagline}
          onChangeText={setTagline}
          placeholder="e.g., Tailored Hair & Botanical Spa"
          autoCapitalize="sentences"
        />
        <CustomInput
          label="Address"
          value={address}
          onChangeText={(t) => {
            setAddress(t);
            if (error) setError('');
          }}
          placeholder="14th Main, Indiranagar, Bengaluru"
          autoCapitalize="words"
        />
        <CustomInput
          label="Contact Phone"
          value={phone}
          onChangeText={setPhone}
          placeholder="+91 98450 12345"
          keyboardType="phone-pad"
        />
        <CustomInput
          label="Opening Hours"
          value={openingHours}
          onChangeText={setOpeningHours}
        />
        <CustomInput
          label="First Service Name"
          value={initialServiceName}
          onChangeText={setInitialServiceName}
          autoCapitalize="words"
        />
        <CustomInput
          label="Service Price (₹)"
          value={initialServicePrice}
          onChangeText={setInitialServicePrice}
          keyboardType="numeric"
        />
        <CustomInput
          label="Lead Stylist Name"
          value={initialStaffName}
          onChangeText={setInitialStaffName}
          placeholder="e.g., Aarohi Verma"
          autoCapitalize="words"
        />

        <CustomButton title="Register & Open Dashboard" onPress={handleRegister} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  heading: {
    ...TYPOGRAPHY.h1,
    marginTop: 4,
  },
  subtitle: {
    ...TYPOGRAPHY.subtitle,
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    marginBottom: SPACING.md,
  },
});
