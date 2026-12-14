/* Coordinated default palettes for the Nasaq UI theme (light + dark).
   Consumers can either keep the defaults, override individual `--color-*`
   custom properties, or use these values to generate their own token block
   (the docs site does exactly this with `generateThemeCSS`). */

import { THEME_TOKENS } from './tokens';

export { THEME_TOKENS };

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeState {
  version: number;
  mode: ThemeMode | string;
  overrides: Record<string, string>;
}

export type ThemePalette = Record<string, string>;

export const THEME_VERSION = 3;

export const themeDefaults: { light: ThemePalette; dark: ThemePalette } = {
  light: {
    primary: '#1e3ae0',
    'on-primary': '#ffffff',
    secondary: '#0e4f45',
    'on-secondary': '#ffffff',
    accent: '#e8461e',
    background: '#edefec',
    surface: '#ffffff',
    text: '#14161a',
    'text-muted': '#5c635e',
    border: '#d6d9d4',
    hover: '#f1f3ef',
    active: '#ecf0ff',
    success: '#177243',
    warning: '#8a5900',
    danger: '#c42b1c',
    'on-danger': '#ffffff',
    focus: '#1e3ae0',
  },
  dark: {
    primary: '#6CA6FF',
    'on-primary': '#08111A',
    secondary: '#20B8F5',
    'on-secondary': '#08111A',
    accent: '#3978FF',
    background: '#080B12',
    surface: '#101827',
    text: '#F1F5FC',
    'text-muted': '#94A3B8',
    border: '#20283A',
    hover: '#111827',
    active: '#17233B',
    success: '#4cb07a',
    warning: '#e0a33c',
    danger: '#ef6a62',
    'on-danger': '#101211',
    focus: '#7d92ff',
  },
};

export const defaultTheme = (): ThemeState => ({
  version: THEME_VERSION,
  mode: 'light',
  /* per-token user edits; null means "use the mode default" */
  overrides: {},
});

/** Effective value of every token for the given theme state. */
export function resolveTheme(theme?: Partial<ThemeState> | null): ThemePalette {
  const base = themeDefaults[theme?.mode as 'light' | 'dark'] || themeDefaults.light;
  const overrides = theme?.overrides || {};
  const resolved: ThemePalette = {};
  for (const { key } of THEME_TOKENS) {
    const value = overrides[key];
    resolved[key] = typeof value === 'string' ? value : base[key];
  }
  return resolved;
}
