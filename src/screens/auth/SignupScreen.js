import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthHeroShell from '../../components/AuthHeroShell';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import MobileModal from '../../components/MobileModal';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';

const SIGNUP_HERO_PHOTO = require('../../../assets/images/onboarding-3-dark.jpg');

/**
 * 10/10 Editorial Signup Screen grounded in AuthHeroShell,
 * keeping all 5 registration inputs clean, legible, and unrestricted for UI preview.
 */
export default function SignupScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [legalModal, setLegalModal] = useState(null);

  function handleCreate() {
    navigation.navigate('OtpVerification', {
      mode: 'signup',
      identifier: email || phone || '+91 98765 43210',
      displayContact: phone || email || '+91 98765 43210',
    });
  }

  return (
    <>
      <AuthHeroShell
        eyebrow="JOIN SALON"
        title="Create Your Account."
        subtitle="Discover top salons nearby and book in seconds."
        onBack={() => navigation.goBack()}
        heroImage={SIGNUP_HERO_PHOTO}
        compactHero
        footer={
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={() => navigation.navigate('Login')} hitSlop={8}>
              <Text style={styles.signInLink}>Sign In</Text>
            </Pressable>
          </View>
        }
      >
        <CustomInput
          label="Full Name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Priya Sharma"
          leftIconName="person-outline"
          autoCapitalize="words"
        />

        <CustomInput
          label="Email Address"
          value={email}
          onChangeText={setEmail}
          placeholder="priya@email.com"
          leftIconName="mail-outline"
          keyboardType="email-address"
        />

        <CustomInput
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          placeholder="+91 98765 43210"
          leftIconName="call-outline"
          keyboardType="phone-pad"
        />

        <CustomInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Minimum 6 characters"
          leftIconName="lock-closed-outline"
          secureTextEntry
        />

        <CustomInput
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter password"
          leftIconName="shield-checkmark-outline"
          secureTextEntry
        />

        <Pressable
          onPress={() => setAcceptedTerms((p) => !p)}
          style={styles.termsRow}
        >
          <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
            {acceptedTerms ? (
              <Ionicons name="checkmark" size={13} color={COLORS.ivoryOnDark} />
            ) : null}
          </View>
          <Text style={styles.termsText}>
            I agree to{' '}
            <Text style={styles.legalLink} onPress={() => setLegalModal('terms')}>
              Terms & Conditions
            </Text>{' '}
            and{' '}
            <Text style={styles.legalLink} onPress={() => setLegalModal('privacy')}>
              Privacy Policy
            </Text>
          </Text>
        </Pressable>

        <CustomButton
          title="Create Account"
          onPress={handleCreate}
          rightIcon={<Ionicons name="arrow-forward" size={18} color={COLORS.ivoryOnDark} />}
          style={{ marginTop: SPACING.md }}
        />
      </AuthHeroShell>

      <MobileModal
        visible={Boolean(legalModal)}
        transparent
        animationType="fade"
        onRequestClose={() => setLegalModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={TYPOGRAPHY.h2}>
              {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
            </Text>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalText}>
                {legalModal === 'privacy'
                  ? 'SALON respects your privacy and only uses contact details to coordinate salon appointments and live queue notifications.'
                  : 'Queue wait estimates reflect live salon pace and are not guaranteed exact times.'}
              </Text>
            </ScrollView>
            <CustomButton title="Close" size="md" onPress={() => setLegalModal(null)} />
          </View>
        </View>
      </MobileModal>
    </>
  );
}

const styles = StyleSheet.create({
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
    marginBottom: SPACING.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(13, 19, 34, 0.9)',
  },
  checkboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accentBright,
  },
  termsText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  legalLink: {
    color: COLORS.accentLight,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  signInLink: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 15,
    color: COLORS.accentBright,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  modalCard: {
    backgroundColor: COLORS.cardElevated,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    ...SHADOWS.card,
  },
  modalBody: {
    marginVertical: SPACING.md,
    maxHeight: 220,
  },
  modalText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
});
