const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_REGEX = /^\d{10,15}$/;

export function normalizePhone(value) {
  return String(value || '').replace(/[\s\-().+]/g, '');
}

export function isValidEmail(value) {
  return EMAIL_REGEX.test(String(value || '').trim());
}

export function isValidPhone(value) {
  const digits = normalizePhone(value);
  return PHONE_DIGITS_REGEX.test(digits);
}

export function validateIdentifier(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return 'Please enter your email address or phone number.';
  }
  if (trimmed.includes('@')) {
    if (!isValidEmail(trimmed)) {
      return 'Please enter a valid email address.';
    }
    return '';
  }
  if (!isValidPhone(trimmed)) {
    return 'Please enter a valid email or 10-digit phone number.';
  }
  return '';
}

export function validateFullName(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return 'Please enter your full name.';
  }
  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters.';
  }
  return '';
}

export function validateEmail(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return 'Please enter your email address.';
  }
  if (!isValidEmail(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validatePhone(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return 'Please enter your phone number.';
  }
  if (!isValidPhone(trimmed)) {
    return 'Please enter a valid 10-digit phone number.';
  }
  return '';
}

export function validatePassword(value) {
  const raw = String(value || '');
  if (!raw) {
    return 'Please enter a password.';
  }
  if (raw.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return '';
}

export function validateOtp(code, expectedLength = 4) {
  const trimmed = String(code || '').trim();
  if (!trimmed || trimmed.length < expectedLength) {
    return `Please enter the ${expectedLength}-digit verification code.`;
  }
  if (!/^\d+$/.test(trimmed)) {
    return 'Verification code must contain digits only.';
  }
  return '';
}
