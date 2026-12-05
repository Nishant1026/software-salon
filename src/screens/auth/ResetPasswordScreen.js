import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthHeroShell from '../../components/AuthHeroShell';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';

export default function ResetPasswordScreen({ navigation }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (isSuccess) {
    return (
      <AuthHeroShell
        eyebrow="SECURITY UPDATED"
        title={'Password\nUpdated.'}
        subtitle="Your SALON credentials are ready. Return to Sign In to continue."
        onBack={() => navigation.reset('Login')}
      >
        <View style={styles.successBanner}>
          <View style={styles.successIconCircle}>
            <Ionicons name="checkmark" size={28} color={COLORS.ivoryOnDark} />
          </View>
          <Text style={styles.successTitle}>All Set</Text>
          <Text style={styles.successBody}>
            You can now sign in with your updated password across your devices.
          </Text>
        </View>

        <CustomButton
          title="Back to Sign In"
          onPress={() => navigation.reset('Login')}
          rightIcon={<Ionicons name="arrow-forward" size={18} color={COLORS.ivoryOnDark} />}
          style={styles.button}
        />
      </AuthHeroShell>
    );
  }

  return (
    <AuthHeroShell
      eyebrow="NEW CREDENTIALS"
      title={'Reset\nPassword.'}
      subtitle="Choose a strong new password for your SALON account."
      onBack={() => navigation.goBack()}
    >
      <CustomInput
        label="New Password"
        value={newPassword}
        onChangeText={setNewPassword}
        placeholder="Enter new password"
        leftIconName="lock-closed-outline"
        secureTextEntry
      />

      <CustomInput
        label="Confirm New Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Re-enter password"
        leftIconName="shield-checkmark-outline"
        secureTextEntry
        returnKeyType="done"
        onSubmitEditing={() => setIsSuccess(true)}
      />

      <CustomButton
        title="Update Password"
        onPress={() => setIsSuccess(true)}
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
  successBanner: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    marginBottom: SPACING.xl,
  },
  successIconCircle: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  successTitle: {
    ...TYPOGRAPHY.h2,
    textAlign: 'center',
    marginBottom: 6,
  },
  successBody: {
    ...TYPOGRAPHY.subtitle,
    textAlign: 'center',
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
});
