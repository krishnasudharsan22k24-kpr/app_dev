export const COLORS = {
  primary: '#142B4A',
  primaryLight: '#1E3F6B',
  primarySoft: '#EAF0F7',
  accent: '#2B6CB0',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F6',
  text: '#142B4A',
  textBody: '#2D3748',
  textSecondary: '#5A6B82',
  textMuted: '#8292A6',
  border: '#DCE3EC',
  borderLight: '#E9EEF4',
  divider: '#E2E8F0',

  // Semantic colors
  success: '#1B7A4B',
  successBg: '#E7F5EE',
  warning: '#C05621',
  warningBg: '#FEF0E1',
  danger: '#B42318',
  dangerBg: '#FEECEB',
  info: '#1D5B99',
  infoBg: '#E8F2FC',

  // Alias for Module 1 compatibility
  error: '#B42318',
  errorBg: '#FEECEB',

  overlay: 'rgba(20, 43, 74, 0.5)',
};

export const APP_CONFIG = {
  name: 'RentRoost',
  slug: 'rentroost',
  version: '1.0.0',
  currency: 'INR',
  locale: 'en-IN',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const TYPOGRAPHY = {
  h1: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
    color: COLORS.text,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 26,
    color: COLORS.text,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 23,
    color: COLORS.text,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 21,
    color: COLORS.textBody,
  },
  bodyMedium: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 21,
    color: COLORS.textBody,
  },
  caption: {
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    color: COLORS.text,
  },
  small: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    color: COLORS.textMuted,
  },
};

export const SHADOWS = {
  sm: {
    shadowColor: '#142B4A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#142B4A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#142B4A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 8,
  },
};
