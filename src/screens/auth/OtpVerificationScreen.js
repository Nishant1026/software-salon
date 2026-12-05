import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthHeroShell from '../../components/AuthHeroShell';
import CustomButton from '../../components/CustomButton';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';

const OTP_LENGTH = 6;
const OTP_HERO_PHOTO = require('../../../assets/images/onboarding-2-dark.jpg');

/**
 * 10/10 Editorial 6-digit OTP Verification Screen inside AuthHeroShell.
 */
export default function OtpVerificationScreen({ navigation, route }) {
  const {
    mode = 'signup',
    displayContact = '+91 98765 43210',
    identifier = '',
  } = route.params || {};

  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const hiddenInputRef = useRef(null);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  function handleContinue() {
    if (mode === 'reset') {
      navigation.navigate('ResetPassword', { identifier });
    } else {
      navigation.enterHome?.();
    }
  }

  return (
    <AuthHeroShell
      eyebrow="SECURITY CODE"
      title={'Verify Your\nAccount.'}
      subtitle="Enter the 6-digit verification code sent to your registered contact."
      onBack={() => navigation.goBack()}
      heroImage={OTP_HERO_PHOTO}
    >
      <View style={styles.contactBadge}>
        <View style={styles.contactIconCircle}>
          <Ionicons name="shield-checkmark" size={16} color={COLORS.accentLight} />
        </View>
        <View style={styles.contactMeta}>
          <Text style={styles.contactLabel}>Code sent to</Text>
          <Text style={styles.contactValue}>{displayContact}</Text>
        </View>
      </View>

      <Pressable
        onPress={() => hiddenInputRef.current?.focus()}
        style={styles.otpRow}
      >
        {Array.from({ length: OTP_LENGTH }).map((_, index) => {
          const char = code[index] || '';
          const isPlaceholder = !char;
          const isActive =
            code.length === index ||
            (code.length === OTP_LENGTH && index === OTP_LENGTH - 1);
          return (
            <View
              key={index}
              style={[
                styles.otpBox,
                Boolean(char) && styles.otpBoxFilled,
                isActive && styles.otpBoxActive,
              ]}
            >
              <Text
                style={[
                  styles.otpDigit,
                  isPlaceholder && styles.otpPlaceholderDigit,
                ]}
              >
                {char || String(index + 1)}
              </Text>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={hiddenInputRef}
        value={code}
        onChangeText={(text) =>
          setCode(text.replace(/\D/g, '').slice(0, OTP_LENGTH))
        }
        keyboardType="number-pad"
        maxLength={OTP_LENGTH}
        autoFocus
        style={styles.hiddenInput}
      />

      <CustomButton
        title="Verify & Continue"
        onPress={handleContinue}
        rightIcon={<Ionicons name="arrow-forward" size={18} color={COLORS.ivoryOnDark} />}
        style={styles.verifyBtn}
      />

      <Pressable
        onPress={() => {
          if (secondsLeft === 0) setSecondsLeft(30);
        }}
        style={styles.resendWrap}
      >
        <Text
          style={[
            styles.resendText,
            secondsLeft === 0 && styles.resendActive,
          ]}
        >
          {secondsLeft === 0
            ? 'Resend Verification Code'
            : `Resend Code in 00:${String(secondsLeft).padStart(2, '0')}`}
        </Text>
      </Pressable>
    </AuthHeroShell>
  );
}

const styles = StyleSheet.create({
  contactBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.xl,
  },
  contactIconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactMeta: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  contactValue: {
    fontSize: 15.5,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginTop: 2,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.xl,
  },
  otpBox: {
    flex: 1,
    height: 62,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    backgroundColor: 'rgba(13, 19, 34, 0.90)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: {
    borderColor: COLORS.accentBorder,
    backgroundColor: 'rgba(21, 34, 62, 0.96)',
  },
  otpBoxActive: {
    borderColor: COLORS.accentBright,
    borderWidth: 1.5,
  },
  otpDigit: {
    ...TYPOGRAPHY.h2,
    fontSize: 24,
    color: COLORS.textPrimary,
  },
  otpPlaceholderDigit: {
    color: 'rgba(148, 163, 184, 0.28)',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
    ...Platform.select({
      web: { outlineStyle: 'none' },
      default: {},
    }),
  },
  verifyBtn: {
    marginTop: SPACING.xs,
  },
  resendWrap: {
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  resendText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14.5,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  resendActive: {
    color: COLORS.accentBright,
    fontWeight: '700',
  },
});
