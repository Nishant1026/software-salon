import { APP_CONFIG, USER_ROLES } from '../constants/config';
import { normalizePhone } from '../utils/validation';
import {
  getDemoRegisteredUsers,
  saveDemoRegisteredUsers,
} from './storageService';

/**
 * Demo authentication service for Phases 1-5.
 * In Phase 6, these methods will connect directly to Supabase/Firebase Auth.
 */
const DEFAULT_DEMO_ACCOUNTS = [
  {
    id: 'demo-customer-1',
    name: 'Aarav Mehta',
    email: 'customer@salon.demo',
    phone: '9876543210',
    password: 'password123',
    role: USER_ROLES.CUSTOMER,
    verified: true,
    isDemoAccount: true,
  },
  {
    id: 'demo-owner-1',
    name: 'Elena Vance',
    email: 'owner@salon.demo',
    phone: '9876500001',
    password: 'password123',
    role: USER_ROLES.OWNER,
    verified: true,
    isDemoAccount: true,
  },
];

function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

function matchesIdentifier(user, identifier) {
  const cleaned = String(identifier || '').trim().toLowerCase();
  const normalizedPhone = normalizePhone(identifier);
  return (
    user.email.toLowerCase() === cleaned ||
    (normalizedPhone && normalizePhone(user.phone) === normalizedPhone)
  );
}

async function getAllDemoUsers() {
  const stored = await getDemoRegisteredUsers();
  return [...DEFAULT_DEMO_ACCOUNTS, ...stored];
}

export async function signInWithCredentials({ identifier, password }) {
  await delay(400);
  const users = await getAllDemoUsers();
  const found = users.find((u) => matchesIdentifier(u, identifier));

  if (!found) {
    throw new Error(
      'No account matches that email or phone. Try the demo account or create a new one.'
    );
  }

  if (found.password !== password) {
    throw new Error('Incorrect password. Please try again or reset your password.');
  }

  return sanitizeUser(found);
}

export async function registerAccount({ name, email, phone, password, role }) {
  await delay(450);
  const stored = await getDemoRegisteredUsers();
  const allUsers = [...DEFAULT_DEMO_ACCOUNTS, ...stored];

  const emailTaken = allUsers.some(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (emailTaken) {
    throw new Error('An account with this email address already exists.');
  }

  const phoneTaken = allUsers.some(
    (u) => normalizePhone(u.phone) === normalizePhone(phone)
  );
  if (phoneTaken) {
    throw new Error('An account with this phone number already exists.');
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: normalizePhone(phone),
    password,
    role: role || USER_ROLES.CUSTOMER,
    verified: false,
    isDemoAccount: APP_CONFIG.isDemoMode,
  };

  await saveDemoRegisteredUsers([...stored, newUser]);

  return {
    user: sanitizeUser(newUser),
    otpHint: APP_CONFIG.demoOtpCode,
  };
}

export async function verifyOtpCode({ identifier, code }) {
  await delay(300);
  if (String(code).trim() !== APP_CONFIG.demoOtpCode) {
    throw new Error(
      `Invalid verification code. In demo mode, enter ${APP_CONFIG.demoOtpCode}.`
    );
  }

  const stored = await getDemoRegisteredUsers();
  const updatedStored = stored.map((u) =>
    matchesIdentifier(u, identifier) ? { ...u, verified: true } : u
  );
  await saveDemoRegisteredUsers(updatedStored);

  const allUsers = [...DEFAULT_DEMO_ACCOUNTS, ...updatedStored];
  const verifiedUser = allUsers.find((u) => matchesIdentifier(u, identifier));
  return sanitizeUser(verifiedUser);
}

export async function requestPasswordReset({ identifier }) {
  await delay(350);
  const users = await getAllDemoUsers();
  const found = users.find((u) => matchesIdentifier(u, identifier));

  if (!found) {
    throw new Error('We could not find an account with that email or phone number.');
  }

  return {
    identifier: found.email,
    otpHint: APP_CONFIG.demoOtpCode,
  };
}

export async function updateAccountPassword({ identifier, newPassword }) {
  await delay(400);
  const stored = await getDemoRegisteredUsers();
  const existsInStored = stored.some((u) => matchesIdentifier(u, identifier));

  if (existsInStored) {
    const updated = stored.map((u) =>
      matchesIdentifier(u, identifier) ? { ...u, password: newPassword } : u
    );
    await saveDemoRegisteredUsers(updated);
    return true;
  }

  const defaultMatch = DEFAULT_DEMO_ACCOUNTS.find((u) =>
    matchesIdentifier(u, identifier)
  );
  if (defaultMatch) {
    await saveDemoRegisteredUsers([
      ...stored,
      { ...defaultMatch, password: newPassword },
    ]);
    return true;
  }

  throw new Error('Unable to locate account for password reset.');
}
