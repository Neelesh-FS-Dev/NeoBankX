/**
 * NeoBank X — design tokens.
 * The single source of truth for colour, spacing, radius, typography, elevation.
 * Themes (light/dark) are composed from these in `themes.ts`.
 */

export const palette = {
  // Brand — deep indigo → violet, premium fintech
  brand50: '#EEF0FF',
  brand100: '#DCE0FF',
  brand300: '#9AA5FF',
  brand500: '#5B6CFF',
  brand600: '#4451E6',
  brand700: '#333DB8',
  brand900: '#1B1F66',

  // Accents
  teal: '#00C2A8',
  mint: '#2BD9A0',
  amber: '#FFB020',
  coral: '#FF5C7C',
  violet: '#8B5CF6',

  // Semantic
  success: '#1FB871',
  warning: '#F5A524',
  danger: '#EF4444',
  info: '#3B82F6',

  // Neutrals
  white: '#FFFFFF',
  black: '#0A0B0F',
  gray50: '#F7F8FA',
  gray100: '#EEF0F4',
  gray200: '#E2E6EC',
  gray300: '#C9CFDA',
  gray400: '#9AA2B1',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#333A47',
  gray800: '#1F2430',
  gray900: '#12151C',
} as const;

export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
} as const;

export const radius = {
  none: 0,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  full: 999,
} as const;

export const typography = {
  family: {
    // Wire real fonts (e.g. Satoshi / Inter) in assets + react-native.config.
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    '2xl': 28,
    '3xl': 34,
    display: 44,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  lineHeight: {
    tight: 1.15,
    normal: 1.4,
    relaxed: 1.6,
  },
} as const;

export const elevation = {
  // iOS shadow + Android elevation pairs
  card: {
    shadowColor: '#1B1F66',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  floating: {
    shadowColor: '#1B1F66',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 32,
    elevation: 8,
  },
} as const;

export const gradients = {
  brand: ['#5B6CFF', '#8B5CF6'],
  netWorth: ['#333DB8', '#5B6CFF', '#8B5CF6'],
  card: ['#1B1F66', '#4451E6'],
  success: ['#1FB871', '#2BD9A0'],
} as const;

export const duration = {
  fast: 150,
  base: 250,
  slow: 400,
} as const;
