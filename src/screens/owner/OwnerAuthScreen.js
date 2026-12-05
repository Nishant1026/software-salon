import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthHeroShell from '../../components/AuthHeroShell';
import CustomButton from '../../components/CustomButton';
import CustomInput from '../../components/CustomInput';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useSalonData } from '../../context/SalonDataContext';

const ANNUAL_FEE = 499;
const PAYMENT_OPTIONS = ['UPI', 'Card'];
const OTP_LENGTH = 6;

export default function OwnerAuthScreen({ navigation, onEnterVendorDashboard }) {
  const { loginVendor, registerNewSalon, setAppMode } = useSalonData();

  // 'login' | 'register' | 'otp'
  const [step, setStep] = useState('login');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');

  // Registration form fields (1-Year Partner Plan only, NO service prices here)
  const [ownerName, setOwnerName] = useState('');
  const [salonName, setSalonName] = useState('');
  const [address, setAddress] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPin, setRegPin] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [pendingReg, setPendingReg] = useState(null);

  // OTP state with real countdown & SMS autofill code
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('482910');
  const [resendSeconds, setResendSeconds] = useState(30);
  const otpInputRef = useRef(null);

  const [verifiedNotice, setVerifiedNotice] = useState('');
  const [error, setError] = useState('');

  const isFromAuthFlow = Boolean(onEnterVendorDashboard);

  useEffect(() => {
    if (step !== 'otp' || resendSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, resendSeconds]);

  function handleBack() {
    if (step === 'otp') {
      setStep('register');
      setError('');
      return;
    }
    if (isFromAuthFlow && navigation?.goBack) {
      navigation.goBack();
    } else {
      setAppMode('customer');
    }
  }

  function handleLogin() {
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter your registered 10-digit mobile number.');
      return;
    }
    if (pin.trim().length < 4) {
      setError('Please enter your 4-digit Partner PIN.');
      return;
    }

    const res = loginVendor({ phone, pin });
    if (res && res.ok === false) {
      setError(res.error || 'Incorrect mobile number or PIN.');
      return;
    }
    if (onEnterVendorDashboard) {
      onEnterVendorDashboard();
    }
  }

  function handleProceedToOtp() {
    const cleanPhone = regPhone.replace(/\D/g, '');
    if (!ownerName.trim() || !salonName.trim() || !address.trim()) {
      setError('Please complete owner name, salon name, and area.');
      return;
    }
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit business mobile number.');
      return;
    }
    if (regPin.trim().length < 4) {
      setError('Please set a 4-digit security PIN for login.');
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setResendSeconds(30);
    setError('');
    setPendingReg({
      ownerName: ownerName.trim(),
      name: salonName.trim(),
      address: address.trim(),
      phone: regPhone.trim(),
      pin: regPin.trim(),
      planLabel: '1-Year Partner Pass',
      planPrice: ANNUAL_FEE,
      paymentMethod,
    });
    setOtpCode('');
    setStep('otp');
  }

  function handleResendOtp() {
    if (resendSeconds > 0) return;
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setResendSeconds(30);
    setOtpCode('');
    setError('');
  }

  function handleVerifyOtp() {
    if (otpCode.trim().length !== OTP_LENGTH) {
      setError('Enter the 6-digit verification code sent to your mobile.');
      return;
    }
    if (!pendingReg) return;

    registerNewSalon({
      ...pendingReg,
      autoSignIn: false,
      skipSetup: false,
    });

    setPhone(pendingReg.phone);
    setPin(pendingReg.pin);
    setPendingReg(null);
    setOtpCode('');
    setError('');
    setVerifiedNotice(
      `1-Year Partner Pass (₹${ANNUAL_FEE}) active! Sign in to set your service menu & prices.`
    );
    setStep('login');
  }

  return (
    <AuthHeroShell
      eyebrow={
        step === 'otp'
          ? 'SECURITY VERIFICATION'
          : 'PARTNER SUBSCRIPTION PORTAL'
      }
      title={
        step === 'otp'
          ? 'Verify Number.'
          : step === 'login'
          ? 'Partner Login.'
          : '1-Year Partner.'
      }
      subtitle={
        step === 'otp'
          ? `We sent a 6-digit SMS verification code to ${pendingReg?.phone || regPhone}.`
          : step === 'login'
          ? 'Access your salon profile, online bookings & live walk-in tracker.'
          : 'Launch your salon online with an all-inclusive 1-Year Partner subscription.'
      }
      onBack={handleBack}
      compactHero={step === 'register'}
      footer={
        isFromAuthFlow && step !== 'otp' ? (
          <View style={styles.footer}>
            <Text style={styles.footerText}>Booking a salon visit? </Text>
            <Pressable onPress={() => navigation?.goBack?.()} hitSlop={8}>
              <Text style={styles.switchLink}>Customer Login</Text>
            </Pressable>
          </View>
        ) : null
      }
    >
      {step !== 'otp' ? (
        <View style={styles.segmentWrap}>
          <Pressable
            onPress={() => {
              setStep('login');
              setError('');
            }}
            style={[styles.segmentBtn, step === 'login' && styles.segmentBtnActive]}
          >
            <Text style={[styles.segmentText, step === 'login' && styles.segmentTextActive]}>
              Partner Login
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setStep('register');
              setVerifiedNotice('');
              setError('');
            }}
            style={[styles.segmentBtn, step === 'register' && styles.segmentBtnActive]}
          >
            <Text style={[styles.segmentText, step === 'register' && styles.segmentTextActive]}>
              1-Year Plan (₹{ANNUAL_FEE})
            </Text>
          </Pressable>
        </View>
      ) : null}

      {verifiedNotice ? (
        <View style={styles.verifiedBox}>
          <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
          <Text style={styles.verifiedText}>{verifiedNotice}</Text>
        </View>
      ) : null}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {step === 'login' ? (
        <>
          <CustomInput
            label="Registered Mobile Number"
            value={phone}
            onChangeText={(t) => {
              setPhone(t);
              if (error) setError('');
            }}
            placeholder="98260 11223"
            leftIconName="call-outline"
            keyboardType="phone-pad"
          />

          <CustomInput
            label="Partner PIN"
            value={pin}
            onChangeText={(t) => {
              setPin(t.replace(/\D/g, '').slice(0, 6));
              if (error) setError('');
            }}
            placeholder="4-digit security PIN"
            leftIconName="lock-closed-outline"
            keyboardType="numeric"
            secureTextEntry
          />

          <CustomButton
            title="Sign In to Salon Dashboard"
            onPress={handleLogin}
            rightIcon={<Ionicons name="arrow-forward" size={18} color={COLORS.ivoryOnDark} />}
            style={{ marginTop: SPACING.sm }}
          />
        </>
      ) : null}

      {step === 'register' ? (
        <>
          {/* Annual 1-Year Partner Plan Summary Card */}
          <View style={styles.annualCard}>
            <View style={styles.annualTop}>
              <Text style={styles.annualBadge}>ANNUAL PARTNER PASS • 365 DAYS</Text>
              <Text style={styles.annualPrice}>
                ₹{ANNUAL_FEE}
                <Text style={styles.annualPeriod}> / year</Text>
              </Text>
            </View>
            <Text style={styles.annualPerks}>
              Full Home listing, online appointment calendar & live crowd visibility for 1 full year.
            </Text>
          </View>

          <CustomInput
            label="Owner Full Name"
            value={ownerName}
            onChangeText={(t) => {
              setOwnerName(t);
              if (error) setError('');
            }}
            placeholder="Aman Verma"
            leftIconName="person-outline"
            autoCapitalize="words"
          />

          <CustomInput
            label="Salon / Studio Name"
            value={salonName}
            onChangeText={(t) => {
              setSalonName(t);
              if (error) setError('');
            }}
            placeholder="Royal Fade Studio"
            leftIconName="storefront-outline"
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
            leftIconName="location-outline"
            autoCapitalize="words"
          />

          <View style={styles.twoCol}>
            <View style={{ flex: 1.4 }}>
              <CustomInput
                label="Mobile Number"
                value={regPhone}
                onChangeText={(t) => {
                  setRegPhone(t);
                  if (error) setError('');
                }}
                placeholder="98450 12345"
                keyboardType="phone-pad"
              />
            </View>
            <View style={{ flex: 1 }}>
              <CustomInput
                label="Create PIN"
                value={regPin}
                onChangeText={(t) => {
                  setRegPin(t.replace(/\D/g, '').slice(0, 6));
                  if (error) setError('');
                }}
                placeholder="4 digits"
                keyboardType="numeric"
                secureTextEntry
              />
            </View>
          </View>

          <Text style={styles.payLabel}>Pay Annual Subscription ({paymentMethod})</Text>
          <View style={styles.payRow}>
            {PAYMENT_OPTIONS.map((opt) => {
              const active = paymentMethod === opt;
              return (
                <Pressable
                  key={opt}
                  onPress={() => setPaymentMethod(opt)}
                  style={[styles.payPill, active && styles.payPillActive]}
                >
                  <Text style={[styles.payText, active && styles.payTextActive]}>
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <CustomButton
            title={`Pay ₹${ANNUAL_FEE} (1 Year) & Verify Mobile`}
            onPress={handleProceedToOtp}
            rightIcon={<Ionicons name="arrow-forward" size={18} color={COLORS.ivoryOnDark} />}
          />
        </>
      ) : null}

      {step === 'otp' ? (
        <>
          <Pressable
            onPress={() => {
              setOtpCode(generatedOtp);
              setError('');
            }}
            style={styles.smsBanner}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={COLORS.accentLight} />
            <Text style={styles.smsBannerText}>
              SMS Alert: Your SALON verification OTP is{' '}
              <Text style={styles.smsCode}>{generatedOtp}</Text> (Tap to autofill)
            </Text>
          </Pressable>

          <Pressable
            onPress={() => otpInputRef.current?.focus()}
            style={styles.otpRow}
          >
            {Array.from({ length: OTP_LENGTH }).map((_, index) => {
              const char = otpCode[index] || '';
              return (
                <View
                  key={index}
                  style={[styles.otpBox, Boolean(char) && styles.otpBoxFilled]}
                >
                  <Text style={[styles.otpDigit, !char && styles.otpPlaceholder]}>
                    {char || '•'}
                  </Text>
                </View>
              );
            })}
          </Pressable>

          <TextInput
            ref={otpInputRef}
            value={otpCode}
            onChangeText={(t) => {
              setOtpCode(t.replace(/\D/g, '').slice(0, OTP_LENGTH));
              if (error) setError('');
            }}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            autoFocus
            style={styles.hiddenInput}
          />

          <CustomButton
            title="Verify OTP & Continue to Login"
            onPress={handleVerifyOtp}
            rightIcon={<Ionicons name="checkmark-circle" size={18} color={COLORS.ivoryOnDark} />}
            style={{ marginTop: SPACING.md }}
          />

          <Pressable
            onPress={handleResendOtp}
            disabled={resendSeconds > 0}
            style={styles.resendWrap}
          >
            <Text style={styles.resendText}>
              {resendSeconds > 0
                ? `Resend code in ${resendSeconds}s`
                : 'Resend Verification Code'}
            </Text>
          </Pressable>
        </>
      ) : null}
    </AuthHeroShell>
  );
}

const styles = StyleSheet.create({
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: 'rgba(13, 19, 34, 0.92)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    gap: 4,
    marginBottom: SPACING.lg,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.accent,
  },
  segmentText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.ivoryOnDark,
    fontWeight: '700',
  },
  verifiedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.successSoft,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: SPACING.md,
  },
  verifiedText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.success,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    marginBottom: SPACING.md,
  },
  annualCard: {
    backgroundColor: COLORS.champagneSoft,
    borderWidth: 1,
    borderColor: 'rgba(226, 196, 141, 0.34)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  annualTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  annualBadge: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.champagne,
  },
  annualPrice: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.ivoryOnDark,
  },
  annualPeriod: {
    fontSize: 11.5,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  annualPerks: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  payLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  payRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  payPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(13, 19, 34, 0.9)',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  payPillActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accentBright,
  },
  payText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  payTextActive: {
    color: COLORS.accentLight,
  },
  smsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: SPACING.md,
  },
  smsBannerText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  smsCode: {
    fontWeight: '800',
    color: COLORS.ivoryOnDark,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginVertical: SPACING.sm,
  },
  otpBox: {
    flex: 1,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(13, 19, 34, 0.92)',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: {
    borderColor: COLORS.accentBright,
    backgroundColor: COLORS.accentSoft,
  },
  otpDigit: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  otpPlaceholder: {
    color: COLORS.textMuted,
    opacity: 0.45,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  resendWrap: {
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingVertical: 6,
  },
  resendText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accentLight,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14.5,
    color: COLORS.textSecondary,
  },
  switchLink: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14.5,
    color: COLORS.accentBright,
    fontWeight: '700',
  },
});
