import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getOnboardingCompleted,
  getRememberedIdentifier,
  getStoredSession,
  setOnboardingCompleted,
  setRememberedIdentifier,
  setStoredSession,
} from '../services/storageService';
import {
  registerAccount,
  requestPasswordReset,
  signInWithCredentials,
  updateAccountPassword,
  verifyOtpCode,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isInitializing, setIsInitializing] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [rememberedIdentifier, setRememberedIdentifierState] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const [onboardingDone, savedIdentifier, savedSession] = await Promise.all([
          getOnboardingCompleted(),
          getRememberedIdentifier(),
          getStoredSession(),
        ]);

        if (!isMounted) return;
        setHasCompletedOnboarding(onboardingDone);
        setRememberedIdentifierState(savedIdentifier);
        setUser(savedSession);
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    }

    bootstrap();
    return () => {
      isMounted = false;
    };
  }, []);

  async function completeOnboarding() {
    setHasCompletedOnboarding(true);
    await setOnboardingCompleted(true);
  }

  async function resetOnboarding() {
    setHasCompletedOnboarding(false);
    await setOnboardingCompleted(false);
  }

  async function signIn({ identifier, password, rememberMe }) {
    const signedInUser = await signInWithCredentials({ identifier, password });
    setUser(signedInUser);
    await setStoredSession(signedInUser);

    if (rememberMe) {
      const cleaned = identifier.trim();
      setRememberedIdentifierState(cleaned);
      await setRememberedIdentifier(cleaned);
    } else {
      setRememberedIdentifierState('');
      await setRememberedIdentifier('');
    }

    return signedInUser;
  }

  async function signUp(payload) {
    return registerAccount(payload);
  }

  async function completeOtpSignup({ identifier, code }) {
    const verifiedUser = await verifyOtpCode({ identifier, code });
    if (verifiedUser) {
      setUser(verifiedUser);
      await setStoredSession(verifiedUser);
    }
    return verifiedUser;
  }

  async function verifyResetOtp({ identifier, code }) {
    return verifyOtpCode({ identifier, code });
  }

  async function sendPasswordReset({ identifier }) {
    return requestPasswordReset({ identifier });
  }

  async function resetPassword({ identifier, newPassword }) {
    return updateAccountPassword({ identifier, newPassword });
  }

  async function signOut() {
    setUser(null);
    await setStoredSession(null);
  }

  const value = {
    isInitializing,
    hasCompletedOnboarding,
    rememberedIdentifier,
    user,
    completeOnboarding,
    resetOnboarding,
    signIn,
    signUp,
    completeOtpSignup,
    verifyResetOtp,
    sendPasswordReset,
    resetPassword,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
