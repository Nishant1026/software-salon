import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  ONBOARDING_COMPLETED: '@salon_onboarding_completed',
  REMEMBERED_IDENTIFIER: '@salon_remembered_identifier',
  AUTH_SESSION: '@salon_demo_auth_session',
  REGISTERED_USERS: '@salon_demo_registered_users',
  SALON_APP_STATE: '@salon_app_state_v1',
};

export async function getOnboardingCompleted() {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETED);
    return value === 'true';
  } catch {
    return false;
  }
}

export async function setOnboardingCompleted(completed) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.ONBOARDING_COMPLETED,
      completed ? 'true' : 'false'
    );
  } catch {
    // Non-fatal persistence error
  }
}

export async function getRememberedIdentifier() {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.REMEMBERED_IDENTIFIER);
    return value || '';
  } catch {
    return '';
  }
}

export async function setRememberedIdentifier(identifier) {
  try {
    if (identifier) {
      await AsyncStorage.setItem(STORAGE_KEYS.REMEMBERED_IDENTIFIER, identifier);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.REMEMBERED_IDENTIFIER);
    }
  } catch {
    // Non-fatal persistence error
  }
}

export async function getStoredSession() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function setStoredSession(session) {
  try {
    if (session) {
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    }
  } catch {
    // Non-fatal persistence error
  }
}

export async function getDemoRegisteredUsers() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.REGISTERED_USERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveDemoRegisteredUsers(users) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(users));
  } catch {
    // Non-fatal persistence error
  }
}

export async function loadSalonAppState() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.SALON_APP_STATE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveSalonAppState(state) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SALON_APP_STATE, JSON.stringify(state));
  } catch {
    // Non-fatal persistence error
  }
}

export async function clearSalonAppState() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.SALON_APP_STATE);
  } catch {
    // Non-fatal persistence error
  }
}
