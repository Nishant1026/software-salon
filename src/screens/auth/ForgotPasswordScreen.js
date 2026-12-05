import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthHeroShell from '../../components/AuthHeroShell';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import { COLORS, SPACING } from '../../constants/theme';

export default function ForgotPasswordScreen({ navigation, route }) {
  const initialIdentifier = route.params?.identifier || '';
  const [identifier, setIdentifier] = useState(initialIdentifier);

  function handleSendCode() {
    navigation.navigate('OtpVerification', {
      mode: 'reset',
      identifier: identifier || 'demo@salon.com',
      displayContact: identifier.trim() || '+91 98765 43210',
    });
  }

  return (
    <AuthHeroShell
      eyebrow="ACCOUNT RECOVERY"
      title={'Forgot\nPassword.'}
      subtitle="Enter your registered email or phone number to receive a recovery code."
      onBack={() => navigation.goBack()}
    >
      <CustomInput
        label="Email or Phone Number"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="you@example.com or 9876543210"
        leftIconName="mail-outline"
        keyboardType="email-address"
        returnKeyType="done"
        onSubmitEditing={handleSendCode}
      />

      <CustomButton
        title="Send Verification Code"
        onPress={handleSendCode}
        rightIcon={<Ionicons name="arrow-forward" size={18} color={COLORS.ivoryOnDark} />}
        style={styles.button}
      />
    </AuthHeroShell>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: SPACING.md,
  },
});
