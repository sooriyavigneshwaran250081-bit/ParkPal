import type { UserProfile } from '../types/parkpal';

export interface LoginValidationResult {
  valid: boolean;
  emailError?: string;
  passwordError?: string;
}

export interface ProfileValidationResult {
  valid: boolean;
  fullNameError?: string;
  emailError?: string;
  phoneError?: string;
}

export interface SearchValidationResult {
  valid: boolean;
  error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,18}$/;

export function validateLoginInputs(email: string, password: string): LoginValidationResult {
  const trimmedEmail = email.trim();
  const trimmedPassword = password.trim();

  let emailError: string | undefined;
  let passwordError: string | undefined;

  if (!trimmedEmail) {
    emailError = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    emailError = 'Please enter a valid email address (e.g. commuter@parkpal.app).';
  }

  if (!trimmedPassword) {
    passwordError = 'Password cannot be empty.';
  } else if (trimmedPassword.length < 4) {
    passwordError = 'Password must be at least 4 characters long.';
  }

  return {
    valid: !emailError && !passwordError,
    emailError,
    passwordError,
  };
}

export function validateProfileInputs(profile: UserProfile): ProfileValidationResult {
  const fullName = profile.fullName.trim();
  const email = profile.email.trim();
  const phone = profile.phone.trim();

  let fullNameError: string | undefined;
  let emailError: string | undefined;
  let phoneError: string | undefined;

  if (!fullName) {
    fullNameError = 'Full name is required.';
  } else if (fullName.length < 2) {
    fullNameError = 'Full name must be at least 2 characters.';
  }

  if (!email) {
    emailError = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    emailError = 'Enter a valid email address.';
  }

  if (!phone) {
    phoneError = 'Phone number is required.';
  } else if (!PHONE_REGEX.test(phone)) {
    phoneError = 'Enter a valid 7–18 character phone number.';
  }

  return {
    valid: !fullNameError && !emailError && !phoneError,
    fullNameError,
    emailError,
    phoneError,
  };
}

export function validateRouteSearchInputs(start: string, destination: string): SearchValidationResult {
  const cleanStart = start.trim();
  const cleanDest = destination.trim();

  if (!cleanStart && !cleanDest) {
    return { valid: false, error: 'Enter both a starting point and a destination.' };
  }
  if (!cleanStart) {
    return { valid: false, error: 'Please enter a starting point.' };
  }
  if (!cleanDest) {
    return { valid: false, error: 'Please enter a destination.' };
  }
  if (cleanStart.toLowerCase() === cleanDest.toLowerCase()) {
    return { valid: false, error: 'Starting point and destination must be different.' };
  }

  return { valid: true };
}

export function deriveDisplayNameFromEmail(email: string): string {
  const local = email.split('@')[0]?.trim() || 'Commuter';
  const cleaned = local
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, '')
    .trim();
  if (!cleaned) return 'Commuter';
  return cleaned
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
