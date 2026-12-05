export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSecondary: string;
  primary: string;
  primaryHover: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  divider: string;
  success: string;
  warning: string;
  error: string;
  information: string;
  overlay: string;
  onPrimary: string;
}

export interface Theme {
  dark: boolean;
  colors: ThemeColors;
}

export type ThemePreference = 'system' | 'light' | 'dark';

export type SpacingToken =
  | 'space1'
  | 'space2'
  | 'space3'
  | 'space4'
  | 'space5'
  | 'space6'
  | 'space7'
  | 'space8'
  | 'space10'
  | 'space12'
  | 'space16'
  | 'space20';

export type RadiusToken =
  | 'radiusXS'
  | 'radiusSM'
  | 'radiusMD'
  | 'radiusLG'
  | 'radiusXL'
  | 'radius2XL'
  | 'radiusFull';
