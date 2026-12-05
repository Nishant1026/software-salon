import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import AuthHeroShell from '../../components/AuthHeroShell';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';

const LOGIN_HERO_PHOTO = require('../../../assets/images/onboarding-1-dark.jpg');

function GoogleLogoIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <Path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <Path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <Path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </Svg>
  );
}

/**
 * 10/10 Editorial Login Screen aligned visually with Splash & Onboarding:
 * Full-bleed atmospheric top dissolve, glass SALON lotus badge, crisp 32px display
 * title, grounded obsidian form sheet, and royal-sapphire pill CTA.
 */
export default function LoginScreen({ navigation, onOpenAllScreens }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  function handleSignIn() {
    navigation.navigate('OtpVerification', {
      mode: 'signup',
      identifier: identifier || '+91 98765 43210',
      displayContact: identifier || '+91 98765 43210',
    });
  }

  return (
    <AuthHeroShell
      eyebrow="MEMBER ACCESS"
      title="Welcome Back."
      subtitle="Your next great look is just a few taps away."
      onBack={() => navigation.goBack()}
      heroImage={LOGIN_HERO_PHOTO}
      footer={
        <View style={styles.footerWrap}>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <Pressable onPress={() => navigation.navigate('Signup')} hitSlop={8}>
              <Text style={styles.signUpLink}>Sign Up</Text>
            </Pressable>
          </View>
          {onOpenAllScreens ? (
            <Pressable
              onPress={onOpenAllScreens}
              hitSlop={8}
              style={styles.allScreensPill}
            >
              <Ionicons name="grid-outline" size={14} color={COLORS.champagne} />
              <Text style={styles.allScreensText}>Preview All App Screens (22 Views)</Text>
            </Pressable>
          ) : null}
        </View>
      }
    >
      <CustomInput
        label="Email or Phone"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="you@example.com or 9876543210"
        leftIconName="mail-outline"
        keyboardType="email-address"
      />

      <CustomInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        leftIconName="lock-closed-outline"
        secureTextEntry
      />

      <View style={styles.optionsRow}>
        <Pressable
          onPress={() => setRememberMe((p) => !p)}
          style={styles.rememberRow}
        >
          <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
            {rememberMe ? (
              <Ionicons name="checkmark" size={13} color={COLORS.ivoryOnDark} />
            ) : null}
          </View>
          <Text style={styles.rememberText}>Remember me</Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('ForgotPassword', { identifier })}
          hitSlop={8}
        >
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </Pressable>
      </View>

      <CustomButton
        title="Sign In"
        onPress={handleSignIn}
        rightIcon={<Ionicons name="arrow-forward" size={18} color={COLORS.ivoryOnDark} />}
      />

      <View style={styles.orRow}>
        <View style={styles.orLine} />
        <Text style={styles.orText}>or</Text>
        <View style={styles.orLine} />
      </View>

      <Pressable
        onPress={handleSignIn}
        style={({ pressed }) => [
          styles.googleButton,
          pressed && styles.googlePressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Continue with Google"
      >
        <GoogleLogoIcon />
        <Text style={styles.googleText}>Continue with Google</Text>
      </Pressable>
    </AuthHeroShell>
  );
}

const styles = StyleSheet.create({
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: SPACING.xl,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  rememberText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14.5,
    color: COLORS.textSecondary,
  },
  forgotText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14.5,
    color: COLORS.accentLight,
    fontWeight: '600',
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.lg + 2,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  orText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginHorizontal: SPACING.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    minHeight: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  googlePressed: {
    opacity: 0.85,
  },
  googleText: {
    ...TYPOGRAPHY.button,
    color: COLORS.textPrimary,
    fontSize: 15.5,
    fontWeight: '600',
  },
  footerWrap: {
    alignItems: 'center',
    gap: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  allScreensPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(226, 196, 141, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.28)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  allScreensText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.champagne,
  },
  footerText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  signUpLink: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 15,
    color: COLORS.accentBright,
    fontWeight: '700',
  },
});
