/**
 * Light & dark themes composed from design tokens.
 * Consume via `useTheme()` (see useTheme.ts) — never import raw palette in screens.
 */
import { palette, spacing, radius, typography, elevation, gradients, duration } from './tokens';

export interface Theme {
  mode: 'light' | 'dark';
  colors: {
    background: string;
    surface: string;
    surfaceAlt: string;
    card: string;
    border: string;
    text: string;
    textMuted: string;
    textInverse: string;
    primary: string;
    primaryMuted: string;
    success: string;
    warning: string;
    danger: string;
    info: string;
    overlay: string;
  };
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  elevation: typeof elevation;
  gradients: typeof gradients;
  duration: typeof duration;
}

const shared = { spacing, radius, typography, elevation, gradients, duration };

export const lightTheme: Theme = {
  mode: 'light',
  colors: {
    background: palette.gray50,
    surface: palette.white,
    surfaceAlt: palette.gray100,
    card: palette.white,
    border: palette.gray200,
    text: palette.gray900,
    textMuted: palette.gray500,
    textInverse: palette.white,
    primary: palette.brand500,
    primaryMuted: palette.brand100,
    success: palette.success,
    warning: palette.warning,
    danger: palette.danger,
    info: palette.info,
    overlay: 'rgba(10,11,15,0.45)',
  },
  ...shared,
};

export const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    background: palette.black,
    surface: palette.gray900,
    surfaceAlt: palette.gray800,
    card: palette.gray800,
    border: palette.gray700,
    text: palette.gray50,
    textMuted: palette.gray400,
    textInverse: palette.gray900,
    primary: palette.brand300,
    primaryMuted: palette.gray700,
    success: palette.mint,
    warning: palette.amber,
    danger: palette.coral,
    info: palette.info,
    overlay: 'rgba(0,0,0,0.6)',
  },
  ...shared,
};

export const themes = { light: lightTheme, dark: darkTheme };
