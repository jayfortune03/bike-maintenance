import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';
import type { MaintenanceStatus, ThemeMode } from '@/src/domain/types';
import { accentColors } from './accent';

export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, section: 28, wide: 32, touch: 48 } as const;
export const RADII = { badge: 8, control: 14, compact: 14, card: 22, featured: 28, pill: 999 } as const;
export const LAYOUT = { wideBreakpoint: 768, contentMaxWidth: 1120, compactGutter: 20, wideGutter: 32, tabBarHeight: 68 } as const;
export const AMBER = '#FFA62B';
// Soft drop shadow plus an inset top highlight: the lit edge that makes a translucent card read as glass.
export const CARD_SHADOW = { elevation: 0, boxShadow: '0px 12px 32px rgba(0, 0, 0, 0.10), inset 0px 1px 0px rgba(255, 255, 255, 0.16)' } as const;
export const FONTS = {
  gauge: 'BarlowSemiCondensed_700Bold',
  gaugeMedium: 'BarlowSemiCondensed_600SemiBold',
} as const;

export function maintenanceStatusColors(dark: boolean): Record<MaintenanceStatus, string> {
  return dark
    ? { good: '#5EE38A', soon: '#F5D547', due: '#FF8A4C', overdue: '#FF6B6B' }
    : { good: '#15803D', soon: '#7A5A00', due: '#B4400E', overdue: '#B91C1C' };
}

// Chrome that floats over scrolling content (tab bar, sheets): real blur underneath plus this tint on top.
export function glassColors(theme: MD3Theme) {
  return theme.dark
    ? { tint: 'dark' as const, fill: 'rgba(22, 24, 28, 0.8)', frostedFill: 'rgba(24, 26, 30, 0.94)', sheetFill: 'rgba(20, 22, 26, 0.88)', border: 'rgba(255, 255, 255, 0.12)' }
    : { tint: 'light' as const, fill: 'rgba(255, 255, 255, 0.8)', frostedFill: 'rgba(250, 251, 252, 0.94)', sheetFill: 'rgba(255, 255, 255, 0.88)', border: 'rgba(255, 255, 255, 0.9)' };
}

// Ambient glows behind every screen so translucent surfaces have something to refract.
export function backdropColors(theme: MD3Theme) {
  return theme.dark
    ? { base: theme.colors.background, warm: theme.colors.primary, warmOpacity: 0.2, cool: '#3B82F6', coolOpacity: 0.16 }
    : { base: theme.colors.background, warm: theme.colors.primary, warmOpacity: 0.16, cool: '#60A5FA', coolOpacity: 0.18 };
}

// The smoked-glass panel used for focal readouts in both themes; text on it is always light.
export function panelColors(theme: MD3Theme) {
  return {
    surface: theme.dark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(17, 18, 20, 0.86)',
    border: theme.dark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(17, 18, 20, 0.9)',
    text: '#F2EFE8',
    muted: 'rgba(242, 239, 232, 0.62)',
    line: 'rgba(242, 239, 232, 0.12)',
    accent: { primary: theme.colors.inversePrimary, onPrimary: '#0B0C0E' },
  };
}

export function getAppTheme(mode: ThemeMode, systemIsDark: boolean, accent = AMBER): MD3Theme {
  const isDark = mode === 'dark' || (mode === 'system' && systemIsDark);
  const base = isDark ? MD3DarkTheme : MD3LightTheme;
  const palette = accentColors(accent, isDark);
  const status = maintenanceStatusColors(isDark);
  const gauge = { fontFamily: FONTS.gauge, fontWeight: '400' } as const;
  return {
    ...base,
    roundness: 3,
    fonts: {
      ...base.fonts,
      displaySmall: { ...base.fonts.displaySmall, ...gauge, fontSize: 56, lineHeight: 58, letterSpacing: -0.5 },
      headlineSmall: { ...base.fonts.headlineSmall, ...gauge, fontSize: 34, lineHeight: 38, letterSpacing: 0 },
      titleLarge: { ...base.fonts.titleLarge, fontFamily: FONTS.gaugeMedium, fontWeight: '400', fontSize: 24, lineHeight: 28, letterSpacing: 0 },
      titleMedium: { ...base.fonts.titleMedium, fontSize: 16, lineHeight: 22, fontWeight: '700', letterSpacing: -0.1 },
      titleSmall: { ...base.fonts.titleSmall, fontWeight: '600' },
      bodyMedium: { ...base.fonts.bodyMedium, fontSize: 15, lineHeight: 22 },
      labelLarge: { ...base.fonts.labelLarge, fontWeight: '700', letterSpacing: 0.2 },
    },
    colors: {
      ...base.colors,
      ...palette,
      secondary: palette.primary,
      onSecondary: palette.onPrimary,
      secondaryContainer: palette.primaryContainer,
      onSecondaryContainer: palette.onPrimaryContainer,
      tertiary: status.due,
      onTertiary: isDark ? '#0B0C0E' : '#FFFFFF',
      error: status.overdue,
      background: isDark ? '#090A0C' : '#EEF0F3',
      surface: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.62)',
      onSurface: isDark ? '#F2EFE8' : '#111214',
      onBackground: isDark ? '#F2EFE8' : '#111214',
      surfaceVariant: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(17, 18, 20, 0.07)',
      onSurfaceVariant: isDark ? '#A1A5AB' : '#565B62',
      outline: isDark ? '#5F656D' : '#83888F',
      outlineVariant: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(17, 18, 20, 0.08)',
      inversePrimary: accentColors(accent, true).primary,
      inverseSurface: isDark ? '#F2EFE8' : '#111214',
      inverseOnSurface: isDark ? '#0B0C0E' : '#F2EFE8',
      backdrop: 'rgba(5, 6, 8, 0.64)',
      elevation: { level0: 'transparent', level1: isDark ? '#141619' : '#FFFFFF', level2: isDark ? '#181A1E' : '#FAF9F6', level3: isDark ? '#1B1E22' : '#F4F3EF', level4: isDark ? '#1F2226' : '#EEEDE8', level5: isDark ? '#23262B' : '#E8E6E0' },
    },
  };
}
